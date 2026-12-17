"""Silver activation and gross GM counting at separate stations."""

from math import exp, expm1, log

from nuclemu.core import Component, Connection, Device, Experiment, Parameter, SignalOutput
from nuclemu.physics import poisson


OUTPUT = "activation_counts"
RESPONSE = ("AHL v1: exact window integration of two independent silver activation inventories, "
            "finite irradiation and transfer/wait, plus stationary Poisson background; "
            "one gross GM count channel.")
HALF_LIVES_S = (24.6, 142.92)
DECAY = tuple(log(2) / half_life for half_life in HALF_LIVES_S)
SATURATION = {1: (105., 0.), 2: (85., 55.)}
BACKGROUND = 2.4
PARAMETERS = (
    Parameter("sample", "银箔样品", "", 1, 1, 2, integer=True,
              options=((1, "富集 ¹⁰⁹Ag 箔"), (2, "天然银箔"))),
    Parameter("position", "样品位置", "", 0, 0, 2, integer=True,
              options=((0, "移出"), (1, "照射位"), (2, "转移至计数工位"))),
    Parameter("irradiation_s", "照射预设", "s", 120, 1, 900, integer=True),
    Parameter("transfer_s", "转移预设", "s", 3, 0, 30, integer=True),
    Parameter("wait_s", "就位前等待", "s", 2, 0, 600, integer=True),
)


class SilverTimeline:
    """Fold physical state only at changes; evaluate any current time analytically."""

    def __init__(self, changes=()):
        self._settings = {parameter.key: parameter.default for parameter in PARAMETERS}
        self._rates = {sample: (0., 0.) for sample in SATURATION}
        self._irradiation_end = {}
        self._placement_revision = 0
        self._time = 0.
        self._deadline = self._transfer_end = 0.
        for change in changes:
            if change.kind != "settings":
                continue
            rates, irradiation_end = self._propagate(change.time_s)
            self._rates = rates
            if irradiation_end is not None:
                self._irradiation_end[self.sample] = irradiation_end
            self._time = change.time_s
            sample, position = self.sample, self.position
            self._settings.update(change.values)
            if (sample, position) != (self.sample, self.position):
                if position or self.position:
                    self._placement_revision = change.sequence
                if self.position == 1:
                    self._deadline = self._time + self._settings["irradiation_s"]
                elif self.position == 2:
                    self._transfer_end = self._time + self._settings["transfer_s"]
                    self._deadline = self._transfer_end + self._settings["wait_s"]

    @property
    def sample(self):
        return self._settings["sample"]

    @property
    def position(self):
        return self._settings["position"]

    def _propagate(self, time_s):
        elapsed = time_s - self._time
        irradiation = max(0., min(time_s, self._deadline) - self._time) if self.position == 1 else 0.
        rates = {
            sample: tuple(rate * exp(-decay * elapsed) for rate, decay in zip(previous, DECAY))
            for sample, previous in self._rates.items()
        }
        if irradiation:
            rates[self.sample] = tuple(
                previous + saturation * -expm1(-decay * irradiation) * exp(-decay * (elapsed - irradiation))
                for previous, saturation, decay in zip(rates[self.sample], SATURATION[self.sample], DECAY)
            )
        return rates, self._time + irradiation if irradiation else None

    def expected_counts(self, start, end):
        mean = BACKGROUND * (end - start)
        if self.position != 2:
            return mean
        first = max(start, self._deadline)
        if first < end:
            rates, _ = self._propagate(first)
            mean += sum(rate * -expm1(-decay * (end - first)) / decay
                        for rate, decay in zip(rates[self.sample], DECAY))
        return mean

    def measure(self, start, end, rng):
        return {OUTPUT: (poisson(self.expected_counts(start, end), rng),)}

    def physical_progress(self, time_s):
        # A previously irradiated foil keeps cooling even when stored or unselected.
        if self.position == 1 or self._irradiation_end:
            return self._placement_revision, time_s
        if self.position == 2:
            return self._placement_revision, min(time_s, self._deadline)
        return self._placement_revision, 0.

    def particle_flow(self, time_s):
        phase, path, remaining = "removed", [], 0.
        last_end = self._irradiation_end.get(self.sample)
        if self.position == 1:
            if time_s < self._deadline:
                phase, path, remaining = "irradiating", ["irradiator", "sample"], self._deadline - time_s
                last_end = None
            else:
                phase, last_end = "irradiated", self._deadline
        elif self.position == 2:
            if time_s < self._transfer_end:
                phase, remaining = "transferring", self._transfer_end - time_s
            elif time_s < self._deadline:
                phase, remaining = "waiting", self._deadline - time_s
            else:
                phase, path = "ready", ["sample", "detector"]
        return {"kind": "activation", "sample": self.sample, "position": self.position,
                "phase": phase, "path": path, "phase_remaining_s": remaining,
                "irradiation_end_s": last_end,
                "cooling_s": None if last_end is None else max(0., time_s - last_end)}


EXPERIMENT = Experiment(
    id="activation", short_code="AHL", title="活化与半衰期",
    description="照射银箔并把样品转移到计数工位。测量独立本底与逐窗计数，"
                "比较单组分和双组分的衰变，研究等待和再次照射的影响。",
    question="关门期间样品仍在衰变。怎样用实际曝光窗口估计半衰期？",
    parameters=PARAMETERS,
    devices=(Device("counter", "counter", "计数器", input=OUTPUT, default_window_s=10,
                    background_conditions={"position": 0}),),
    outputs=(SignalOutput(OUTPUT, "GM 探测器脉冲", response=RESPONSE),),
    timeline=SilverTimeline,
    public_flow_fields=("kind", "sample", "position", "phase", "path", "phase_remaining_s",
                        "irradiation_end_s", "cooling_s"),
    components=(
        Component("irradiator", "source", "照射工位", "在预设时长内照射银箔，到时停止照射。",
                  ("irradiation_s",), illustration="source"),
        Component("sample", "sample", "银箔样品", "选择银箔和位置，设定转移和就位前等待时间。",
                  ("sample", "position", "transfer_s", "wait_s"), illustration="foil"),
        Component("detector", "detector", "GM 探测器", "样品就位后接收其衰变辐射。空位用于测量本底。",
                  output=OUTPUT, illustration="beta-probe"),
        Component("counter", "instrument", "计数器", "逐窗记录整数计数和实际曝光。暂停采集后银箔继续衰变。",
                  device="counter", illustration="counter"),
    ),
    connections=(
        Connection("irradiator", "sample", "particle", "照射"),
        Connection("sample", "detector", "particle", "衰变辐射"),
        Connection("detector", "counter", "signal", "计数脉冲"),
    ),
    guide=(
        "移出样品，打开 GM 探测器输出。定时采集独立本底并保存。",
        "清空计数器，选取银箔和照射预设，放到照射位。照射结束后选择转移至计数工位。",
        "等计数就绪再按等长窗采集，保存并用独立本底分析衰变。暂停采集时记录的实际曝光停止累计。",
    ),
)
