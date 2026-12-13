# α 粒子在铝箔中的能量损失 · 技术参考

操作与空表见[学生用书](../student/alpha.md)，课堂安排与教学要点见[教师用书](../teacher/alpha.md)，[本册目录](README.md)连接公共接口。本页连接课程实现和复验依据，详细常数与接口不另复制一套。

| 维护任务 | 权威内容 |
|---|---|
| 参数、设备绑定与信号输出 | [器材与接口](alpha-equipment.md)；[`experiments/alpha.py`](../../nuclemu/experiments/alpha.py)。 |
| ASTAR、单位、插值、电子学响应及公开资料 | [模型参考 α 节](model-reference.md#alpha)。 |
| 原始谱、ROI、峰心、两点刻度 | [`examples.alpha_equipment`](../../examples/alpha_equipment.py)与下文[固定种子复验示范表](#固定种子复验示范表)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |

## 课程边界与数据流

源座使用 `source_present`；箔架使用 `foil_spec_um`、`foil_count`。总厚度先以 µm 相乘，再除以 1000 转为材料接口的 mm。允许规格 1、2 µm/片，片数 0–40；最大厚度使用射程截止，不向表外能量外推。

硅探测器组件绑定输出 `alpha_detector`，谱仪组件绑定设备 `mca`，设备输入连接该输出。新实验默认空源，已有文件保留源末态。探测输出和谱仪门独立；关闭输出只使新增计数为零，不清除已有计数，开门曝光继续。空源、空箔、输出关闭及未采集不能互相替代。本课不含本底，空谱不能证明真实装置本底为零。

模型在所列 0–6 MeV 范围内使用纯铝 CSDA 质量射程表（g/cm²）和固定电子学响应。质量射程 `R_m(E)` 与质量阻止本领 `S_m(E)` 对应；模型不在运行时积分，而是先按入射能量插值取 `R_m`，减去铝箔面密度，再由剩余质量射程反插出射能量。忽略散射、能损涨落、空气/死层、死时间与本底；给定厚度确定是否停止，不据此模拟真实透射概率。

装置动画按当前器材状态作视觉示意，散开的源束和少量画面背景示意点与测量抽样完全分离。点数、运动、疏密及角度均不是模型输出的轨迹、能量或计数，不把背景示意点转为α本底输入；绘制与开关不得调用采样或推进曝光。

谱课按区间保存道谱，不为无关的先后关系保留每个脉冲。共同输入只采样一次，再分给开启的仪器。复现需要种子、设置与完整操作时间线；仅相同种子不足以保证不同采集流程逐道相同。

## 箔片设置

配置分别记录单片规格 `foil_spec_um` 与整数片数 `foil_count`。总厚度由两者相乘，工况批次验证成功后统一生效。

已保存记录保持截止曝光，后续采集不改写它。逐道核对使用已保存谱的 CSV/JSON 导出。缺失设备或未主动保存的谱不是零计数测量，也不能由模型补生成历史读数。

谱文件保留全部 1024 道（含零计数道），曝光单位为 s，设备物理轴为 `Axis("energy", "MeV")`。ROI 包含两端道号，重心为区内计数加权道址，空 ROI 无重心。Web 的 `state.roi_result` 保留本次主动计算时的谱、道界、截止曝光、刻度与读数。重开后从已保存原谱复算。刻度在 0–1023 道内换算，换箔仍可使用无箔谱建立的刻度。已保存谱使用其关联刻度，新采集使用本场当前刻度。普通保存与“保存并清空”应关联同一份适用刻度。[ROI 接口与复验](alpha-equipment.md#刻度归属与跨工况复验) · [原生坐标字段](exchange.md#原生物理坐标)

跨工况快照的累计道谱保留整体计数与曝光，分段之和应逐道等于整谱；重开后两种视角均可查看。查看参考谱、导入记录、载入刻度和恢复当前测量有各自范围，操作失败或取消不能改写原始值。[文件接口](exchange.md)

## 复验与交付边界

### 固定种子复验示范表

下表数据来自 [`examples.alpha_equipment`](../../examples/alpha_equipment.py)（种子 187，同一条 240 s 采集门内分别在 0、60、120、180 s 设置 1 µm/片的 0、5、15、30 片，各推进 60 s，读取四段原始工况谱）。两点刻度为 `E(c) = a + b c`，其中 `a = −0.0027799149 MeV`、`b = 0.0060030459 MeV/channel`：

| 无箔谱线 | 参考能量 / MeV | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV |
|---|---:|---|---:|---:|---:|
| 低能峰 | 5.155 | 845–874 | 1553 | 859.193818 | 5.155000 |
| 中间峰 | 5.486 | 900–929 | 1509 | 914.266402 | 5.485603 |
| 高能峰 | 5.805 | 952–982 | 1474 | 967.472185 | 5.805000 |

中间峰与参考值相差约 −0.000397 MeV。各厚度中间峰统计与能损复验结果（无箔、5 µm、15 µm 中间峰峰心标准不确定度分别为 `u_c = 0.052995、0.051005、0.052406` 道）：

| 总厚度 / µm | 面密度 / g·cm⁻² | 曝光 / s | 全谱计数 | 中间峰 ROI | 区内计数 | 峰心 / 道 | 能量 / MeV | 能损 / MeV |
|---:|---:|---:|---:|---|---:|---:|---:|---:|
| 0 | 0 | 60 | 4536 | 900–929 | 1509 | 914.266402 | 5.485603 | 0 |
| 5 | 0.00135 | 60 | 4569 | 764–794 | 1558 | 778.927471 | 4.673157 | 0.812446 |
| 15 | 0.00405 | 60 | 4449 | 434–464 | 1500 | 448.978667 | 2.692460 | 2.793144 |
| 30 | 0.00810 | 60 | 0 | 全道 0–1023 | 0 | — | — | — |

### 单一工况保存与填写复验

以下以两次独立清空后的60 s轮次采集无箔与5 µm谱，显式装源。种子187下中峰ROI分别取900–929、764–794道，峰心914.266402、778.927471道，按实测两点刻度得能损0.812446 MeV。两张谱各自曝光60 s，不能用整场120 s代填。

```python
from nuclemu.catalog import discover
from nuclemu.core import Session
from nuclemu.results import Calibration, roi_centroid
from nuclemu.exchange import (capture_session, cache_calibration, bind_calibration,
    save_package, load_package, export_item, load_item)

s = Session(discover()["alpha"], seed=187)
s.configure({"source_present": 1, "foil_spec_um": 1, "foil_count": 0})
s.set_output("alpha_detector", True)
s.start(60, device="mca")
s.advance(60)
reference = s.snapshot("mca")
cal = Calibration("alpha", "mca", 1024,
    roi_centroid(reference.counts, 845, 874), 5.155,
    roi_centroid(reference.counts, 952, 982), 5.805)
s.clear(device="mca")
s.set("foil_count", 5)
s.start(60, device="mca")
s.advance(60)
sample = s.snapshot("mca")
doc = capture_session(s)
measurements = [item["id"] for item in doc["items"]]
cid = cache_calibration(doc, cal)
for identity in measurements:
    bind_calibration(doc, identity, cid)
save_package("alpha-example.nuclemu", doc)
loaded = load_package("alpha-example.nuclemu")
assert loaded == doc
for format in ("json", "csv"):
    bundle = load_item(export_item(loaded, measurements[0], format))
```

### 课程专项

在仓库根目录运行：

```text
python -m examples.alpha_equipment
python -B -m pytest tests/test_alpha.py
```

专项覆盖规格与单位、等厚谱、空源与空箔、独立门与共享谱、峰移和阻停。复验表取连续 240 s 时间线中的各 60 s 工况段。

最终按钮、内置阅读、跨文件身份和异环境重开由公共 GUI/文件层联调后验收；课程专项通过不代表这些功能已完成。
