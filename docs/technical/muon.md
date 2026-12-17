# 宇宙线 μ 子寿命与角分布 · 技术参考

操作与空白记录表见[学生手册](../student/muon.md)，课堂安排与教学要点见[教师用书](../teacher/muon.md)，[本册目录](README.md)连接公共接口。本页汇总宇宙线 μ 子寿命与角分布（MUON）课程的物理模型、双独立探测支路与双输出开关契约、有限接受窗箱边积分、冻结响应字符串、适用边界与固定种子复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/muon.py`](../../nuclemu/experiments/muon.py)；[课程设计稿](../design/muon.md)。 |
| 模型常数、方程与公开出处 | [模型参考宇宙线 μ 子节](model-reference.md#muon)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与刻度契约 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `muon`，文件短码为 `MUON`，界面显示名称为“宇宙线 μ 子寿命与角分布”。

### 开放参数与操作位置

| 参数名 | 默认值 | 范围或选项 | 界面标签 / 操作位置 |
|---|---:|---|---|
| `lifetime_mode` | `0` | `0`: 宇宙线衰变，`1`: 偶然参考，`2`: 定时参考 | 寿命信号 / `timing`（寿命定时链路） |
| `acceptance_us` | `20` | `8`: 8 µs，`12`: 12 µs，`20`: 20 µs（下限固定 `0.4 µs`，左闭右开） | 接受窗上限 / `timing`（寿命定时链路） |
| `reference_delay_us` | `2` | `2`: 2 µs，`10`: 10 µs（仅定时参考生效） | 参考延迟 / `timing`（寿命定时链路） |
| `timing_profile` | `0` | `0`: 快定时，`1`: 宽响应 | 定时响应 / `timing`（寿命定时链路） |
| `zenith_deg` | `0` | `0`–`75°` 整数（`0°` 为竖直向上） | 天顶角 / `telescope`（双层符合望远镜） |

### 部件拓扑与两台独立读出设备

装置包含两条独立支路：
- **寿命支路**：`stop_detector`（固定停止闪烁探测器）→ `timing`（寿命定时链路，控制输出 `muon_time`）→ `time_mca`（时间差谱仪）。`lifetime_mode = 0` 时信号起自 `stop_detector`；切至 `1`（偶然参考）或 `2`（定时参考）时，寿命支路在公开 `particle_flow.path` 中起自 `timing`；
- **角分布支路**：`telescope`（双层符合望远镜，从竖直向上转动天顶角，控制输出 `muon_angles`）→ `counter`（望远镜计数器）。

| 读出设备 ID | 显示名 | 绑定输入 | 道数 | 原生轴 / 统计窗 | 刻度条件 |
|---|---|---|---:|---|---|
| `time_mca` | 时间差谱仪 | `muon_time` | `512` | `Axis("time", "µs")` | `{}`（空条件） |
| `counter` | 望远镜计数器 | `muon_angles` | `1` | 单道 0，默认统计窗 `10 s` | 无物理轴 |

### 双独立输出开关与冻结 `SignalOutput` 契约

`muon_time`（寿命定时链路输出）与 `muon_angles`（望远镜符合输出）各自独立启闭，两台仪器（`time_mca`、`counter`）各自保有独立的采集门、实际曝光、采集模式、保存、清空与载入控制：
- 关闭某路输出而对应仪器采集门仍开时，该仪器累计合法零计数与实际曝光；
- 每次调用 `measure()` 时由传入 `rng` 分别派生独立的 `time_rng` 与 `angle_rng`，在种子、寿命工况和结算时刻相同的比较中，改变望远镜 `zenith_deg` 时寿命谱逐道保持一致。两路的分布参数彼此独立。采集中途改工况会触发公共会话分段，结算块改变时，同种子的单次读数也可能改变；
- 同一台仪器中途变更参数时按公共会话自动分段并保留每段工况。

以下两条内部 `SignalOutput.response` 字符串逐字冻结（目录、CLI、Web 状态与交换文件均使用对应 SHA-256 [公开响应标识](exchange.md#公开响应标识)），输出单位为 `count`，时间单位为 `s`：

- `id = "muon_time"`，`label = "寿命定时链路输出"`，`channels = 512`
  - `response = "MUON 停止衰变时间差谱（v1）；同一停止事件关联入射与衰变脉冲，测量时间经定时响应展宽与有限窗选择；含偶然参考和电子延迟参考。"`
  - `sha256:1afd5989998bec4d8754860c3ddb42f5d7aeab1eff4fff92b3d4f2b89ac1a878`
- `id = "muon_angles"`，`label = "望远镜符合输出"`，`channels = 1`
  - `response = "MUON 望远镜符合计数（v1）；固定相对接受锥内对地面方向强度积分，按天顶角和实际曝光作单道泊松读出。"`
  - `sha256:9131ac85880804d3c9edeadeb7065c64158c5fe8ac02d70dac62c90f406e4ef8`

## 物理模型与冻结参数

### 1. 停止衰变时间谱、定时响应与有限接受窗

- **时间分箱**：共 `512` 道（`k = 0..511`），第 $k$ 道左闭右开边界为 $[(k - 12)/25,\,(k - 11)/25)\text{ µs}$，覆盖 `[-0.48, 20.00) µs`，硬件道宽 $\Delta t = 0.04\text{ µs/道}$。所有允许的接受窗边界均严格落在道边上：下限 `0.4 µs` 对应 `k = 22` 左边，上限 `8 / 12 / 20 µs` 分别对应 `k = 212 / 312 / 512`（接受道范围为 `ch 22..211`、`ch 22..311`、`ch 22..511`，共 `190 / 290 / 490` 道）。
- **定时响应预设**：零均值高斯展宽 $\varepsilon \sim \mathcal{N}(0, \sigma^2)$，$\sigma = \text{FWHM}/\sqrt{8\ln 2}$：
  - 快定时（`timing_profile == 0`）：$\text{FWHM} = 0.12\text{ µs}$（`3.00` 道），$\sigma = 0.050959\text{ µs}$（含分箱的矩宽折合值 `0.12304 µs`）；
  - 宽响应（`timing_profile == 1`）：$\text{FWHM} = 0.28\text{ µs}$（`7.00` 道），$\sigma = 0.118905\text{ µs}$（含分箱的矩宽折合值 `0.28132 µs`）。
- **宇宙线衰变（`lifetime_mode == 0`）**：
  - 在开门曝光 $T$ 内抽取 $N_{\text{stop}} \sim \text{Poisson}(60\,T)$ 个独立停止候选；对每个候选仅从同一停止事件抽指数衰变时间 $U \sim \text{Exp}(1/\tau)$（$\tau = 2.1969811\text{ µs}$），测得时间 $t = U + \varepsilon$；
  - 有限接受条件 `0.4 <= t < acceptance_us` 施加于测得的 $t$，窗外直接丢弃不补采；
  - 叠加独立的平坦偶然本底：密度 $\rho_{\text{acc}} = 0.22\text{ s}^{-1}\text{µs}^{-1}$，在当前接受窗内抽取 $\text{Poisson}(0.22\,(\text{acceptance\_us} - 0.4)\,T)$ 次，均匀等概率落入全部接受道（`ch 22 .. last-1`）。
- **偶然参考（`lifetime_mode == 1`）**：不含停止衰变项，仅保留上述接受窗内的平坦偶然本底抽样。
- **定时参考（`lifetime_mode == 2`）**：不叠加宇宙线衰变与偶然本底；抽取 $\text{Poisson}(100\,T)$ 个电子成对脉冲，$t = \text{reference\_delay\_us} + \varepsilon$，受相同接受窗与定时响应预设作用（`2 µs` 与 `10 µs` 理论均值道号 `61.50` 与 `261.50`，相距 `200.0` 道）。

### 2. 双层符合望远镜有限接受锥模型

望远镜相对于自身轴采用半角 $\alpha_0 = 8^\circ$ 的等权方向接受锥（所有可选天顶角 `0°–75°` 的接受锥均完全位于地平线以上）。令：

$$c = \cos 8^\circ = 0.99026807, \qquad C = \frac{1 + c + c^2}{3} = 0.99029964, \qquad S = \frac{1 - C}{2} = 0.00485018, \qquad \frac{S}{C} = 0.00489769$$

则天顶角 $\theta$ 下的期望符合计数率与单道泊松读数为：

$$R(\theta) = 120\,\left[\cos^2\theta + \frac{S}{C}\sin^2\theta\right]\text{ s}^{-1}, \qquad N \sim \text{Poisson}\!\left(R(\theta)\,T\right)$$

其中 `120 s⁻¹` 为教学归一率，`8°` 为相对接收锥模型，不含经标定的有效面积、立体角或探测效率，不可据此换算地面绝对通量。角分布支路不另叠加偶然本底。

### 3. 模型边界与未建模项

本有效模型明确不模拟：
- 停止材料中的 $\mu^-$ 核俘获与 $\mu^+/\mu^-$ 电荷比差异；
- 宇宙线能谱分布、海拔与气压依赖及大倾角大气曲率修正；
- 探测器死时间、跨结算区间微秒级关联事件拼接与详细粒子输运；
- 望远镜绝对有效面积、效率标定与绝对方向通量换算。

## 刻度契约、反剧透与档案语义

- **空条件固定映射刻度**：`time_mca` 声明 `calibration_parameters=()`，具有 `512` 个无量纲道号（`0–511`），刻度仅绑定实验、设备、道数与原生轴（`Axis("time", "µs")`）；仅在应用有效两点时间刻度并开启物理轴后将道号映射为 `µs` 时间坐标（未刻度时以无量纲道号显示，导出 CSV 的 `coordinate` 列留空）。切换 `lifetime_mode`、`acceptance_us`、`reference_delay_us`、`timing_profile` 或 `zenith_deg` 均不改变硬件道宽，已建 µs 时间刻度持续适用。
- **公开状态与反剧透边界**：
  - `particle_flow(settings)` 仅返回公开字段 `("kind", "path", "lifetime_mode", "zenith_deg")`（`kind="muon"`），不消耗随机数，不暴露 $\tau$、停止率、偶然密度、FWHM、竖直率或 `8°` 锥角；
  - `lifetime_mode == 0` 时 `path = ["stop_detector", "timing", "time_mca", "telescope", "counter"]`，参考模式（`1` 或 `2`）时 `path = ["timing", "time_mca", "telescope", "counter"]`；正式接线由 `connections` 定义；
  - 学生手册与装置总览严格遵守 [documentation-guide.md](documentation-guide.md)，仅出现界面可见范围（`0.4 µs`、`8/12/20 µs`、`2/10 µs`、`0°–75°`、`512` 道）与公开物理概念，不剧透隐藏常数，且不引入当前课程未建模的死时间等术语。
- **存档与跨端语义**：支持 `.nuclemu`（v2）、刻度（v3）与 CSV/JSON 往返；默认下载文件名前缀为 `MUON_时间`。单项导出交换 CSV（`nuclemu.item/2`）按采样窗展开逐道计数，本地分析对 `time_mca` 须按 `channel` 跨全部 `window` 累加 `counts` 且每窗 `exposure_s` 仅计一次，对 `counter` 按窗累加计数与 `exposure_s`；CLI `run --output *.csv`（`nuclemu.analysis/1`）按段直接汇总，有表头，每段每设备每道一行数据，可用于计算和作图。`files export --item` 生成的单项交换 CSV 有元数据行、表头和逐窗数据，保存窗预设、实际曝光、工况与适用刻度，可用 `files import` 重导。

## 固定种子 CLI 复验与示范数据

以下全部实测数值均由当前仓库代码在固定种子 `seed = 187` 下于仓库外独立系统临时目录实跑 `python -B -m nuclemu` CLI 命令生成，与下文命令逐一对应。

### 1. 电子定时参考 `2 / 10 µs` 刻度与快／宽时间分辨率实测（每段 10 s）

```powershell
python -B -m nuclemu run muon --seed 187 --enable-output muon_time --device spectrum:time_mca --set lifetime_mode=2 `
  --step "10,reference_delay_us=2" `
  --step "10,reference_delay_us=10" `
  --step "10,reference_delay_us=2,timing_profile=1" `
  --output prompt.json
