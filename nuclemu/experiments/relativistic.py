"""Magnetically selected beta electrons and an independent energy spectrum."""

from bisect import bisect_left, bisect_right
from collections.abc import Mapping
from math import expm1, floor, hypot, sqrt
from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, SignalOutput
from nuclemu.physics import poisson


CHANNELS = 1024
MEV_PER_CHANNEL = 0.0025
DETECTOR_OUTPUT = "rel_detector"
RESPONSE = (
    "Sr-90/Y-90 磁谱仪选动量与相对论电子能谱有效模型（v1）；按 pc=eBcR 选动量（2.5% 高斯动量狭缝展宽）、"
    "NIST ESTAR 25 mg/cm² 等效铝窗能损、0.0025 MeV/道线性量化与 √E 分辨率，不模拟散射尾、背散射与死时间。"
)
REFERENCE_MEV = (0.5110, 1.1732, 1.8361)
ELECTRON_REST_MEV = 0.51099895
Y90_ENDPOINT_MEV = 2.280
WINDOW_AREAL_DENSITY_G_CM2 = 0.025

_RIGIDITY_MEV_PER_MT_CM = 0.00299792458
_PEAK_RATE_SCALE = 25.0
_SLIT_MOMENTUM_SIGMA_FRACTION = 0.025
_DETECTOR_SIGMA_AT_1_MEV = 0.030
_REFERENCE_RATE_HZ = 35.0
_BACKGROUND_RATE_HZ = 5.0
_BACKGROUND_DECAY_CHANNELS = 320
_EMPTY, _BETA, _REFERENCE = range(3)

# Teaching tabulation of Al collision stopping powers (MeV cm²/g) at kinetic
# energies in MeV. Interpolate linearly in T as in the design's expected values.
_ALUMINUM_STOPPING_TABLE = (
    (0.15, 2.616), (0.20, 2.248), (0.30, 1.888),
    (0.50, 1.622), (0.80, 1.498), (1.00, 1.471),
    (1.50, 1.464), (2.00, 1.484), (2.50, 1.512),
)
_STOPPING_ENERGIES, _STOPPING_POWERS = zip(*_ALUMINUM_STOPPING_TABLE)
_BACKGROUND_CDF = tuple(
    expm1(-(channel + 1) / _BACKGROUND_DECAY_CHANNELS)
    / expm1(-CHANNELS / _BACKGROUND_DECAY_CHANNELS)
    for channel in range(CHANNELS)
)


def selected_momentum(magnetic_field_mt: float, bend_radius_cm: float) -> float:
    """Return pc in MeV for the magnet setting in mT and radius in cm."""
    return _RIGIDITY_MEV_PER_MT_CM * (magnetic_field_mt * bend_radius_cm)


def relativistic_kinetic_energy(momentum_mev: float) -> float:
    """Return relativistic kinetic energy in MeV given pc in MeV."""
    return hypot(momentum_mev, ELECTRON_REST_MEV) - ELECTRON_REST_MEV


def classical_kinetic_energy(momentum_mev: float) -> float:
    """Return classical kinetic energy in MeV given pc in MeV."""
    return momentum_mev**2 / (2 * ELECTRON_REST_MEV)


def window_energy_loss(kinetic_mev: float) -> float:
    """Return the thin-window energy loss in MeV at the incident kinetic energy."""
    index = bisect_left(_STOPPING_ENERGIES, kinetic_mev)
    if index == 0:
        stopping_power = _STOPPING_POWERS[0]
    elif index == len(_STOPPING_ENERGIES):
        stopping_power = _STOPPING_POWERS[-1]
    else:
        low, high = _STOPPING_ENERGIES[index - 1:index + 1]
        left, right = _STOPPING_POWERS[index - 1:index + 1]
        stopping_power = left + (right - left) * (kinetic_mev - low) / (high - low)
    return WINDOW_AREAL_DENSITY_G_CM2 * stopping_power


def deposited_energy(kinetic_mev: float) -> float:
    """Return the energy deposited after the incident electron crosses the window."""
    return max(0.0, kinetic_mev - window_energy_loss(kinetic_mev))


def _detector_sigma(energy_mev: float) -> float:
    return _DETECTOR_SIGMA_AT_1_MEV * sqrt(energy_mev)


def _electron_peak(momentum_mev: float) -> tuple[float, float, float] | None:
    kinetic_mev = relativistic_kinetic_energy(momentum_mev)
    if kinetic_mev >= Y90_ENDPOINT_MEV:
        return None
    energy = deposited_energy(kinetic_mev)
    if energy == 0:
        return None
    beta = momentum_mev / (kinetic_mev + ELECTRON_REST_MEV)
    slit_sigma = beta * _SLIT_MOMENTUM_SIGMA_FRACTION * momentum_mev
    rate = _PEAK_RATE_SCALE * momentum_mev**2 * (Y90_ENDPOINT_MEV - kinetic_mev)**2
    return energy, hypot(slit_sigma, _detector_sigma(energy)), rate


