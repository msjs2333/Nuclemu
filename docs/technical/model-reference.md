# 教师与模型作者参考附录

本页列出 α 能损、β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量、X 射线能谱与衰减、穆斯堡尔透射谱、活化与半衰期、正电子湮没寿命谱和宇宙线 μ 子寿命与角分布十二项实验的模型设定、物理前提与期望读数。学生操作说明见 [α 能损](../student/alpha.md)、[β 吸收](../student/beta.md)、[放射性计数统计](../student/counting.md)、[康普顿散射](../student/compton.md)、[卢瑟福散射](../student/rutherford.md)、[相对论电子的动量与动能](../student/relativistic.md)、[闪烁探测器的 γ 射线测量](../student/scintillation.md)、[X 射线能谱与衰减](../student/xray.md)、[穆斯堡尔透射谱](../student/mossbauer.md)、[活化与半衰期](../student/activation.md)、[正电子湮没寿命谱](../student/pals.md)与[宇宙线 μ 子寿命与角分布](../student/muon.md)。

α 能损、康普顿散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量与 X 射线能谱与衰减输出 1024 道原始计数，前四者谱仪物理轴为能量（MeV），X 射线能谱与衰减为能量（keV）；其中闪烁探测器的 γ 射线测量另配一路积分计数器（物理轴为空），且多道谱仪能量刻度绑定工作高压。穆斯堡尔透射谱输出 512 道多道定标计数，谱仪原生物理轴为速度（mm/s），速度刻度同时绑定最大驱动速度与驱动模式。正电子湮没寿命谱联用三台独立谱仪（起始臂与停止臂各 512 道能量轴 keV，时间差谱仪 1024 道时间轴 ns，均为空条件固定映射刻度）。β 吸收、放射性计数统计、卢瑟福散射和活化与半衰期使用计数器，物理轴为空。宇宙线 μ 子实验用 512 道时间差谱仪记录停止与衰变之间的时间差（µs），另用独立的望远镜计数器记录各天顶角下的符合计数和曝光。各课按 s 记录实际曝光。散射角、箔厚、磁谱仪工况、工作高压、吸收材料与片数、驱动扫描工况、样品与双能窗或照射/转移/等待操作历史等自变量取自测点工况与实验室时间线。

<a id="alpha"></a>

## α 谱仪响应与质量射程

