"""NaI(Tl) pulse heights and integral discrimination for the gamma-ray lab."""

from math import erfc, exp, expm1, floor, sqrt
from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, Settings, SignalOutput
from nuclemu.physics import poisson


CHANNELS = 1024
SPECTRUM_OUTPUT = "gsc_spectrum"
COUNTER_OUTPUT = "gsc_counter"
_REFERENCE_VOLTAGE = 800
_MEV_PER_CHANNEL = 0.002
_CS_PEAK_MEV = 0.6617
_CS_SIGMA_MEV = 0.022
_COMPTON_EDGE_MEV = 0.4774
_REFERENCE_LINES_MEV = (0.1221, _CS_PEAK_MEV, 1.3325)
_LEAD_MU_PER_MM = 0.12485
_NOISE_MEAN_CHANNEL = 14.0
_BACKGROUND_RATE_HZ = 6.0
_BACKGROUND_MEAN_MEV = 0.50
_EMPTY, _CS, _REFERENCE = range(3)

# These texts are part of the saved detector response contracts.
SPECTRUM_RESPONSE = (
    "NaI(Tl)+PMT γ 射线脉冲幅度有效模型（v1）；含 (V/800)^6 幂律增益、"
    "0.6617 MeV 全能峰与晶体内康普顿连续台、铅窄束指数衰减（0.12485 mm⁻¹）、"
    "PMT 暗噪声与平滑环境本底，不模拟死时间、脉冲堆积与反散射峰。"
)
COUNTER_RESPONSE = (
    "NaI(Tl)+PMT 积分甄别计数输出（v1）；与同次抽样多道脉冲共享事件批，"
    "统计所有幅度不低于阈值道号（含超量程上溢）的脉冲，不模拟死时间与脉冲堆积。"
)


def gain_factor(high_voltage_v: float) -> float:
    """Return the PMT gain relative to its nominal working point."""
    return (high_voltage_v / _REFERENCE_VOLTAGE) ** 6


def lead_transmission(lead_mm: float) -> float:
    """Return the narrow-beam transmission for the Cs-137 source."""
    return exp(-_LEAD_MU_PER_MM * lead_mm)


def pmt_noise_rate(high_voltage_v: float) -> float:
    """Return the total PMT dark pulse rate in s⁻¹ before discrimination."""
    rate = 120.0 * (high_voltage_v / _REFERENCE_VOLTAGE) ** 4
    if high_voltage_v > 900:
        rate += 30.0 * expm1((high_voltage_v - 900) / 28)
    return rate


def _source_rates(settings: Settings):
    """Return (energy, rate) peak pairs and the continuum rate before discrimination."""
    mode = settings["source_mode"]
    if mode == _CS:
        transmission = lead_transmission(settings["lead_mm"])
        return ((_CS_PEAK_MEV, 120.0 * transmission),), 180.0 * transmission
    if mode == _REFERENCE:
        return tuple((energy, 40.0) for energy in _REFERENCE_LINES_MEV), 0.0
    return (), 0.0


def _peak_sigma(energy_mev: float) -> float:
    return _CS_SIGMA_MEV * sqrt(energy_mev / _CS_PEAK_MEV)


def expected_rates(settings: Settings) -> dict[str, float]:
    """Return the counter's mean rates by pulse origin, including overflow."""
    voltage = settings["high_voltage_v"]
    gain = gain_factor(voltage)
    threshold = settings["threshold_ch"]
    peaks, continuum = _source_rates(settings)
    # Energy pulses round to the nearest channel. Dark pulses round down.
    threshold_mev = (threshold - 0.5) * _MEV_PER_CHANNEL / gain
    return {
        "peak": sum(rate * 0.5 * erfc((threshold_mev - energy) / (sqrt(2) * _peak_sigma(energy)))
                    for energy, rate in peaks),
        "compton": continuum * max(0.0, 1 - threshold_mev / _COMPTON_EDGE_MEV),
        "noise": pmt_noise_rate(voltage) * exp(-threshold / (_NOISE_MEAN_CHANNEL * gain)),
        "background": _BACKGROUND_RATE_HZ * exp(-threshold_mev / _BACKGROUND_MEAN_MEV),
    }


def particle_flow(settings: Settings) -> dict:
    """Describe the source path for the apparatus illustration."""
    mode = settings["source_mode"]
    path = {
        _EMPTY: [],
        _CS: ["source", "absorber", "detector"],
        _REFERENCE: ["source", "detector"],
    }[mode]
    return dict(kind="scintillation", path=path, absorber_present=settings["lead_mm"] > 0)


def _pulse_channels(settings: Settings, exposure: float, rng: Random):
    voltage = settings["high_voltage_v"]
    gain = gain_factor(voltage)
    channels_per_mev = gain / _MEV_PER_CHANNEL
    noise_decay = 1 / (_NOISE_MEAN_CHANNEL * gain)
    peaks, continuum = _source_rates(settings)

    for _ in range(poisson(pmt_noise_rate(voltage) * exposure, rng)):
        height = rng.expovariate(noise_decay)
        if height > 0:
            yield floor(height)
    for _ in range(poisson(_BACKGROUND_RATE_HZ * exposure, rng)):
        energy = rng.expovariate(1 / _BACKGROUND_MEAN_MEV)
        if energy > 0:
            yield floor(energy * channels_per_mev + 0.5)
    for energy, rate in peaks:
        sigma = _peak_sigma(energy)
        for _ in range(poisson(rate * exposure, rng)):
            pulse_mev = rng.gauss(energy, sigma)
            if pulse_mev > 0:
                yield floor(pulse_mev * channels_per_mev + 0.5)
    for _ in range(poisson(continuum * exposure, rng)):
        energy = rng.uniform(0, _COMPTON_EDGE_MEV)
        if energy > 0:
            yield floor(energy * channels_per_mev + 0.5)


