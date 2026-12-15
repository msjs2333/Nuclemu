# 教师与模型作者参考附录

本页列出 α 能损、β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能和闪烁探测器的 γ 射线测量七项实验的模型设定、物理前提与期望读数。学生操作说明见 [α 能损](../student/alpha.md)、[β 吸收](../student/beta.md)、[放射性计数统计](../student/counting.md)、[康普顿散射](../student/compton.md)、[卢瑟福散射](../student/rutherford.md)、[相对论电子的动量与动能](../student/relativistic.md)与 [闪烁探测器的 γ 射线测量](../student/scintillation.md)。

α 能损、康普顿散射、相对论电子的动量与动能与闪烁探测器的 γ 射线测量输出 1024 道原始计数，谱仪物理轴均为能量（MeV）；其中闪烁探测器的 γ 射线测量另配一路积分计数器（物理轴为空），且多道谱仪能量刻度绑定工作高压。β 吸收、放射性计数统计和卢瑟福散射使用计数器，物理轴为空。各课按 s 记录实际曝光。散射角、箔厚、磁谱仪工况或工作高压等自变量取自测点工况。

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
