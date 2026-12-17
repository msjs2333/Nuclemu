# 正电子湮没寿命谱 · 技术参考

操作与空白记录表见[学生手册](../student/pals.md)，课堂安排与教学要点见[教师用书](../teacher/pals.md)，[本册目录](README.md)连接公共接口。本页汇总正电子湮没寿命谱（PALS）课程的物理模型、三谱仪独立读出与单开关三输出组契约、同对连续能量双门筛选、冻结响应字符串、适用边界与复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/pals.py`](../../nuclemu/experiments/pals.py)；[课程设计稿](../design/pals.md)。 |
| 模型常数、方程与公开出处 | [模型参考正电子湮没寿命谱节](model-reference.md#pals)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与刻度契约 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `pals`，文件短码为 `PALS`，界面显示名称为“正电子湮没寿命谱”。

### 开放参数与操作位置

| 参数名 | 默认值 | 范围或选项 | 界面标签 / 操作位置 |
|---|---:|---|---|
| `source_mode` | `0` | `0`: 本底（源移出），`1`: ²²Na 寿命测量，`2`: 提示参考 | 信号来源 / `source`（源和样品） |
| `sample` | `0` | `0`: 铝，`1`: 聚甲基丙烯酸甲酯（PMMA），`2`: 聚乙烯（PE） | 样品 / `source`（源和样品） |
| `start_center_kev` | `1275` | `0`–`1536 keV` | 起始能窗中心 / `start_gate`（起始能窗） |
| `start_half_width_kev` | `1536` | `1`–`1536 keV` | 起始能窗半宽 / `start_gate`（起始能窗） |
| `stop_center_kev` | `511` | `0`–`1536 keV` | 停止能窗中心 / `stop_gate`（停止能窗） |
| `stop_half_width_kev` | `1536` | `1`–`1536 keV` | 停止能窗半宽 / `stop_gate`（停止能窗） |
| `reference_delay_ns` | `0` | `0`–`8 ns`（仅提示参考工况生效） | 停止参考延迟 / `timing`（定时链路） |
| `timing_profile` | `0` | `0`: 快定时，`1`: 宽响应 | 定时响应 / `timing`（定时链路） |

### 部件拓扑与三台独立读出设备

`source`（源和样品）为共同事件位置：在 `source_mode = 1`（$^{22}\text{Na}$ 寿命测量）下，两条辐射通路分别指向 `start_detector`（起始臂探头）与 `stop_detector`（停止臂探头）；在 `source_mode = 2`（提示参考）下，保留现有装置示意，`source` 位置切换为**共同参考脉冲发生器**，以**非辐射**方式向 `start_detector` 与 `stop_detector` 两臂送出共同参考脉冲，已知停止参考延迟 `reference_delay_ns` 由 `timing`（定时链路）施加；在 `source_mode = 0`（本底、源移出）下无源辐射。两臂分别连接 `start_mca` 与 `stop_mca`，并经 `start_gate`（起始能窗）与 `stop_gate`（停止能窗）输入定时链路 `timing`，输出至 `time_mca`。

| 读出设备 ID | 显示名 | 绑定输入 | 道数 | 原生轴 | 刻度条件 |
|---|---|---|---:|---|---|
| `start_mca` | 起始臂能谱仪 | `pals_start` | `512` | `Axis("energy", "keV")` | `{}`（空条件） |
| `stop_mca` | 停止臂能谱仪 | `pals_stop` | `512` | `Axis("energy", "keV")` | `{}`（空条件） |
| `time_mca` | 时间差谱仪 | `pals_time` | `1024` | `Axis("time", "ns")` | `{}`（空条件） |

### 单开关三输出组与冻结 `SignalOutput` 契约

定时链路上的电信号开关 `pals_time` 原子启闭 `("pals_start", "pals_stop", "pals_time")` 三输出组，同时三台谱仪（`start_mca`、`stop_mca`、`time_mca`）各自保有独立的采集门、实际曝光、采集模式、保存、清空与载入控制：
- 关闭输出开关而某台谱仪采集门仍开启时，该谱仪累计合法零计数与实际曝光；
- 临时暂停某一台谱仪仅停止该仪器，其余已开门谱仪继续采集；
- 能窗变更仅作用于本次及后续结算区间，不回算已有时间谱，并在变化时刻按段记录门条件与曝光。

以下三条内部 `SignalOutput.response` 字符串逐字冻结（目录、CLI、Web 状态与交换文件均使用对应 SHA-256 [公开响应标识](exchange.md#公开响应标识)），输出单位为 `count`，时间单位为 `s`：

- `id = "pals_start"`，`label = "起始臂脉冲能谱输出"`，`channels = 512`
  - `response = "PALS 起始臂脉冲能谱（v1）；同批符合候选的臂内能量与独立单事件，按原始脉冲高度分箱；能窗仅用于选择符合对。"`
- `id = "pals_stop"`，`label = "停止臂脉冲能谱输出"`，`channels = 512`
  - `response = "PALS 停止臂脉冲能谱（v1）；同批符合候选的臂内能量与独立单事件，按原始脉冲高度分箱；能窗仅用于选择符合对。"`
- `id = "pals_time"`，`label = "符合时间差谱输出"`，`channels = 1024`
  - `response = "PALS 双能窗时间差谱（v1）；关联提示与湮没信号、样品指数寿命、提示延迟与高斯时间响应、平坦偶然符合；以相对时间分箱。"`

## 物理模型与冻结参数

### 1. 同批逐事件对抽样与双门随机序不变性

在每个框架结算区间 $\Delta t$ 内，先独立抽取各类别的泊松事件数：
- $^{22}\text{Na}$ 工况（`source_mode == 1`）每秒抽取 `600` 个真符合候选；每个候选仅抽一组关联的 $(E_{\text{start}}, E_{\text{stop}}, \Delta t)$，将两个脉冲分别计入本臂全能谱（`pals_start`、`pals_stop`），再以**同一个连续能量布尔交集**
  $$|E_{\text{start}} - c_{\text{start}}| \le h_{\text{start}} \quad \land \quad |E_{\text{stop}} - c_{\text{stop}}| \le h_{\text{stop}}$$
  筛选是否计入 `pals_time`；
- 对同一随机种子与同一结算时间线（同输入对照），修改能窗不改变随机数调用顺序，因此收紧任一能窗时 `pals_time` 逐道计数单调不增，而 `pals_start` 与 `pals_stop` 两臂全能谱逐道严格相等；若在同一会话内先后顺序独立重采（先宽窗后紧窗），两臂全能谱仅在等曝光下保持完整谱形与总计数率统计一致，逐道整数存在正常泊松涨落；
- 因两臂能谱仪仅保留 `3 keV/道` 的单臂边缘直方图，无法仅凭两张边缘谱在离线状态下重配出双门时间谱。

### 2. 两臂脉冲能量响应与偶然符合

- **能谱分箱**：能量区间 $0 \le E < 1536\text{ keV}$，整数道号 $k = \lfloor E / 3 \rfloor$（`0..511`），道心 $E_k = 3(k + 0.5)\text{ keV}$；超量程事件丢弃。
- **单能光子响应**：对入射能量 $E_\gamma$（$^{22}\text{Na}$ 真对起始 `1274.537 keV`、停止 `511.0 keV`）：
  - 以峰概率 $P$（起始臂 `0.66`、停止臂 `0.70`）抽自均值 $E_\gamma$、半高全宽 $\text{FWHM}(E_\gamma) = 0.08\sqrt{511\,E_\gamma}\text{ keV}$ 的高斯全能峰（`1274.537 keV` 处 `FWHM = 64.562 keV`，$\sigma = 27.417\text{ keV}$；`511.0 keV` 处 `FWHM = 40.880 keV`，$\sigma = 17.360\text{ keV}$）；
  - 其余 $1 - P$ 按 $[0, E_C(E_\gamma)]$ 上的均匀连续谱抽样，康普顿边 $E_C(E_\gamma) = E_\gamma[1 - 1/(1 + 2E_\gamma / 511)]$（`1274.537 keV` 处 `1061.703 keV`，`511.0 keV` 处 `340.667 keV`）。
- **无关单脉冲与偶然符合（低占有率近似 $r_{\text{arm}} W \ll 1$）**：
  - $^{22}\text{Na}$ 工况无关脉冲率 $r_{\text{start}} = 24000\text{ s}^{-1}$（`56%` 为 `1274.537 keV`，`44%` 为 `511 keV`）、$r_{\text{stop}} = 28000\text{ s}^{-1}$（`28%` 为 `1274.537 keV`，`72%` 为 `511 keV`），均使用各自臂的能量响应；
  - 本底工况（`source_mode == 0`）无真对，无关脉冲率 `600`、`750 s⁻¹`，能量在 `[0, 1536 keV]` 均匀分布；
  - 全宽偶然符合率 $R_{\text{acc}} = r_{\text{start}}\, r_{\text{stop}}\, W$（$W = 25.6\text{ ns}$，公式不再乘 2）：$^{22}\text{Na}$ 宽窗下 $R_{\text{acc}} = 17.2032\text{ s}^{-1}$（推荐紧窗 `1275±80 / 511±45 keV` 降至 `3.208 s⁻¹`），本底宽窗下 `0.01152 s⁻¹`（推荐紧窗 `0.00007 s⁻¹`）；偶然对的时间差均匀覆盖 `[-3.2, 22.4) ns`，两臂能量分别由各自无关单谱独立抽样并经同一双能窗筛选；
  - 无关单脉冲余量分别以 $r_{\text{arm}} - R_{\text{acc}}$ 的期望率按臂谱各道直接泊松分箱，再加上已抽偶然对的两个脉冲，避免重复计入单臂能谱（使 $^{22}\text{Na}$ 两臂总期望率恒为 `24,600` 与 `28,600 s⁻¹`）。

### 3. 寿命组分、提示参考与时间分箱

- **时间坐标与分箱**：覆盖相对时间区间 $-3.2 \le t < 22.4\text{ ns}$（总窗宽 $W = 25.6\text{ ns}$），道宽 $\Delta t = 0.025\text{ ns/道}$，整数道号 $k = \lfloor (t + 3.2) / 0.025 \rfloor$（`0..1023`）。连续时间 $t = 0, 4, 8\text{ ns}$ 对应的分箱均值道号分别为 `127.50, 287.50, 447.50`（每 `4 ns` 相距 `160.0` 道）。
- **高斯时间响应预设**：零均值高斯 $\varepsilon \sim \mathcal{N}(0, \sigma^2)$，$\sigma = \text{FWHM}/\sqrt{8\ln 2}$：
  - 快定时（`timing_profile == 0`）：$\text{FWHM} = 0.270\text{ ns}$（`10.80` 道），$\sigma = 0.11466\text{ ns}$；
  - 宽响应（`timing_profile == 1`）：$\text{FWHM} = 0.500\text{ ns}$（`20.00` 道），$\sigma = 0.21233\text{ ns}$。
- **$^{22}\text{Na}$ 真对寿命抽样**：$t = \tau_j + \varepsilon$，其中 $\tau_j$ 服从均值为对应寿命的指数分布；`6%` 的真对抽自源封装有效寿命 `0.380 ns`，其余 `94%` 按下表在所选样品内按比例抽取（教学参数，非通用材料常数）：

| `sample` | 显示名称 | 样品内组分（寿命 / ns，样品内比例） | 含 6% 源包封总占比 | 理论平均寿命 $\bar{\tau}$ / ns |
|---:|---|---|---|---:|
| `0` | 铝 | `(0.165, 1.00)` | `0.165 (94.00%)`，`0.380 (6.00%)` | 0.1779 |
| `1` | PMMA | `(0.140, 0.18)`，`(0.400, 0.55)`，`(1.850, 0.27)` | `0.140 (16.92%)`，`0.400 (51.70%)`，`0.380 (6.00%)`，`1.850 (25.38%)` | 0.7228 |
| `2` | PE | `(0.130, 0.17)`，`(0.390, 0.57)`，`(2.500, 0.26)` | `0.130 (15.98%)`，`0.390 (53.58%)`，`0.380 (6.00%)`，`2.500 (24.44%)` | 0.8635 |

- **提示参考模式（`source_mode == 2`，`source` 位置切换为非辐射共同参考脉冲发生器，由 `timing` 施加停止参考延迟）**：每秒 `800` 对；两臂分别直接从对应全能峰高斯分布（`1274.537 keV`、`511 keV`，无康普顿连续谱）抽脉冲高度，无样品衰变、无偶然对；时间差 $t = \text{reference\_delay\_ns} + \varepsilon$，受相同双能窗与响应预设作用。

### 4. 模型边界与未建模项

本有效模型明确不模拟以下物理与仪器效应：
- 探测器死时间、脉冲堆积（pile-up）及 TAC 多重命中死区；
- 真实探头几何开角、源—样品吸收自衰减及具体闪烁体的康普顿克莱因-仁科能量沉积谱形；
- 逐粒子精确到达时刻与跨秒独立单脉冲拼接（采用低占有率 $r_{\text{arm}} W \ll 1$ 有效偶然符合近似）；
- 邻正电子素三光子（$3\gamma$）连续能谱贡献。

## 刻度契约、反剧透与档案语义

- **空条件固定映射刻度**：三台谱仪（`start_mca`、`stop_mca`、`time_mca`）均声明 `calibration_parameters=()`，刻度仅绑定实验、设备、道数与原生轴（`keV` / `ns`）。切换 `source_mode`、`sample`、双能窗、`reference_delay_ns` 或 `timing_profile` 仅改变输入分布或系统分辨率，不改变道号与物理坐标的线性映射，已建立的时间刻度与能谱刻度保持适用。
- **公开状态与反剧透边界**：
  - `particle_flow(settings)` 仅返回公开定性/工况字段 `("kind", "path", "source_mode", "sample")`（`kind="pals"`），不消耗随机数，不暴露寿命组分真值、6% 源包封比例、单臂率或峰概率常数；提示参考工况对应 `source` 位置作为共同参考脉冲发生器向两臂送出非辐射共同参考脉冲（停止参考延迟在 `timing` 施加）的拓扑语义；
  - 学生手册与装置总览严格遵守 [documentation-guide.md](documentation-guide.md)，仅使用公开核数据（$^{22}\text{Na}$ 的 `1274.537 keV` 与 `511 keV`）与操作面板范围（`0–1536 keV`、`0–8 ns`、推荐紧窗 `1275±80 / 511±45 keV`），不剧透隐藏寿命常数、精确 FWHM、精确道宽及理论计数率。
- **存档与跨端语义**：支持 `.nuclemu`（v2）、刻度（v3）与 CSV/JSON 往返；默认下载文件名前缀为 `PALS_时间`；打包验收样本 `packaging/samples/PALS.nuclemu` 使用固定种子 `187`，包含由提示延迟实测峰心制作的单份时间刻度，以及三台独立谱仪同开采集的 `3 s` 铝紧窗原始能谱与时间谱（文件保存直方图与门条件，不存逐事件）。单项导出交换 CSV（`nuclemu.item/2`）按采样窗展开逐道计数，本地分析须按 `channel` 跨全部 `window` 对 `counts` 求和且每个 `window` 的 `exposure_s` 仅累加一次；CLI `run --output *.csv`（`nuclemu.analysis/1`）则直接按段汇总。在固定种子与相同操作时间线下，CLI 与 GUI 逐道严格一致。

## 固定种子 CLI 复验与示范数据

以下全部数值均由当前仓库代码在固定种子 `seed = 187` 下于独立仓库外系统临时目录实跑 `python -B -m nuclemu` CLI 命令生成（验收后已清理），与下文复验命令一一对应。

### 1. 提示延迟 `0 / 4 ns` 时间刻度与快／宽时间分辨率实测（每段 10 s）

```powershell
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --device spectrum:time_mca --set source_mode=2 `
  --step "10,reference_delay_ns=0" `
  --step "10,reference_delay_ns=4" `
  --step "10,reference_delay_ns=0,timing_profile=1" `
  --output prompt.json
