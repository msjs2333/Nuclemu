# 活化与半衰期 · 技术参考

操作与空白记录表见[学生手册](../student/activation.md)，课堂安排与教学要点见[教师用书](../teacher/activation.md)，[本册目录](README.md)连接公共接口。本页汇总活化与半衰期课程的连续库存演化模型、分窗精确积分、动态工位阶段、设备/输出绑定、反剧透契约与复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/activation.py`](../../nuclemu/experiments/activation.py)；[课程设计稿](../design/activation.md)。 |
| 模型常数、方程与公开出处 | [模型参考活化与半衰期节](model-reference.md#activation)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与逐窗字段 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `activation`，文件短码为 `AHL`，界面显示名称为“活化与半衰期”。

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `irradiator` | `source` | 照射工位 | `irradiation_s`（`照射预设`，`1`–`900 s`，整数，默认 `120`） | `source` |
| `sample` | `sample` | 银箔样品 | `sample`（`银箔样品`：`1` 富集 ¹⁰⁹Ag 箔，`2` 天然银箔；默认 `1`）、`position`（`样品位置`：`0` 移出，`1` 照射位，`2` 转移至计数工位；默认 `0`）、`transfer_s`（`转移预设`，`0`–`30 s`，整数，默认 `3`）、`wait_s`（`就位前等待`，`0`–`600 s`，整数，默认 `2`） | `foil` |
| `detector` | `detector` | GM 探测器 | `output="activation_counts"` | `beta-probe` |
| `counter` | `instrument` | 计数器 | `device="counter"`（`kind="counter"`, `channels=1`, `input="activation_counts"`, `default_window_s=10`, `background_conditions={"position": 0}`，通道号 `0`） | `counter` |

连接关系：
- `irradiator -> sample`（`particle`，“照射”）
- `sample -> detector`（`particle`，“衰变辐射”）
- `detector -> counter`（`signal`，“计数脉冲”）

### 冻结 `SignalOutput` 契约

保持内部 `SignalOutput.response` 原文不变，目录、CLI 与交换文件自动使用其[公开响应标识](exchange.md#公开响应标识)。输出单位为 `count`，时间单位为 `s`，计数器物理轴为空（`axis = None`）。

- `id = "activation_counts"`，`label = "GM 探测器脉冲"`，`channels = 1`
  - `response` 逐字原文：
    ```text
    AHL v1: exact window integration of two independent silver activation inventories, finite irradiation and transfer/wait, plus stationary Poisson background; one gross GM count channel.
    ```

## 物理模型与冻结参数

### 1. 核素半衰期与课堂有效饱和率

采用公开评估半衰期（$^{110}\text{Ag}$ 与 $^{108}\text{Ag}$ 短寿命基态产物）与课程设定的固定有效饱和净率（已吸收探测效率与计数几何因子，不由核数据表推导）：

| 物理量 | 冻结值 | 依据与说明 |
|---|---|---|
| 快组分 $^{110}\text{Ag}$ 半衰期 $T_1$ | `24.6 s`（$\lambda_1 = \ln 2 / 24.6 \approx 0.02817671\text{ s}^{-1}$） | [JAEA 银核素表](https://wwwndc.jaea.go.jp/cgi-bin/nucltab14?47=) |
| 慢组分 $^{108}\text{Ag}$ 半衰期 $T_2$ | `142.92 s`（`2.382 min`，$\lambda_2 = \ln 2 / 142.92 \approx 0.00484990\text{ s}^{-1}$） | [NNDC $^{108}\text{Ag}$ 评估](https://www.nndc.bnl.gov/ensnds/108/Ag/adopted.pdf) |
| 富集 $^{109}\text{Ag}$ 箔（`sample = 1`）饱和净率 $(S_1, S_2)$ | `(105, 0) s⁻¹` | 课程设定（理想化单组分，初态均为 `0`） |
| 天然银箔（`sample = 2`）饱和净率 $(S_1, S_2)$ | `(85, 55) s⁻¹` | 课程设定（双组分，初态均为 `0`） |
| 平稳环境本底率 $b$ | `2.4 s⁻¹` | 课程设定；`position = 0`（移出）可独立测量 |

### 2. 独立库存解析演化与精确分窗积分

两片银箔各自维护独立库存状态 $(q_1, q_2)$，其中 $q_i = \lambda_i \varepsilon_i N_i$ 表示组分若此刻处于计数工位时的等效净计数率（`s⁻¹`）。在长度为 $\Delta$、照射生成率 $S_i^{\text{eff}} \in \{S_i, 0\}$ 恒定的物理子区间内，解析状态更新为：

$$q_i(t + \Delta) = q_i(t)\exp(-\lambda_i \Delta) + S_i^{\text{eff}}\,[-\operatorname{expm1}(-\lambda_i \Delta)]$$

计数工位无生成项。对于采集门开启的任意实际曝光分段 $[a, b_1)$，记所选样品到达计数就绪几何的时刻为 $c$，取 $v = \max(a, c)$；仅当 $v < b_1$ 时叠加样品贡献：

$$\mu = b\,(b_1 - a) + \mathbf{1}_{v < b_1}\sum_i q_i(v)\,\frac{-\operatorname{expm1}\big(-\lambda_i (b_1 - v)\big)}{\lambda_i}, \qquad N \sim \operatorname{Poisson}(\mu)$$

- 无样品在计数位（`position = 0` 或 `1`）或尚未到达就绪时刻（$v \ge b_1$）时仅取本底项 $b(b_1 - a)$；
- 跨就位时刻窗口（$a < c < b_1$）严格按 $[a, b_1)$ 计本底、按 $[c, b_1)$ 计样品精确积分；
- 中途关门再续采产生的跨门分段窗由交换数据 `parts` 记录的若干实际曝光子段 $[a_m, b_{1,m})$ 构成，总计数期望为各子段积分之和（每段分别取 $v_m = \max(a_m, c)$），关门间断期间样品继续衰变且不计曝光；因此即使总实际曝光满 `10 s`，其期望也不再等价于首尾中点处的连续等宽窗，分析时须按各子段逐项积分求和或将其从连续等宽中点半对数直线拟合中排除；
- 期望严格满足分段可加性；相同固定种子、相同窗边界与操作时间线下，推进步长粒度改变时逐窗整数计数严格一致，多次推进落在同一窗内不重复抽样。

### 3. 工位阶段、时钟语义与状态历史

- **独立库存与换样**：`sample = 1` 与 `sample = 2` 各自独立演化。切换 `sample` 单独生效，旧箔返回储存位并在后续所有物理时间内继续衰变；若新选样品对应的 `position` 为 `1` 或 `2`，对新箔启动相应照射或转移等待阶段。
- **照射锁存与重复照射**：切至 `position = 1` 时锁存当次 `irradiation_s`，到达截止时刻后停止生成并停留在照射位继续衰变（状态为“照射结束待移位”）；提前离开则按实际照射时长结算。再次提交相同位置不重新触发；如需重复照射，须先离开照射位再重新进入，新照射以当前残余 $(q_1, q_2)$ 为起点。仅新会话获得零库存初始银箔。
- **转移与等待锁存**：切至 `position = 2` 时锁存当次 `transfer_s` 与 `wait_s`，依次经历转移与等待（全程衰变），完成后进入“计数就绪”几何。
- **世界暂停 vs 关门暂停 vs 关闭输出**：
  - 顶栏“暂停仿真”冻结实验室时钟、照射、转移、等待与衰变；
  - 仪器“暂停采集”仅关闭采集门，物理时钟与样品衰变继续推进，关门期间不计计数也不计实际曝光，按“继续采集”续采后跨门分段窗保留各实际采集子段（`parts`）并按实际曝光计窗宽；
  - 关闭 GM 探测器输出开关由公共层向计数器送零输入，实验室时钟与样品衰变继续推进，采集门开启时仍累计实际曝光；
  - 物理时钟不按系统墙钟推测离线经过的秒数。

## 反剧透、交换契约与 CLI 扩展

- **反剧透公开态**：`SilverTimeline.particle_flow(time_s)` 仅返回公开字段 `public_flow_fields=("kind", "sample", "position", "phase", "path", "phase_remaining_s", "irradiation_end_s", "cooling_s")`（`kind="activation"`，`phase ∈ {"removed", "irradiating", "irradiated", "transferring", "waiting", "ready"}`；`irradiation_end_s` 为当前所选银箔最近一次停止照射的绝对实验室时刻，单位 `s`，装置页显示为“停止照射时刻”，在该银箔尚未完成过照射或当前处于 `phase == "irradiating"` 照射进行中时为 `None`；`cooling_s` 为距该停止照射时刻的经过时间 `max(0, time_s - irradiation_end_s)`，单位 `s`，当且仅当 `irradiation_end_s` 为 `None` 时为 `None`），**绝不返回**核素半衰期（`24.6 s` / `142.92 s`）、饱和净率（`105 / 85 / 55 s⁻¹`）、内部库存 $(q_1, q_2)$、本底率 `2.4 s⁻¹`、理论期望、事后拟合值或未经测量的剂量读数。目录与交换文件仅公开 `response` 哈希。
- **存档与重开**：整场 `.nuclemu`（`nuclemu.experiment/2`）由公开配置历史与实验室时刻完整确定各箔库存与物理阶段；重开复现旧读数，门与输出默认关闭，后续操作沿已有实验室时刻与库存历史接续。每窗记录窗号、实际曝光、绝对实验室时间起止与通道 `0` 整数计数，跨门窗保留各实际采集段。默认下载前缀为 `AHL_时间`，支持 CSV / JSON 单项往返校验。
- **CLI 推进语法**：计数阶段沿用 `--step SECONDS[,KEY=VALUE,...]`；新增 `--step wait:SECONDS[,KEY=VALUE,...]` 在闭门条件下推进物理时间（用于照射与转移等待）而不创建测量轮次；`--background` 对计数阶段编号。

## 固定种子 CLI 复验与示范数据

以下全部数值由当前仓库代码在固定种子 `seed = 187` 下于仓库外独立临时目录实跑 `python -B -m nuclemu` CLI 生成（临时目录已清理），与下文复验命令一一对应。经逐字核对，`nuclemu/experiments/activation.py` 中的 `RESPONSE` 与[课程设计稿](../design/activation.md)及本页冻结契约完全一致，公开响应标识为 `sha256:fbbf30255ab14c3baa4a2bfdb2f807320eb3700e9151ef749d7d757d4b648c59`。

### 1. 设计稿两阶段 CLI 复验（前置 60 s 本底 + 天然银 60 s，10 s 窗）

```powershell
python -B -m nuclemu run activation --seed 187 --device counter --enable-output activation_counts --window counter=10 `
  --step 60 `
  --step "wait:120,sample=2,position=1" `
  --step "wait:5,position=2" `
  --step 60 `
  --background 1 --output AHL-demo.csv --output AHL-demo.json --package AHL-demo.nuclemu
python -B -m nuclemu files inspect AHL-demo.nuclemu
```

