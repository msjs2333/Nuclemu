# 相对论电子的动量与动能实验

2026-12-15 · 设计与交付约定

课程标识为 `relativistic`，文件缩写为 `REL`，界面名称为“相对论电子的动量与动能”。学生先用 γ 能量刻度参考源独立标定多道谱仪，再以 $^{90}\text{Sr}/^{90}\text{Y}$ 连续 β 源通过磁谱仪改变磁感应强度 $B$ 与弯转半径 $R$ 选取不同动量 $p$ 的电子束，记录各选动量工况下能量探测器测得的沉积能谱；结合给定的入射窗与空气层等效面密度作能损修正恢复电子动能 $T$，将实测 $(pc, T)$ 数据分别与经典动能公式 $T_{\text{class}} = (pc)^2/(2m_e c^2)$ 和相对论动能公式 $T_{\text{rel}} = \sqrt{(pc)^2 + (m_e c^2)^2} - m_e c^2$ 对比，并估算电子静止能量 $m_e c^2$。[实验目录](experiments.md)

## 测量任务

1. **独立建立并检验能量刻度**：在源座选择“γ 能量刻度参考源”（直接面向探测器，绕开磁谱仪，不受 $B$ 与 $R$ 影响），开启探测器输出并在多道谱仪采谱（建议 30–60 s）。用 ROI 读取 $^{22}\text{Na}$（`0.5110 MeV`）与 $^{88}\text{Y}$（`1.8361 MeV`）两外峰峰心建立两点线性刻度并保存，再用 $^{60}\text{Co}$（`1.1732 MeV`）中峰独立检验刻度偏差。
2. **测量本底谱**：保持空源座（`source_mode = 0`），采集并保存本底谱（建议 60 s）。
3. **扫描磁感应强度（及不同弯转半径）测量选动量电子能谱**：装入 $^{90}\text{Sr}/^{90}\text{Y}$ β 源，选定弯转半径 $R = 5\text{ cm}$，保持同一能量刻度，在若干磁感应强度（推荐 `30, 40, 60, 80, 100, 120, 140, 160 mT`，高动量端计数率较低可适当延长至 60–120 s；也可更换 $R = 4\text{ cm}$ 或 `6 cm` 验证相同 $B\cdot R$ 给出相同动量与峰位）分别采集并保存能谱；每条已保存谱均独立记录选动量工况（`magnetic_field_mt`、`bend_radius_cm`）与实测能谱。
4. **能损修正与相对论动能检验**：
   - 按 $pc = e c B R = 0.00299792458 \cdot B_{\text{mT}} \cdot R_{\text{cm}}\text{ MeV}$ 由磁谱仪独立计算电子动量；
   - 由 ROI 读取各选动量电子峰的实测沉积能量峰心 $E_{\text{dep}}$，利用公开给出的探测器入射窗与空气层等效面密度（`25.0 mg/cm²` 等效铝）及电子碰撞阻止本领表加上进入敏感区前的能量损失 $\Delta E_{\text{loss}}$，得到电子动能 $T = E_{\text{dep}} + \Delta E_{\text{loss}}$；
   - 绘制 $T$ 随 $pc$ 变化曲线并标注不确定度，与经典抛物线和相对论双曲线对比，由 $(T + m_e c^2)^2 - (pc)^2 = (m_e c^2)^2$ 或 $[(pc)^2 - T^2]/(2T) = m_e c^2$ 估计电子静止能量 $m_e c^2$，并观察不扣窗能损时的系统偏低。

动量换算、窗能损修正与曲线拟合由学生用导出数据在本地完成。多道谱仪复用现有 1,024 道谱面板、ROI 峰心与两点线性刻度工具。

## 装置与物理模型

### 参数、部件与设备绑定

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 源座 | `source_mode`（`0`: 空源座，`1`: Sr-90/Y-90 β 源，`2`: γ 能量刻度参考源；默认 `0`） | `source` |
| `magnet` | `sample` | 磁谱仪偏转腔 | `magnetic_field_mt`（`20`–`180 mT`，整数，默认 `80`）、`bend_radius_cm`（`4, 5, 6 cm`，整数选项，默认 `5`） | `foil` |
| `detector` | `detector` | 能量探测器 | `output="rel_detector"` | `silicon` |
| `mca` | `instrument` | 多道谱仪 | `device="mca"`（`kind="spectrum"`, `channels=1024`, `input="rel_detector"`, `axis=Axis("energy", "MeV")`） | `mca` |

