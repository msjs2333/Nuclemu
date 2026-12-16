"""Mo tube and reference X-ray spectra with narrow-beam foil attenuation."""

from bisect import bisect_right
from dataclasses import dataclass
from math import erfc, exp, fsum, log, sqrt
from operator import itemgetter
from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, Settings, SignalOutput
from nuclemu.physics import poisson


CHANNELS = 1024
KEV_PER_CHANNEL = 0.04
SPECTRUM_OUTPUT = "xsa_spectrum"
SPECTRUM_RESPONSE = (
    "Si-PIN X 射线能谱有效模型（v1）；35 kV Mo 靶（Mo Kα 17.444 keV、Mo Kβ 19.608 keV 与滤波轫致辐射连续谱）、"
    "Al/Cu/Zr 窄束指数衰减（基于 NIST SRD 126 节点对数插值，含 Cu/Zr K 吸收边）与高斯能量展宽，"
    "不模拟脉冲堆积、逃逸峰、康普顿散射与荧光再发射。"
)

_EMPTY, _MO, _REFERENCE = range(3)
_AL, _CU, _ZR = range(3)
_MO_LINES = ((17.444, 180.0), (19.608, 36.0))
_REFERENCE_ENERGIES_KEV = (5.895, 13.946, 26.345)
_REFERENCE_RATE_HZ = 50.0
_BACKGROUND_RATE_PER_CHANNEL_HZ = 2.56 / CHANNELS
_CHANNEL_CENTERS_KEV = tuple((channel + 0.5) * KEV_PER_CHANNEL for channel in range(CHANNELS))
_CHANNEL_EDGES_KEV = tuple(channel * KEV_PER_CHANNEL for channel in range(CHANNELS + 1))
_TUBE_ENDPOINT_KEV = 35.0
_CONTINUUM_RATE_HZ = 240.0


@dataclass(frozen=True)
class _Foil:
    symbol: str
    density_g_cm3: float
    thickness_um: int
    attenuation_table: tuple[tuple[float, float], ...]

    def areal_density(self, count: int) -> float:
        return self.density_g_cm3 * (count * self.thickness_um / 10_000)


# Selected NIST SRD 126 nodes (keV, cm²/g). At a K edge, the first
# row is the limit from below, and the second row applies at the edge.
_FOILS = (
    _Foil("Al", 2.6989, 250, (
        (5.0, 193.4), (8.0, 50.33), (10.0, 26.23), (15.0, 7.955),
        (20.0, 3.441), (30.0, 1.128), (40.0, 0.5685),
    )),
    _Foil("Cu", 8.960, 20, (
        (5.0, 189.9), (8.0, 52.55), (8.9789, 38.29), (8.9789, 278.4),
        (10.0, 215.9), (15.0, 74.05), (20.0, 33.79), (30.0, 10.92), (40.0, 4.862),
    )),
    _Foil("Zr", 6.506, 25, (
        (5.0, 475.5), (8.0, 135.6), (10.0, 74.17), (15.0, 24.63),
        (17.9976, 15.01), (17.9976, 94.70), (20.0, 72.37), (30.0, 24.85), (40.0, 11.39),
    )),
)


def mass_attenuation(material: int, energy_kev: float) -> float:
    """Return the log-log interpolated mass attenuation coefficient in cm²/g."""
    table = _FOILS[material].attenuation_table
    # Right insertion skips the lower branch at a repeated energy.
    index = bisect_right(table, energy_kev, key=itemgetter(0))
    if index == 0:
        return table[0][1]
    if index == len(table):
        return table[-1][1]
    low_energy, low_mu = table[index - 1]
    high_energy, high_mu = table[index]
    fraction = log(energy_kev / low_energy) / log(high_energy / low_energy)
    return low_mu * (high_mu / low_mu) ** fraction


def _line_profile(energy_kev: float) -> tuple[float, ...]:
    """Integrate the Gaussian response over each channel's energy interval."""
    sigma = sqrt(0.060**2 + 0.00046 * energy_kev)
    scale = sqrt(2) * sigma
    edges = tuple((edge - energy_kev) / scale for edge in _CHANNEL_EDGES_KEV)
    return tuple(
        0.5 * (erfc(-upper) - erfc(-lower)) if upper < 0 else 0.5 * (erfc(lower) - erfc(upper))
        for lower, upper in zip(edges, edges[1:])
    )


def _continuum_rates() -> tuple[float, ...]:
    weights = tuple(
        (_TUBE_ENDPOINT_KEV - energy) / energy * exp(-(7.5 / energy)**3)
        if 4.0 <= energy < _TUBE_ENDPOINT_KEV else 0.0
        for energy in _CHANNEL_CENTERS_KEV
    )
    scale = _CONTINUUM_RATE_HZ / fsum(weights)
    return tuple(scale * weight for weight in weights)


_MO_PROFILES = tuple((energy, rate, _line_profile(energy)) for energy, rate in _MO_LINES)
_MO_CONTINUUM = _continuum_rates()
_REFERENCE_RATES = tuple(
    _BACKGROUND_RATE_PER_CHANNEL_HZ + _REFERENCE_RATE_HZ * sum(probabilities)
    for probabilities in zip(*map(_line_profile, _REFERENCE_ENERGIES_KEV))
)
_BACKGROUND_RATES = (_BACKGROUND_RATE_PER_CHANNEL_HZ,) * CHANNELS