- **段 1（空架独立本底，`position = 0`，实验室时刻 `0–60 s`，实际曝光 `60 s`）**：6 个 `10 s` 窗整数计数依次为 `27, 21, 19, 31, 28, 17`，总计数 `143`（本底率 $R_b = 2.38333\text{ s}^{-1}$，$u(R_b) = 0.1993\text{ s}^{-1}$）。
- **照射与转移等待（闭门物理推进）**：`60–180 s`（`120 s`）对天然银箔（`sample = 2`）照射，故照射结束时间原点为 $t_{\text{end}} = 180\text{ s}$；`180–185 s`（`3 + 2 = 5 s`）完成转移与就位前等待，于 `185 s`（$\tau = 5\text{ s}$）计数就绪。
- **段 2（天然银计数，`position = 2`，实验室时刻 `185–245 s`，照射后 $\tau \in [5, 65)\text{ s}$，实际曝光 `60 s`）**：6 个 `10 s` 窗整数计数依次为 `847, 700, 554, 468, 469, 331`，总计数 `3,369`（总率 `56.15 s⁻¹`），CLI 按段 1 本底计算整段净率为 `53.7667 ± 0.987702 s⁻¹`。逐窗核验如下：

| 窗号 | 实验室时刻 / s | 照射后区间 $[\tau_a, \tau_b)$ / s | 实际曝光 / s | 整数总计数 $N$ | 逐窗净率 $R_{\text{net}}$ / s⁻¹ | 理论期望总计数 |
|---:|---|---|---:|---:|---:|---:|
| 1 | `185–195` | `[5, 15)` | 10 | 847 | 82.3167 ± 2.9171 | 876.7 |
| 2 | `195–205` | `[15, 25)` | 10 | 700 | 67.6167 ± 2.6532 | 713.2 |
| 3 | `205–215` | `[25, 35)` | 10 | 554 | 53.0167 ± 2.3621 | 587.6 |
| 4 | `215–225` | `[35, 45)` | 10 | 468 | 44.4167 ± 2.1725 | 490.8 |
| 5 | `225–235` | `[45, 55)` | 10 | 469 | 44.5167 ± 2.1748 | 415.8 |
| 6 | `235–245` | `[55, 65)` | 10 | 331 | 30.7167 ± 1.8302 | 357.3 |