连接关系：
- `source -> magnet`（`particle`，“入射 β 电子”）
- `magnet -> detector`（`particle`，“选动量电子束”）
- `detector -> mca`（`signal`，“能量幅度脉冲”）

内部 `SignalOutput` 定义如下。目录、CLI 和文件自动使用由完整原文计算的[公开响应标识](../technical/exchange.md#公开响应标识)：
- `id="rel_detector"`，`label="能量探测器幅度输出"`，`channels=1024`
- 冻结 `response` 精确字符串：
  `"Sr-90/Y-90 磁谱仪选动量与相对论电子能谱有效模型（v1）；按 pc=eBcR 选动量（2.5% 高斯动量狭缝展宽）、NIST ESTAR 25 mg/cm² 等效铝窗能损、0.0025 MeV/道线性量化与 √E 分辨率，不模拟散射尾、背散射与死时间。"`

### 物理方程与教学参数

- **基本常数**（CODATA）：
  - 电子静止能量：$m_e c^2 = 0.51099895\text{ MeV}$
  - 磁刚度换算常数：$c_{\text{unit}} = 2.99792458 \times 10^{-3}\text{ MeV}/(\text{mT}\cdot\text{cm})$（精确定义值）
  - $^{90}\text{Y}$ β 端点动能：$T_{\max} = 2.280\text{ MeV}$（对应最大动量 $p_{\max} c = \sqrt{T_{\max}(T_{\max} + 2 m_e c^2)} \approx 2.7438\text{ MeV}$）
- **磁谱仪选动量与相对论动能**：
  $$p_0 c = 0.00299792458 \cdot B_{\text{mT}} \cdot R_{\text{cm}}\text{ (MeV)}$$
  $$T(p_0) = \sqrt{(p_0 c)^2 + (m_e c^2)^2} - m_e c^2, \qquad \beta_0 = \frac{p_0 c}{T(p_0) + m_e c^2}$$
  对比经典公式 $T_{\text{class}}(p_0) = (p_0 c)^2 / (2 m_e c^2)$。
- **入射窗与空气层等效能量损失（公开已知表，供学生修正）**：
  - 探测器前端入射窗与空气缝等效铝面密度：$\rho x = 0.025\text{ g/cm}^2$（`25.0 mg/cm²`）；
  - 本课程采用的入口铝窗有效阻止本领简表 $S(T)$（在动能 $T$ 上分段线性插值，参考 NIST ESTAR 铝电子碰撞阻止本领量级构建，用于与本仿真窗能损模型自洽修正，单位 $\text{MeV}\cdot\text{cm}^2/\text{g}$；真实实验可另查 NIST ESTAR 数据库）：
    `(0.15, 2.616), (0.20, 2.248), (0.30, 1.888), (0.50, 1.622), (0.80, 1.498), (1.00, 1.471), (1.50, 1.464), (2.00, 1.484), (2.50, 1.512)`（区间外夹持边界值）；
  - 窗口能损 $\Delta E_{\text{loss}}(T) = S(T) \cdot 0.025\text{ MeV}$，探测器期望沉积能量 $E_{\text{dep}} = \max(0, T - \Delta E_{\text{loss}}(T))$。
- **透射电子计数率与峰展宽（`source_mode == 1`）**：
  - 仅当 $T(p_0) < T_{\max}$ 且 $E_{\text{dep}} > 0$ 时产生透射 β 峰；当 $p_0 c \ge p_{\max} c$（例如 $B = 160\text{ mT}, R = 6\text{ cm} \Rightarrow p_0 c = 2.878\text{ MeV}$）时超出 $^{90}\text{Y}$ 端点，无透射电子峰，仅剩环境本底；
  - 遵循允许跃迁 β 动量谱形态的期望透射率：
    $$R_{\text{beam}}(p_0) = 25.0 \cdot (p_0 c)^2 \cdot (T_{\max} - T(p_0))^2\text{ s}^{-1}$$
  - 狭缝动量分辨（$\sigma_p / p_0 = 0.025$）与能量探测器固有分辨（$\sigma_{\text{det}}(E) = (0.030\text{ MeV}^{1/2})\sqrt{E}$）平方合成：
    $$\sigma_{\text{slit}} = \beta_0 \cdot 0.025 \, p_0 c, \qquad \sigma_{\text{tot}} = \sqrt{\sigma_{\text{slit}}^2 + \sigma_{\text{det}}(E_{\text{dep}})^2}$$
- **γ 能量刻度参考源（`source_mode == 2`，绕开磁谱仪直达探测器，不受 $B, R$ 影响）**：
  - 三条单色参考线：`0.5110 MeV`（$^{22}\text{Na}$）、`1.1732 MeV`（$^{60}\text{Co}$）、`1.8361 MeV`（$^{88}\text{Y}$），每线期望全能峰率 `35.0 s⁻¹`，高斯标准差 $\sigma_{\text{det}}(E) = 0.030\sqrt{E / 1.0}\text{ MeV}$。
- **多道量化与平滑环境本底**：
  - 电子学线性道宽 `MEV_PER_CHANNEL = 0.0025` MeV/道（`0..1023` 道对应 `0–2.5575 MeV`），道号 `floor(pulse_mev / 0.0025 + 0.5)`，舍弃非正能量或超出 `0..1023` 的事件；
  - 环境本底（所有 `source_mode` 均存在）：总率 `5.0 s⁻¹`，道权重 $w_k \propto \exp(-k / 320)$（$k = 0,\dots,1023$），使用预计算离散 CDF 抽样。

### 理论预期核对表（$R = 5\text{ cm}$）

| $B$ / mT | $p_0 c$ / MeV | $T_{\text{rel}}$ / MeV | $T_{\text{class}}$ / MeV | $\Delta E_{\text{loss}}$ / MeV | 期望 $E_{\text{dep}}$ / MeV | 峰位 / 道 | $\sigma_{\text{tot}}$ / MeV | 期望率 / s⁻¹ | 60 s 期望峰净计数 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 0.4497 | 0.1697 | 0.1979 | 0.0618 | 0.1079 | 43.2 | 0.0123 | 22.51 | 1,351 |
| 40 | 0.5996 | 0.2768 | 0.3518 | 0.0493 | 0.2275 | 91.0 | 0.0183 | 36.07 | 2,164 |
| 60 | 0.8994 | 0.5234 | 0.7915 | 0.0403 | 0.4831 | 193.2 | 0.0286 | 62.40 | 3,744 |
| 80 | 1.1992 | 0.7925 | 1.4071 | 0.0375 | 0.7550 | 302.0 | 0.0379 | 79.54 | 4,773 |
| 100 | 1.4990 | 1.0727 | 2.1985 | 0.0367 | 1.0359 | 414.4 | 0.0468 | 81.88 | 4,913 |
| 120 | 1.7988 | 1.3589 | 3.1659 | 0.0366 | 1.3223 | 528.9 | 0.0553 | 68.62 | 4,117 |
| 140 | 2.0985 | 1.6489 | 4.3091 | 0.0367 | 1.6121 | 644.8 | 0.0636 | 43.86 | 2,631 |
| 160 | 2.3983 | 1.9412 | 5.6282 | 0.0370 | 1.9041 | 761.7 | 0.0718 | 16.51 | 991 |
| 175 | 2.6232 | 2.1615 | 6.7330 | 0.0373 | 2.1242 | 849.7 | 0.0778 | 2.42 | 145 |

*教学观察重点*：在 $B = 100\text{ mT}, R = 5\text{ cm}$ 处，经典公式预测动能 `2.1985 MeV`，相对论动能仅 `1.0727 MeV`（相差超 2 倍），而实测沉积峰心约 `1.0359 MeV`，加回 `0.0367 MeV` 窗能损后与相对论动能精确吻合；改变 $R$ 但保持 $B\cdot R$ 不变（如 $B=100\text{ mT}, R=4\text{ cm}$ 与 $B=80\text{ mT}, R=5\text{ cm}$，均为 $B\cdot R = 400\text{ mT}\cdot\text{cm}$），得到完全相同的动量与能量峰心。

### 模型边界与未建模项

本课聚焦磁刚度选动量与独立能谱观测对比相对论/经典动能关系，明确**不模拟**：$^{90}\text{Sr}$ 低能分支（0.546 MeV）的次级叠加、磁谱仪边缘场畸变、探测器内电子背散射低能尾、轫致辐射损失、死时间与脉冲堆积。三层文档须按 [documentation-guide.md](../technical/documentation-guide.md) 严守读者边界，不向学生侧泄露内部率标度 `25.0`、狭缝展宽 `2.5%`、探测器分辨 `0.030`、本底率及预期表。

## 操作、文件与资料

- 复用现有 1,024 道谱仪面板、ROI 峰心与两点线性刻度（单位 `MeV`），下载短码为 `REL`。
- 须同步接入 `packaging/samples/recipes.json` 并生成 `packaging/samples/REL.nuclemu`（`seed=187`, `duration_s=3`, `source_mode=1`, `magnetic_field_mt=80`, `bend_radius_cm=5`），让三平台打包验收自动覆盖 `REL`。
- 前端仅在 `frontend/src/adapters/coursePresentation.ts`、`frontend/src/studentMaterials.ts` 注册 `relativistic`，并在 `docs/student/apparatus-overview.md` 新增带 `<!-- course: relativistic -->` 锚点的纯段落小节 `## 相对论电子的动量与动能`；`particle_flow(settings)` 仅公开定性路径与选定的 $B, R$，**不向前端暴露理论 $T_{\text{rel}}$、$E_{\text{dep}}$ 或期望率**。
- 学生手册 `docs/student/relativistic.md` 不使用 LaTeX `$` 语法，采用 Unicode 与 `text` 代码块；公开参考源三线能量（`0.5110`、`1.1732`、`1.8361 MeV`）、等效窗面密度（`25.0 mg/cm²` 等效铝）及本课程入口铝窗有效阻止本领简表，**不泄露** 内部率系数、狭缝/探测器分辨参数、本底率与预期表。

## 验收场景

| 场景 | 应观察到的结果 |
|---|---|
| 自动发现 | GUI 目录、CLI 与 `recipes.json` 发现 `relativistic`（`REL`），既有课程不受影响 |
| 独立能量刻度 | `source_mode=2` 产生 `0.5110`、`1.1732`、`1.8361 MeV` 三孤立峰（不受 $B, R$ 影响），两外峰刻度后中峰与 `1.1732 MeV` 在统计容差内一致 |
| 相对论动能与窗能损 | `source_mode=1, R=5 cm` 在 `30–160 mT` 扫描时，实测沉积峰心加回 $\Delta E_{\text{loss}}$ 后与 $T_{\text{rel}}$ 一致，显著偏离经典公式；$B\cdot R$ 相同的不同 $(B, R)$ 组合给出相同峰心 |
| 端点截断 | $p_0 c \ge p_{\max} c$（如 `B=160 mT, R=6 cm`）无 β 峰，仅剩 `5.0 s⁻¹` 平滑环境本底 |
| 独立保存工况与能谱 | 每条已保存测量记录包含 `magnetic_field_mt`、`bend_radius_cm`、`source_mode` 与完整 1,024 道谱；`.nuclemu` 与 CSV/JSON 往返逐道一致 |
| 资料与构建 | 1366×768 Edge 验收无溢出、`tools/check_frontend.py` 通过、无禁词/真值泄露 |

## 公开参考

- [Marvel, R. E., & Vineyard, M. F. (2011). *Relativistic Electron Experiment for the Undergraduate Laboratory*, arXiv:1108.5977](https://arxiv.org/abs/1108.5977)
- [NIST ESTAR: Stopping-Power & Range Tables for Electrons](https://physics.nist.gov/PhysRefData/Star/Text/ESTAR.html)（Al 电子碰撞阻止本领）
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)（$m_e c^2$、$c$）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{90}\text{Y}$ β 端点及 $^{22}\text{Na}$、$^{60}\text{Co}$、$^{88}\text{Y}$ γ 线能量）
