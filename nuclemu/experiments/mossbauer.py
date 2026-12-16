"""Phase-resolved transmission counts for the Mössbauer spectroscopy lab."""

from random import Random

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, Settings, SignalOutput
from nuclemu.physics import poisson


CHANNELS = 512
SPECTRUM_OUTPUT = "moss_spectrum"
# This text is part of the saved detector response contract.
RESPONSE = (
    "Co-57(Rh) 14.4 keV 穆斯堡尔透射多道定标有效模型（v1）；"
    "512 道等加速度单程/往返相位扫描、换向与源位移非均匀驻留基线、"
    "薄吸收体洛伦兹共振透射谷（α-Fe、SS-310、SNP、α-Fe₂O₃）与平滑本底，"
    "不模拟厚吸收体饱和展宽、余弦展宽与探测器死时间。"
)

_EMPTY_SOURCE, _CO57 = range(2)
_SINGLE_PASS, _ROUND_TRIP = range(2)
_BACKGROUND_PER_CHANNEL = 102.4 / CHANNELS
_SOURCE_PER_CHANNEL = 25600.0 / CHANNELS

# Nonresonant transmission, FWHM (mm/s), and (velocity, depth) pairs.
_ABSORBERS = (
    (1.00, 0.0, ()),
    (0.88, 0.28, ((-5.312, 0.18), (-3.076, 0.12), (-0.840, 0.06),
                  (0.840, 0.06), (3.076, 0.12), (5.312, 0.18))),
    (0.88, 0.34, ((-0.090, 0.20),)),
    (0.90, 0.28, ((-1.1095, 0.15), (0.5955, 0.15))),
    (0.86, 0.30, ((-8.052, 0.16), (-4.349, 0.11), (-0.846, 0.055),
                  (1.786, 0.055), (5.289, 0.11), (8.592, 0.16))),
)


def _scan(drive_mode: int) -> tuple[tuple[float, ...], tuple[float, ...]]:
    """Return signed velocity fractions and normalized dwell weights by channel."""
    # Approaching is positive. Integrating the rising velocity gives a
    # displacement away from the detector on the first leg and toward it
    # on the second, relative to their common endpoint position.
    legs = ((1, 0),) if drive_mode == _SINGLE_PASS else ((1, -1), (-1, 1))
    leg_channels = CHANNELS // len(legs)
    leg_channels_squared = leg_channels**2
    velocity_fractions = []
    raw_weights = []
    for direction, geometry_sign in legs:
        for channel in range(leg_channels):
            centered_phase = 2 * channel + 1 - leg_channels
            velocity_fractions.append(direction * centered_phase / leg_channels)
            phase_squared = centered_phase**2
            # Scale 1 + 0.08*x² + sign*0.04*(1-x²) by 25*leg_channels²
            # so the common denominator cancels before rounding the weights.
            raw_weights.append(25 * leg_channels_squared + 2 * phase_squared
                               + geometry_sign * (leg_channels_squared - phase_squared))
    total = sum(raw_weights)
    return tuple(velocity_fractions), tuple(CHANNELS * weight / total for weight in raw_weights)


_SCANS = (_scan(_SINGLE_PASS), _scan(_ROUND_TRIP))


def _expected_rates(settings: Settings) -> tuple[float, ...]:
    if settings["source_mode"] == _EMPTY_SOURCE:
        return (_BACKGROUND_PER_CHANNEL,) * CHANNELS
    velocity_fractions, weights = _SCANS[settings["drive_mode"]]
    vmax = settings["velocity_max_mm_s"]
    transmission, width, lines = _ABSORBERS[settings["absorber"]]
    half_width_squared = (width / 2)**2
    source_rate = _SOURCE_PER_CHANNEL * transmission
    rates = []
    for fraction, weight in zip(velocity_fractions, weights):
        velocity = vmax * fraction
        resonant_loss = sum(
            depth * half_width_squared / ((velocity - line_velocity)**2 + half_width_squared)
            for line_velocity, depth in lines
        )
        rates.append(_BACKGROUND_PER_CHANNEL + source_rate * weight * (1 - resonant_loss))
    return tuple(rates)