### 2. 发布样本单会话复验与“随机序列 / 时间原点”区分

发布样本（`AHL.nuclemu`）由全新会话直接照射天然银箔（无前置 60 s 本底段），复现命令如下：

```powershell
python -B -m nuclemu run activation --seed 187 --device counter --enable-output activation_counts --window counter=10 `
  --step "wait:120,sample=2,position=1" `
  --step "wait:5,position=2" `
  --step 60 --package AHL-sample.nuclemu
```

- **实测结果**：`125–185 s`（实际曝光 `60 s`）的 6 个 `10 s` 窗整数计数依次为 `856, 669, 581, 490, 421, 349`，总计数 `3,366`（总率 `56.10 s⁻¹`）。
- **两套固定种子结果的严格区分**：
  1. **时间原点区分**：两阶段复验因前置 `0–60 s` 本底，照射在 `60–180 s` 完成（$t_{\text{end}} = 180\text{ s}$），样品窗绝对实验室时刻为 `185–245 s`；发布样本无前置本底，照射在 `0–120 s` 完成（$t_{\text{end}} = 120\text{ s}$），样品窗绝对实验室时刻为 `125–185 s`。两者换算到各自照射后时间原点 $\tau = t - t_{\text{end}}$ 时均严格对应 `[5, 65) s`，6 个窗的理论数学期望完全相同。
  2. **随机序列区分**：两阶段复验的前置 60 s 本底段已消耗 `seed = 187` 随机数流前段的泊松抽样，使段 2 进入天然银箔抽样时的随机流位置与无前置本底的发布样本不同，因此两者的固定种子实现分别为 `847, 700, 554, 468, 469, 331`（总 `3,369`）与 `856, 669, 581, 490, 421, 349`（总 `3,366`），不得混淆混用。

### 3. 单组分富集箔拟合与等待/跨就位/重复照射对照（`seed = 187`）

- **富集银箔单组分半衰期拟合（120 s 本底 + 120 s 照射 + 5 s 就绪 + 120 s 计数）**：
  ```powershell
  python -B -m nuclemu run activation --seed 187 --device counter --enable-output activation_counts --window counter=10 `
    --step 120 --step "wait:120,sample=1,position=1" --step "wait:5,position=2" --step 120 --background 1 --package ahl-enriched.nuclemu
  ```
  - 段 1（`0–120 s` 空架本底）：`271` 计数（`2.25833 s⁻¹`）；段 2（`245–365 s`，$\tau \in [5, 125)\text{ s}$）：总计数 `3,356`（净率 `25.7083 ± 0.501871 s⁻¹`），12 个 10 s 窗计数依次为 `809, 619, 468, 321, 278, 197, 177, 124, 114, 103, 85, 61`。以窗中点 $\tau_{\text{mid}}$ 作加权最小二乘半对数拟合得 $T_1 = 25.50 \pm 0.66\text{ s}$（相对理论 `24.60 s` 偏差 `+3.67%`，处于 `1.36σ` 统计涨落内）。
