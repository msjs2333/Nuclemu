# 卢瑟福散射实验

2026-12-11 · 设计与交付约定

课程标识为 `rutherford`，文件缩写为 `RUTH`，界面名称为“卢瑟福散射”。学生在真空散射室中以准直 α 粒子束照射薄金属箔，转动硅探测器在不同非零散射角下用计数器记录散射计数与本底，检验单次库仑散射的 $\sin^{-4}(\theta/2)$ 角依赖、有限接收角在小角度的修正效应，以及不同靶核电荷数的 $Z^2$ 依赖关系。[实验目录](experiments.md)

## 测量任务

1. **测量本底**：保持空源座开启探测器输出，记录真空室低本底计数率（建议 60–100 s）并保存；亦可装入 α 源但设为“无靶”核对无靶工况下的本底水平。
2. **测量薄金箔的角分布**：装入 $^{241}\text{Am}$ 准直 α 源与 `1.0 µm` 薄金箔（Au，$Z=79$），依次在若干非零散射角（推荐 10°、12°、15°、20°、25°、30°、35°、40°、45°）测量散射计数与实际曝光（小角度计数率高可采 10–20 s，大角度计数率低宜采 60–100 s）。
3. **检验 $\sin^{-4}(\theta/2)$ 规律与有限接收角偏离**：
   - 按实际曝光求净计数率 $R_{\text{net}}(\theta)$ 及泊松统计不确定度；
   - 绘制 $\ln R_{\text{net}}$ 对 $\ln\sin(\theta/2)$ 的双对数图检验斜率接近 `-4`；
   - 绘制 $R_{\text{net}}(\theta)\cdot\sin^4(\theta/2)$ 随散射角变化的对比图，观察 20°–45° 的平坦平台与 10°–12° 因探测器有限圆孔接收角（半角 2.0°）引起的正向偏离（10° 处偏高约 8.5%）。
4. **靶核 $Z^2$ 依赖对照（进阶/对比测量）**：将靶架切换为 `1.0 µm` 薄铝箔（Al，$Z=13$，原子面密度与 1.0 µm 金箔接近），在 10°、12°、15°、20° 测量散射净率，与同角度金箔净率求比，检验 $(Z_{\text{Au}}/Z_{\text{Al}})^2 \cdot (n_{\text{Au}}t / n_{\text{Al}}t) \approx 36.2$ 的比例关系。

扣除本底、按束流与立体角归一、双对数拟合与不确定度传播由学生用导出数据在本地完成。仪器复用现有单窗计数器面板与逐窗/整场记录导出流程。

## 装置与物理模型

### 参数、部件与设备绑定

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 准直 α 源座 | `source_present`（`0`: 空源座，`1`: Am-241 准直 α 源；默认 `0`） | `source` |
| `target` | `sample` | 散射靶架 | `target`（`0`: 无靶，`1`: 金箔 (Au, 1.0 µm)，`2`: 铝箔 (Al, 1.0 µm)；默认 `0`） | `foil` |
| `detector` | `detector` | 可旋转硅探测器 | `scattering_angle_deg`（`10`–`45`°，整数，默认 `15`°）；`output="rutherford_detector"` | `silicon` |
| `counter` | `instrument` | 散射计数器 | `device="counter"`（`kind="counter"`, `channels=1`, `background_conditions={"source_present": 0}`, `input="rutherford_detector"`） | `counter` |

连接关系：
- `source -> target`（`particle`，“准直 α 粒子束”）
- `target -> detector`（`particle`，“散射 α 粒子”）
- `detector -> counter`（`signal`，“计数脉冲”）

`SignalOutput` 定义（冻结后不随意更改 `response` 字符串，以保持 `.nuclemu` 存档兼容；严禁在公开 `response` 中泄露待测隐藏常数如 $I_0$ 或具体本底率）：
- `id="rutherford_detector"`，`label="可旋转硅探测器脉冲输出"`，`channels=1`
- 冻结 `response` 精确字符串：
  `"5.486 MeV 准直 α 束薄靶单次卢瑟福散射有效模型（v1）；采用 2.0° 圆孔等立体角有限接收角积分（有效角区 10°–45°）与含低本底泊松取样，不模拟多次散射与死时间。"`

### 物理方程与教学参数

- **入射粒子与物理常数**：
  - $^{241}\text{Am}$ 准直 α 粒子动能：$E_\alpha = 5.486\text{ MeV}$，电荷数 $z = 2$；
  - 精细结构常数与 $\hbar c$ 乘积：$\alpha\hbar c = 1.4399645\text{ MeV}\cdot\text{fm}$；
  - 阿伏伽德罗常数：$N_A = 6.02214076 \times 10^{23}\text{ mol}^{-1}$。
