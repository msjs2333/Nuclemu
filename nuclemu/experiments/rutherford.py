"""Single Coulomb scattering of a collimated alpha beam by a thin foil."""

from math import cos, pi, radians, sin, sqrt, tau
from random import Random

from nuclemu.core import Component, Connection, Device, Experiment, Parameter, Settings, SignalOutput
from nuclemu.physics import poisson


DETECTOR_OUTPUT = "rutherford_detector"
# This text is part of the saved detector response contract.
RESPONSE = (
    "5.486 MeV 准直 α 束薄靶单次卢瑟福散射有效模型（v1）；采用 2.0° 圆孔等立体角"
    "有限接收角积分（有效角区 10°–45°）与含低本底泊松取样，不模拟多次散射与死时间。"
)

_MIN_ANGLE_DEG = 10
_MAX_ANGLE_DEG = 45
_APERTURE_HEIGHT = 1 - cos(radians(2.0))
_BACKGROUND_CPS = 0.2
_BEAM_CPS = 5.0e6
_FOIL_THICKNESS_CM = 1.0e-4
_AVOGADRO = 6.02214076e23
# Cross-section prefactor for Z = 1, converted from fm² to cm².
_CROSS_SECTION_CM2 = (2 * 1.4399645 / (4 * 5.486)) ** 2 * 1.0e-26
# Symbol, atomic number, mass density (g/cm³), molar mass (g/mol).
_FOILS = {1: ("Au", 79, 19.32, 196.96657), 2: ("Al", 13, 2.70, 26.98154)}
_RATE_FACTORS = {
    target: _BEAM_CPS * (density / molar_mass * _AVOGADRO * _FOIL_THICKNESS_CM)
    * (tau * _APERTURE_HEIGHT) * _CROSS_SECTION_CM2 * atomic_number**2
    for target, (_, atomic_number, density, molar_mass) in _FOILS.items()
}


def _aperture_average(angle_deg: int) -> float:
    # dΩ = -d(cos ρ) dφ, so each midpoint has the same solid-angle weight.
    theta = radians(angle_deg)
    cos_theta, sin_theta = cos(theta), sin(theta)
    nr, nphi = 20, 48
    azimuths = [cos(tau * (i + 0.5) / nphi) for i in range(nphi)]
    total = 0.0
    for i in range(nr):
        cos_rho = 1 - _APERTURE_HEIGHT * (i + 0.5) / nr
        center = cos_theta * cos_rho
        offset = sin_theta * sqrt(1 - cos_rho**2)
        for cos_phi in azimuths:
            cos_scatter = center + offset * cos_phi
            total += 4 / (1 - cos_scatter)**2  # sin⁻⁴(θ/2)
    return total / (nr * nphi)


_APERTURE_AVERAGES = {
    angle: _aperture_average(angle) for angle in range(_MIN_ANGLE_DEG, _MAX_ANGLE_DEG + 1)
}


def aperture_average(angle_deg: int) -> float:
    """Return the cached solid-angle average of sin⁻⁴(θ/2) at a nominal angle."""
    return _APERTURE_AVERAGES[angle_deg]


def expected_rate(settings: Settings) -> float:
    """Return the mean detector rate in s⁻¹, including background."""
    target = settings["target"]
    if settings["source_present"] == 0 or target == 0:
        return _BACKGROUND_CPS
    return _BACKGROUND_CPS + _RATE_FACTORS[target] * aperture_average(settings["scattering_angle_deg"])


def sample_counts(settings: Settings, start_s: float, end_s: float, rng: Random) -> dict[str, tuple[int, ...]]:
    return {DETECTOR_OUTPUT: (poisson(expected_rate(settings) * (end_s - start_s), rng),)}


def particle_flow(settings: Settings) -> dict:
    """Report the setup geometry and whether the beam encounters a foil."""
    foil = _FOILS.get(settings["target"])
    return {
        "scattering_angle_deg": settings["scattering_angle_deg"],
        "target": foil[0] if foil else None,
        "scattering": bool(settings["source_present"] and foil),
    }


EXPERIMENT = Experiment(
    id="rutherford",
    title="卢瑟福散射",
    description="测量准直 α 束经薄金箔或铝箔散射的计数角分布，考察圆孔接收角与靶材对净计数率的影响。",
    question="移动探测器或更换靶材时，散射净计数率怎样变化？",
    short_code="RUTH",
    parameters=(
        Parameter("source_present", "源座", "", 0, 0, 1, integer=True,
                  options=((0, "空源座"), (1, "Am-241 准直 α 源"))),
        Parameter("target", "靶材", "", 0, 0, 2, integer=True,
                  options=((0, "无靶"), (1, "金箔（Au，1.0 µm）"), (2, "铝箔（Al，1.0 µm）"))),
        Parameter("scattering_angle_deg", "散射角", "°", 15, _MIN_ANGLE_DEG, _MAX_ANGLE_DEG, integer=True),
    ),
    devices=(Device("counter", "counter", "散射计数器", channels=1,
                    background_conditions={"source_present": 0}, input=DETECTOR_OUTPUT),),
    outputs=(SignalOutput(DETECTOR_OUTPUT, "可旋转硅探测器脉冲输出", response=RESPONSE),),
    model=sample_counts,
    particle_flow=particle_flow,
    public_flow_fields=("scattering_angle_deg", "target", "scattering"),
    components=(
        Component("source", "source", "准直 α 源座", "固定准直 α 源，也可留空以测量本底。",
                  ("source_present",), illustration="source"),
        Component("target", "sample", "散射靶架", "放置金箔或铝箔，也可留空测量无靶工况。",
                  ("target",), illustration="foil"),
        Component("detector", "detector", "可旋转硅探测器", "通过圆孔接收标称散射角附近的粒子并输出计数脉冲。",
                  ("scattering_angle_deg",), illustration="silicon", output=DETECTOR_OUTPUT),
        Component("counter", "instrument", "散射计数器", "记录统计窗内的计数与实际曝光。",
                  device="counter", illustration="counter"),
    ),
    connections=(
        Connection("source", "target", "particle", "准直 α 粒子束"),
        Connection("target", "detector", "particle", "散射 α 粒子"),
        Connection("detector", "counter", "signal", "计数脉冲"),
    ),
    guide=(
        "保持空源座，开启探测器输出，采集并保存本底计数与实际曝光。",
        "装入准直 α 源及金箔，改变散射角并保存各角度计数；换角前暂停、保存并清空计数器。",
        "使用导出数据扣除本底，检验角分布；换装铝箔，比较同角度下两种靶材的净计数率。",
    ),
)