python -B -m nuclemu calibrate muon --device spectrum:time_mca --points '61.55602988260406' 2 '261.5811088295688' 10 --output time-cal.json
```

| 段号 | 工况（`lifetime_mode=2`，`acceptance_us=20`） | 实际曝光 / s | 全谱计数 | 实测峰心 / 道 | 二阶矩宽 / 道 | 矩宽折合 FWHM / µs | 理论含分箱矩宽折合 FWHM / µs |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | `reference_delay_us=2`，快定时 | 10 | 937 | 61.55602988 | 1.276714 | 0.12024 | 0.12304 |
| 2 | `reference_delay_us=10`，快定时 | 10 | 974 | 261.58110883 | 1.323881 | 0.12468 | 0.12304 |
| 3 | `reference_delay_us=2`，宽响应 | 10 | 1,031 | 61.31134821 | 2.981524 | 0.28080 | 0.28132 |

- 计数为 $n_k$ 的道中心编号为 $k$，峰心为 $c=\sum_k k n_k/N$，二阶矩宽为 $s_c=\sqrt{\sum_k n_k(k-c)^2/N}$，其中 $N=\sum_k n_k$。表中实测宽度为 $\sqrt{8\ln2}\,b\,s_c$。理论含分箱值为 $\sqrt{8\ln2}\sqrt{\sigma^2+\Delta t^2/12}$，使用道心分箱的方差近似。两列都用矩宽折合为高斯等效 FWHM。
- 两参考峰间距 `200.025079` 道（理论 `200.0` 道），实测道宽 $b = 8.0 / 200.025079 = 0.03999498\text{ µs/道}$（理论 `0.04000000 µs/道`）；
- `time-cal.json` 写出 `format = "nuclemu.calibration/3"`、`device = "time_mca"`、`channels = 512`、`quantity = "time"`、`unit = "µs"`、`conditions = {}`，线性映射 $t(c) \approx -0.461932482 + 0.039994984839\,c\text{ (µs)}$。无量纲道号 $c$ 乘道宽才获得时间单位。

### 2. 120 s 偶然参考与 `20 / 12 / 8 µs` 接受窗停止衰变拟合

```powershell
python -B -m nuclemu run muon --seed 187 --enable-output muon_time --device spectrum:time_mca --calibration time-cal.json `
  --step "120,lifetime_mode=1,acceptance_us=20" `
  --step "120,lifetime_mode=0,acceptance_us=20" `
  --step "120,lifetime_mode=0,acceptance_us=12" `
  --step "120,lifetime_mode=0,acceptance_us=8" `
  --output decay.json --output decay.csv
```

