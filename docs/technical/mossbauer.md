# 穆斯堡尔透射谱 · 技术参考

操作与空白记录表见[学生手册](../student/mossbauer.md)，课堂安排与教学要点见[教师用书](../teacher/mossbauer.md)，[本册目录](README.md)连接公共接口。本页汇总穆斯堡尔透射谱课程的物理模型、原生速度轴与双参数条件刻度契约、设备绑定、适用边界与复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/mossbauer.py`](../../nuclemu/experiments/mossbauer.py)；[课程设计稿](../design/mossbauer-spectroscopy.md)。 |
| 模型常数、方程与公开出处 | [模型参考穆斯堡尔透射谱节](model-reference.md#mossbauer)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与条件刻度绑定 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `mossbauer`，文件短码为 `MOSS`，界面显示名称为“穆斯堡尔透射谱”。

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 速度驱动源座 | `source_mode`（`0`: 空源座，`1`: Co-57(Rh) 穆斯堡尔源；默认 `0`）、`velocity_max_mm_s`（`2.0`–`12.0 mm/s`，浮点，默认 `8.0`）、`drive_mode`（`0`: 单程等加速度，`1`: 往返等加速度；默认 `0`） | `source` |
| `absorber` | `sample` | 吸收体支架 | `absorber`（`0`: 空吸收体，`1`: α-Fe 金属铁箔，`2`: 310 不锈钢箔，`3`: 亚硝基铁氰化钠 SNP，`4`: α-Fe₂O₃ 赤铁矿；默认 `0`） | `foil` |
| `detector` | `detector` | 14.4 keV 比例计数器 | `output="moss_spectrum"` | `silicon` |
| `mca` | `instrument` | 多道定标器 | `device="mca"`（`kind="spectrum"`, `channels=512`, `input="moss_spectrum"`, `axis=Axis("velocity", "mm/s")`, `calibration_parameters=("velocity_max_mm_s", "drive_mode")`） | `mca` |

连接关系：
- `source -> absorber`（`particle`，“多普勒调制 γ 射线”）
- `absorber -> detector`（`particle`，“透射 γ 射线”）
- `detector -> mca`（`signal`，“单道选能计数脉冲”）

参数校验边界：
- `source_mode` 仅允许整数 `0`、`1`（拒绝越界值、布尔值及非整数）；
- `velocity_max_mm_s` 仅允许 `2.0`–`12.0` 范围内的有限浮点数（拒绝越界值、NaN/Inf 与布尔值）；
- `drive_mode` 仅允许整数 `0`、`1`（拒绝越界值、布尔值及非整数）；
- `absorber` 仅允许整数 `0`、`1`、`2`、`3`、`4`（拒绝越界值、布尔值及非整数）。

### 冻结 `SignalOutput` 契约

`detector` 部件通过 `output="moss_spectrum"` 输出 512 道多道定标计数；输出开关仅控制送往多道定标器的电信号通断，不改变放射源或驱动参数。保持内部 `SignalOutput.response` 原文不变，目录、CLI 与交换文件自动使用其[公开响应标识](exchange.md#公开响应标识)。输出单位为 `count`，时间单位为 `s`，原生谱仪物理轴为 `Axis("velocity", "mm/s")`（界面本地化标签为“速度”）。

- `id = "moss_spectrum"`，`label = "穆斯堡尔透射多道定标输出"`，`channels = 512`
  - `response = "Co-57(Rh) 14.4 keV 穆斯堡尔透射多道定标有效模型（v1）；512 道等加速度单程/往返相位扫描、换向与源位移非均匀驻留基线、薄吸收体洛伦兹共振透射谷（α-Fe、SS-310、SNP、α-Fe₂O₃）与平滑本底，不模拟厚吸收体饱和展宽、余弦展宽与探测器死时间。"`

## 物理模型与冻结参数

### 1. 相位道与多普勒速度映射（$N = 512$，$k = 0\dots 511$）

- **单程等加速度（`drive_mode == 0`）**：
  $$u_k = \frac{k + 0.5}{512}, \qquad v_k = -v_{\max} + 2 v_{\max} u_k$$
  速度从 $-v_{\max}$ 单调递增至 $+v_{\max}$，每道速度步长 $\Delta v_{\text{ch}} = 2 v_{\max} / 512$（例如 $v_{\max} = 8.0\text{ mm/s}$ 时为 `0.03125 mm/s·道⁻¹`）。
- **往返等加速度（`drive_mode == 1`）**：
  - 正向半程（$0 \le k < 256$）：$u_k = \frac{k + 0.5}{256}$，$v_k = -v_{\max} + 2 v_{\max} u_k$（升序 $-v_{\max} \to +v_{\max}$）；
  - 反向半程（$256 \le k < 512$）：$u_k = \frac{(k - 256) + 0.5}{256}$，$v_k = +v_{\max} - 2 v_{\max} u_k$（降序 $+v_{\max} \to -v_{\max}$）。
  每半程速度步长为 $2 v_{\max} / 256$（同 $v_{\max}$ 下为单程的 2 倍），两半程严格满足镜像关系 $v_{511 - k} = v_k$。

### 2. 非均匀驻留与几何基线权重 $w_k$

令无量纲相位坐标 $x_k = 2 u_k - 1 \in (-1, 1)$：
- **单程（`drive_mode == 0`）**：
  $$w_{\text{raw}}(k) = 1 + 0.08\, x_k^2$$
- **往返（`drive_mode == 1`）**：
  - 正向半程（$0 \le k < 256$）：$w_{\text{raw}}(k) = 1 + 0.08\, x_k^2 - 0.04\,(1 - x_k^2) = 0.96 + 0.12\, x_k^2$（按正速度靠近探测器约定，首程速度由负转正、半程内速度变号，积分位移 $z(u) = -v_{\max} T u(1 - u) \le 0$ 使源在首程中点离探测器最远、立体角几何贡献为负）；
  - 反向半程（$256 \le k < 512$）：$w_{\text{raw}}(k) = 1 + 0.08\, x_k^2 + 0.04\,(1 - x_k^2) = 1.04 + 0.04\, x_k^2$（后程速度由正转负、半程内速度变号，积分位移 $z(u) = +v_{\max} T u(1 - u) \ge 0$ 使源在后程中点离探测器最近、立体角几何贡献为正）。
  注意两半程的**总权重**均为边高中低（正向边缘较中点高 `+12.40%`，反向边缘较中点高 `+3.82%`，反向中点较正向中点高 `+8.33%` / 正向较反向低 `-7.69%`；空吸收体 `ch 127/128` 期望 `46.9534 s⁻¹`、`ch 383/384` 期望 `50.8494 s⁻¹`）；仅在扣除共同换向驻留项 $1 + 0.08\,x_k^2$ 后（或对正向半程镜像道取半差 $[w_k - w_{511-k}]/2$），正反半程的立体角几何贡献 $\mp 0.04(1 - x_k^2)$ 才呈现首程为负、后程为正且曲率反号。
- **均值归一**：
  $$w_k = \frac{512\, w_{\text{raw}}(k)}{\sum_{m=0}^{511} w_{\text{raw}}(m)}, \qquad \frac{1}{512}\sum_{k=0}^{511} w_k = 1$$

关键道位精确权重核对：

| 扫描模式 | `ch 0` | `ch 128` | `ch 255` | `ch 256` | `ch 384` | `ch 511` | $\min(w_k)$ | $\max(w_k)$ |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 单程（`drive_mode = 0`） | 1.0516 | 0.9934 | 0.9740 | 0.9740 | 0.9937 | 1.0516 | 0.9740 | 1.0516 |
| 往返（`drive_mode = 1`） | 1.0510 | 0.9351 | 1.0510 | 1.0516 | 1.0130 | 1.0516 | 0.9351 | 1.0516 |

### 3. 薄吸收体洛伦兹共振透射函数与冻结吸收体表

相对室温 $\alpha\text{-Fe}$ 零速中心，薄吸收体共振透射函数为：

$$T_{\text{res}}(v) = 1 - \sum_{j} \frac{d_j \, (\Gamma_j / 2)^2}{(v - v_j)^2 + (\Gamma_j / 2)^2}$$

| `absorber` | 显示名称 | $T_{\text{nonres}}$ | 线位 $v_j$ / (mm/s) | 相对谷深 $d_j$ | 线宽 $\Gamma_j$ / (mm/s) | 对应物理参数 |
|---:|---|---:|---|---|---:|---|
| `0` | 空吸收体 | `1.00` | 无 | 无 | — | 基线参考（$T_{\text{res}} \equiv 1$） |
| `1` | α-Fe 金属铁箔 | `0.88` | `-5.312, -3.076, -0.840, +0.840, +3.076, +5.312` | `0.18, 0.12, 0.06, 0.06, 0.12, 0.18` | `0.28` | $\delta = 0$，$\Delta_g = 3.916$，$\Delta_e = 2.236$，$\mu_e/\mu_g = -1.7130$，$B_{\text{hf}} = 33.0\text{ T}$ |
| `2` | 310 不锈钢箔 | `0.88` | `-0.090` | `0.20` | `0.34` | $\delta = -0.090\text{ mm/s}$（顺磁单线） |
| `3` | 亚硝基铁氰化钠 SNP | `0.90` | `-1.1095, +0.5955` | `0.15, 0.15` | `0.28` | $\delta = -0.257\text{ mm/s}$，$\Delta E_Q = 1.705\text{ mm/s}$ |
| `4` | α-Fe₂O₃ 赤铁矿 | `0.86` | `-8.052, -4.349, -0.846, +1.786, +5.289, +8.592` | `0.16, 0.11, 0.055, 0.055, 0.11, 0.16` | `0.30` | $\delta = +0.370\text{ mm/s}$，$\varepsilon = -0.100\text{ mm/s}$，$\Delta_g = 6.1351$，$\Delta_e = 3.5031$，$B_{\text{hf}} = 51.7\text{ T}$ |

### 4. 计数率与泊松抽样

- 无源环境本底总率 $R_{\text{bg}} = 102.4\text{ s}^{-1}$（每道均一 `0.20 s⁻¹`，不依赖 $w_k$）；
- 装入 $^{57}\text{Co}$(Rh) 源（`source_mode == 1`）时，无吸收总透射基线率 $R_0 = 25600.0\text{ s}^{-1}$（平均每道 `50.0 s⁻¹`，60 s 平均每道约 `3,000` 计数，相对统计涨落约 `1.8%`）；
- 第 $k$ 道期望计数率：
  $$\lambda_k = \frac{R_{\text{bg}}}{512} + \mathbf{1}_{\text{source\_mode}=1} \cdot \frac{R_0}{512}\, w_k\, T_{\text{nonres}}\, T_{\text{res}}(v_k)$$
- 每次 `measure(settings, start_s, end_s, rng)` 对每道 $k = 0\dots 511$ 独立调用 `poisson(lambda_k * (end_s - start_s), rng)`。

### 5. 模型边界与未建模项

本有效模型明确不模拟以下高阶物理与仪器效应：
- 厚吸收体透射积分导致的饱和线宽展宽与非洛伦兹吸收轮廓；
- 源与探测器有限立体角引起的余弦多普勒展宽（cosine smearing）；
- 机电驱动换能器的速度非线性与相位漂移；
- 非 14.4 keV 杂散射线（如 122 keV 康普顿本底）的单道甄别窗漂移与探测器死时间。

## 双参数条件速度刻度与反剧透契约

- **条件速度刻度语义**：`Device("mca", ..., axis=Axis("velocity", "mm/s"), calibration_parameters=("velocity_max_mm_s", "drive_mode"))` 声明速度刻度同时绑定 `velocity_max_mm_s` 与 `drive_mode`，且仅适用于单程等加速度模式（`drive_mode == 0`），其适用性取决于**所选谱本身记录的采集工况**与仪器当前生效刻度：
  - **往返刻度集中拒绝**：因往返模式（`drive_mode == 1`）前后半程速度方向相反、全谱不满足单一线性映射，`Calibration` 构造、`from_document`、CLI `calibrate` / `run` / `files inspect` / `files import` 与 Web 界面均集中拒绝建立或载入 `drive_mode == 1` 的全域速度刻度；往返谱始终保持原始道号显示并导出作分程分析；
  - 在同一单程 `velocity_max_mm_s` 下切换 `absorber`（`0`–`4`）或 `source_mode`（`0`–`1`），当前生效的速度刻度保持适用；
  - 改变 `velocity_max_mm_s`（如 `8.0 -> 4.0` 或 `8.0 -> 10.0`）或切换 `drive_mode`（`0 -> 1`）后，此前在原工况已保存的历史谱仍保留各自绑定的刻度，而在新工况下新采的谱自动判为不适用，谱图与 ROI 退回道号显示，导出 CSV 的 `coordinate` 列留空；
  - **单仪器单一当前生效刻度（区分历史谱与新谱）**：`lab.calibrations["mca"]` 仅保存一份当前生效刻度。应用新范围刻度（如 `CAL-10`）后，切回“当前谱”查看先前已保存的 `8.0 mm/s` 历史谱仍会显示该历史谱绑定的 `CAL-8`；但若切回 `8.0 mm/s` 单程并清空**新采**道谱，当前生效刻度仍为 `CAL-10`，不会自动为新谱恢复 `CAL-8`（需从“实验记录”导出 `CAL-8` JSON 后通过“载入刻度”载入，或在“两点速度刻度”重新填入两点点击“应用刻度”）；
  - 跨越不同 `velocity_max_mm_s` 或 `drive_mode` 混合累计的道谱不满足单一扫描工况条件，即便后续再把面板参数切回原值，该混采谱仍无有效刻度。
- **反剧透与公开状态边界**：
  - `particle_flow(settings)` 仅返回公开定性/工况字段 `("kind", "path", "absorber", "velocity_max_mm_s", "drive_mode")`（`kind="mossbauer"`），不消耗随机数，不暴露任何内部线位 $v_j$、谷深 $d_j$、线宽 $\Gamma_j$、非共振透射因子 $T_{\text{nonres}}$ 或基线权重 $w_k$ 常数；
  - 学生手册与装置文案严格遵守 [documentation-guide.md](documentation-guide.md)，仅公开公认的室温 $\alpha\text{-Fe}$ 速度标定标准线位（`-5.312, -3.076, -0.840, +0.840, +3.076, +5.312 mm/s`）与标准磁场 `33.0 T`，不泄露 $d_j$、$\Gamma_j$、$R_0$、$w_k$ 系数、$T_{\text{nonres}}$、其余样品超精细真值及内部代码标识符。
- **存档与跨端语义**：支持 `.nuclemu`（v2）、双参数条件刻度（v3）与 512 道 CSV/JSON 往返；默认下载文件名前缀为 `MOSS_时间`；打包验收样本 `packaging/samples/MOSS.nuclemu` 使用固定种子 `187`（含 `10 s`、`8.0 mm/s` 单程 α-Fe 透射谱与 `mm/s` 两点条件速度刻度）。单项导出交换 CSV（`nuclemu.item/2`）首行为 `# ` 元数据注释，数据行按采样窗展开（列 `experiment,device,window,channel,quantity,unit,coordinate,counts,exposure_s,parts`，例如 60 s 含 `60 × 512 = 30,720` 数据行），本地读取单项交换 CSV 时须按 `channel` 跨全部 `window` 对 `counts` 求和且每个 `window` 的 `exposure_s` 仅累加一次；CLI `run --output *.csv`（`nuclemu.analysis/1`）则直接按段汇总为每段 `512` 行。在固定随机种子与相同操作时间线下，CLI 与 GUI 逐道严格一致。