- **天然银箔等待时间、跨就位窗与重复照射对照（均独立新会话，`seed = 187`，首 10 s 窗）**：

| 对照工况（天然银箔，120 s 照射） | 首 10 s 窗区间 $[\tau_a, \tau_b)$ / s | 实测总计数 $N$ | 理论期望总计数 |
|---|---|---:|---:|
| 短等待基准（`transfer=3, wait=2`） | `[5, 15)` | 856 | 876.7 |
| 延长等待（`transfer=3, wait=32`） | `[35, 45)` | 496 | 490.8 |
| 提前开门跨就位（`ready=5 s`, `0 s` 开门） | `[0, 10)` | 468 | 473.6 |
| 留箔重复照射（首轮 120 s → 衰变 125 s → 二轮 120 s） | `[5, 15)`（首轮 → 二轮） | 856 → 922 | 876.7 → 947.8 |

### 4. `.nuclemu` / CSV / JSON 打包与单项往返核验

- `files inspect AHL-demo.nuclemu` 返回 `format = "nuclemu.experiment/2"`、`experiment = "activation"`，含 `2` 条 `AHL_` 前缀 60 s `counter` 测量记录与 `2` 段 `seed = 187` 轮次元数据（每段 `initial_outputs = {"activation_counts": true}`，段 1 `changes` 精确记录 `60 s` 切入 `sample=2, position=1` 与 `180 s` 切入 `position=2`）。
- `AHL-demo.csv` 含 `2` 行分析汇总（`format = "nuclemu.analysis/1"`）；对段 2 执行 `nuclemu files export` 导出单项 `.csv` / `.json`（`format = "nuclemu.item/2"`，保留全部 6 个 `10 s` 窗及逐秒 `parts` 绝对实验室时间边界）后，再分别经 `nuclemu files import` 导回 `.nuclemu` 包均通过校验（记录数由 `2` 增至 `3`）。

### 课程专项测试入口

在仓库根目录运行模型、CLI 与浏览器专项测试：

```text
python -B -m pytest -q tests/test_activation.py tests/test_activation_browser.py
```

## 公开参考

- [IAEA-TECDOC-1340, Section 2](https://www-pub.iaea.org/MTCD/Publications/PDF/te_1340_web.pdf#page=13)（恒定通量中子活化生产率方程与饱和活度）
- [Harvard Natural Sciences Lecture Demonstrations: Neutron Activation of Silver](https://sciencedemonstrations.fas.harvard.edu/presentations/neutron-activation-silver)（天然银薄壁 GM 管双组分活化演示）
- [JAEA Table of Nuclides (Z = 47, Ag)](https://wwwndc.jaea.go.jp/cgi-bin/nucltab14?47=) · [NNDC ENSDF ¹⁰⁸Ag Adopted Levels](https://www.nndc.bnl.gov/ensnds/108/Ag/adopted.pdf)（$^{110}\text{Ag}$ `24.6 s` 与 $^{108}\text{Ag}$ `142.92 s` 评估半衰期）
- [Ludlum Model 2200 Scaler-Ratemeter Manual](https://ludlums.com/images/product_manuals/M2200.pdf)（前面板定时总计数操作参考）