- **薄靶参数（厚度均取 $t = 1.0\,\mu\text{m} = 1.0 \times 10^{-4}\text{ cm}$）**：
  - 金箔（Au）：$Z_{\text{Au}} = 79$，$\rho = 19.32\text{ g/cm}^3$，$M = 196.96657\text{ g/mol}$，原子面密度 $n_{\text{Au}}t = 5.907 \times 10^{18}\text{ cm}^{-2}$；
  - 铝箔（Al）：$Z_{\text{Al}} = 13$，$\rho = 2.70\text{ g/cm}^3$，$M = 26.98154\text{ g/mol}$，原子面密度 $n_{\text{Al}}t = 6.026 \times 10^{18}\text{ cm}^{-2}$。
- **卢瑟福微分截面**（固定靶无反冲单次库仑散射近似）：
  $$\frac{d\sigma_R}{d\Omega}(\theta) = \left(\frac{z Z \alpha \hbar c}{4 E_\alpha}\right)^2 \frac{1}{\sin^4(\theta/2)}$$
  其中对金箔，前置因子 $\left(\frac{z Z_{\text{Au}} \alpha \hbar c}{4 E_\alpha}\right)^2 = 1.0749\text{ b/sr}$（$1\text{ b} = 10^{-24}\text{ cm}^2$）。
- **有限圆孔接收角积分与小角度限制**：
  - 探测器准直圆孔对靶心张角半宽 $\alpha_a = 2.0^\circ$，立体角 $\Delta\Omega = 2\pi(1-\cos\alpha_a) = 3.828 \times 10^{-3}\text{ sr}$；
  - 标称散射角限制在 $\theta_0 \in [10^\circ, 45^\circ]$，明确避开直射束晕区与 $0^\circ$ 奇点；
  - 在圆孔接收立体角内对实际散射角 $\theta$（$\cos\theta = \cos\theta_0\cos\rho + \sin\theta_0\sin\rho\cos\varphi$，$\rho \in [0, \alpha_a]$，$\varphi \in [0, 2\pi)$）作二维数值积分，得到孔径平均截面：
    $$\overline{\frac{d\sigma_R}{d\Omega}}(\theta_0) = \frac{1}{\Delta\Omega}\iint_{\rho \le \alpha_a} \frac{d\sigma_R}{d\Omega}(\theta)\,\sin\rho\,d\rho\,d\varphi$$
  - 实现时对 `10°–45°` 整数角度采用**等立体角（$\cos\rho$ 均匀、`nr=20, nphi=48`）**的确定性二维中点网格预计算缓存（在 10° 处相对加密收敛值偏差约 `3.08×10⁻⁶`，远优于 `10⁻⁴`），保证快速且精确复现。
- **有效束流与计数率**：
  - 有效准直入射束流 $I_0 = 5.0 \times 10^6\text{ s}^{-1}$（已将探测器对 α 粒子的灵敏效率归入固定有效束流）；
  - 散射净期望率（仅当 `source_present == 1` 且 `target in (1, 2)`）：
    $$R_{\text{scat}}(\theta_0) = I_0 \cdot (n_t t) \cdot \Delta\Omega \cdot \overline{\frac{d\sigma_R}{d\Omega}}(\theta_0)$$
  - 真空室硅探测器本底率：$R_{\text{bg}} = 0.2\text{ s}^{-1}$（空源座或无靶工况均为 `0.2 s⁻¹`）；
  - 总期望率 $R = R_{\text{bg}} + R_{\text{scat}}$，在每个有效曝光区间 $[t_1, t_2)$ 上按 `Poisson(R * (t_2 - t_1))` 独立抽样。

### 理论预期核对表

（采用 `nr=20, nphi=48` 等立体角中点网格计算，10° 处相对加密收敛值误差约 `3.08×10⁻⁶`。）

| 散射角 / ° | 点角度 $\sin^{-4}(\theta/2)$ | 圆孔平均 $\overline{\sin^{-4}(\theta/2)}$ | 有限角偏离比 | Au 净率 / s⁻¹ | Al 净率 / s⁻¹ |
|---:|---:|---:|---:|---:|---:|
| 10 | 17,330.7 | 18,803.0 | 1.085 | 2,284.92 | 63.12 |
| 12 | 8,376.5 | 8,861.1 | 1.058 | 1,076.78 | 29.75 |
| 15 | 3,445.2 | 3,570.6 | 1.036 | 433.90 | 11.99 |
| 20 | 1,099.8 | 1,122.0 | 1.020 | 136.35 | 3.77 |
| 25 | 455.7 | 461.5 | 1.013 | 56.08 | 1.55 |
| 30 | 222.9 | 224.8 | 1.009 | 27.32 | 0.75 |
| 35 | 122.3 | 123.1 | 1.006 | 14.96 | 0.41 |
| 40 | 73.1 | 73.4 | 1.005 | 8.92 | 0.25 |
| 45 | 46.6 | 46.8 | 1.004 | 5.69 | 0.16 |

*注*：Au/Al 净率理论比值为 $(79/13)^2 \times (5.907 / 6.026) = 36.20$。大角度 45° 处金箔净率 `5.69 s⁻¹`，相对本底 `0.2 s⁻¹` 仍有约 `28:1` 信号/本底计数率比，曝光 60–100 s 可获得 340–570 次计数；10° 处有限圆孔积分使净率比点角度公式高出约 `8.5%`。

### 模型边界与未建模项