python -B -m nuclemu calibrate pals --device spectrum:time_mca --points 127.45583039 0 287.47735407 4 --output time-cal.json
```

| 段号 | 工况（`source_mode=2`，宽窗） | 实际曝光 / s | 全谱计数 | 实测峰心 / 道 | 样本标准差 / 道 | 换算 FWHM / ns | 理论 FWHM / ns |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | `reference_delay_ns=0`，快定时 | 10 | 7,924 | 127.45583039 | 4.643358 | 0.27332 | 0.2705 |
| 2 | `reference_delay_ns=4`，快定时 | 10 | 8,103 | 287.47735407 | 4.614118 | — | — |
| 3 | `reference_delay_ns=0`，宽响应 | 10 | 8,054 | 127.47069779 | 8.532855 | 0.50227 | 0.5003 |

- 两提示峰间距 `160.021524` 道（理论 `160.0` 道），道宽 $b = 4.0 / 160.021524 = 0.02499664\text{ ns/道}$（理论 `0.02500000 ns/道`）；
- `time-cal.json` 写出 `format = "nuclemu.calibration/3"`、`device = "time_mca"`、`channels = 1024`、`quantity = "time"`、`unit = "ns"`、`conditions = {}`，线性映射为 $t(c) = -3.185967 + 0.02499664\,c\text{ (ns)}$。

### 2. 同种子同区间双能窗单调性与两臂能谱不变性验证（每组 10 s，三台谱仪同开）

本组 5 条命令采用**同一随机种子与同一结算时间线**的独立运行（同输入对照），用于验证两臂全能谱逐道严格相等及收紧能窗时时间谱逐道单调不增；课堂在同一会话内先宽后紧的顺序独立重采则属于独立时间步抽样，仅要求等曝光下谱形与总计数率在统计误差内一致。

```powershell
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set sample=0 --duration 10 --output gate-wide.json
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set sample=0 --set start_half_width_kev=80 --duration 10 --output gate-start.json
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set sample=0 --set stop_half_width_kev=45 --duration 10 --output gate-stop.json
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set sample=0 --set start_half_width_kev=80 --set stop_half_width_kev=45 --duration 10 --output gate-tight.json
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set sample=0 --set start_center_kev=511 --set start_half_width_kev=45 --set stop_center_kev=1275 --set stop_half_width_kev=80 --duration 10 --output gate-cross.json
```

| 能窗设置（起始 / 停止，keV） | 实际曝光 / s | `start_mca` 总计数 | `stop_mca` 总计数 | `time_mca` 总计数（率 / s⁻¹） | 负侧带 `ch 8..87` 计数 | 逐道核验结论 |
|---|---:|---:|---:|---:|---:|---|
| 宽窗（`1275±1536` / `511±1536`） | 10 | 246,733 | 285,920 | 6,128（612.8） | 12 | 基准 |
| 仅收紧起始窗（`1275±80` / 全开） | 10 | 246,733 | 285,920 | 3,976（397.6） | 3 | 臂谱逐道全等，时间谱逐道 $\le$ 宽窗 |
| 仅收紧停止窗（全开 / `511±45`） | 10 | 246,733 | 285,920 | 4,213（421.3） | 5 | 臂谱逐道全等，时间谱逐道 $\le$ 宽窗 |
| 推荐紧窗（`1275±80` / `511±45`） | 10 | 246,733 | 285,920 | 2,736（273.6） | 1 | 臂谱逐道全等，时间谱逐道 $\le$ 单门 |
| 交叉反例窗（`511±45` / `1275±80`） | 10 | 246,733 | 285,920 | 8（0.8） | 0 | 臂谱逐道全等，真峰完全消失（仅平坦偶然对） |

### 3. 60 s 本底／宽窗／紧窗对照与三样品寿命谱拟合

```powershell
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --device spectrum:time_mca --calibration time-cal.json `
  --step "60,source_mode=0,start_half_width_kev=80,stop_half_width_kev=45" `
  --step "60,source_mode=1,sample=0,start_half_width_kev=1536,stop_half_width_kev=1536" `
  --step "60,source_mode=1,sample=0,start_half_width_kev=80,stop_half_width_kev=45" `
  --output gate-60s.json
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set start_half_width_kev=80 --set stop_half_width_kev=45 --device spectrum:time_mca --calibration time-cal.json `
  --step "60,sample=0" --step "60,sample=1" --step "60,sample=2" `
  --package samples.nuclemu --output samples.json --output samples.csv
