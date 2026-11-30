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
    description="在固定装置下重复测量放射性计数，分别在空源低计数区与有源高计数区绘制频数分布、"
                "检验样本均值与方差的泊松关系，并研究曝光窗长对单窗相对涨落的影响。",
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
        Component("source", "source", "源座", "源座固定参考源与探测器的相对位置。"
                  "空源座用于测量环境本底与低计数分布，装入参考源后读数同时包含源信号与环境本底。",
                  ("source_present",), illustration="source"),
        Component("detector", "detector", "探测器", "固定几何与探测效率的脉冲辐射探测器（理想化无死时间模型），"
                  "将探测到的辐射转换为计数信号。输出开关控制送往计数器的信号，采集门和曝光由计数器控制。",
                  output=DETECTOR_OUTPUT, outputs=(DETECTOR_OUTPUT, DETECTOR_OUTPUT_B),
                  illustration="beta-probe"),
        Component("counter", "instrument", "计数器", "按实际曝光累计整数计数。"
                  "A、B 为同一工况下的双通道并行独立重复观测，可分别设置窗长，整机共同启停和保存。",
                  device="counter", devices=("counter", "counter_b"), illustration="counter"),
    ),
    connections=(
        Connection("source", "detector", "particle", "辐射"),
        Connection("detector", "counter", "signal", "计数信号"),
    ),
    guide=(
        "保持空源座，开启探测器输出，设 A 为 1 s、B 为 5 s 连续采集约 60–100 s 并保存，既测本底也获得低计数区样本。",
        "清空后放入参考源，保持 A=1 s、B=5 s 连续采集（建议至少 30–60 个 B 窗完整窗），导出数据检验样本均值、方差与离散指数。",
        "低计数窗按单个整数绘制频数柱状图，高计数 B 窗按等宽区间分箱绘直方图，并比较 1 s 与 5 s 单窗相对涨落。",
        "暂停或保存时可保留部分窗，按实际曝光辨认；统计等长样本时仅选取工况一致的完整窗。",
    ),
)