def measure(settings: Settings, start_s: float, end_s: float, rng: Random) -> dict[str, tuple[int, ...]]:
    """Project one batch of pulses onto the spectrum and integral counter."""
    threshold = settings["threshold_ch"]
    spectrum = [0] * CHANNELS
    integral = 0
    for channel in _pulse_channels(settings, end_s - start_s, rng):
        if channel < CHANNELS:
            spectrum[channel] += 1
        if channel >= threshold:
            integral += 1
    return {SPECTRUM_OUTPUT: tuple(spectrum), COUNTER_OUTPUT: (integral,)}


EXPERIMENT = Experiment(
    id="scintillation",
    short_code="GSC",
    title="闪烁探测器的 γ 射线测量",
    description="测量 NaI(Tl) 闪烁探测器的高压坪曲线、积分甄别曲线及 γ 能谱，研究铅对 γ 射线的衰减。",
    question="高压和甄别阈值怎样影响计数率？铅片厚度怎样影响全能峰净计数率？",
    parameters=(
        Parameter("source_mode", "源座", "", _EMPTY, _EMPTY, _REFERENCE, integer=True,
                  options=((_EMPTY, "空源座"), (_CS, "Cs-137 γ 源"), (_REFERENCE, "γ 刻度参考源"))),
        Parameter("lead_mm", "铅吸收片厚度", "mm", 0, 0, 20, integer=True),
        Parameter("high_voltage_v", "光电倍增管高压", "V", _REFERENCE_VOLTAGE, 500, 1000, integer=True),
        Parameter("threshold_ch", "甄别阈值", "道", 80, 20, 500, integer=True),
    ),
    devices=(
        Device("mca", "spectrum", "多道谱仪", channels=CHANNELS, input=SPECTRUM_OUTPUT,
               axis=Axis("energy", "MeV"), calibration_parameters=("high_voltage_v",)),
        Device("counter", "counter", "积分计数器", channels=1, input=COUNTER_OUTPUT),
    ),
    model=measure,
    guide=(
        "装入 Cs-137 γ 源，保持铅厚为 0 mm。开启探测器输出，在积分计数器上先固定阈值扫描高压，"
        "再固定高压扫描阈值。记录每个工况的计数及实际曝光。",
        "在 800 V 切换至 γ 刻度参考源并采集能谱。用 0.1221 MeV 与 1.3325 MeV 两峰的实测重心"
        "建立两点刻度，以 0.6617 MeV 峰检验刻度。改变高压后观察条件刻度的适用状态。",
        "回到 800 V，在各铅厚下测量 Cs-137 γ 源能谱并采集空源座本底。用同一峰区扣除本底，"
        "根据导出的全能峰净计数率随厚度的变化求半值层。",
    ),
    components=(
        Component("source", "source", "源座",
                  "可装入 Cs-137 γ 源或 γ 刻度参考源，也可留空采集本底。",
                  ("source_mode",), illustration="source"),
        Component("absorber", "sample", "铅吸收片架",
                  "铅片位于 Cs-137 γ 源与探测器之间，刻度参考源直接对准探测器。",
                  ("lead_mm",), illustration="foil"),
        Component("detector", "detector", "NaI(Tl) 闪烁探测器",
                  "闪烁体与光电倍增管产生幅度脉冲，供多道谱仪和积分计数器同时读取。",
                  ("high_voltage_v", "threshold_ch"), illustration="silicon", output=SPECTRUM_OUTPUT,
                  outputs=(SPECTRUM_OUTPUT, COUNTER_OUTPUT)),
        Component("mca", "instrument", "多道谱仪", "按脉冲幅度分道累计，可选取峰区并建立能量刻度。",
                  device="mca", illustration="mca"),
        Component("counter", "instrument", "积分计数器", "累计达到甄别阈值的脉冲并记录曝光。",
                  device="counter", illustration="counter"),
    ),
    connections=(
        Connection("source", "absorber", "particle", "入射 γ 光子"),
        Connection("absorber", "detector", "particle", "透射 γ 光子"),
        Connection("detector", "mca", "signal", "线性幅度脉冲"),
        Connection("detector", "counter", "signal", "甄别计数脉冲"),
    ),
    outputs=(
        SignalOutput(SPECTRUM_OUTPUT, "NaI(Tl) 闪烁体多道幅度输出", channels=CHANNELS,
                     response=SPECTRUM_RESPONSE),
        SignalOutput(COUNTER_OUTPUT, "NaI(Tl) 闪烁体积分甄别输出", response=COUNTER_RESPONSE),
    ),
    particle_flow=particle_flow,
    public_flow_fields=("kind", "path", "absorber_present"),
)