```

- **60 s 本底／宽窗／紧窗对照（`gate-60s.json`）**：
  - 本底紧窗（`source_mode=0`）：总计数 `0`（`0.00 s⁻¹`），负侧带 `ch 8..87` 计数 `0`；
  - 铝宽窗（`±1536 keV`）：总计数 `36,812`（`613.53 s⁻¹`），负侧带 `ch 8..87`（`-3` 至 `-1 ns` 共 80 道）计数 `75`（`0.9375 次/道`，`0.01562 s⁻¹/道`，理论 `0.01680 s⁻¹/道`）；
  - 铝紧窗（`1275±80 / 511±45 keV`）：总计数 `16,606`（`276.77 s⁻¹`），负侧带 `ch 8..87` 计数 `17`（`0.2125 次/道`，`0.00354 s⁻¹/道`，理论 `0.00313 s⁻¹/道`）。
- **60 s 紧窗三样品主序列（`samples.json` / `samples.csv`，`3,072` 行均带有效 `ns` 坐标）**：

| 段号 | 样品 | 实际曝光 / s | 全谱计数 | 总率 / s⁻¹ | 负侧带 `ch 8..87`（每道本底） | 晚尾 `ch 208..599` 计数 | 寿命反演实测结果（理论参考） |
|---:|---|---:|---:|---:|---:|---:|---|
| 1 | 铝（`sample=0`） | 60 | 16,509 | 275.15 | `12`（`0.1500`） | 75 | `[-1, 2) ns` 扣本底质心偏移 `0.1770 ns`（含 6% 源包封与有限区间截断的理论有效期望 `0.1772 ns`）；`[-1, 3) ns` 单 EMG 泊松 MLE 有效寿命 $\tau_{\text{eff}} = 0.1768 \pm 0.0016\text{ ns}$（全区间含包封理论均值 $\bar{\tau} = 0.1779\text{ ns}$，纯铝内组分 `0.165 ns`） |
| 2 | PMMA（`sample=1`） | 60 | 16,651 | 277.52 | `19`（`0.2375`） | 1,513 | 泊松单指数+常数尾拟合：$t \ge 1.5\text{ ns}$ 得 `1.5970 ± 0.0403 ns`、$t \ge 2.0\text{ ns}$ 得 `1.7948 ± 0.0557 ns`、$t \ge 2.5\text{ ns}$ 得 `1.8071 ± 0.0660 ns`（理论长分量 `1.850 ns`） |
| 3 | PE（`sample=2`） | 60 | 16,803 | 280.05 | `13`（`0.1625`） | 1,924 | 泊松单指数+常数尾拟合：$t \ge 1.5\text{ ns}$ 得 `2.2263 ± 0.0525 ns`、$t \ge 2.0\text{ ns}$ 得 `2.3872 ± 0.0655 ns`、$t \ge 2.5\text{ ns}$ 得 `2.4580 ± 0.0771 ns`（理论长分量 `2.500 ns`） |

### 4. `3 s` 三谱仪同开发布样本与 `.nuclemu` / CSV / JSON 往返验证

```powershell
python -B -m nuclemu run pals --seed 187 --enable-output pals_time --set source_mode=1 --set start_half_width_kev=80 --set stop_half_width_kev=45 --duration 3 `
  --window start_mca=1 --window stop_mca=1 --window time_mca=1 `
  --calibration time-cal.json --package PALS.nuclemu --output release.json --output release.csv
