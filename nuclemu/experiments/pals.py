"""Paired pulse-height and lifetime measurements for the PALS course."""

from functools import cache
from math import erf, floor, log, sqrt
from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, Settings, SignalOutput
from nuclemu.physics import poisson


ENERGY_CHANNELS = 512
TIME_CHANNELS = 1024
START_OUTPUT = "pals_start"
STOP_OUTPUT = "pals_stop"
TIME_OUTPUT = "pals_time"

# Frozen internal response descriptions. Public products expose their hashes.
START_RESPONSE = "PALS 起始臂脉冲能谱（v1）；同批符合候选的臂内能量与独立单事件，按原始脉冲高度分箱；能窗仅用于选择符合对。"
STOP_RESPONSE = "PALS 停止臂脉冲能谱（v1）；同批符合候选的臂内能量与独立单事件，按原始脉冲高度分箱；能窗仅用于选择符合对。"
TIME_RESPONSE = "PALS 双能窗时间差谱（v1）；关联提示与湮没信号、样品指数寿命、提示延迟与高斯时间响应、平坦偶然符合；以相对时间分箱。"

_BACKGROUND, _NA22, _PROMPT = range(3)
_ENERGY_BIN_KEV = 3
_ENERGY_LIMIT_KEV = _ENERGY_BIN_KEV * ENERGY_CHANNELS
_TIME_BIN_NS = 0.025
_TIME_ORIGIN_NS = -3.2
_TIME_END_NS = 22.4
_TIME_WIDTH_NS = _TIME_BIN_NS * TIME_CHANNELS
_FWHM_PER_SIGMA = sqrt(8 * log(2))
_TIMING_SIGMAS_NS = tuple(fwhm / _FWHM_PER_SIGMA for fwhm in (0.270, 0.500))
_NA22_GAMMA_KEV = 1274.537
_ANNIHILATION_KEV = 511.0
_PHOTOPEAK_FRACTIONS = (0.66, 0.70)
_UNRELATED_GAMMA_FRACTIONS = (0.56, 0.28)
_UNRELATED_RATES = ((600.0, 750.0), (24000.0, 28000.0))
_TRUE_PAIR_RATE = 600.0
_PROMPT_PAIR_RATE = 800.0
_SOURCE_LIFETIME_NS = 0.380
_SOURCE_FRACTION = 0.06
_SAMPLE_LIFETIMES_NS = (
    ((0.165, 1.00),),
    ((0.140, 0.18), (0.400, 0.55), (1.850, 0.27)),
    ((0.130, 0.17), (0.390, 0.57), (2.500, 0.26)),
)


def _photopeak_sigma(energy: float) -> float:
    return 0.08 * sqrt(_ANNIHILATION_KEV * energy) / _FWHM_PER_SIGMA


def _compton_edge(energy: float) -> float:
    return energy * (1 - 1 / (1 + 2 * energy / _ANNIHILATION_KEV))


@cache
def _pulse_bin_masses(energy: float, peak_fraction: float) -> tuple[float, ...]:
    """Integrate the single-pulse energy density in each full output channel."""
    sigma = _photopeak_sigma(energy) * sqrt(2)
    edge = _compton_edge(energy)

    def cdf(value: float) -> float:
        return (peak_fraction * (1 + erf((value - energy) / sigma)) / 2
                + (1 - peak_fraction) * min(value / edge, 1))

    bounds = tuple(cdf(k * _ENERGY_BIN_KEV) for k in range(ENERGY_CHANNELS + 1))
    return tuple(right - left for left, right in zip(bounds, bounds[1:]))


def _accidental_rate(mode: int) -> float:
    start, stop = _UNRELATED_RATES[mode]
    return start * stop * _TIME_WIDTH_NS * 1e-9


@cache
def _unpaired_bin_rates(mode: int, arm: int) -> tuple[float, ...]:
    rate = _UNRELATED_RATES[mode][arm] - _accidental_rate(mode)
    if mode == _BACKGROUND:
        return (rate / ENERGY_CHANNELS,) * ENERGY_CHANNELS
    gamma = _UNRELATED_GAMMA_FRACTIONS[arm]
    peak = _PHOTOPEAK_FRACTIONS[arm]
    return tuple(
        rate * (gamma * birth + (1 - gamma) * stop)
        for birth, stop in zip(_pulse_bin_masses(_NA22_GAMMA_KEV, peak),
                               _pulse_bin_masses(_ANNIHILATION_KEV, peak))
    )


def _pulse(energy: float, arm: int, rng: Random) -> float:
    if rng.random() < _PHOTOPEAK_FRACTIONS[arm]:
        return rng.gauss(energy, _photopeak_sigma(energy))
    return rng.uniform(0, _compton_edge(energy))


