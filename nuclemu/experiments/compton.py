"""Single-scatter gamma spectrum and NaI(Tl) teaching response."""

from bisect import bisect_right
from collections.abc import Mapping
from math import cos, exp, expm1, floor, radians, sin, sqrt
from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, SignalOutput
from nuclemu.physics import poisson


CHANNELS = 1024
MEV_PER_CHANNEL = 0.001
DETECTOR_OUTPUT = "compton_detector"
RESPONSE = (
    "0.6617 MeV 单次康普顿散射 Klein-Nishina 有效模型（v1）；含 0.001 MeV/道量化、"
    "√E 标度高斯分辨、全能峰相对效率曲线与平滑连续本底，不模拟死时间与多次散射。"
)
INCIDENT_MEV = 0.6617
REFERENCE_MEV = (0.1221, 0.5110, INCIDENT_MEV)
_ELECTRON_REST_MEV = 0.5110
_RADIUS_SQUARED_MB = 79.408
_PEAK_RATE_SCALE = 2.0
_REFERENCE_RATE_HZ = 30.0
_SIGMA_AT_INCIDENT_MEV = 0.018
_AMBIENT_RATE_HZ = 6.0
_LEAKAGE_RATE_HZ = 2.0
_BACKGROUND_DECAY_CHANNELS = 350

_EMPTY, _SCATTERING, _REFERENCE = range(3)

# The normalized partial sums of the geometric channel weights.
_BACKGROUND_CDF = tuple(
    expm1(-(channel + 1) / _BACKGROUND_DECAY_CHANNELS)
    / expm1(-CHANNELS / _BACKGROUND_DECAY_CHANNELS)
    for channel in range(CHANNELS)
)


def scattered_energy(angle_deg: float) -> float:
    """Single-scattered photon energy in MeV at the given angle in degrees."""
    return INCIDENT_MEV / (
        1 + INCIDENT_MEV / _ELECTRON_REST_MEV * (1 - cos(radians(angle_deg)))
    )


def klein_nishina(angle_deg: float) -> float:
    """Unpolarized Klein–Nishina differential cross section in mb/sr."""
    ratio = scattered_energy(angle_deg) / INCIDENT_MEV
    return _RADIUS_SQUARED_MB / 2 * ratio**2 * (
        ratio + 1 / ratio - sin(radians(angle_deg))**2
    )


def peak_efficiency(energy_mev: float) -> float:
    """Relative full-energy peak efficiency for the teaching detector."""
    return 0.15 + 0.85 * exp(-2.1 * energy_mev)


def particle_flow(settings: Mapping[str, float]) -> dict:
    """Describe the active path through the schematic using validated settings."""
    mode = settings["source_mode"]
    target = bool(settings["target_present"])
    angle = settings["scattering_angle_deg"]
    energy = None
    if mode == _REFERENCE:
        path = ["source", "detector"]
    elif mode == _SCATTERING:
        # Even with the target removed, the incident path ends at its position.
        path = ["source", "target"]
        if target:
            path.append("detector")
            energy = scattered_energy(angle)
    else:
        path = []
    return dict(kind="compton", source_mode=mode, target_present=target,
                scattering_angle_deg=angle, path=path, scattered_energy_MeV=energy)


def measure(settings: Mapping[str, float], start_s: float, end_s: float, rng: Random):
    """Sample one physical exposure and return counts at the detector output."""
    exposure = end_s - start_s
    mode = settings["source_mode"]
    counts = [0] * CHANNELS
    background_rate = _AMBIENT_RATE_HZ
    peaks = ()
    if mode == _SCATTERING:
        background_rate += _LEAKAGE_RATE_HZ
        if settings["target_present"]:
            angle = settings["scattering_angle_deg"]
            energy = scattered_energy(angle)
            peaks = ((energy, _PEAK_RATE_SCALE * klein_nishina(angle) * peak_efficiency(energy)),)
    elif mode == _REFERENCE:
        peaks = tuple((energy, _REFERENCE_RATE_HZ) for energy in REFERENCE_MEV)

    for _ in range(poisson(background_rate * exposure, rng)):
        counts[bisect_right(_BACKGROUND_CDF, rng.random())] += 1
    for energy, rate in peaks:
        sigma = _SIGMA_AT_INCIDENT_MEV * sqrt(energy / INCIDENT_MEV)
        for _ in range(poisson(rate * exposure, rng)):
            pulse_mev = rng.gauss(energy, sigma)
            channel = floor(pulse_mev / MEV_PER_CHANNEL + 0.5)
            if pulse_mev > 0 and 0 <= channel < CHANNELS:
                counts[channel] += 1
    return {DETECTOR_OUTPUT: counts}


EXPERIMENT = Experiment(
    id="compton",
    short_code="COMP",
    title="康普顿散射",
    description="测量不同角度的散射 γ 能谱，检验散射光子能量和经探测效率修正的相对角产额。",
    parameters=(
        Parameter(
            "source_mode", "源座", "", _EMPTY, _EMPTY, _REFERENCE, integer=True,
            options=((_EMPTY, "空源座"), (_SCATTERING, "Cs-137 散射源"), (_REFERENCE, "γ 刻度参考源")),
        ),
        Parameter("target_present", "散射体", "", 0, 0, 1, integer=True,
                  options=((0, "无散射体"), (1, "铝散射柱"))),
        Parameter("scattering_angle_deg", "散射角", "°", 30, 20, 135, integer=True),
    ),
    devices=(Device("mca", "spectrum", "多道谱仪", channels=CHANNELS, input=DETECTOR_OUTPUT,
                    axis=Axis("energy", "MeV")),),
    model=measure,
    question="改变散射角时，散射 γ 光子的能量和相对角产额怎样变化？",
    guide=(
        "选用 γ 刻度参考源，打开探测器输出和多道谱仪采集。用 0.1221 MeV 与 0.6617 MeV "
        "两峰的实测重心建立两点刻度，再用 0.5110 MeV 峰检验刻度。",
        "切换到 Cs-137 散射源，在无散射体时记录本底。装入铝散射柱后逐角测量并保存能谱，"
        "沿用同一能量刻度读取散射峰重心。",
        "对每个散射峰，用相同道界分别取有靶和无靶计数，按各自曝光归一后相减，"
        "再用全能峰相对效率修正净计数率。",
    ),
    components=(
        Component("source", "source", "源座",
                  "源座可切换 Cs-137 散射源和直接对准探测器的 γ 刻度参考源，也可留空。",
                  ("source_mode",), illustration="source"),
        Component("target", "sample", "散射体",
                  "铝散射柱提供散射电子。移除散射柱可记录同一源工况下的无靶本底。",
                  ("target_present",), illustration="foil"),
        Component("detector", "detector", "NaI(Tl) 探测器",
                  "探测器将 γ 光子沉积的能量转换为幅度脉冲。散射测量时可调节探测方向。",
                  ("scattering_angle_deg",), illustration="silicon", output=DETECTOR_OUTPUT),
        Component("mca", "instrument", "多道谱仪",
                  "多道谱仪按脉冲幅度累计各道计数，可选择峰区读取重心并建立能量刻度。",
                  device="mca", illustration="mca"),
    ),
    connections=(
        Connection("source", "target", "particle", "入射 γ 光子"),
        Connection("target", "detector", "particle", "散射 γ 光子"),
        Connection("detector", "mca", "signal", "幅度脉冲"),
    ),
    outputs=(SignalOutput(DETECTOR_OUTPUT, "NaI(Tl) 探测器幅度输出", channels=CHANNELS,
                          response=RESPONSE),),
    particle_flow=particle_flow,
)