def measure(settings: Settings, start_s: float, end_s: float, rng: Random) -> dict[str, tuple[int, ...]]:
    """Draw independent Poisson counts for one exposure in phase-channel order."""
    exposure = end_s - start_s
    return {SPECTRUM_OUTPUT: tuple(poisson(rate * exposure, rng) for rate in _expected_rates(settings))}


def particle_flow(settings: Settings) -> dict:
    """Describe the nominal apparatus path and public controls."""
    path = ["source", "absorber", "detector"] if settings["source_mode"] == _CO57 else []
    return dict(kind="mossbauer", path=path, absorber=settings["absorber"],
                velocity_max_mm_s=settings["velocity_max_mm_s"], drive_mode=settings["drive_mode"])


EXPERIMENT = Experiment(
    id="mossbauer",
    short_code="MOSS",
    title="穆斯堡尔透射谱",
    description="测量不同铁基吸收体的穆斯堡尔透射谱，用金属铁箔建立速度刻度并分析超精细相互作用。",
    question="改变源的轴向速度时，各吸收体的透射谷位置如何反映超精细相互作用？",
    parameters=(
        Parameter("source_mode", "源座", "", _EMPTY_SOURCE, _EMPTY_SOURCE, _CO57, integer=True,
                  options=((_EMPTY_SOURCE, "空源座"), (_CO57, "Co-57(Rh) 穆斯堡尔源"))),
        Parameter("velocity_max_mm_s", "最大驱动速度", "mm/s", 8.0, 2.0, 12.0),
        Parameter("drive_mode", "驱动模式", "", _SINGLE_PASS, _SINGLE_PASS, _ROUND_TRIP, integer=True,
                  options=((_SINGLE_PASS, "单程等加速度"), (_ROUND_TRIP, "往返等加速度"))),
        Parameter("absorber", "吸收体", "", 0, 0, 4, integer=True,
                  options=((0, "空吸收体"), (1, "α-Fe 金属铁箔"), (2, "310 不锈钢箔"),
                           (3, "亚硝基铁氰化钠 SNP"), (4, "α-Fe₂O₃ 赤铁矿"))),
    ),
    devices=(
        Device("mca", "spectrum", "多道定标器", channels=CHANNELS, input=SPECTRUM_OUTPUT,
               axis=Axis("velocity", "mm/s"), calibration_parameters=("velocity_max_mm_s", "drive_mode")),
    ),
    model=measure,
    guide=(
        "装入 Co-57(Rh) 源，开启探测器输出，用默认单程驱动分别采集空吸收体和 α-Fe 金属铁箔的透射谱。",
        "按空吸收体谱归一并在导出数据中拟合吸收谷。用 α-Fe 的两条外线做速度刻度，用内线检验。",
        "改变最大驱动速度与扫描方向，比较道谱及刻度的适用条件。用同工况的空吸收体谱归一各样品的透射谱。",
    ),
    components=(
        Component("source", "source", "速度驱动源座", "沿光轴驱动穆斯堡尔源以扫描多普勒速度。",
                  ("source_mode", "velocity_max_mm_s", "drive_mode"), illustration="source"),
        Component("absorber", "sample", "吸收体支架", "可留空作参考，也可装入待测铁基吸收体。",
                  ("absorber",), illustration="foil"),
        Component("detector", "detector", "14.4 keV 比例计数器", "将透射 γ 射线转为计数脉冲。",
                  output=SPECTRUM_OUTPUT, illustration="silicon"),
        Component("mca", "instrument", "多道定标器", "按驱动相位累计计数，支持选区与两点速度刻度。",
                  device="mca", illustration="mca"),
    ),
    connections=(
        Connection("source", "absorber", "particle", "多普勒调制 γ 射线"),
        Connection("absorber", "detector", "particle", "透射 γ 射线"),
        Connection("detector", "mca", "signal", "单道选能计数脉冲"),
    ),
    outputs=(SignalOutput(SPECTRUM_OUTPUT, "穆斯堡尔透射多道定标输出", channels=CHANNELS, response=RESPONSE),),
    particle_flow=particle_flow,
    public_flow_fields=("kind", "path", "absorber", "velocity_max_mm_s", "drive_mode"),
)
