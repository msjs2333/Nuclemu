# 康普顿散射实验

2026-12-11 · 设计与交付约定

课程标识为 `compton`，文件缩写为 `COMP`，界面名称为“康普顿散射”。学生先用 γ 刻度参考源建立多道谱仪能量刻度，再用 $^{137}\text{Cs}$ 单色 γ 光子照射铝散射柱，在多个非零散射角采集有靶谱与无靶本底谱，检验散射光子能量随角度的变化关系以及扣除本底并作探测效率修正后的 Klein-Nishina 角分布。[实验目录](experiments.md)

## 测量任务

1. **建立并检验能量刻度**：在源座选择“γ 刻度参考源”（直接对准探测器，不受散射体与转臂角度影响），开启探测器输出并在多道谱仪采谱（建议 30–60 s）。用 ROI 分别读出 $^{57}\text{Co}$（0.1221 MeV）与 $^{137}\text{Cs}$（0.6617 MeV）两外峰峰心建立两点线性刻度，再用 $^{22}\text{Na}$（0.5110 MeV）中峰独立检验刻度偏差并保存参考谱。
2. **测量无靶本底谱**：切换为“Cs-137 散射源”，将散射体设为“无散射体”，在同一份适用刻度下采集无靶本底谱（建议 60 s）并保存，用于后续各散射角 ROI 的本底扣除。
3. **扫描散射角测谱**：装入“铝散射柱”，保持同一能量刻度，在若干非零散射角（推荐 20°、30°、45°、60°、75°、90°、105°、120°、135°，每角建议 60 s）分别采集并保存散射谱。
4. **检验康普顿能量关系与角产额**：
   - 用 ROI 读取各散射峰峰心能量 $E'(\theta)$，对照康普顿关系 $E'(\theta) = E_0 / [1 + (E_0 / m_e c^2)(1-\cos\theta)]$，并通过 $1/E'(\theta)$ 对 $1-\cos\theta$ 线性拟合估计电子静止能量 $m_e c^2$；
   - 对同一 ROI 分别扣除按曝光归一的无靶本底计数得到净峰计数率 $R_{\text{net}}(\theta)$，再除以给定全能峰相对效率 $\varepsilon_{\text{peak}}(E')$，检验效率修正后的相对角产额与 Klein-Nishina 微分截面的一致性，并与未作效率修正的原始净计数率角分布对比。

频谱拟合、本底扣除与角分布效率修正由学生用导出的数据在本地完成。多道谱仪复用现有 1,024 道谱面板、ROI 峰心与两点线性刻度工具。

## 装置与物理模型

### 参数、部件与设备绑定

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 源座 | `source_mode`（`0`: 空源座，`1`: Cs-137 散射源，`2`: γ 刻度参考源；默认 `0`） | `source` |
| `target` | `sample` | 散射体 | `target_present`（`0`: 无散射体，`1`: 铝散射柱；默认 `0`） | `foil` |
| `detector` | `detector` | NaI(Tl) 探测器 | `scattering_angle_deg`（`20`–`135`°，整数，默认 `30`°）；`output="compton_detector"` | `silicon` |
| `mca` | `instrument` | 多道谱仪 | `device="mca"`（`kind="spectrum"`, `channels=1024`, `input="compton_detector"`） | `mca` |

连接关系：
- `source -> target`（`particle`，“入射 γ 光子”）
- `target -> detector`（`particle`，“散射 γ 光子”）
- `detector -> mca`（`signal`，“幅度脉冲”）

`SignalOutput` 定义（冻结后不随意更改 `response` 字符串，以保持 `.nuclemu` 存档兼容；严禁在公开 `response` 中泄露待测隐藏常数如 $K$、$\sigma(E)$ 或本底率）：
- `id="compton_detector"`，`label="NaI(Tl) 探测器幅度输出"`，`channels=1024`
- 冻结 `response` 精确字符串：
  `"0.6617 MeV 单次康普顿散射 Klein-Nishina 有效模型（v1）；含 0.001 MeV/道量化、√E 标度高斯分辨、全能峰相对效率曲线与平滑连续本底，不模拟死时间与多次散射。"`

### 物理方程与教学参数

- **基本常数**：
  - 入射单色 γ 能量（$^{137}\text{Cs}$）：$E_0 = 0.6617\text{ MeV}$
  - 电子静止能量：$m_e c^2 = 0.5110\text{ MeV}$
  - 经典电子半径平方：$r_e^2 = 79.408\text{ mb/sr}$（$r_e = 2.81794 \times 10^{-13}\text{ cm}$）
- **康普顿散射能量与 Klein-Nishina 微分截面**（非偏振光子、自由静止电子单次散射近似）：
  $$E'(\theta) = \frac{E_0}{1 + \frac{E_0}{m_e c^2}(1 - \cos\theta)}$$
  $$\frac{d\sigma_{\text{KN}}}{d\Omega}(\theta) = \frac{r_e^2}{2}\left(\frac{E'}{E_0}\right)^2\left(\frac{E'}{E_0} + \frac{E_0}{E'} - \sin^2\theta\right)$$
- **探测器全能峰相对效率（公开给定曲线，供角产额效率修正）**：
  $$\varepsilon_{\text{peak}}(E) = 0.15 + 0.85\exp(-2.1\,E) \quad (E \text{ 单位为 MeV})$$
  该曲线为课程采用的 NaI(Tl) 教学有效全能峰效率模型，反映低能光子光电吸收增强导致大角度探测效率上升的物理趋势，不声称代表特定型号晶体的出厂标定证书。
- **散射全能峰期望计数率**：
  $$R_{\text{peak}}(\theta) = K \cdot \frac{d\sigma_{\text{KN}}}{d\Omega}(\theta) \cdot \varepsilon_{\text{peak}}(E'(\theta)), \qquad K = 2.0\text{ s}^{-1}/(\text{mb/sr})$$
  常数 $K$ 已综合固定入射通量、铝散射柱有效电子数与固定探测立体角。仅当 `source_mode == 1` 且 `target_present == 1` 时产生散射全能峰。
- **刻度参考源（`source_mode == 2`）**：
  直接对准探测器（与 `target_present`、`scattering_angle_deg` 无关），包含三条单色参考线 `0.1221 MeV`（$^{57}\text{Co}$）、`0.5110 MeV`（$^{22}\text{Na}$）、`0.6617 MeV`（$^{137}\text{Cs}$），每线期望全能峰计数率均为 `30.0 s⁻¹`。
- **能量分辨与多道量化**：
  - 高斯能量标准差：$\sigma(E) = 0.018\sqrt{E / 0.6617}\text{ MeV}$（0.6617 MeV 处 FWHM $\approx 42.4\text{ keV}$）；
  - 电子学线性映射：`MEV_PER_CHANNEL = 0.001` MeV/道（0–1.023 MeV），道号 `floor(pulse_mev / 0.001 + 0.5)`，舍弃非正能量及超出 `0..1023` 的事件。
- **平滑本底谱**：
  - 环境本底（所有 `source_mode` 均存在）：总率 `6.0 s⁻¹`；
  - 屏蔽漏射本底（`source_mode == 1` 时叠加，与 `target_present` 及角度无关）：额外 `2.0 s⁻¹`（无靶有源总本底 `8.0 s⁻¹`）；
  - 通道权重按平滑低能衰减分布 $w_k \propto \exp(-k / 350)$（$k = 0,\dots,1023$）归一化。实现时应先按总本底期望 `Poisson(R_bg * dt)` 抽总事件数再按离散 CDF 抽道（避免每 1 s 调用 1024 次泊松采样），保持与逐道独立泊松抽样数学等价且计算高效。

### 理论预期核对表

（下表 60 s 期望峰净计数均由未舍入原始公式 $60 \cdot R_{\text{peak}}(\theta)$ 计算后四舍五入；单测与统计验收以原始公式为准。）

| 散射角 / ° | $E'(\theta)$ / MeV | $\sigma(E')$ / MeV | $d\sigma_{\text{KN}}/d\Omega$ / (mb/sr) | $\varepsilon_{\text{peak}}(E')$ | 散射峰净率 / s⁻¹ | 60 s 期望峰净计数 |
|---:|---:|---:|---:|---:|---:|---:|
| 20 | 0.6138 | 0.0173 | 64.52 | 0.384 | 49.58 | 2,975 |
| 30 | 0.5639 | 0.0166 | 51.20 | 0.410 | 41.99 | 2,520 |
| 45 | 0.4797 | 0.0153 | 33.48 | 0.460 | 30.83 | 1,850 |
| 60 | 0.4016 | 0.0140 | 22.01 | 0.516 | 22.70 | 1,362 |
| 75 | 0.3376 | 0.0129 | 15.89 | 0.568 | 18.06 | 1,084 |
| 90 | 0.2883 | 0.0119 | 13.05 | 0.614 | 16.02 | 961 |
| 105 | 0.2516 | 0.0111 | 11.92 | 0.651 | 15.53 | 932 |
| 120 | 0.2249 | 0.0105 | 11.61 | 0.680 | 15.79 | 948 |
| 135 | 0.2061 | 0.0100 | 11.64 | 0.701 | 16.33 | 980 |

*教学观察重点*：由于 $\varepsilon_{\text{peak}}(E')$ 随散射光子能量下降而升高，未修正效率时 105°–135° 净计数率几乎平坦甚至微升（135°/20° 净率比约 0.329），而效率修正后的 Klein-Nishina 截面比值为 0.180；学生能直观看到效率修正对角分布验证的决定性影响。

### 模型边界与未建模项

本课聚焦单次康普顿散射峰位与全能峰角产额验证，明确**不模拟**：探测器内部康普顿连续台与反散射峰、电子束缚能引起的多普勒展宽、散射体内二次散射与自吸收、探测臂有限张角引起的峰形非对称、电子学死时间与脉冲堆积。三层文档须按 [documentation-guide.md](../technical/documentation-guide.md) 严守读者边界，不编造未建模物理效应。

## 操作、文件与资料

- 复用现有多道谱仪面板、ROI 峰心与两点线性刻度（单位 `MeV`，无条件刻度依赖），整场存档沿用 SQLite `.nuclemu` 格式，默认下载名以 `COMP_时间` 开头。
- 前端装置图 `SetupPage.vue` 须按公开工况（`source_mode`、`target_present`、`scattering_angle_deg`）泛化空源/无靶/有靶/刻度直达的视觉状态与定性粒子流驱动，**不把隐藏净率或本底常数暴露到前端状态**。
- 装置粒子流元数据 `particle_flow(settings)` 仅提供确定性的工况状态、参考散射能量与定性路径信息（不消耗 RNG）。
- 学生手册 `docs/student/compton.md` 接入工作台左侧“实验资料”，`docs/student/apparatus-overview.md` 对应标题严格为 `## 康普顿散射` 且为纯段落。三层口径与渲染约束：
  - 内置阅读器不解析 LaTeX，学生手册正文公式须使用 Unicode 与 `text` 代码块；
  - 学生手册公开参考源三线能量与 $\varepsilon_{\text{peak}}(E)$ 效率曲线，**不泄露** $K$、$\sigma(E)$、本底率及预期计数表；
  - 学生手册明确“同一 ROI 扣本底”指对各散射角使用相同起止道界分别读取有靶谱与无靶本底谱计数，按各自实际曝光归一相减；
  - 死时间、脉冲堆积、多普勒展宽等未建模高阶词归入教师用书与技术参考；完整联动清单见 [documentation-guide.md](../technical/documentation-guide.md#5-新增或大改课程的联动检查清单)。

## 分阶段交付与分工

- **代码作者（Codex）**：负责 `nuclemu/experiments/compton.py`、`frontend/` 接入与 `npm run build` 更新 `nuclemu/static/`、`tests/` 单测与浏览器端到端测试、示例脚本（如需要）。
- **文档作者（Antigravity）**：负责 `docs/student/compton.md`、`docs/teacher/compton.md`、`docs/technical/compton.md`、`docs/student/apparatus-overview.md`、`docs/student/gui.md`、各级 `README` 及 `docs/technical/model-reference.md`、`docs/technical/equipment-copy.md`；示范表与测点必须基于代码实跑结果生成。
- **交叉审阅与二次审阅**：双方先在同分支 Draft PR 内交叉审阅并互修，再由独立审阅代理二次审阅，通过后转为 Ready for Review。

## 验收场景

| 场景 | 应观察到的结果 |
|---|---|
| 自动发现 | GUI 目录与 CLI 均能发现 `compton`（短码 `COMP`），既有课程不受影响 |
| 刻度参考源 | `source_mode=2` 产生 0.1221、0.5110、0.6617 MeV 三个孤立高斯峰，两外峰刻度后中峰实测峰心与 0.5110 MeV 偏差在统计容差内 |
| 康普顿峰移 | `source_mode=1, target_present=1` 在 20°–135° 内，大曝光下各角 ROI 峰心与理论 $E'(\theta)$ 在统计容差内一致 |
| 无靶与空源本底 | `source_mode=0` 与 `source_mode=1, target_present=0` 仅产生平滑连续本底（无散射峰），平均总率分别接近 6 s⁻¹ 与 8 s⁻¹ |
| 角产额与效率 | 扣除无靶本底并除以 $\varepsilon_{\text{peak}}(E')$ 后，20°–135° 各角净产额比例与 Klein-Nishina 理论值在统计容差内相符 |
| 参数边界 | `scattering_angle_deg < 20` 或 `> 135` 或非整数均被参数校验拒绝 |
| 暂停、换角、存档 | 运行中暂停续采曝光正确；切换角度后分段记录工况；`.nuclemu` 导出重开与 CSV/JSON 导入逐道一致 |
| 资料与界面 | 1366×768 视口下阅读器与装置总览弹窗无溢出，无禁词与内部常量泄露，GUI/CLI 固定种子复现一致 |

## 公开参考

- [Geant4 Physics Reference Manual — Compton Scattering](https://geant4.web.cern.ch/documentation/dev/prm_html/PhysicsReferenceManual/electromagnetic/gamma_incident/compton/compton.html)
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)（$m_e c^2$、$r_e$）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{57}\text{Co}$、$^{22}\text{Na}$、$^{137}\text{Cs}$ 参考 γ 线能量）