def expected_rates(settings: Settings) -> tuple[float, ...]:
    """Return the uncalibrated mean spectrum in counts per second per channel."""
    mode = settings["source_mode"]
    if mode == _EMPTY:
        return _BACKGROUND_RATES
    if mode == _REFERENCE:
        return _REFERENCE_RATES

    material = settings["absorber_material"]
    areal_density = _FOILS[material].areal_density(settings["foil_count"])
    rates = list(_BACKGROUND_RATES)
    for channel, (energy, continuum) in enumerate(zip(_CHANNEL_CENTERS_KEV, _MO_CONTINUUM)):
        if continuum:
            rates[channel] += continuum * exp(-mass_attenuation(material, energy) * areal_density)
    for energy, rate, profile in _MO_PROFILES:
        peak_rate = rate * exp(-mass_attenuation(material, energy) * areal_density)
        for channel, probability in enumerate(profile):
            rates[channel] += peak_rate * probability
    return tuple(rates)


def measure(settings: Settings, start_s: float, end_s: float, rng: Random) -> dict[str, tuple[int, ...]]:
    """Draw one independent Poisson count for each channel of the exposure."""
    exposure = end_s - start_s
    return {SPECTRUM_OUTPUT: tuple(poisson(rate * exposure, rng) for rate in expected_rates(settings))}


def particle_flow(settings: Settings) -> dict:
    """Describe the public source path and the selected foil stack."""
    path = {
        _EMPTY: [],
        _MO: ["source", "absorber", "detector"],
        _REFERENCE: ["source", "detector"],
    }[settings["source_mode"]]
    foil = _FOILS[settings["absorber_material"]]
    count = settings["foil_count"]
    return dict(kind="xray", path=path, material=foil.symbol,
                thickness_um=count * foil.thickness_um, areal_density_g_cm2=foil.areal_density(count))


EXPERIMENT = Experiment(
    id="xray",
    short_code="XSA",
    title="X 射线能谱与衰减",
    description="用硅 PIN 探测器测量 Mo 靶 X 射线能谱，研究铝、铜和锆箔对 X 射线的窄束衰减。",
    question="同一片锆箔对 Mo Kα 和 Mo Kβ 的透射率有何差异？怎样从能谱上判断？",
    parameters=(
        Parameter("source_mode", "源座", "", _EMPTY, _EMPTY, _REFERENCE, integer=True,
                  options=((_EMPTY, "空源座"), (_MO, "Mo 靶 X 射线源（35 kV）"),
                           (_REFERENCE, "X 射线刻度参考源"))),
        Parameter("absorber_material", "吸收材料", "", _AL, _AL, _ZR, integer=True,
                  options=((_AL, "铝箔 Al · 250 µm/片"), (_CU, "铜箔 Cu · 20 µm/片"),
                           (_ZR, "锆箔 Zr · 25 µm/片"))),
        Parameter("foil_count", "吸收片数", "片", 0, 0, 8, integer=True),
    ),
    devices=(Device("mca", "spectrum", "多道谱仪", channels=CHANNELS, input=SPECTRUM_OUTPUT,
                    axis=Axis("energy", "keV"), calibration_parameters=()),),
    model=measure,
    guide=(
        "装入 X 射线刻度参考源，开启探测器输出并采谱。用 5.895 keV 和 26.345 keV 两峰的重心建立两点刻度，"
        "用 13.946 keV 峰独立检验。",
        "保持同一刻度，换上 Mo 靶 X 射线源，片数设为 0。辨认 Mo Kα、Mo Kβ、连续谱和高能截止端。"
        "再采集空源座本底谱。",
        "改变吸收片材料和片数，导出各工况的道谱。用固定峰区及两侧连续本底带估算净峰计数率，"
        "拟合铝箔和铜箔的衰减曲线，比较锆箔对 Mo Kα 和 Mo Kβ 的透射率。",
    ),
    components=(
        Component("source", "source", "X 射线源座", "可留空，也可装入 Mo 靶 X 射线源或刻度参考源。",
                  ("source_mode",), illustration="source"),
        Component("absorber", "sample", "金属吸收片架", "可选择铝箔、铜箔或锆箔及片数。刻度时让开直达光路。",
                  ("absorber_material", "foil_count"), illustration="foil"),
        Component("detector", "detector", "硅 PIN X 射线探测器", "将入射 X 射线转换为幅度脉冲。",
                  output=SPECTRUM_OUTPUT, illustration="silicon"),
        Component("mca", "instrument", "多道谱仪", "分道累计探测器信号，并支持选区和能量刻度。",
                  device="mca", illustration="mca"),
    ),
    connections=(
        Connection("source", "absorber", "particle", "入射 X 射线"),
        Connection("absorber", "detector", "particle", "透射 X 射线"),
        Connection("detector", "mca", "signal", "脉冲幅度信号"),
    ),
    outputs=(SignalOutput(SPECTRUM_OUTPUT, "硅 PIN X 射线探测器多道输出", channels=CHANNELS,
                          response=SPECTRUM_RESPONSE),),
    particle_flow=particle_flow,
    public_flow_fields=("kind", "path", "material", "thickness_um", "areal_density_g_cm2"),
)