本课采用真空固定靶、无反冲、单次库仑散射近似，明确**不模拟**：箔内能损与多次小角散射（Molière 展宽）、大角度核反冲修正（对 Al 在 10°–20° 区间质心/实验室修正小于 2%，在教师用书与技术参考中说明）、电子屏蔽修正、探测器死时间及直射束零度剖面扫描。三层文档须遵守 [documentation-guide.md](../technical/documentation-guide.md)。

## 操作、文件与资料

- 复用现有单窗计数器面板（`CounterPanel` 单设备模式）与实验记录页，支持手动、定时、定计数采集（定计数在完整统计窗末判定并保留完整末窗）。沿用现有 `beta`/`counting` 约定：**GUI 不额外挂载 `CounterAnalysis`**，导出原始整数计数与实际曝光由学生在本地扣本底；CLI 通过 `background_conditions={"source_present": 0}` 与 `--background` 支持本底净率计算。整场存档采用 SQLite `.nuclemu` 格式，默认下载名以 `RUTH_时间` 开头。
- 换角操作建议先暂停保存并清空后再测下一角度；若运行中改角，工况段按生效时刻切分，但同一统计窗仍可能跨两角，文档与验收须明确按工况一致的完整窗筛选。
- 前端装置图 `SetupPage.vue` 须按 `target`（`0/1/2`）泛化空靶架 / Au / Al 标识与定性粒子流展示，**不把隐藏束流或本底率暴露到前端状态**。
- 装置粒子流元数据 `particle_flow(settings)` 仅提供确定性的散射角、靶材与定性状态信息（不消耗 RNG）。
- 学生手册 `docs/student/rutherford.md` 接入左侧“实验资料”，`docs/student/apparatus-overview.md` 对应标题严格为 `## 卢瑟福散射` 且为纯段落。三层口径与渲染约束：
  - 内置阅读器不解析 LaTeX，学生手册正文公式须使用 Unicode 与 `text` 代码块；
  - 学生手册公开 $E_\alpha=5.486\text{ MeV}$、靶材 `1.0 µm` 参数与 `2.0°` 圆孔几何，**不泄露**有效束流 $I_0$、本底率 `0.2 s⁻¹` 及“10° 偏高 8.5%”的剧透数值，引导学生通过双对数图、$R_{\text{net}}\sin^4(\theta/2)$ 曲线与 Au/Al 比值自主发现规律与小角度偏离；
  - 完整联动清单见 [documentation-guide.md](../technical/documentation-guide.md#5-新增或大改课程的联动检查清单)。

## 分阶段交付与分工

- **代码作者（Codex）**：负责 `nuclemu/experiments/rutherford.py`、`frontend/` 接入与 `npm run build` 更新 `nuclemu/static/`、`tests/` 单测与浏览器端到端测试、示例脚本（如需要）。
- **文档作者（Antigravity）**：负责 `docs/student/rutherford.md`、`docs/teacher/rutherford.md`、`docs/technical/rutherford.md`、`docs/student/apparatus-overview.md`、`docs/student/gui.md`、各级 `README` 及 `docs/technical/model-reference.md`、`docs/technical/equipment-copy.md`；示范表与测点必须基于代码实跑结果生成。
- **交叉审阅与二次审阅**：双方先在同分支 Draft PR 内交叉审阅并互修，再由独立审阅代理二次审阅，通过后转为 Ready for Review。

## 验收场景

| 场景 | 应观察到的结果 |
|---|---|
| 自动发现 | GUI 目录与 CLI 均能发现 `rutherford`（短码 `RUTH`），既有课程不受影响 |
| 本底与无靶 | `source_present=0` 及 `source_present=1, target=0` 均只产生约 0.2 s⁻¹ 本底计数；单窗计数器识别空源段为可选本底 |
| 角分布与有限接收角 | Au 靶在 10°–45° 内，大样本平均净率与圆孔积分理论值在统计误差内一致；10° 净率相对点角度 $\sin^{-4}(\theta/2)$ 显著高出约 8.5%，20°–45° 双对数斜率趋近 `-4` |
| 靶核 $Z^2$ 依赖 | 同角度下 Au/Al 期望净率比严格等于 $(79/13)^2 \cdot (n_{\text{Au}}t / n_{\text{Al}}t) \approx 36.20$ |
| 参数边界 | `scattering_angle_deg < 10`（含 0°）或 `> 45` 或非整数均被参数校验拒绝 |
| 暂停、换角、存档 | 单窗计数暂停续采、运行中改角分段、定计数/定时停采均准确；`.nuclemu` 导出重开与 CSV/JSON 导入逐窗一致 |
| 资料与界面 | 单窗计数器在 1366×768 视口布局正常，阅读器与装置总览弹窗无溢出，无禁词与内部常量泄露，GUI/CLI 固定种子复现一致 |

## 公开参考

- [MIT 8.13/8.14 Junior Lab — Rutherford Scattering](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/pages/experiments/rutherford-scattering/)
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)（$\alpha\hbar c$、$N_A$）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{241}\text{Am}$ 主 α 线能量 5.486 MeV）