def _unrelated_pulse(mode: int, arm: int, rng: Random) -> float:
    if mode == _BACKGROUND:
        return rng.uniform(0, _ENERGY_LIMIT_KEV)
    energy = _NA22_GAMMA_KEV if rng.random() < _UNRELATED_GAMMA_FRACTIONS[arm] else _ANNIHILATION_KEV
    return _pulse(energy, arm, rng)


def _lifetime(sample: int, rng: Random) -> float:
    draw = rng.random()
    if draw < _SOURCE_FRACTION:
        return rng.expovariate(1 / _SOURCE_LIFETIME_NS)
    draw = (draw - _SOURCE_FRACTION) / (1 - _SOURCE_FRACTION)
    for lifetime, fraction in _SAMPLE_LIFETIMES_NS[sample]:
        draw -= fraction
        if draw < 0:
            break
    return rng.expovariate(1 / lifetime)


def _bin_pair(first, second, time_ns, start, stop, times, start_window, stop_window):
    """Record the observed arms and select this same pair for the time spectrum."""
    i = floor(first / _ENERGY_BIN_KEV)
    j = floor(second / _ENERGY_BIN_KEV)
    start_seen = 0 <= i < ENERGY_CHANNELS
    stop_seen = 0 <= j < ENERGY_CHANNELS
    if start_seen:
        start[i] += 1
    if stop_seen:
        stop[j] += 1
    if not (start_seen and stop_seen
            and abs(first - start_window[0]) <= start_window[1]
            and abs(second - stop_window[0]) <= stop_window[1]):
        return
    if _TIME_ORIGIN_NS <= time_ns < _TIME_END_NS:
        channel = min(floor((time_ns - _TIME_ORIGIN_NS) / _TIME_BIN_NS), TIME_CHANNELS - 1)
        times[channel] += 1


def measure(settings: Settings, start_s: float, end_s: float, rng: Random) -> dict[str, tuple[int, ...]]:
    """Histogram a batch without retaining individual pulses or candidate pairs."""
    exposure = end_s - start_s
    mode = settings["source_mode"]
    sigma = _TIMING_SIGMAS_NS[settings["timing_profile"]]
    start_window = settings["start_center_kev"], settings["start_half_width_kev"]
    stop_window = settings["stop_center_kev"], settings["stop_half_width_kev"]
    times = [0] * TIME_CHANNELS

    if mode == _PROMPT:
        start, stop = [0] * ENERGY_CHANNELS, [0] * ENERGY_CHANNELS
        delay = settings["reference_delay_ns"]
        for _ in range(poisson(_PROMPT_PAIR_RATE * exposure, rng)):
            first = rng.gauss(_NA22_GAMMA_KEV, _photopeak_sigma(_NA22_GAMMA_KEV))
            second = rng.gauss(_ANNIHILATION_KEV, _photopeak_sigma(_ANNIHILATION_KEV))
            time = rng.gauss(delay, sigma)
            _bin_pair(first, second, time, start, stop, times, start_window, stop_window)
    else:
        start, stop = ([poisson(rate * exposure, rng) for rate in _unpaired_bin_rates(mode, arm)]
                       for arm in range(2))
        for _ in range(poisson(_accidental_rate(mode) * exposure, rng)):
            first = _unrelated_pulse(mode, 0, rng)
            second = _unrelated_pulse(mode, 1, rng)
            time = _TIME_ORIGIN_NS + _TIME_WIDTH_NS * rng.random()
            _bin_pair(first, second, time, start, stop, times, start_window, stop_window)
        if mode == _NA22:
            sample = settings["sample"]
            for _ in range(poisson(_TRUE_PAIR_RATE * exposure, rng)):
                first = _pulse(_NA22_GAMMA_KEV, 0, rng)
                second = _pulse(_ANNIHILATION_KEV, 1, rng)
                time = _lifetime(sample, rng) + rng.gauss(0, sigma)
                _bin_pair(first, second, time, start, stop, times, start_window, stop_window)
    return {START_OUTPUT: tuple(start), STOP_OUTPUT: tuple(stop), TIME_OUTPUT: tuple(times)}


def particle_flow(settings: Settings) -> dict:
    mode = settings["source_mode"]
    path = ["source", "start_detector", "stop_detector"] if mode in (_NA22, _PROMPT) else []
    return dict(kind="pals", path=path, source_mode=mode, sample=settings["sample"])