def expected_peak_rate(momentum_mev: float) -> float:
    """Return the expected beta peak rate in s⁻¹ given pc in MeV."""
    peak = _electron_peak(momentum_mev)
    return peak[2] if peak else 0.0


def particle_flow(settings: Mapping[str, float]) -> dict:
    """Describe the nominal apparatus path and the selected controls."""
    mode = settings["source_mode"]
    if mode == _REFERENCE:
        path = ["source", "detector"]
    elif mode == _BETA:
        path = ["source", "magnet", "detector"]
    else:
        path = []
    return dict(kind="relativistic", source_mode=mode,
                magnetic_field_mt=settings["magnetic_field_mt"],
                bend_radius_cm=settings["bend_radius_cm"], path=path)


def measure(settings: Mapping[str, float], start_s: float, end_s: float, rng: Random) -> dict[str, list[int]]:
    """Sample one exposure and return the measured channel counts."""
    exposure = end_s - start_s
    mode = settings["source_mode"]
    counts = [0] * CHANNELS
    peaks = ()
    if mode == _BETA:
        momentum = selected_momentum(settings["magnetic_field_mt"], settings["bend_radius_cm"])
        peak = _electron_peak(momentum)
        if peak is not None:
            peaks = (peak,)
    elif mode == _REFERENCE:
        peaks = tuple((energy, _detector_sigma(energy), _REFERENCE_RATE_HZ) for energy in REFERENCE_MEV)

    for _ in range(poisson(_BACKGROUND_RATE_HZ * exposure, rng)):
        counts[bisect_right(_BACKGROUND_CDF, rng.random())] += 1
    for energy, sigma, rate in peaks:
        for _ in range(poisson(rate * exposure, rng)):
            pulse_mev = rng.gauss(energy, sigma)
            channel = floor(pulse_mev / MEV_PER_CHANNEL + 0.5)
            if pulse_mev > 0 and 0 <= channel < CHANNELS:
                counts[channel] += 1
    return {DETECTOR_OUTPUT: counts}


EXPERIMENT = Experiment(
    id="relativistic",
    short_code="REL",
    title="相对论电子的动量与动能",
    description="用磁谱仪选取不同动量的电子，独立测量沉积能谱并修正入射窗能损，比较经典与相对论动能关系。",
    parameters=(
        Parameter("source_mode", "源座", "", _EMPTY, _EMPTY, _REFERENCE, integer=True,
                  options=((_EMPTY, "空源座"), (_BETA, "Sr-90/Y-90 β 源"),
                           (_REFERENCE, "γ 能量刻度参考源"))),
        Parameter("magnetic_field_mt", "磁感应强度", "mT", 80, 20, 180, integer=True),
        Parameter("bend_radius_cm", "弯转半径", "cm", 5, 4, 6, integer=True,
                  options=((4, "4 cm"), (5, "5 cm"), (6, "6 cm"))),
    ),
    devices=(Device("mca", "spectrum", "多道谱仪", channels=CHANNELS, input=DETECTOR_OUTPUT,
                    axis=Axis("energy", "MeV")),),
    model=measure,
    question="磁谱仪选定电子动量后，独立测得的动能符合哪一种动量与动能关系？",
    guide=(
        "装入 γ 能量刻度参考源，分别开启能量探测器输出与多道谱仪采集。"
        "用 0.5110 MeV 和 1.8361 MeV 两峰的实测重心建立刻度，再用 1.1732 MeV 峰检验。",
        "取下参考源，保存空源座本底谱。换上 Sr-90/Y-90 β 源，改变磁感应强度和弯转半径，"
        "分别保存各工况的能谱，沿用同一能量刻度。",
        "从磁感应强度和弯转半径换算动量，用谱峰重心和入口窗能损估计动能，比较经典与相对论关系。",
    ),
    components=(
        Component("source", "source", "源座", "源座可留空，也可装入 β 源或直接对准探测器的 γ 能量刻度参考源。",
                  ("source_mode",), illustration="source"),
        Component("magnet", "sample", "磁谱仪偏转腔", "磁感应强度和弯转半径决定 β 电子束的选定动量。",
                  ("magnetic_field_mt", "bend_radius_cm"), illustration="foil"),
        Component("detector", "detector", "能量探测器", "探测器把敏感区内沉积的能量转换成幅度脉冲。",
                  illustration="silicon", output=DETECTOR_OUTPUT),
        Component("mca", "instrument", "多道谱仪", "多道谱仪累计各道脉冲计数，支持选峰和两点能量刻度。",
                  device="mca", illustration="mca"),
    ),
    connections=(
        Connection("source", "magnet", "particle", "入射 β 电子"),
        Connection("magnet", "detector", "particle", "选动量电子束"),
        Connection("detector", "mca", "signal", "能量幅度脉冲"),
    ),
    outputs=(SignalOutput(DETECTOR_OUTPUT, "能量探测器幅度输出", channels=CHANNELS, response=RESPONSE),),
    particle_flow=particle_flow,
    public_flow_fields=("kind", "source_mode", "magnetic_field_mt", "bend_radius_cm", "path"),
)