教学源选取 Pu-239、Am-241、Cm-244 三条单色主线（5.155、5.486、5.805 MeV），省略真实核素的伴峰精细结构与分支比。每条未阻停谱线设置 25 s⁻¹ 的平均探测计数率，按泊松分布抽样，对透射粒子能量叠加固定标准差 σ = 0.012 MeV（FWHM ≈ 28 keV）的高斯响应，以突出平均能损规律并略去真实加箔引起的能损歧离展宽与箔厚不均。电子学线性映射斜率为 0.006 MeV/道、截距为零，读数四舍五入至最近道号并舍弃非正能量与超量程事件。仿真假设真空固定几何，忽略空气路径（常压空气中 5.5 MeV α 射程仅约 4 cm）、探测器死层、死时间、脉冲堆积与环境本底。[参考源主线](https://www.ezag.com/products/isotope-products/isotrak-calibration-sources/reference-sources/alpha-spectroscopy-sources/)

`nuclemu/experiments/alpha.py` 的 `RANGE_TABLE` 选取铝的 ASTAR 默认能量节点，保留 0.001–6 MeV 的动能和 CSDA 质量射程，单位分别为 MeV 和 g/cm²。程序采用分段线性插值计算 `R_remaining = max(0, R(E_incident) − x)`，其中 `x` 为铝箔面密度，再从同一表反插值得到剩余能量。原点是模型添加的阻停边界；0 至 0.001 MeV 区间线性连接原点，模型有效上限为 6 MeV。数据核对日期为 2026-11-11。[NIST 铝射程表入口](https://physics.nist.gov/PhysRefData/Star/Text/ASTAR-t.html) · [NIST 方法与列定义](https://physics.nist.gov/PhysRefData/Star/Text/programs.html)

核对单位时可使用 `R(5.0 MeV) = 0.005825 g/cm²` 与 `R(5.5 MeV) = 0.006678 g/cm²`（`1 g/cm² = 1000 mg/cm²`）。在该模型中，入射 5.5 MeV 的 α 粒子穿过 0.000853 g/cm²（0.853 mg/cm²）的铝后剩余 5.0 MeV。材料对象采用密度 2.70 g/cm³，5 µm 对应 0.00135 g/cm²（1.35 mg/cm²）。[NIST 铝材料数据](https://physics.nist.gov/cgi-bin/Star/compos.pl?ap-text013)

下表给出表插值预测的透射能量，单位为 MeV。

| 铝箔厚度 / µm | 5.155 MeV 线 | 5.486 MeV 线 | 5.805 MeV 线 |
| --- | ---: | ---: | ---: |
| 0 | 5.155 | 5.486 | 5.805 |
| 5 | 4.307 | 4.674 | 5.033 |
| 15 | 2.182 | 2.694 | 3.173 |
| 25 | 停止 | 停止 | 0.423 |
| 30 | 停止 | 停止 | 停止 |

用无箔谱的两个外峰拟合刻度，再用独立的中峰检验刻度。60 s 曝光下，无箔时平均总计数为 4500，25 µm 时为 1500，单次采集有统计涨落。专项测试覆盖峰移、部分阻停和完全阻停。[α 验收测试](../../tests/test_alpha.py)

<a id="beta"></a>

## β 计数器的有效吸收曲线

当前课程采用固定几何的双成分有效响应，单位为 s⁻¹：

```text
R = 50 + source_present × [10000 exp(−39.5m) + 1600 exp(−2.2m)]
m = 2.70 × foil_spec_um × foil_count × 10⁻⁴  (g/cm²)
```

指数系数 39.5、2.2 的单位为 cm²/g，两项幅度 10000、1600 的单位为 s⁻¹。空源总率 50 s⁻¹，无箔有源总率 11650 s⁻¹。固定源窗、几何接受度和探测效率已计入有效率，不是源活度，不再乘效率。模型在万级高计数率下采用忽略死时间的理想快响应近似（区别于高计数率下有显著死时间损失的真实 GM 管）。两项是 Nuclemu 课程经验参数，用于呈现薄箔快衰段与厚箔缓变尾，不硬性指派为特定核素、韧致辐射或伴生 γ 成分，也不声称完成真实探测器的独立标定。

计数器 A、B 两通道为同工况并行独立重复采样，按相同平均响应分别作泊松抽样，期望计数为各自的 `R × t`，包含各自本底涨落。学生读取原始整数与实际曝光，在本地扣除本底并绘制半对数吸收曲线。

课程曲线校核范围为 0–0.4 g/cm² 的 Al；50/100 µm 规格及 0–24 片仍可操作，总面密度超过 0.4 g/cm² 时属教学外推。100 µm 规格 15 片起超过该范围，24 片为 0.648 g/cm²；50 µm 规格 24 片为 0.324 g/cm²。教师的[均值与推荐曝光表](../teacher/beta.md#教师预期与模型边界)给出按实际规格换算的对照。两种规格比较必须用相同面密度，片数相同通常不是相同工况。

逐层加入吸收片、连续能谱与多次散射导致的近似指数行为及区间局限，可参阅[CAEN β 透射教学实验](https://edu.caen.it/experiments/nuclear-physics/beta-radiation-transmission-through-matter/)；该资料不提供本课上述双成分系数。模型不模拟单粒子轨迹、散射角或精确最大射程截断，不外推其他材料、可变几何或阈值。探测输出关闭由公共层给零输入，空源本底不会因取下源而消失。

Chou 与 Tung 的研究可用于讨论剂量衰减与计数器透射响应的区别。当前双成分响应参数为课程设定。[剂量衰减研究](https://doi.org/10.1093/oxfordjournals.rpd.a031576) · [β 模型测试](../../tests/test_beta.py)

<a id="counting"></a>

## 放射性计数统计的有效计数模型

当前课程（ID `counting`，短码 `RCS`）采用固定几何、固定探测效率与可忽略死时间的有效计数率模型，单位为 s⁻¹：

```text
R = 1 + 20 × source_present
```

其中 `source_present = 0` 表示空源座（有效本底率 1 s⁻¹），`source_present = 1` 表示放入参考源（净信号 20 s⁻¹，总率 21 s⁻¹）。在探测输出开启且工况稳定的实际曝光区间 `T` 内，单窗计数服从 `Poisson(R × T)`；工况变更时按分段曝光累加期望 `λ = Σ Rⱼ Δtⱼ`。探测器输出关闭时输入为零，但采集门开启仍累计实际曝光。

A、B 两窗绑定独立输出通道，按同一有效率分别进行泊松抽样，代表同一工况下的双通道并行独立重复观测，可分别设定曝光窗长并允许偶然相等。常用课堂对照工况覆盖低计数区（空源 1 s、5 s，期望 `λ = 1、5`）与高计数区（有源 1 s、5 s，期望 `λ = 21、105`），可用离散指数 `D = s²/N̄` 检验泊松假设，并检验有源 5 s 与 1 s 单窗相对涨落比值趋近 `1/√5`。模型不模拟探测器死时间、高压漂移或坪区特性。详见 [计数统计模型与数据](counting.md)、[教师用书](../teacher/counting.md) 与 [计数统计测试](../../tests/test_counting.py)。

<a id="compton"></a>

## 康普顿散射的有效响应模型

当前课程（ID `compton`，短码 `COMP`）采用 0.6617 MeV（Cs-137）单色非偏振 γ 光子与自由静止电子的单次康普顿散射模型，散射角范围 `20`–`135`°（整数，默认 `30`°），取电子静止能量 `m_e c² = 0.5110 MeV`、经典电子半径平方 `r_e² = 79.408 mb/sr`：

```text
E'(θ) = E₀ / [1 + (E₀ / m_e c²)(1 − cos θ)]
dσ_KN/dΩ (θ) = (r_e² / 2) × (E'/E₀)² × (E'/E₀ + E₀/E' − sin² θ)   (mb/sr)
ε_peak(E) = 0.15 + 0.85 × exp(−2.1 × E)                            (E 单位 MeV)
R_peak(θ) = K × (dσ_KN/dΩ (θ)) × ε_peak(E'(θ)),   K = 2.0 s⁻¹/(mb/sr)
```

仅当 `source_mode = 1`（Cs-137 散射源）且 `target_present = 1`（铝散射柱）时产生散射全能峰；`source_mode = 2`（γ 刻度参考源）直接对准探测器（与散射体和角度无关），发射 Co-57（0.1221 MeV）、Na-22（0.5110 MeV）、Cs-137（0.6617 MeV）三条单色参考线，每线期望计数率均为 `30.0 s⁻¹`。高斯分辨标准差 `σ(E) = 0.018 × sqrt(E / 0.6617) MeV`，电子学映射 `0.001 MeV/道`（0–1023 道，舍弃非正与超量程事件）。所有源模式下存在 `6.0 s⁻¹` 环境本底，`source_mode = 1` 时额外叠加 `2.0 s⁻¹` 屏蔽漏射本底（无靶有源总本底 `8.0 s⁻¹`），道权重按 `w_k ∝ exp(−k / 350)` 归一化。

模型不模拟探测器晶体内康普顿散射逃逸形成的康普顿连续台、周边屏蔽与结构材料大角度散射再入射晶体形成的反散射峰、电子束缚能多普勒展宽、散射体内二次散射与自吸收、探测臂有限张角非对称、电子学死时间与脉冲堆积。冻结 `SignalOutput.response` 字符串、理论预期核对表与复验入口见 [康普顿散射技术参考](compton.md)、[教师用书](../teacher/compton.md) 与 [康普顿散射设计稿](../design/compton-scattering.md)。公开物理依据见 [Geant4 Compton Scattering](https://geant4.web.cern.ch/documentation/dev/prm_html/PhysicsReferenceManual/electromagnetic/gamma_incident/compton/compton.html)、[NIST CODATA](https://physics.nist.gov/cuu/Constants/) 与 [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)。

<a id="rutherford"></a>

## 卢瑟福散射的有效单次库仑散射模型

当前课程（ID `rutherford`，短码 `RUTH`）采用真空固定靶、无反冲、单次库仑散射近似，入射粒子为 ²⁴¹Am 准直 α 束（`E_α = 5.486 MeV`，`z = 2`），常数取 CODATA 推荐值 `αħc = 1.4399645 MeV·fm`（保留至 7 位小数）与定义精确值 `N_A = 6.02214076 × 10²³ mol⁻¹`。薄靶厚度均取 `t = 1.0 µm = 1.0 × 10⁻⁴ cm`：金箔（Au，`Z = 79`，`ρ = 19.32 g/cm³`，`M = 196.96657 g/mol`，`n_Au t = 5.907 × 10¹⁸ cm⁻²`）与铝箔（Al，`Z = 13`，`ρ = 2.70 g/cm³`，`M = 26.98154 g/mol`，`n_Al t = 6.026 × 10¹⁸ cm⁻²`）。金箔卢瑟福截面点角度前置因子为 `1.0749 b/sr`。

探测器准直圆孔对靶心半角 `α_a = 2.0°`（立体角 `ΔΩ = 2π(1 − cos α_a) = 3.828 × 10⁻³ sr`），开放标称散射角为 `10°–45°` 整数角（避开 `0°` 奇点与直射束晕区）。模型在 `10°–45°` 各整数角上以等立体角（`cos ρ` 均匀、`nr = 20, nphi = 48`）二维中点网格预计算孔径平均截面 `⟨dσ_R/dΩ⟩(θ₀)`，在 `10°` 处相对加密收敛值偏差约 `3.08 × 10⁻⁶`（有限张角使 `10°` 净率比点角度公式高出约 `8.5%`）。

有效准直束流 `I_0 = 5.0 × 10⁶ s⁻¹`（含固定灵敏效率），真空室本底率 `R_bg = 0.2 s⁻¹`（空源或无靶均为 `0.2 s⁻¹`），总期望率为：

```text
R(θ₀) = 0.2 + I_0 · (n_t t) · ΔΩ · ⟨dσ_R / dΩ⟩(θ₀)    (s⁻¹)
```

仅当 `source_present = 1` 且 `target ∈ {1, 2}` 时包含散射项；单窗计数器在各有效曝光区间内按 `Poisson(R · Δt)` 独立抽样。同角度下 Au/Al 期望净率比等于 `(79/13)² × (n_Au t / n_Al t) ≈ 36.20`。模型明确不模拟箔内能损、Molière 多次小角散射、核反冲修正（Al 在 `10°–20°` 区间 `< 2%`）、电子屏蔽与探测器死时间。详见 [卢瑟福散射技术参考](rutherford.md) 与 [教师用书](../teacher/rutherford.md)。

<a id="relativistic"></a>

## 相对论电子的动量与动能有效模型

当前课程（ID `relativistic`，短码 `REL`）采用匀强磁谱仪选动量与独立能谱观测有效模型。电子静止能量取 CODATA 值 `m_e c² = 0.51099895 MeV`，磁刚度换算常数 `c_unit = 0.00299792458 MeV/(mT·cm)`，⁹⁰Y β 端点动能 `T_max = 2.280 MeV`（`p_max c ≈ 2.7438 MeV`），磁感应强度 `B ∈ [20, 180] mT`（整数，默认 `80`），弯转半径 `R ∈ {4, 5, 6} cm`（默认 `5`）：

```text
p₀ c = 0.00299792458 × B(mT) × R(cm)                              (MeV)
T(p₀) = sqrt((p₀ c)² + (m_e c²)²) − m_e c²,   β₀ = (p₀ c) / (T + m_e c²)
ΔE_loss(T) = S(T) × 0.025,    E_dep = max(0, T − ΔE_loss(T))      (MeV)
R_beam(p₀) = 25.0 × (p₀ c)² × (T_max − T(p₀))²                    (s⁻¹，仅 T < T_max 且 E_dep > 0)
```

其中有效铝碰撞阻止本领 `S(T)`（MeV·cm²/g）采用本课程 9 节点有效阻止本领简表（`0.15–2.50 MeV`，参考 NIST ESTAR 铝电子碰撞阻止本领量级构建，动能 `T` 上分段线性插值、区间外夹持；真实实验可另查 NIST ESTAR 数据库），对应探测器前端 `25.0 mg/cm²`（`0.025 g/cm²`）等效铝窗。仅当 `source_mode = 1`（Sr-90/Y-90 β 源）且 `T(p₀) < T_max`、`E_dep > 0` 时产生透射峰（低动量端如 `B = 20–22 mT, R = 4 cm` 因电子动能 `0.0535–0.0641 MeV` 小于铝窗能损 `0.0654 MeV` 而在入口窗内完全阻停，`E_dep = 0` 无峰；高动量端超端点 `p₀ c ≥ p_max c` 同样无峰）；狭缝动量展宽 `σ_slit = β₀ × 0.025 × p₀ c` 与探测器固有分辨 `σ_det(E) = (0.030 MeV^(1/2)) × sqrt(E)` 平方合成总峰宽 `σ_tot`。`source_mode = 2`（γ 能量刻度参考源）绕开磁谱仪直达探测器（不受 `B, R` 影响），发射 Na-22（`0.5110 MeV`）、Co-60（`1.1732 MeV`）、Y-88（`1.8361 MeV`）三条单色参考线，每线期望计数率 `35.0 s⁻¹`。多道线性量化为 `0.0025 MeV/道`（0–1023 道覆盖 `0–2.5575 MeV`）；所有 `source_mode` 均含总率 `5.0 s⁻¹`、通道权重 `w_k ∝ exp(−k / 320)` 的平滑环境本底。

模型不模拟 ⁹⁰Sr 低能分支（0.546 MeV）次级叠加、磁谱仪边缘漏磁、狭缝散射、探测器电子背散射低能尾、轫致辐射损失、死时间与脉冲堆积。冻结 `SignalOutput.response` 字符串、入口铝窗有效阻止本领简表与复验入口见 [相对论电子技术参考](relativistic.md)、[教师用书](../teacher/relativistic.md) 与 [设计稿](../design/relativistic-electrons.md)。公开物理依据见 [Marvel & Vineyard (arXiv:1108.5977)](https://arxiv.org/abs/1108.5977)、[NIST ESTAR](https://physics.nist.gov/PhysRefData/Star/Text/ESTAR.html)、[NIST CODATA](https://physics.nist.gov/cuu/Constants/) 与 [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)。

<a id="scintillation"></a>

## 闪烁探测器的 γ 射线测量有效模型

当前课程（ID `scintillation`，短码 `GSC`）模拟配接光电倍增管（PMT）的 NaI(Tl) 闪烁探测器，开放源座 `source_mode ∈ {0, 1, 2}`（空源座 / Cs-137 γ 源 / γ 刻度参考源）、铅吸收片厚度 `lead_mm ∈ [0, 20]`（整数 mm）、工作高压 `high_voltage_v ∈ [500, 1000]`（整数 V，默认 `800 V`）与积分甄别阈值 `threshold_ch ∈ [20, 500]`（整数道，默认 `80 道`）。PMT 相对增益与道址映射为：

```text
G(V) = (V / 800.0)^6
c(E, V) = E × G(V) / 0.002,   ch = floor(c + 0.5)
```

每次 `measure` 在同一曝光区间内抽样同一批物理脉冲并同步投影至双路输出：`0 <= ch < 1024` 计入 `gsc_spectrum[ch]`（多道谱仪），`ch >= threshold_ch`（含 `ch >= 1024` 超量程上溢脉冲）计入 `gsc_counter[0]`（积分计数器）。多道谱仪能量刻度声明 `calibration_parameters=("high_voltage_v",)`，仅在同一工作高压下适用。

- **Cs-137 γ 源（`source_mode = 1`）**：受铅吸收片窄束指数衰减 $T(x) = \exp(-0.12485 \, x)$（$\rho_{\text{Pb}} = 11.35\text{ g/cm}^3$，$\mu/\rho = 0.110\text{ cm}^2/\text{g}$，$\text{HVL} \approx 5.552\text{ mm}$）。全能峰 $E_0 = 0.6617\text{ MeV}$、$\sigma_0 = 0.022\text{ MeV}$、无铅率 `120.0 s⁻¹`；晶体内康普顿连续台在 $[0, 0.4774\text{ MeV}]$ 均匀分布、无铅率 `180.0 s⁻¹`。
- **γ 刻度参考源（`source_mode = 2`，不受 `lead_mm` 影响）**：Co-57（`0.1221 MeV`）、Cs-137（`0.6617 MeV`）、Co-60（`1.3325 MeV`）三条孤立单色线，每线期望率 `40.0 s⁻¹`，$\sigma(E) = 0.022\sqrt{E / 0.6617}\text{ MeV}$。
- **PMT 暗噪声与环境本底（所有 `source_mode` 均存在）**：暗噪声总率 $R_{\text{noise}}(V) = 120(V/800)^4 + \mathbf{1}_{V>900}\cdot 30(\exp((V-900)/28) - 1)\text{ s}^{-1}$，单脉冲道高服从均值 $14.0 \, G(V)$ 道的指数分布并向下取整 `floor(h)`；环境 γ 本底总率 `6.0 s⁻¹`，等效沉积能量服从均值 `0.50 MeV` 的指数分布并按 `floor(c + 0.5)` 量化。

模型明确不模拟反散射峰、碘逃逸峰、铅特征 X 射线、单/双逃逸峰、宽束积聚因子（buildup）、死时间、脉冲堆积、余脉冲、放大器非线性与温度漂移。冻结 `SignalOutput.response` 字符串、双路绑定与复验入口见 [闪烁探测器技术参考](scintillation.md)、[教师用书](../teacher/scintillation.md) 与 [设计稿](../design/gamma-scintillation.md)。公开物理依据见 [NIST XCOM](https://physics.nist.gov/PhysRefData/Xcom/html/xcom1.html) 与 [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)。

<a id="xray"></a>

## X 射线能谱与衰减有效模型

当前课程（ID `xray`，短码 `XSA`）模拟 35 kV 钼（Mo）靶 X 射线管、可换材料吸收片架（铝 Al、铜 Cu、锆 Zr）与硅 PIN X 射线探测器配接 1,024 道多道谱仪（能量轴 `keV`，`calibration_parameters=()`）。开放参数为源模式 `source_mode ∈ {0, 1, 2}`（空源座 / Mo 靶 X 射线源 35 kV / X 射线刻度参考源）、吸收材料 `absorber_material ∈ {0, 1, 2}`（Al `250 µm/片` / Cu `20 µm/片` / Zr `25 µm/片`）与吸收片数 `foil_count ∈ [0, 8]`（整数）。

标称道宽 `ΔE = 0.04 keV/道`，道心 `E_c = (c + 0.5) × 0.04 keV`（`c = 0..1023`，覆盖 `0.02–40.94 keV`）；硅 PIN 探测器高斯能量标准差与窄束透射因子为：

```text
σ(E) = sqrt(0.060² + 0.00046 × E)                        (keV)
T_m(E, n) = exp(−(μ/ρ)_m(E) × ρ_m × n × d_m)
```

- **窄束质量衰减系数 $(\mu/\rho)_m(E)$**：直接采用 [NIST SRD 126](https://physics.nist.gov/PhysRefData/XrayMassCoef/tab3.html) 元素表节点做双对数线性插值，K 吸收边处保留下支（$E < E_K$）与上支（$E \ge E_K$）双节点，区间外（`< 5 keV` 或 `> 40 keV`）钳位至端点节点。密度与单片厚分别为 Al `2.6989 g/cm³ / 250 µm`、Cu `8.960 g/cm³ / 20 µm`（K 边 `8.9789 keV`）、Zr `6.506 g/cm³ / 25 µm`（K 边 `17.9976 keV`）。在 Mo Kα（`17.444 keV`）/ Mo Kβ（`19.608 keV`）处插值给出 $\mu/\rho$：Al `5.1248 / 3.6453 cm²/g`、Cu `49.0616 / 35.6643 cm²/g`、Zr `16.3405 / 76.1155 cm²/g`。
- **Mo 靶 X 射线源（`source_mode = 1`，$E_{\max} = 35.0\text{ keV}$）**：Mo Kα（`17.444 keV`，无吸收率 `180.0 s⁻¹`）与 Mo Kβ（`19.608 keV`，无吸收率 `36.0 s⁻¹`）经 $T_m(E_i, n)$ 衰减后由标准正态 CDF $\Phi$ 逐道精确积分；滤波连续轫致辐射谱权函数 $S_0(E_c) \propto \frac{35.0 - E_c}{E_c}\exp(-(7.5 / E_c)^3)$ 在 $E_c \in [4.0, 35.0)\text{ keV}$ 上归一化至无吸收总率 `240.0 s⁻¹`，插入吸收片后各道独立乘以 $T_m(E_c, n)$。
- **X 射线刻度参考源（`source_mode = 2`，不受吸收片影响）**：Fe-55 Mn Kα（`5.895 keV`）、Am-241 Np Lα（`13.946 keV`）、Am-241 γ（`26.345 keV`）三条孤立单色线，每线期望率 `50.0 s⁻¹`，按 $\sigma(E)$ 逐道积分。
- **环境与电子学低计数本底（所有 `source_mode`）**：1,024 道均匀分布，每道 `0.0025 s⁻¹`，全谱总率 `2.56 s⁻¹`。每次 `measure` 对各道独立执行 `poisson(rate[c] * dt)`，复杂度恒为 $O(1024)$。

模型明确不模拟硅逃逸峰、脉冲堆积、死时间、吸收片特征荧光再发射、宽束积聚因子（buildup）与 Kα1/Kα2 精细劈裂。冻结 `SignalOutput.response` 字符串、完整 NIST 节点表与复验入口见 [X 射线技术参考](xray.md)、[教师用书](../teacher/xray.md) 与 [设计稿](../design/xray-spectroscopy.md)。公开物理依据见 [NIST SRD 126](https://physics.nist.gov/PhysRefData/XrayMassCoef/tab3.html) 与 [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)。

<a id="mossbauer"></a>

## 穆斯堡尔透射谱有效模型

当前课程（ID `mossbauer`，短码 `MOSS`）模拟轴向速度驱动的 $^{57}\text{Co}$(Rh) 穆斯堡尔源（`14.4 keV` 共振 γ 射线）与 512 道多道定标器（MCS），开放 `source_mode ∈ {0, 1}`（空源座 / Co-57(Rh) 源）、`velocity_max_mm_s ∈ [2.0, 12.0]`（浮点 mm/s，默认 `8.0`）、`drive_mode ∈ {0, 1}`（单程等加速度 / 往返等加速度，默认 `0`）与 `absorber ∈ {0, 1, 2, 3, 4}`（空吸收体 / α-Fe / 310 不锈钢 / SNP / α-Fe₂O₃，默认 `0`）。多道定标器原生轴为 `Axis("velocity", "mm/s")`，条件刻度声明 `calibration_parameters=("velocity_max_mm_s", "drive_mode")`。

相位道 $k = 0\dots 511$ 的速度映射与非均匀驻留/几何基线权重（$x_k = 2u_k - 1$，$\frac{1}{512}\sum w_k = 1$）：

```text
单程 (drive_mode = 0):
  u_k = (k + 0.5) / 512,   v_k = -v_max + 2 v_max u_k
  w_raw(k) = 1 + 0.08 x_k^2

往返 (drive_mode = 1):
  k < 256:  u_k = (k + 0.5) / 256,       v_k = -v_max + 2 v_max u_k,   w_raw(k) = 1 + 0.08 x_k^2 - 0.04 (1 - x_k^2) = 0.96 + 0.12 x_k^2
  k >= 256: u_k = (k - 256 + 0.5) / 256, v_k = +v_max - 2 v_max u_k,   w_raw(k) = 1 + 0.08 x_k^2 + 0.04 (1 - x_k^2) = 1.04 + 0.04 x_k^2

期望计数率:
  lambda_k = 102.4 / 512 + 1_{source_mode=1} * (25600.0 / 512) * w_k * T_nonres * T_res(v_k)    (s⁻¹)
  T_res(v) = 1 - sum_j [ d_j * (Gamma_j / 2)^2 / ((v - v_j)^2 + (Gamma_j / 2)^2) ]
```

- **空吸收体（`absorber = 0`）**：$T_{\text{nonres}} = 1.00$，无共振谷（平均每道 `50.20 s⁻¹`，其中均匀本底 `0.20 s⁻¹`）。
- **$\alpha\text{-Fe}$ 金属铁箔（`absorber = 1`）**：$T_{\text{nonres}} = 0.88$，6 线位 `-5.312, -3.076, -0.840, +0.840, +3.076, +5.312 mm/s`，深度 `0.18, 0.12, 0.06, 0.06, 0.12, 0.18`，$\Gamma = 0.28\text{ mm/s}$（$\Delta_g = 3.916$，$\Delta_e = 2.236\text{ mm/s}$，$\mu_e/\mu_g = -1.7130$，$B_{\text{hf}} = 33.0\text{ T}$）。
- **310 不锈钢箔（`absorber = 2`）**：$T_{\text{nonres}} = 0.88$，单线 `-0.090 mm/s`，深度 `0.20`，$\Gamma = 0.34\text{ mm/s}$。
- **亚硝基铁氰化钠 SNP（`absorber = 3`）**：$T_{\text{nonres}} = 0.90$，双峰 `-1.1095, +0.5955 mm/s`（$\delta = -0.257$，$\Delta E_Q = 1.705\text{ mm/s}$），深度各 `0.15`，$\Gamma = 0.28\text{ mm/s}$。
- **$\alpha\text{-Fe}_2\text{O}_3$ 赤铁矿（`absorber = 4`）**：$T_{\text{nonres}} = 0.86$，6 线位 `-8.052, -4.349, -0.846, +1.786, +5.289, +8.592 mm/s`（$\delta = +0.370$，$\varepsilon = -0.100\text{ mm/s}$，$B_{\text{hf}} = 51.7\text{ T}$），深度 `0.16, 0.11, 0.055, 0.055, 0.11, 0.16`，$\Gamma = 0.30\text{ mm/s}$。

模型明确不模拟厚吸收体饱和展宽、有限立体角余弦展宽、多普勒驱动非线性、杂散本底单道漂移与探测器死时间。冻结 `SignalOutput.response` 字符串、双参数条件刻度契约与复验入口见 [穆斯堡尔透射谱技术参考](mossbauer.md)、[教师用书](../teacher/mossbauer.md) 与 [设计稿](../design/mossbauer-spectroscopy.md)。公开物理依据见 [MIT 穆斯堡尔实验讲义](https://web.mit.edu/shawest/Public/jlab/Mossbauer/labguide.pdf) 与 [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)。

<a id="activation"></a>

## 活化与半衰期有效模型

当前课程（ID `activation`，短码 `AHL`）模拟稳定中子源照射两片独立银箔（富集 $^{109}\text{Ag}$ 箔与天然银箔）及薄壁 GM 管单窗总计数（默认统计窗 `10 s`，物理轴为空）。开放参数为 `sample ∈ {1, 2}`（富集 / 天然，默认 `1`）、`position ∈ {0, 1, 2}`（移出 / 照射 / 转移至计数工位，默认 `0`）、`irradiation_s ∈ [1, 900]`（默认 `120 s`）、`transfer_s ∈ [0, 30]`（默认 `3 s`）与 `wait_s ∈ [0, 600]`（默认 `2 s`）。

快组分 $^{110}\text{Ag}$ 半衰期 $T_1 = 24.6\text{ s}$（$\lambda_1 = \ln 2 / 24.6 \approx 0.02817671\text{ s}^{-1}$），慢组分 $^{108}\text{Ag}$ 半衰期 $T_2 = 142.92\text{ s}$（`2.382 min`，$\lambda_2 = \ln 2 / 142.92 \approx 0.00484990\text{ s}^{-1}$）。课程设定固定有效饱和净率（已吸收探测效率与几何，初态均为 `0`）为：富集 $^{109}\text{Ag}$ 箔 `(105, 0) s⁻¹`，天然银箔 `(85, 55) s⁻¹`，平稳本底 $b = 2.4\text{ s}^{-1}$。在恒定系数物理区间 $\Delta$ 及开门曝光分段 $[a, b_1)$（样品到达计数几何时刻 $c$，$v = \max(a, c)$）内：

```text
q_i(t + Δ) = q_i(t) exp(−λ_i Δ) + S_i [−expm1(−λ_i Δ)]
μ = b (b_1 − a) + 1_{v < b_1} Σ_i q_i(v) [−expm1(−λ_i (b_1 − v))] / λ_i
N ~ Poisson(μ)
```

两片银箔保留独立库存，换样时旧箔回储存位继续衰变；照射与转移/等待时长分别在切入对应位置时锁存，重复照射以残余库存为起点且需先离开再进入照射位。“暂停仿真”冻结实验室时钟与全部物理演化，“暂停采集”仅关闭采集门、样品继续衰变。模型明确省略长寿命亚稳态、靶核耗减、GM 管死时间、脉冲幅度分辨、照射位与计数位串扰及双箔串扰。冻结 `SignalOutput.response` 字符串、阶段契约与复验入口见 [活化与半衰期技术参考](activation.md)、[教师用书](../teacher/activation.md) 与 [设计稿](../design/activation.md)。公开物理依据见 [IAEA-TECDOC-1340](https://www-pub.iaea.org/MTCD/Publications/PDF/te_1340_web.pdf#page=13)、[哈佛教学演示](https://sciencedemonstrations.fas.harvard.edu/presentations/neutron-activation-silver)、[JAEA 银核素表](https://wwwndc.jaea.go.jp/cgi-bin/nucltab14?47=)、[NNDC $^{108}\text{Ag}$ 评估](https://www.nndc.bnl.gov/ensnds/108/Ag/adopted.pdf) 与 [Ludlum Model 2200 手册](https://ludlums.com/images/product_manuals/M2200.pdf)。

<a id="pals"></a>

## 正电子湮没寿命谱有效模型

当前课程（ID `pals`，短码 `PALS`）模拟 $^{22}\text{Na}$ 夹层源（`1274.537 keV` 提示 γ 与 `511.0 keV` 湮没 γ）、双快闪烁探头、双连续能量门与三台独立谱仪：`start_mca`（512 道，`keV`）、`stop_mca`（512 道，`keV`）与 `time_mca`（1,024 道，`ns`），三者均采用空条件固定映射刻度，由定时链路开关 `pals_time` 原子启闭三输出组。开放 `source_mode ∈ {0, 1, 2}`（本底 / ²²Na / 提示参考）、`sample ∈ {0, 1, 2}`（铝 / PMMA / PE）、双能窗（中心 `0–1536 keV`，半宽 `1–1536 keV`，默认全开）、`reference_delay_ns ∈ [0, 8]`（ns）与 `timing_profile ∈ {0, 1}`（快定时 `0.270 ns` / 宽响应 `0.500 ns`）。

- **能谱与双门筛选**：能量域 `[0, 1536) keV`、`3 keV/道`（`floor(E/3)`）。单能光子以峰概率 $P$（起始 `0.66`、停止 `0.70`）抽自 $\text{FWHM}(E_\gamma) = 0.08\sqrt{511 E_\gamma}\text{ keV}$ 高斯峰，余 $1 - P$ 抽自 `[0, E_C]` 均匀连续谱（$E_C = E_\gamma[1 - 1/(1 + 2E_\gamma/511)]$）。$^{22}\text{Na}$ 每秒抽 `600` 真对，两臂脉冲均计入各自单臂全能谱，再由连续能量交集 $|E_{\text{start}} - c_s| \le h_s \land |E_{\text{stop}} - c_t| \le h_t$ 筛选进入时间谱；同种子同时间线改门不改变随机数调用顺序。
- **无关单脉冲与偶然符合**：$^{22}\text{Na}$ 无关单率 `24000 / 28000 s⁻¹`（1274.5 keV 占比 `0.56 / 0.28`），本底 `600 / 750 s⁻¹`（均匀 `[0, 1536) keV`）。偶然符合率 $R_{\text{acc}} = r_{\text{start}} r_{\text{stop}} W$（$W = 25.6\text{ ns}$）：$^{22}\text{Na}$ 宽窗 `17.2032 s⁻¹`（推荐紧窗 `1275±80 / 511±45 keV` 降至 `3.208 s⁻¹`），余量以 $r_{\text{arm}} - R_{\text{acc}}$ 补入单臂能谱避免重复计入。
- **寿命与提示响应**：时间域 `[-3.2, 22.4) ns`、`0.025 ns/道`（`floor((t + 3.2)/0.025)`），$t = \tau_j + \varepsilon$，$\varepsilon \sim \mathcal{N}(0, \sigma^2)$（快 `0.270 ns` / 宽 `0.500 ns`）。`6%` 真对抽自 `0.380 ns` 源封装，余 `94%` 按样品抽取：铝 `(0.165, 1.00)`、PMMA `(0.140, 0.18), (0.400, 0.55), (1.850, 0.27)`、PE `(0.130, 0.17), (0.390, 0.57), (2.500, 0.26)`。提示参考每秒 `800` 对，纯高斯双峰、无偶然对，$t = \text{reference\_delay\_ns} + \varepsilon$。

模型明确不模拟死时间、脉冲堆积、多重命中死区、真实探头几何开角与 $3\gamma$ 连续能谱。冻结 `SignalOutput.response` 字符串、三谱仪绑定与固定种子复验入口见 [正电子湮没寿命谱技术参考](pals.md)、[教师用书](../teacher/pals.md) 与 [设计稿](../design/pals.md)。公开物理依据见 [DDEP Na-22](https://www.bipm.org/documents/20126/53814638/Monographie%20BIPM-5%20-%20Volume%205%20%282010%29.pdf/16dbe6ec-914a-9228-ed5a-8dcb9cea7de0#page=29)、[NIST PALS](https://www.nist.gov/laboratories/tools-instruments/positron-annihilation-lifetime-spectrometer) 与 [ORTEC 567 手册](https://www.manualslib.com/manual/1875886/Ortec-567.html?page=15)。

<a id="muon"></a>

## 宇宙线 μ 子寿命与角分布有效模型

当前课程（ID `muon`，短码 `MUON`）组合两套彼此独立、拥有各自输出开关与独立随机数流的探测支路：固定停止闪烁探测器经寿命定时链路（`muon_time`）接 `time_mca`（512 道，`Axis("time", "µs")`，空条件固定线性映射），以及可从竖直向上转动天顶角的双层符合望远镜（`muon_angles`）接单道 `counter`（默认统计窗 `10 s`）。开放参数为 `lifetime_mode ∈ {0, 1, 2}`（宇宙线衰变 / 偶然参考 / 定时参考，默认 `0`）、`acceptance_us ∈ {8, 12, 20}`（µs，下限固定 `0.4 µs`，默认 `20`）、`reference_delay_us ∈ {2, 10}`（µs，默认 `2`）、`timing_profile ∈ {0, 1}`（快定时 `0.12 µs` / 宽响应 `0.28 µs`）与 `zenith_deg ∈ [0, 75]`（整数度，`0°` 竖直向上）。

- **停止衰变与有限接受窗**：第 $k$ 道边界 $[(k-12)/25,\,(k-11)/25)\text{ µs}$（`0.04 µs/道`，`0.4 µs` 对齐第 `22` 道左边）。宇宙线衰变按 $\text{Poisson}(60\,T)$ 抽停止候选，同一停止事件抽 $U \sim \text{Exp}(1/\tau)$（$\tau = 2.1969811\text{ µs}$），测得 $t = U + \varepsilon$（$\varepsilon \sim \mathcal{N}(0, \sigma^2)$），落入 `[0.4, acceptance_us)` 才入谱不补采；叠加平坦偶然本底 $\text{Poisson}(0.22\,(\text{acceptance\_us} - 0.4)\,T)$ 均匀分入全部接受道。偶然参考仅保留本底项；定时参考按 $\text{Poisson}(100\,T)$ 抽 $t = \text{reference\_delay\_us} + \varepsilon$（无衰变无偶然项）。
- **双层望远镜相对角分布**：相对光轴采用半角 `8°` 等权接收锥（$c = \cos 8^\circ$，$C = (1 + c + c^2)/3$，$S = (1 - C)/2$），天顶角 $\theta$ 的单道泊松期望为 $120\,T\,[\cos^2\theta + (S/C)\sin^2\theta]$（`120 s⁻¹` 为教学归一率，不含有效面积/效率标定，不可报绝对通量，不另加偶然本底）。

模型明确不模拟 $\mu^-$ 核俘获与电荷比差异、能谱与海拔依赖、死时间、跨结算边界微秒关联、详细粒子输运与绝对通量标定。冻结 `SignalOutput.response` 字符串、双独立开关契约与固定种子复验入口见 [宇宙线 μ 子技术参考](muon.md)、[教师用书](../teacher/muon.md) 与 [设计稿](../design/muon.md)。公开物理依据见 [MIT Junior Lab Exp. 14](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/dba397e119acfe92807caeb1509c401e_MIT8_13-14F16-S17exp14.pdf)、[TeachSpin Muon Physics](https://manualzilla.com/doc/5963717/teachspin-muon-physics-manual?page=15)、[PDG μ 子摘要](https://pdgprod.lbl.gov/pdgprod/pdgLiveJson/Particle.action?home=&node=S004) 与 [PDG 宇宙线综述](https://pdg.lbl.gov/2021/reviews/rpp2021-rev-cosmic-rays.pdf#page=8)。
