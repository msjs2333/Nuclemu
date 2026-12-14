# 放射性计数统计 · 模型与数据

课程 ID 为 `counting`，短码为 `RCS`。装置由源座、探测器和双窗计数器组成。源座默认空置，可换固定参考源。探测器输出开关与计数器采集门独立。

`source_present=0` 表示空源，`1` 表示参考源。窗 A (`counter`) 接收 `counting_detector`，窗 B (`counter_b`) 接收 `counting_detector_b`。A、B 均为计数器，`axis` 为 `null`，读数单位为 `count`，时间单位为 `s`。工作台的探测器开关成组控制两个输出。CLI 直接按输出 ID 启用两路，以下命令可生成 5 s 固定种子复验包：

```sh
python -m nuclemu run counting --seed 187 --set source_present=1 --enable-output counting_detector --enable-output counting_detector_b --window counter=1 --window counter_b=5 --duration 5 --package RCS-example.nuclemu
```

## 有效计数模型

在输出开启且窗内工况固定时，空源本底有效率为 `1 s⁻¹`，装源净信号有效率为 `20 s⁻¹`，有源总率为 `21 s⁻¹`。这是探测器端的模型参数。源强与探测效率固定，忽略死时间与课堂时间尺度上的强度漂移。输出关闭时没有探测输入，采集门打开的仪器仍累计曝光。

给定实际曝光 `T`，稳定工况的整窗计数服从 `Poisson(RT)`。A、B 使用各自的虚拟观测输入，独立取样且允许偶然相等。模型使用公共泊松采样器和会话时间。工况改变将曝光划分为各自稳定的区间。同一窗内的分段期望相加，即 `λ = Σ Rⱼ Δtⱼ`，其中 `Δtⱼ` 是相应状态下的实际采集曝光。暂停不增加曝光，动画和页面刷新不产生额外抽样。参见 [NIST 泊松分布](https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm)。

## 统计检验与分箱约定

- **低计数与高计数双区**：空源 `1 s`（`λ = 1`）与 `5 s`（`λ = 5`）按单个整数画频数图，观察右偏及零计数比例 `e⁻λ`。有源 `5 s`（`λ = 105`）在 `m = 30–60` 的典型样本下按等宽分箱（如 `5` 或 `10`）。频数纵轴上，含整数 `a, …, b − 1` 的箱，其泊松期望窗数为 `m × Σ P(N)`；高斯近似为 `m × [Φ((b − 0.5 − λ)/√λ) − Φ((a − 0.5 − λ)/√λ)]`，其中 `Φ` 是标准正态累积分布函数。用样本估计时取 `λ = N̄`。等宽窄箱可叠加 `m × (b − a) × f(N)` 的平滑近似；若把实测柱高改为 `nᵢ / [m × (b − a)]`，纵轴才是概率密度，可直接叠加 `f(N)`。
- **尺度自检（非实测）**：取 `m = 60`、`λ = 105`，对含整数 100–109 的十计数箱，带连续性修正的高斯预期约为 `22.44` 窗；拆成 100–104 与 105–109 两个五计数箱所得约 `11.09 + 11.35` 窗。改变箱宽只改变箱如何聚合，不能改变同一计数范围的理论总频数。
- **定量检验判据**：等长完整窗（窗数 `m`）以离散指数 `D = s²/N̄`（即 `χ²/(m − 1)`）检验泊松假设，其期望为 `1`、标准差约为 `√(2/(m − 1))`；有源 `5 s` 与 `1 s` 的单窗相对涨落 `s/N̄` 理论值分别为 `1/√105 ≈ 9.8%` 与 `1/√21 ≈ 21.8%`，两者比值趋近 `1/√5 ≈ 0.447`。

## 判读与复验