## 固定种子 CLI 复验与示范数据

以下全部数值由当前仓库代码在固定种子 `seed = 187` 下实跑 `python -B -m nuclemu` CLI 命令生成（所有临时产物均生成于仓库外系统临时目录并在验收后清理），与下文复验命令一一对应。全部归一透射谱均按同工况 60 s 空吸收体参考谱逐道计算 $T(k) = [N(k)/t] / [N_0(k)/t_0]$，并以加权非线性最小二乘（权重 $w_k = 1/u^2(T(k))$）做洛伦兹吸收谷拟合。

### 1. `8.0 mm/s` 单程空源本底、参考基线、$\alpha\text{-Fe}$ 标定与双参数条件刻度退回验证

```powershell
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum `
  --step "20,source_mode=0,velocity_max_mm_s=8.0,drive_mode=0,absorber=0" `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=0,absorber=0" `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=0,absorber=1" `
  --output moss-cal8.json
python -B -m nuclemu calibrate mossbauer --device spectrum:mca --set velocity_max_mm_s=8.0 --set drive_mode=0 --points 85.632 -5.312 425.485 5.312 --output moss-cal-8.json
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum --calibration moss-cal-8.json --step "60,source_mode=1,velocity_max_mm_s=4.0,drive_mode=0,absorber=1" --roi 45:75 --output moss-4v.csv
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum --calibration moss-cal-8.json --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=1,absorber=1" --roi 30:55 --output moss-bi-inval.csv
```

- **基础采集与单程基线核对（`moss-cal8.json`）**：
  - 段 1（空源本底，20 s）：全谱计数 `2,118`（`105.90 s⁻¹`，平均每道 `0.2068 s⁻¹`，理论 `0.2000 s⁻¹`）；
  - 段 2（空吸收体参考基线，60 s）：全谱计数 `1,542,268`（`25,704.5 s⁻¹`，理论 `25,702.4 s⁻¹`）；边缘 32 道（`0..15` 与 `496..511`）均值 `52.49 s⁻¹`（理论 `52.56 s⁻¹`），中心 32 道（`240..271`）均值 `49.15 s⁻¹`（理论 `48.91 s⁻¹`），边缘较中心实测高 `+6.80%`（窗口理论 `+7.47%`）；
  - 段 3（$\alpha\text{-Fe}$，60 s）：全谱计数 `1,333,744`（`22,229.1 s⁻¹`，理论 `22,193.7 s⁻¹`）。
- **速度刻度与六线独立检验**：对段 3 按段 2 归一后在本地对 6 条吸收谷做局部洛伦兹拟合，取 1、6 外线拟合谷心道号 `85.632` 与 `425.485` 生成 `moss-cal-8.json`：写出 `format = "nuclemu.calibration/3"`、`quantity = "velocity"`、`unit = "mm/s"`、`conditions = {"drive_mode": 0, "velocity_max_mm_s": 8.0}`，线性映射为 $v(c) = -7.988906 + 0.031261\,c\text{ (mm/s)}$（理论斜率 `0.031250 mm/s·道⁻¹`）。全谱 6 线联合洛伦兹拟合（共享基线 $B = 0.8784$、共享线宽 $\Gamma = 0.2694\text{ mm/s}$）结果如下：

| 谱线 | 参考速度 / (mm/s) | 拟合谷心 / 道 | 换算速度 / (mm/s) | 偏差 / (mm/s) | 拟合谷深 $d_j$ | 用途 |
|---:|---:|---:|---:|---:|---:|---|
| 1 | -5.312 | 85.632 | -5.3120 | 0.0000 | 0.1747 | 标定外线 |
| 2 | -3.076 | 156.372 | -3.1006 | -0.0246 | 0.0979 | 独立检验 |
| 3 | -0.840 | 227.187 | -0.8869 | -0.0469 | 0.0419 | 独立检验 |
| 4 | +0.840 | 283.113 | +0.8614 | +0.0214 | 0.0470 | 独立检验 |
| 5 | +3.076 | 353.662 | +3.0668 | -0.0092 | 0.0981 | 独立检验 |
| 6 | +5.312 | 425.481 | +5.3119 | -0.0001 | 0.1758 | 标定外线 |

- **双参数条件刻度退回验证**：
  - 仅改变 `velocity_max_mm_s=4.0`（`moss-4v.csv`，60 s 总计数 `1,331,753`，`22,195.9 s⁻¹`）：CLI 输出 `calibration does not apply to this segment; channel axis retained`，导出 CSV 共 `512` 行且 `coordinate` 列 `0` 行非空（`quantity = "velocity"`、`unit = "mm/s"` 保留）；
  - 仅改变 `drive_mode=1`（`moss-bi-inval.csv`，60 s 总计数 `1,331,966`，`22,199.4 s⁻¹`，ROI `30:55` 计数 `64,931`、重心 `42.4514` 道）：CLI 同样输出 `calibration does not apply to this segment; channel axis retained`，导出 CSV 共 `512` 行且 `coordinate` 列 `0` 行非空。

### 2. `8.0 mm/s` 单程铁基样品系列与 `.nuclemu` / CSV / JSON 往返验证（每段 60 s）

```powershell
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum --calibration moss-cal-8.json `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=0,absorber=0" `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=0,absorber=1" `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=0,absorber=2" `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=0,absorber=3" `
  --output moss-8.csv --output moss-8.json --package moss-8.nuclemu