python -B -m nuclemu files inspect PALS.nuclemu
```

- 3 s 铝紧窗三台谱仪同时采集结果：`start_mca` 计数 `74,099`（`24,699.7 s⁻¹`）、`stop_mca` 计数 `85,946`（`28,648.7 s⁻¹`）、`time_mca` 计数 `819`（`273.0 s⁻¹`）。
- 打包与往返核验：`files inspect PALS.nuclemu` 返回 `format = "nuclemu.experiment/2"`、`experiment = "pals"`，含 `3` 条 `PALS_` 前缀 3 s 测量记录（`start_mca`、`stop_mca`、`time_mca`）、`1` 条 `time_mca` 空条件时间刻度及 `3` 段 `seed = 187` 独立轮次元数据（每段 `initial_outputs = {"pals_start": true, "pals_stop": true, "pals_time": true}`）；`release.csv` 共 `2,048` 行（`start_mca` `512` 行与 `stop_mca` `512` 行 `coordinate` 为空，`time_mca` `1,024` 行全部带有效 `ns` 坐标）；对 `time_mca` 单项执行 `files export` 导出 `.csv`（含首行元数据和表头共 `3,074` 行，即 `3 × 1,024 = 3,072` 条按窗展开的数据行）与 `.json` 后，经 `files import` 导回新 `.nuclemu` 包均通过 `files inspect` 校验。

### 课程专项测试入口

在仓库根目录运行模型、CLI 与浏览器专项测试：

```text
python -B -m pytest -q tests/test_pals.py tests/test_pals_browser.py
```

## 公开参考

- [DDEP — Monographie BIPM-5 Vol. 5 (²²Na)](https://www.bipm.org/documents/20126/53814638/Monographie%20BIPM-5%20-%20Volume%205%20%282010%29.pdf/16dbe6ec-914a-9228-ed5a-8dcb9cea7de0#page=29)（$^{22}\text{Na}$ 的 `1274.537 keV` 提示 γ 射线衰变数据）
- [Marmara University PALS Lab](https://positron-fzk-fen.marmara.edu.tr/en/right-menu/general-information/positron-annihilation-lifetime-spectroscopy)（双快闪烁探头夹层源位与 PALS 原理）
- [NIST Positron Annihilation Lifetime Spectrometer](https://www.nist.gov/laboratories/tools-instruments/positron-annihilation-lifetime-spectrometer)（约 `270 ps` 台式 PALS 系统分辨率与 Kapton 包封源参考）
- [ORTEC Model 567 Manual §5.1（印刷第 9 页）](https://www.manualslib.com/manual/1875886/Ortec-567.html?page=15)（已知停止延迟峰位差时间刻度与系统时间分辨率测定）
- [NC State Positron User Facility](https://nrp.ne.ncsu.edu/user-facilities-services/positron-user-facility/) · [Polyethylene PALS Study (PMC10857360)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10857360/) · [Al and Reference Materials PALS Study](https://bamsjournal.com/article/549091/en)（金属直接湮没与聚合物邻正电子素拾取湮没参考）
