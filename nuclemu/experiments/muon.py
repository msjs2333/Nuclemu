"""Stopping-muon decay and an independent zenith-angle coincidence telescope."""

from bisect import bisect_right
from math import cos, log, radians, sin, sqrt
from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, SignalOutput, Settings
from nuclemu.physics import poisson


TIME_OUTPUT = "muon_time"
ANGLE_OUTPUT = "muon_angles"
TIME_CHANNELS = 512
TIME_RESPONSE = ("MUON 停止衰变时间差谱（v1）；同一停止事件关联入射与衰变脉冲，"
                 "测量时间经定时响应展宽与有限窗选择；含偶然参考和电子延迟参考。")
ANGLE_RESPONSE = ("MUON 望远镜符合计数（v1）；固定相对接受锥内对地面方向强度积分，"
                  "按天顶角和实际曝光作单道泊松读出。")
_DECAY, _ACCIDENTAL, _REFERENCE = range(3)
_TAU_US = 2.1969811
_LOWER_US = .4
_TIME_EDGES_US = tuple((channel - 12) / 25 for channel in range(TIME_CHANNELS + 1))
_FWHM_US = (.12, .28)
_STOP_RATE = 60.
_REFERENCE_RATE = 100.
_BACKGROUND_DENSITY = .22
_CONE_COS = cos(radians(8))
_AXIAL_SECOND_MOMENT = (1 + _CONE_COS + _CONE_COS**2) / 3
_TRANSVERSE_RATIO = (1 - _AXIAL_SECOND_MOMENT) / (2 * _AXIAL_SECOND_MOMENT)


def _record_delay(counts: list[int], delay_us: float, upper_us: float) -> None:
    if _LOWER_US <= delay_us < upper_us:
        counts[bisect_right(_TIME_EDGES_US, delay_us) - 1] += 1


def _time_counts(settings: Settings, exposure: float, rng: Random) -> list[int]:
    mode = settings["lifetime_mode"]
    upper = settings["acceptance_us"]
    sigma = _FWHM_US[int(settings["timing_profile"])] / sqrt(8 * log(2))
    counts = [0] * TIME_CHANNELS
    if mode == _REFERENCE:
        for _ in range(poisson(_REFERENCE_RATE * exposure, rng)):
            _record_delay(counts, rng.gauss(settings["reference_delay_us"], sigma), upper)
        return counts
    if mode == _DECAY:
        for _ in range(poisson(_STOP_RATE * exposure, rng)):
            # This delay belongs to the same stopped particle as the initial pulse.
            elapsed = rng.expovariate(1 / _TAU_US)
            _record_delay(counts, rng.gauss(elapsed, sigma), upper)
    # Draw a complete accepted channel. All permitted bounds lie on bin edges.
    first, last = bisect_right(_TIME_EDGES_US, _LOWER_US) - 1, bisect_right(_TIME_EDGES_US, upper) - 1
    for _ in range(poisson(_BACKGROUND_DENSITY * (upper - _LOWER_US) * exposure, rng)):
        counts[rng.randrange(first, last)] += 1
    return counts


def measure(settings: Settings, start_s: float, end_s: float, rng: Random) -> dict[str, list[int]]:
    exposure = end_s - start_s
    # A parameter on one independent bench must not perturb the other's draws.
    time_rng = Random(rng.getrandbits(64))
    angle_rng = Random(rng.getrandbits(64))
    theta = radians(settings["zenith_deg"])
    angle_rate = 120 * (cos(theta)**2 + _TRANSVERSE_RATIO * sin(theta)**2)
    return {TIME_OUTPUT: _time_counts(settings, exposure, time_rng),
            ANGLE_OUTPUT: [poisson(angle_rate * exposure, angle_rng)]}


def particle_flow(settings: Settings) -> dict:
    mode = settings["lifetime_mode"]
    path = ["timing", "time_mca", "telescope", "counter"]
    if mode == _DECAY:
        path.insert(0, "stop_detector")
    return dict(kind="muon", path=path, lifetime_mode=mode, zenith_deg=settings["zenith_deg"])


EXPERIMENT = Experiment(
    id="muon",
    short_code="MUON",
    title="宇宙线 μ 子寿命与角分布",
    description="用停止与衰变的时间差测 μ 子寿命，再用双层望远镜比较不同天顶角的符合计数率。",
    question="有限接受窗怎样改变延迟谱，望远镜的符合计数率怎样随天顶角变化？",
    parameters=(
        Parameter("lifetime_mode", "寿命信号", "", _DECAY, _DECAY, _REFERENCE, integer=True,
                  options=((_DECAY, "宇宙线衰变"), (_ACCIDENTAL, "偶然参考"), (_REFERENCE, "定时参考"))),
        Parameter("acceptance_us", "接受窗上限", "µs", 20, 8, 20, integer=True,
                  options=((8, "8 µs"), (12, "12 µs"), (20, "20 µs"))),
        Parameter("reference_delay_us", "参考延迟", "µs", 2, 2, 10, integer=True,
                  options=((2, "2 µs"), (10, "10 µs"))),
        Parameter("timing_profile", "定时响应", "", 0, 0, 1, integer=True,
                  options=((0, "快定时"), (1, "宽响应"))),
        Parameter("zenith_deg", "天顶角", "°", 0, 0, 75, integer=True),
    ),
    devices=(
        Device("time_mca", "spectrum", "时间差谱仪", TIME_CHANNELS, input=TIME_OUTPUT,
               axis=Axis("time", "µs")),
        Device("counter", "counter", "望远镜计数器", input=ANGLE_OUTPUT, default_window_s=10),
    ),
    model=measure,
    guide=(
        "开启寿命定时链路，用 2 µs 与 10 µs 的定时参考建立时间刻度。",
        "在标明的接受窗内分别保存偶然参考谱和停止衰变谱，拟合有限区间计数。",
        "开启双层符合望远镜，按天顶角分别保存整数计数与实际曝光，比较相对计数率。",
    ),
    components=(
        Component("stop_detector", "detector", "停止闪烁探测器", "记录同一停止 μ 子的入射信号及随后衰变信号。"),
        Component("timing", "electronics", "寿命定时链路", "选择寿命输入，记录接受窗内的两脉冲时间差。",
                  ("lifetime_mode", "acceptance_us", "reference_delay_us", "timing_profile"), output=TIME_OUTPUT),
        Component("time_mca", "instrument", "时间差谱仪", device="time_mca", illustration="mca"),
        Component("telescope", "detector", "双层符合望远镜", "两片闪烁片一同绕轴转动，记录同一粒子穿过两层的符合信号。",
                  ("zenith_deg",), output=ANGLE_OUTPUT),
        Component("counter", "instrument", "望远镜计数器", device="counter", illustration="counter"),
    ),
    connections=(
        Connection("stop_detector", "timing", "signal", "入射和延迟脉冲"),
        Connection("timing", "time_mca", "signal", "接受的停止—起始时间差"),
        Connection("telescope", "counter", "signal", "双层符合脉冲"),
    ),
    outputs=(
        SignalOutput(TIME_OUTPUT, "寿命定时链路输出", TIME_CHANNELS, response=TIME_RESPONSE),
        SignalOutput(ANGLE_OUTPUT, "望远镜符合输出", response=ANGLE_RESPONSE),
    ),
    particle_flow=particle_flow,
    public_flow_fields=("kind", "path", "lifetime_mode", "zenith_deg"),
)