python -B -m nuclemu files inspect moss-8.nuclemu
```

以段 1（空吸收体，60 s，`1,542,505` 计数，`25,708.4 s⁻¹`）对段 2–4 归一并在 `moss-cal-8.json` 刻度下做洛伦兹拟合：

| 段号 | 吸收体 | 实际曝光 / s | 全谱计数 | 实测总率 / s⁻¹ | 归一平台 $B$ | 拟合谷心速度 $v_j$ / (mm/s) | 拟合线宽 $\Gamma$ / (mm/s) | 反演超精细参数（理论值） |
|---:|---|---:|---:|---:|---:|---|---:|---|
| 1 | 空吸收体 | 60 | 1,542,505 | 25,708.4 | 1.0000 | — | — | 基线参考（`25,702.4 s⁻¹`） |
| 2 | $\alpha\text{-Fe}$ | 60 | 1,332,951 | 22,215.8 | 0.8804 | `-5.3169, -3.0929, -0.8608, +0.7835, +3.0841, +5.2986` | 0.2611 | $\delta = -0.0068$（`0.000`），$\Delta_g = 3.9107$（`3.916`），$\Delta_e = 2.2428$（`2.236`），$\mu_e/\mu_g = -1.7205$（`-1.7130`） |
| 3 | 310 不锈钢 | 60 | 1,351,020 | 22,517.0 | 0.8808 | `-0.0796`（`c = 253.011`，谷深 `0.1916`） | 0.3318 | $\delta = -0.0796\text{ mm/s}$（`-0.090`） |
| 4 | SNP | 60 | 1,374,851 | 22,914.2 | 0.9005 | `-1.1072, +0.5877`（`c = 220.141, 274.360`） | 0.2665 | $\delta = -0.2597$（`-0.257`），$\Delta E_Q = 1.6949\text{ mm/s}$（`1.705`） |

- **打包与往返核验**：`files inspect moss-8.nuclemu` 返回 `format = "nuclemu.experiment/2"`、`experiment = "mossbauer"`，含 `4` 条 `MOSS_` 前缀 60 s `mca` 测量记录、`1` 条绑定 `{"velocity_max_mm_s": 8.0, "drive_mode": 0}` 的 `mca` 刻度及 `4` 段 `seed = 187` 轮次元数据（每段 `initial_outputs = {"moss_spectrum": true}`）；`moss-8.csv` 共 `2,048` 行（`4 × 512` 道）且全部 `2,048` 行带有效 `velocity` / `mm/s` 坐标；对包内单项记录执行 `nuclemu files export` 导出 `.csv`/`.json` 后再经 `nuclemu files import` 导回新 `.nuclemu` 包均通过 `files inspect` 校验。

### 3. `10.0 mm/s` 单程扩窗标定与 $\alpha\text{-Fe}_2\text{O}_3$ 赤铁矿六线谱实测（每段 60 s）

```powershell
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum `
  --step "60,source_mode=1,velocity_max_mm_s=10.0,drive_mode=0,absorber=0" `
  --step "60,source_mode=1,velocity_max_mm_s=10.0,drive_mode=0,absorber=1" `
  --step "60,source_mode=1,velocity_max_mm_s=10.0,drive_mode=0,absorber=4" `
  --output moss-10.json
