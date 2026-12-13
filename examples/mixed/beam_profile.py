"""A deterministic pulser for practising independent gates in a mixed chassis."""

from math import floor

from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, SignalOutput


def measure(settings, start, end, rng):
    # Count pulses by their absolute index, independent of polling frequency.
    pulses = floor(end * 12) - floor(start * 12)
    profile = [0] * 101
    profile[50 + settings["offset"]] = pulses
    return {"position": profile, "monitor": (pulses,)}


EXPERIMENT = Experiment(
    "profile-lab", "束斑位置与脉冲计数", "分道读出与计数器并行观察同一列校准脉冲。",
    (Parameter("offset", "束斑偏移", "道", 0, -40, 40, integer=True),),
    (Device("profile", "spectrum", "位置谱仪", 101, input="position", axis=Axis("displacement", "µm")),
     Device("total", "counter", "监视计数器", input="monitor")),
    measure,
    question="两台仪器开门时间不同时，总计数如何变化？",
    guide=("先打开脉冲输出，分别启动位置谱仪和监视计数器。", "移动束斑，比较不同位置上的道谱。"),
    outputs=(SignalOutput("position", "位置脉冲", 101, response="profile-bin-50-v1"),
             SignalOutput("monitor", "计数脉冲", response="pulser-12-per-second-v1")),
    components=(Component("pulser", "generator", "脉冲输出", outputs=("position", "monitor")),
                Component("rack", "readout", "读出机箱", devices=("profile", "total"))),
    connections=(Connection("pulser", "rack", "signal", "位置与计数脉冲"),),
)