`decay.csv` 是 `nuclemu.analysis/1`，有 2,048 行数据（4 段 × 512 道）和 1 行表头。`coordinate` 列全部使用测得的 µs 刻度。拟合用标称硬件道箱边界，四段在各自接受窗外均为零。短窗降低窗内均值的模型期望，独立复采还存在统计涨落。下表是本次数据按实测刻度得到的样本均值。

令 $F$ 为指数寿命与高斯定时响应卷积后的累计分布函数（[EMG 公式](../teacher/muon.md#答疑与教学近似边界)）。箱边为 $[a_k,b_k)$ 的接受道使用 $\mu_k=A[F(b_k)-F(a_k)]+\rho T(b_k-a_k)$，其中 $A$ 为自由衰变振幅，$\rho$ 为非负本底密度，$T$ 为实际曝光。拟合以首个快定时参考的二阶矩宽折算 $\sigma\approx0.05106\text{ µs}$ 作为响应宽估计，使用整数道计数的泊松似然。联立拟合把独立的 120 s `ACC-20` 计数作为额外的泊松项，其期望为 $\rho\times120\text{ s}\times 19.6\text{ µs}$，与衰变谱共用 $\rho$。快定时时，远离响应下界的密度和箱积分可用常数倍的纯指数尾核对，两种积分核的拟合寿命在四位小数内一致。将 20 µs 谱拟合范围另限为 `[0.6,20) µs` 得 `2.1676 ± 0.0406 µs`。

| 段号 | 工况（快定时，120 s） | 窗内总计数 | 窗内样本均值 / µs | 单谱自由本底 EMG 拟合 $\tau$（本底 $\rho$ / s⁻¹µs⁻¹） | 联立 `ACC-20` EMG 拟合 $\tau$（本底 $\rho$ / s⁻¹µs⁻¹） |
|---:|---|---:|---:|---|---|
| 1 | 偶然参考 `[0.4, 20)` µs | 532 | 10.6713 | 独立实测本底 $\rho = 0.22619 \pm 0.00981$（每道 `1.0857` 次） | — |
| 2 | 宇宙线衰变 `[0.4, 20)` µs | 6,374 | 3.2482 | `2.1695 ± 0.0383 µs`（`0.2434 ± 0.0167`） | `2.1832 ± 0.0354 µs`（`0.2308 ± 0.0085`） |
| 3 | 宇宙线衰变 `[0.4, 12)` µs | 6,217 | 2.7616 | `2.2233 ± 0.0522 µs`（`0.2500 ± 0.0475`） | `2.2422 ± 0.0362 µs`（`0.2272 ± 0.0096`） |
| 4 | 宇宙线衰变 `[0.4, 8)` µs | 5,945 | 2.3799 | `2.25114 µs`（非负约束触边，$\widehat{\rho}=0$） | `2.1517 ± 0.0381 µs`（`0.2242 ± 0.0097`） |

内点误差来自本次样本的观察似然曲率。8 µs 单谱在非负约束下得到 $\widehat\rho=0$，在边界固定 $\rho=0$ 时寿命的局部曲率标准差是 `0.03826 µs`。逐点在 $\rho\ge0$ 上对本底及振幅取最优值，以 $\Delta\mathrm{NLL}=0.5$ 为读区间约定，寿命剖面区间为 `[2.21331, 2.28997] µs`。这个区间约定在触边时不保证标称覆盖率。教师表中的 `0.08505 µs` 是自由本底在模型期望处的 Fisher 标准差。已知本底的期望为 `0.03893 µs`，有限参考联立的期望为 `0.03919 µs`。

### 3. 60 s 双层望远镜天顶角扫描与双支路独立性验证

```powershell
python -B -m nuclemu run muon --seed 187 --enable-output muon_angles --device counter:counter `
  --step 60,zenith_deg=0 --step 60,zenith_deg=15 --step 60,zenith_deg=30 `
  --step 60,zenith_deg=45 --step 60,zenith_deg=60 --step 60,zenith_deg=75 `
  --output angles.json
```

| 天顶角 $\theta$ / ° | 实际曝光 / s | 原始计数 $N$ | 实测计数率 $R \pm u(R)$ / s⁻¹ | 实测相对率 $r(\theta) \pm u(r)$ | 理论相对率（8° 锥） | 理想 $\cos^2\theta$ |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 60 | 7,240 | `120.667 ± 1.418` | `1.0000` | 1.0000 | 1.0000 |
| 15 | 60 | 6,767 | `112.783 ± 1.371` | `0.9347 ± 0.0158` | 0.9333 | 0.9330 |
| 30 | 60 | 5,282 | `88.033 ± 1.211` | `0.7296 ± 0.0132` | 0.7512 | 0.7500 |
| 45 | 60 | 3,565 | `59.417 ± 0.995` | `0.4924 ± 0.0101` | 0.5024 | 0.5000 |
| 60 | 60 | 1,800 | `30.000 ± 0.707` | `0.2486 ± 0.0065` | 0.2537 | 0.2500 |
| 75 | 60 | 499 | `8.317 ± 0.372` | `0.0689 ± 0.0032` | 0.0716 | 0.0670 |

- **75° 的理论间距和一次测量**：理想值为 `0.0669873`，锥积分期望为 `0.0715569`，理论差 `+0.0045696`。用两个角度各 60 s 的期望计数传播独立泊松误差，含 0° 参考得到 $u(r)\approx0.0032634$，间距约为 `1.40σ`。本次 $499/7240=0.0689227$，用实测计数得到 $u(r)\approx0.0031900$，距理想值 `+0.61σ`，距锥积分期望 `−0.83σ`。本次误差棒兼容两者，符合课堂比较理想值与实测误差棒的判据。给出锥积分期望后可进一步比较两种理论的统计可分辨性，偏差符号本身不足以作判定。
- **双支路独立性与关输出合法零计数核验（`seed = 187`，10 s，双器同开）**：
  - 同时启用 `muon_time` 与 `muon_angles`，分别设 `zenith_deg = 0` 与 `zenith_deg = 60` 独立运行 10 s：`time_mca` 全 512 道逐道完全相等（结算时刻相同，总计数均 `496`），而 `counter` 从 `1,210` 降至 `303`；
  - 仅启用 `muon_angles`（关闭 `muon_time`）运行 10 s：`time_mca` 累计有效曝光 `10.0 s`、全谱计数 `0`，`counter` 正常计得 `1,210` 次。

  - 若在统计窗中途换角，公共层会重划结算块。同种子逐道一致的检验应保持各次结算时刻相同。

```powershell
python -B -m nuclemu run muon --seed 187 --duration 10 --enable-output muon_time --enable-output muon_angles --set zenith_deg=0 --output arms-0.json
python -B -m nuclemu run muon --seed 187 --duration 10 --enable-output muon_time --enable-output muon_angles --set zenith_deg=60 --output arms-60.json
python -B -m nuclemu run muon --seed 187 --duration 10 --enable-output muon_angles --output angle-only.json
```

### 4. `3 s` 双仪器发布样本与逐窗交换复验

保存仓库根路径为 PowerShell 变量 `$repo`，将它加入 Python 模块搜索路径，在仓库外的空目录执行。使用上文定时参考测出的全精度两点刻度。复采遵守[发布配方](../../packaging/samples/recipes.json)的默认工况和各设备分窗：

```powershell
$env:PYTHONPATH = $repo
$sample = Join-Path $repo 'packaging/samples/MUON.nuclemu'
python -B -m nuclemu run muon --seed 187 --enable-output muon_time --enable-output muon_angles `
  --duration 3 --window time_mca=1 --window counter=10 `
  --calibration time-cal.json --package release-replay.nuclemu --output release.json --output release.csv
python -B -m nuclemu files inspect release-replay.nuclemu
python -B -m nuclemu files inspect $sample
```

| 发布档设备 | 预设窗长 / s | 实际窗长 / s | 各窗计数 | 计入交换 CSV 的数据行 |
|---|---:|---|---|---:|
| `time_mca` | 1 | 1、1、1，三个完整窗 | 45、44、57 | 1,536 |
| `counter` | 10 | 3，一个部分窗 | 346 | 1 |

`files inspect` 确认 `nuclemu.experiment/2` 全场包含两条测量、一条空条件两点时间刻度和两台设备的轮次记录。两路输出在采集开始时开启，重开全场后两路输出与采集门均为关闭。重新采集档和实际发布档的设备配置、逐窗记录和刻度一致。

- 分析 `release.csv`（`nuclemu.analysis/1`）为 513 行数据和 1 行表头。时间差谱仪 512 行带 µs 坐标，计数器 1 行的 `coordinate` 留空。
- 实际发布档的单项交换 CSV（`nuclemu.item/2`）均含 1 行元数据和 1 行表头。时间差谱仪为 `3 × 512 = 1,536` 行数据（共 1,538 行）。计数器为 1 行数据（共 3 行），实际曝光 3 s，保留 10 s 的预设。
- 对**实际发布档**的两个设备分别导出 CSV 和 JSON，再各自导入一个空全场，共四次。重导的测量内容逐项一致，覆盖两种格式合计 3,074 个道计数、各窗实际曝光、完整状态、工况及适用刻度。按以下方式取原测量 ID 并为每次导入生成单独的文件：

```powershell
$items = (python -X utf8 -B -m nuclemu files inspect $sample | ConvertFrom-Json).items
python -B -c "from nuclemu.catalog import discover; from nuclemu.core import Session; from nuclemu.exchange import capture_session, save_package; save_package('blank.nuclemu', capture_session(Session(discover()['muon'], 187)))"
foreach ($item in $items | Where-Object { $_.kind -eq 'measurement' }) {
  foreach ($format in 'csv', 'json') {
    $exchange = "$($item.device).$format"
    $reimport = "$($item.device)-$format-reimport.nuclemu"
    python -B -m nuclemu files export $sample --item $item.id --output $exchange
    python -B -m nuclemu files import blank.nuclemu $exchange --item $item.id --output $reimport
  }
}
```

独立的 **1 s 计数器分窗演示**可观察同一总曝光下的逐窗读数。以下操作得到 109、118、119 次，共 346 次，三窗均完整。该档的计数器交换 CSV 有 3 行数据、1 行元数据和 1 行表头，共 5 行。发布配方采用上表的 10 s 计数器预设。

```powershell
python -B -m nuclemu run muon --seed 187 --enable-output muon_angles --device counter:counter `
  --duration 3 --window counter=1 --package one-second-demo.nuclemu
```

### 课程专项测试入口

在仓库根目录运行模型、CLI 与浏览器专项测试：

```text
python -B -m pytest -q tests/test_muon.py tests/test_muon_browser.py
```

## 公开参考

- [MIT Junior Lab — Cosmic-Ray Muon Lifetime & Angular Distribution (Exp. 14, §§II–III & App. C)](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/dba397e119acfe92807caeb1509c401e_MIT8_13-14F16-S17exp14.pdf)（停止闪烁体寿命、偶然本底与双层望远镜角分布）
- [TeachSpin Muon Physics Manual](https://manualzilla.com/doc/5963717/teachspin-muon-physics-manual?page=15)（台式 μ 子停止衰变定时链路与有限接受窗）
- [Particle Data Group (PDG) — Muon Summary (S004)](https://pdgprod.lbl.gov/pdgprod/pdgLiveJson/Particle.action?home=&node=S004)（自由 μ 子平均寿命 $\tau = 2.1969811\text{ µs}$）
- [Particle Data Group (PDG) — Cosmic Rays Review](https://pdg.lbl.gov/2021/reviews/rpp2021-rev-cosmic-rays.pdf#page=8)（海平面几 GeV 宇宙线 μ 子 $\cos^2\theta$ 方向强度近似）