python -B -m nuclemu calibrate mossbauer --device spectrum:mca --set velocity_max_mm_s=10.0 --set drive_mode=0 --points 119.536 -5.312 391.016 5.312 --output moss-cal-10.json
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum --calibration moss-cal-10.json `
  --step "60,source_mode=1,velocity_max_mm_s=10.0,drive_mode=0,absorber=0" `
  --step "60,source_mode=1,velocity_max_mm_s=10.0,drive_mode=0,absorber=1" `
  --step "60,source_mode=1,velocity_max_mm_s=10.0,drive_mode=0,absorber=4" `
  --output moss-10-cal.csv --output moss-10-cal.json
```

- 3 段 60 s 全谱计数依次为空吸收体 `1,542,505`（`25,708.4 s⁻¹`）、$\alpha\text{-Fe}$ `1,337,955`（`22,299.2 s⁻¹`）、$\alpha\text{-Fe}_2\text{O}_3$ `1,309,288`（`21,821.5 s⁻¹`）；`moss-10-cal.csv` 共 `1,536` 行（`3 × 512` 道）且全部带有效 `mm/s` 速度坐标。
- `moss-cal-10.json` 绑定 `{"drive_mode": 0, "velocity_max_mm_s": 10.0}`，线性映射为 $v(c) = -9.989879 + 0.039134\,c\text{ (mm/s)}$（理论斜率 `0.039063 mm/s·道⁻¹`）。
- 段 3（$\alpha\text{-Fe}_2\text{O}_3$）按段 1 归一后 6 线联合洛伦兹拟合（$B = 0.8626$，$\Gamma = 0.3269\text{ mm/s}$）：

| 谱线 | 参考速度 / (mm/s) | 拟合谷心 / 道 | 换算速度 / (mm/s) | 偏差 / (mm/s) | 拟合谷深 $d_j$ |
|---:|---:|---:|---:|---:|---:|
| 1 | -8.052 | 49.684 | -8.0455 | +0.0065 | 0.1760 |
| 2 | -4.349 | 144.452 | -4.3369 | +0.0121 | 0.1248 |
| 3 | -0.846 | 233.232 | -0.8627 | -0.0167 | 0.0412 |
| 4 | +1.786 | 300.489 | +1.7693 | -0.0167 | 0.0543 |
| 5 | +5.289 | 390.204 | +5.2802 | -0.0088 | 0.1096 |
| 6 | +8.592 | 475.102 | +8.6026 | +0.0106 | 0.1644 |

- 由上表反演赤铁矿超精细参数：$\delta = +0.3751\text{ mm/s}$（真值 `+0.370`）、$\varepsilon = -0.0966\text{ mm/s}$（真值 `-0.100`）、$\Delta_g = 6.1246\text{ mm/s}$（真值 `6.1351`）、$\Delta_e = 3.5040\text{ mm/s}$（真值 `3.5031`）、$\mu_e/\mu_g = -1.7164$（真值 `-1.7130`）、$B_{\text{hf}} = 51.712\text{ T}$（真值 `51.7 T`，偏差仅 `+0.02%`）。

### 4. `8.0 mm/s` 往返等加速度基线分解与镜像六线归一验证（每段 60 s）

```powershell
python -B -m nuclemu run mossbauer --seed 187 --device spectrum:mca --enable-output moss_spectrum `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=1,absorber=0" `
  --step "60,source_mode=1,velocity_max_mm_s=8.0,drive_mode=1,absorber=1" `
  --output moss-bidir.json
```