- **固定种子 `seed=187` 复验命令**：
  - 5 s 逐窗基线（与 `tests/test_counting.py` 对齐）：上面给出的 `--seed 187 --duration 5` 命令在 `source_present=1` 时，A 窗 5 个 `1 s` 完整窗计数为 `[25, 14, 18, 16, 19]`，B 窗 1 个 `5 s` 完整窗计数为 `[110]`；改为 `--set source_present=0` 时，A 窗为 `[0, 1, 3, 0, 3]`，B 窗为 `[6]`。
  - 长曝光统计复验（空源 60 s 与有源 300 s，各保存整场包以保留逐窗明细）：
    ```sh
    python -m nuclemu run counting --seed 187 --set source_present=0 --enable-output counting_detector --enable-output counting_detector_b --window counter=1 --window counter_b=5 --duration 60 --package RCS-bg-60s.nuclemu
    python -m nuclemu run counting --seed 187 --set source_present=1 --enable-output counting_detector --enable-output counting_detector_b --window counter=1 --window counter_b=5 --duration 300 --package RCS-src-300s.nuclemu
    ```
    从保存的整场包中读回 A/B 完整窗并复算下表统计量：
    ```python
    import math, statistics
    from nuclemu.exchange import load_package

    for path in ("RCS-bg-60s.nuclemu", "RCS-src-300s.nuclemu"):
        for item in load_package(path)["items"]:
            if item["kind"] != "measurement":
                continue
            doc = item["document"]
            ws = [w["counts"][0] for w in doc["windows"] if w["complete"]]
            T = doc["windows"][0]["end_exposure_s"] - doc["windows"][0]["start_exposure_s"]
            mu, var = statistics.mean(ws), statistics.variance(ws)
            print(path, doc["snapshot"]["device"], len(ws), f"{mu:.3f}", f"{var:.3f}",
                  f"{var/mu:.3f}", f"{mu/T:.3f}", f"{math.sqrt(var)/mu*100:.1f}%", ws.count(0))
    ```
    对应固定种子 `seed = 187` 的完整窗统计结果如下：

    | 工况与窗长 | 完整窗数 `m` | 样本均值 `N̄` | 样本方差 `s²` | 离散指数 `s²/N̄` | 平均计数率 / s⁻¹ | 单窗相对涨落 `s/N̄` | 零计数窗数 |
    | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
    | 空源 60 s · A 窗 `1 s` | 60 | 0.950 | 0.997 | 1.050 | 0.950 | 105.1% | 25 |
    | 空源 60 s · B 窗 `5 s` | 12 | 4.833 | 3.970 | 0.821 | 0.967 | 41.2% | 0 |
    | 有源 300 s · A 窗 `1 s` | 300 | 21.460 | 23.386 | 1.090 | 21.460 | 22.5% | 0 |
    | 有源 300 s · B 窗 `5 s` | 60 | 106.817 | 92.593 | 0.867 | 21.363 | 9.0% | 0 |
- 核对空源与有源两种条件，较长总曝光的平均率分别趋近 `1 s⁻¹` 和 `21 s⁻¹`。固定等长窗下比较样本均值与方差时，报告窗数、种子及预先选定的统计容差（如 `D = s²/N̄` 的 `±k√(2/(m − 1))` 范围）。观察到零计数或两观察值相等均属合法结果。
- A 为 `1 s`、B 为 `5 s`，同开门并连续推进 `5 s`，将产生 A 五个完整窗和 B 一个完整窗。若 `3 s` 存盘，则 A 有三个完整窗，B 以 `3 s` 的实际曝光留存部分窗。由该记录续采时，检查 B 的原部分窗正常完成，旧快照保持原值。
- 运行中改窗长在当前窗完成后生效。可在 B 的 `5 s` 窗已采 `3 s` 时暂停与保存，将后续窗长设为 `2 s`，再继续至累计 `7 s`。B 应依次形成 `0–5 s`、`5–7 s` 两窗。另测从已存部分窗载入的路径，接收仪器也应先补完原 `5 s` 窗，然后使用其已应用的后续窗长。
- 整场重开恢复参数、预设和已存记录，输出与采集门关闭。直接开始建立新轮次，仪器初始曝光为零；需续采旧读数时，显式载入选定测量，再开启需要的探测输出并继续。如目标已有实际曝光，应确认覆盖。
- 核对实际文件时，记录两侧各窗的归属、窗号、曝光、整数计数、完整标记与工况段。整机保存*一次*即保留两窗各自可读的数据。分别用单项 CSV、JSON 和整场 `.nuclemu` 读回，对照原始读数，确认仅导入记录不会替换在采仪器。
- 核对 GUI 与 CLI 时固定种子、源和输出设定、窗长、各门的实际操作时刻及采集轮次。比较读回的逐窗计数与实际曝光。课程入口使用 `counting`，整场导出名使用 `RCS` 短码。参见 [CLI](../guides/cli.md)、[采集语义](measurement-workflow.md)和 [文件交换](exchange.md)。
