"""Radioactive counting statistics at fixed geometry and detector efficiency."""

from collections.abc import Mapping
from random import Random

from nuclemu.core import Component, Connection, Device, Experiment, Parameter, SignalOutput
from nuclemu.physics import poisson


DETECTOR_OUTPUT = "counting_detector"
DETECTOR_OUTPUT_B = "counting_detector_b"
BACKGROUND_CPS = 1.0
REFERENCE_SIGNAL_CPS = 20.0


def expected_rate(settings: Mapping[str, int | float]) -> float:
    """Effective detector count rate in s⁻¹ before gating the output."""
    return BACKGROUND_CPS + settings["source_present"] * REFERENCE_SIGNAL_CPS


def sample_counts(
    settings: Mapping[str, int | float], start_s: float, end_s: float, rng: Random
) -> dict[str, tuple[int, ...]]:
    mean = expected_rate(settings) * (end_s - start_s)
    return {
        DETECTOR_OUTPUT: (poisson(mean, rng),),
        DETECTOR_OUTPUT_B: (poisson(mean, rng),),
    }


RESPONSE = (
    "采用固定几何与探测效率，忽略死时间；有效计数率包含环境本底，"
    "按实际曝光区间进行泊松取样。"
)

EXPERIMENT = Experiment(
    id="counting",
    title="放射性计数统计",
    description="在固定装置下重复测量放射性计数，比较等长曝光窗的计数分布、样本均值和方差，"
                "并研究窗长怎样影响计数率的相对涨落。",
    question="改变曝光窗长，计数率的相对涨落怎样变化？",
    short_code="RCS",
    parameters=(
        Parameter("source_present", "源座", "", 0, 0, 1, integer=True,
                  options=((0, "空源座"), (1, "参考源"))),
    ),
    devices=(
        Device("counter", "counter", "窗 A", background_conditions={"source_present": 0},
               input=DETECTOR_OUTPUT),
        Device("counter_b", "counter", "窗 B", background_conditions={"source_present": 0},
               input=DETECTOR_OUTPUT_B),
    ),
    outputs=(
        SignalOutput(DETECTOR_OUTPUT, "重复观测 A", response=RESPONSE + "独立重复观测 A。"),
        SignalOutput(DETECTOR_OUTPUT_B, "重复观测 B", response=RESPONSE + "独立重复观测 B。"),
    ),
    model=sample_counts,
    components=(
        Component("source", "source", "源座", "源座保持参考源与探测器的相对位置。"
                  "空源座用于测量环境本底，装入参考源后读数同时包含源信号和本底。",
                  ("source_present",), illustration="source"),
        Component("detector", "detector", "探测器", "将探测到的辐射转换为计数信号。"
                  "输出开关控制送往计数器的信号，采集门和曝光由计数器控制。",
                  output=DETECTOR_OUTPUT, outputs=(DETECTOR_OUTPUT, DETECTOR_OUTPUT_B),
                  illustration="beta-probe"),
        Component("counter", "instrument", "计数器", "按实际曝光累计整数计数。"
                  "A、B 是同工况的两组独立虚拟重复观测，分别设置窗长，整机共同启停和保存。",
                  device="counter", devices=("counter", "counter_b"), illustration="counter"),
    ),
    connections=(
        Connection("source", "detector", "particle", "辐射"),
        Connection("detector", "counter", "signal", "计数信号"),
    ),
    guide=(
        "保持空源座，开启探测器输出，采集并保存一组环境本底。",
        "放入参考源，保持工况固定，采集并导出同一窗的多条等长完整记录，比较样本均值与方差。",
        "可把 A 设为 1 s、B 设为 5 s，同时取两组独立观测，比较计数率的相对涨落。",
        "暂停或保存时可保留部分窗，按实际曝光辨认；比较等长样本时选取工况一致的完整窗。",
    ),
)