- **空吸收体往返基线实测（段 1，60 s，全谱 `1,542,072` 计数，`25,701.2 s⁻¹`）**：
  - 正向半程（`0..255` 道，中点最远）：边缘 32 道（`0..15`、`240..255`）均值 `52.19 s⁻¹`（理论 `52.10`），中心 32 道（`112..143`）均值 `46.91 s⁻¹`（理论 `46.98`），边缘较中点高 `+11.26%`（窗口理论 `+10.88%`）；
  - 反向半程（`256..511` 道，中点最近）：边缘 32 道（`256..271`、`496..511`）均值 `52.81 s⁻¹`（理论 `52.56`），中心 32 道（`368..399`）均值 `50.70 s⁻¹`（理论 `50.86`），边缘较中点高 `+4.17%`（窗口理论 `+3.35%`）；
  - 几何项分离检验：两半程总基线均呈边高中低，但正向中点较反向中点低 `-3.79 s⁻¹`（`-7.47%`，反向较正向高 `+8.07%`；窗口理论 `-3.88 s⁻¹`、`-7.62%` / `+8.25%`）；对正向半程镜像道取半差 $[R_0(k) - R_0(511 - k)]/2$，中心处为 `-1.89 s⁻¹`（窗口理论 `-1.94 s⁻¹`）、边缘处收敛至 `-0.31 s⁻¹`（窗口理论 `-0.23 s⁻¹`），定量复现首程中点最远、后程中点最近的负立体角几何差值。