EXPERIMENT = Experiment(
    id="pals",
    short_code="PALS",
    title="正电子湮没寿命谱",
    description="分别观测起始臂与停止臂的能谱，从同一对脉冲选择符合事件，比较不同样品的时间差谱。",
    question="能窗、时间响应和样品分别怎样改变观测到的时间差谱？",
    parameters=(
        Parameter("source_mode", "信号来源", "", _BACKGROUND, _BACKGROUND, _PROMPT, integer=True,
                  options=((_BACKGROUND, "本底（源移出）"), (_NA22, "²²Na 寿命测量"), (_PROMPT, "提示参考"))),
        Parameter("sample", "样品", "", 0, 0, 2, integer=True,
                  options=((0, "铝"), (1, "聚甲基丙烯酸甲酯（PMMA）"), (2, "聚乙烯（PE）"))),
        Parameter("start_center_kev", "起始能窗中心", "keV", 1275, 0, _ENERGY_LIMIT_KEV),
        Parameter("start_half_width_kev", "起始能窗半宽", "keV", _ENERGY_LIMIT_KEV, 1, _ENERGY_LIMIT_KEV),
        Parameter("stop_center_kev", "停止能窗中心", "keV", 511, 0, _ENERGY_LIMIT_KEV),
        Parameter("stop_half_width_kev", "停止能窗半宽", "keV", _ENERGY_LIMIT_KEV, 1, _ENERGY_LIMIT_KEV),
        Parameter("reference_delay_ns", "停止参考延迟", "ns", 0, 0, 8),
        Parameter("timing_profile", "定时响应", "", 0, 0, 1, integer=True,
                  options=((0, "快定时"), (1, "宽响应"))),
    ),
    devices=(
        Device("start_mca", "spectrum", "起始臂能谱仪", ENERGY_CHANNELS, input=START_OUTPUT, axis=Axis("energy", "keV")),
        Device("stop_mca", "spectrum", "停止臂能谱仪", ENERGY_CHANNELS, input=STOP_OUTPUT, axis=Axis("energy", "keV")),
        Device("time_mca", "spectrum", "时间差谱仪", TIME_CHANNELS, input=TIME_OUTPUT, axis=Axis("time", "ns")),
    ),
    model=measure,
    guide=(
        "开启定时链路的信号输出，分别采集起始臂和停止臂的能谱，选择两个脉冲能窗。",
        "用两个已知停止延迟的提示参考标定时间差谱，再由提示峰宽估计系统时间分辨率。",
        "切回 ²²Na 寿命测量，比较铝和聚合物的时间差谱，用负时间侧带估计偶然符合。",
    ),
    components=(
        Component("source", "source", "源和样品", "装入 ²²Na 并选择待测样品，或切换为向两臂发送电信号的共同参考脉冲发生器。",
                  ("source_mode", "sample"), illustration="source"),
        Component("start_detector", "detector", "起始臂探头", "记录提示光子的脉冲高度和起始时标。",
                  illustration="silicon"),
        Component("stop_detector", "detector", "停止臂探头", "记录湮没光子的脉冲高度和停止时标。",
                  illustration="silicon"),
        Component("start_gate", "electronics", "起始能窗", "选择可进入符合谱的起始脉冲。",
                  ("start_center_kev", "start_half_width_kev")),
        Component("stop_gate", "electronics", "停止能窗", "选择可进入符合谱的停止脉冲。",
                  ("stop_center_kev", "stop_half_width_kev")),
        Component("timing", "electronics", "定时链路", "对同一对脉冲应用双能窗，记录停止减起始的时间差。提示参考时由定时链路施加停止参考延迟。",
                  ("reference_delay_ns", "timing_profile"), output=TIME_OUTPUT,
                  outputs=(START_OUTPUT, STOP_OUTPUT, TIME_OUTPUT)),
        Component("start_mca", "instrument", "起始臂能谱仪", device="start_mca", illustration="mca"),
        Component("stop_mca", "instrument", "停止臂能谱仪", device="stop_mca", illustration="mca"),
        Component("time_mca", "instrument", "时间差谱仪", device="time_mca", illustration="mca"),
    ),
    connections=(
        Connection("source", "start_detector", "particle", "提示光子"),
        Connection("source", "stop_detector", "particle", "湮没光子"),
        Connection("start_detector", "start_mca", "signal", "起始臂脉冲高度"),
        Connection("stop_detector", "stop_mca", "signal", "停止臂脉冲高度"),
        Connection("start_detector", "start_gate", "signal", "起始脉冲"),
        Connection("stop_detector", "stop_gate", "signal", "停止脉冲"),
        Connection("start_gate", "timing", "signal", "起始时标"),
        Connection("stop_gate", "timing", "signal", "停止时标"),
        Connection("timing", "time_mca", "signal", "双窗符合的时间差"),
    ),
    outputs=(
        SignalOutput(START_OUTPUT, "起始臂脉冲能谱输出", ENERGY_CHANNELS, response=START_RESPONSE),
        SignalOutput(STOP_OUTPUT, "停止臂脉冲能谱输出", ENERGY_CHANNELS, response=STOP_RESPONSE),
        SignalOutput(TIME_OUTPUT, "符合时间差谱输出", TIME_CHANNELS, response=TIME_RESPONSE),
    ),
    particle_flow=particle_flow,
    public_flow_fields=("kind", "path", "source_mode", "sample"),
)