- **逐道归一后 $\alpha\text{-Fe}$ 镜像六线拟合（段 2，60 s，全谱 `1,332,991` 计数，`22,216.5 s⁻¹`）**：理论相位映射严格满足 $v_{511 - k} = v_k$（即理想镜像和 $k_{\text{正}} + k_{\text{反}} = 511.00$）；在 60 s 有限计数泊松涨落下，正向半程（`B = 0.8821`，`FWHM = 4.79 道`）与反向半程（`B = 0.8783`，`FWHM = 4.02 道`）各自 6 线联合拟合的实测镜像和落在 `509.307–512.308` 道，在统计误差内近似满足镜像关系：

| 谱线 | 参考速度 / (mm/s) | 正向实测道位（理论） | 反向实测道位（理论） | 镜像和 $k_{\text{正}} + k_{\text{反}}$ | 正/反拟合谷深 $d_j$ |
|---:|---:|---:|---:|---:|---|
| 1 | -5.312 | 42.368（42.51） | 468.711（468.49） | 511.079 | `0.1868 / 0.2077` |
| 2 | -3.076 | 77.814（78.28） | 432.725（432.72） | 510.538 | `0.1308 / 0.1151` |
| 3 | -0.840 | 112.185（114.06） | 397.122（396.94） | 509.307 | `0.0476 / 0.0411` |
| 4 | +0.840 | 141.099（140.94） | 369.849（370.06） | 510.949 | `0.0703 / 0.0795` |
| 5 | +3.076 | 178.049（176.72） | 334.259（334.28） | 512.308 | `0.1121 / 0.1066` |
| 6 | +5.312 | 213.088（212.49） | 298.942（298.51） | 512.030 | `0.1571 / 0.1689` |

### 课程专项测试入口

在仓库根目录运行模型、CLI 与浏览器专项测试：

```text
python -B -m pytest -q tests/test_mossbauer.py tests/test_mossbauer_browser.py
```

## 公开参考

- [MIT Junior Lab: Mössbauer Spectroscopy Lab Guide](https://web.mit.edu/shawest/Public/jlab/Mossbauer/labguide.pdf)（$^{57}\text{Fe}$ 14.4 keV 穆斯堡尔透射谱、$\alpha\text{-Fe}$ 标定线位、等加速度驱动与超精细参数测定）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{57}\text{Co}$ 衰变纲图、$^{57}\text{Fe}$ 14.4 keV 能级核磁矩与自然线宽参考数据）
- Gütlich, P., Bill, E., & Trautwein, A. X., *Mössbauer Spectroscopy and Transition Metal Chemistry*, Springer（$\alpha\text{-Fe}$、310 不锈钢、SNP 与 $\alpha\text{-Fe}_2\text{O}_3$ 室温超精细参数文献基准）
