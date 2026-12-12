# 康普顿散射 · 技术参考

操作与空白记录表见[学生手册](../student/compton.md)，课堂安排与教学要点见[教师用书](../teacher/compton.md)，[本册目录](README.md)连接公共接口。本页汇总康普顿散射课程的物理模型、冻结输出契约、设备绑定、适用边界与复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/compton.py`](../../nuclemu/experiments/compton.py)；[课程设计稿](../design/compton-scattering.md)。 |
| 模型常数、方程与公开出处 | [模型参考康普顿节](model-reference.md#compton)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与刻度绑定 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `compton`，文件短码为 `COMP`，界面显示名称为“康普顿散射”。

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 源座 | `source_mode`（`0`: 空源座，`1`: Cs-137 散射源，`2`: γ 刻度参考源；默认 `0`） | `source` |
| `target` | `sample` | 散射体 | `target_present`（`0`: 无散射体，`1`: 铝散射柱；默认 `0`） | `foil` |
| `detector` | `detector` | NaI(Tl) 探测器 | `scattering_angle_deg`（`20`–`135`°，整数，默认 `30`°）；`output="compton_detector"` | `silicon` |
| `mca` | `instrument` | 多道谱仪 | `device="mca"`（`kind="spectrum"`, `channels=1024`, `input="compton_detector"`） | `mca` |

连接关系：`source -> target`（`particle`，“入射 γ 光子”）、`target -> detector`（`particle`，“散射 γ 光子”）、`detector -> mca`（`signal`，“幅度脉冲”）。

参数校验边界：
- `source_mode` 仅允许整数 `0`、`1`、`2`；
- `target_present` 仅允许整数 `0`、`1`；
- `scattering_angle_deg` 仅允许 `20`–`135` 范围内的整数（拒绝越界值、布尔值及非整数）。

### 冻结 `SignalOutput` 契约

为维持 `.nuclemu` 存档的响应版本识别与刻度兼容判定，下列 `SignalOutput` 定义冻结后**严禁随意改动 `response` 字符串**，且不得在公开 `response` 中泄露隐藏模型常数（如 $K$、$\sigma(E)$ 系数或本底率）：

- `id = "compton_detector"`
- `label = "NaI(Tl) 探测器幅度输出"`
- `channels = 1024`
- `response = "0.6617 MeV 单次康普顿散射 Klein-Nishina 有效模型（v1）；含 0.001 MeV/道量化、√E 标度高斯分辨、全能峰相对效率曲线与平滑连续本底，不模拟死时间与多次散射。"`

## 物理模型与冻结参数

### 1. 基本常数与散射方程

- 入射单色 γ 光子能量（$^{137}\text{Cs}$）：$E_0 = 0.6617\text{ MeV}$
- 电子静止能量：$m_e c^2 = 0.5110\text{ MeV}$
- 经典电子半径平方：$r_e^2 = 79.408\text{ mb/sr}$（$r_e = 2.81794 \times 10^{-13}\text{ cm}$）

非偏振光子与自由静止电子单次康普顿散射能量及 Klein-Nishina 微分截面：

$$E'(\theta) = \frac{E_0}{1 + \frac{E_0}{m_e c^2}(1 - \cos\theta)}$$

$$\frac{d\sigma_{\text{KN}}}{d\Omega}(\theta) = \frac{r_e^2}{2}\left(\frac{E'}{E_0}\right)^2\left(\frac{E'}{E_0} + \frac{E_0}{E'} - \sin^2\theta\right)$$

### 2. 全能峰相对效率与散射峰净率

- 公开给定 NaI(Tl) 教学有效全能峰相对效率曲线（$E$ 单位为 MeV）：

$$\varepsilon_{\text{peak}}(E) = 0.15 + 0.85\exp(-2.1\,E)$$

- 散射全能峰期望计数率（仅 `source_mode == 1` 且 `target_present == 1` 时产生）：

$$R_{\text{peak}}(\theta) = K \cdot \frac{d\sigma_{\text{KN}}}{d\Omega}(\theta) \cdot \varepsilon_{\text{peak}}(E'(\theta)), \qquad K = 2.0\text{ s}^{-1}/(\text{mb/sr})$$

常数 $K$ 已综合固定入射通量、铝散射柱有效电子数与固定探测立体角。

### 3. 刻度参考源、分辨与平滑本底

- **刻度参考源（`source_mode == 2`）**：直接对准探测器，与 `target_present`、`scattering_angle_deg` 无关；包含三条单色参考线 `0.1221 MeV`（$^{57}\text{Co}$）、`0.5110 MeV`（$^{22}\text{Na}$）、`0.6617 MeV`（$^{137}\text{Cs}$），每线期望全能峰计数率均为 `30.0 s⁻¹`。
- **能量分辨与量化**：
  - 高斯能量标准差：$\sigma(E) = 0.018\sqrt{E / 0.6617}\text{ MeV}$（0.6617 MeV 处 FWHM $\approx 42.4\text{ keV}$）；
  - 线性道映射：`0.001 MeV/道`（覆盖 0–1.023 MeV），道号取 `floor(pulse_mev / 0.001 + 0.5)`，舍弃非正能量及超出 `0..1023` 的事件。
- **平滑连续本底谱**：
  - 环境本底（所有 `source_mode` 均存在）：总率 `6.0 s⁻¹`；
  - 屏蔽漏射本底（`source_mode == 1` 时叠加，与 `target_present` 及 `scattering_angle_deg` 无关）：额外 `2.0 s⁻¹`（无靶有源总本底 `8.0 s⁻¹`）；
  - 通道权重按 $w_k \propto \exp(-k / 350)$（$k = 0,\dots,1023$）归一化。抽样时按总本底期望 `Poisson(R_bg * dt)` 先抽总事件数，再按离散 CDF 分配到各道，与逐道独立泊松抽样在数学上严格等价。

## 课程边界、粒子流与存档语义

- **未建模项**：探测器晶体内康普顿散射逃逸形成的康普顿连续台、周边屏蔽与结构材料大角度散射再入射晶体形成的反散射峰、电子束缚能引起的多普勒展宽、散射体内二次散射与自吸收、探测臂有限张角引起的峰形非对称、电子学死时间与脉冲堆积。
- **探测输出与采集门独立**：关闭 `compton_detector` 输出仅使新增计数为零，不清除已有计数，谱仪开门时仍累计实际曝光；开启输出且 `source_mode == 0` 或 `source_mode == 1, target_present == 0` 仍产生平滑连续本底。
- **确定性粒子流与防泄露**：`particle_flow(settings)` 仅返回确定性的工况状态、参考能量与定性路径信息，不消耗 RNG，且不向前端暴露隐藏净率、$K$、$\sigma(E)$ 或本底速率常数。装置动画与测量抽样完全分离。
- **刻度与存档**：复用 1,024 道谱面板、ROI 峰心与两点线性刻度（单位 `MeV`）。切换 `source_mode`、`target_present` 或 `scattering_angle_deg` 不改变电子学线性响应，同一能量刻度可跨刻度谱、无靶本底谱与各角度散射谱复用。默认下载文件名以 `COMP_时间` 开头；已保存记录冻结截止曝光，跨工况累计谱分段之和逐道等于整谱，CSV/JSON 导出包含全部 1,024 道（含零计数道）。

## 复验与交付边界

### 固定种子复验示范表

以下全部数值由当前仓库代码在固定种子 `seed = 187` 下实跑 CLI 命令生成，与下文复验命令一一对应。

#### 1. 刻度参考源与两点能量刻度（`source_mode = 2`，60 s）

```powershell
python -B -m nuclemu run compton --seed 187 --device spectrum:mca --enable-output compton_detector --step "60,source_mode=2" --roi 99:145 --output compton-ref.json
python -B -m nuclemu run compton --seed 187 --device spectrum:mca --enable-output compton_detector --step "60,source_mode=2" --roi 608:716
python -B -m nuclemu calibrate compton --device spectrum:mca --set source_mode=2 --points 122.192 0.1221 661.198 0.6617 --output compton-cal.json
python -B -m nuclemu run compton --seed 187 --device spectrum:mca --enable-output compton_detector --calibration compton-cal.json --step "60,source_mode=2" --roi 464:558
```

该 60 s 参考谱全谱总计数 `5,679`（平均总率 `94.65 s⁻¹`）。两点刻度 `E(c) = a + b c` 的参数为 `a = −0.0002266591 MeV`、`b = 0.0010011020 MeV/channel`：

| 参考谱线 | 参考能量 / MeV | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV | 偏差 / MeV |
|---|---:|---|---:|---:|---:|---:|
| $^{57}\text{Co}$（标定低峰） | 0.1221 | 99–145 | 1,789 | 122.191727 | 0.122100 | 0.000000 |
| $^{22}\text{Na}$（独立检验） | 0.5110 | 464–558 | 1,802 | 510.527192 | 0.510863 | −0.000137 |
| $^{137}\text{Cs}$（标定高峰） | 0.6617 | 608–716 | 1,799 | 661.198444 | 0.661700 | 0.000000 |

#### 2. 本底工况、多角度散射扫描与 `.nuclemu` 存档复验（每段 60 s）

```powershell
python -B -m nuclemu run compton --seed 187 --device spectrum:mca --enable-output compton_detector --calibration compton-cal.json --step "60,source_mode=0,target_present=0" --step "60,source_mode=1,target_present=0" --step "60,source_mode=1,target_present=1,scattering_angle_deg=20" --step "60,source_mode=1,target_present=1,scattering_angle_deg=45" --step "60,source_mode=1,target_present=1,scattering_angle_deg=75" --step "60,source_mode=1,target_present=1,scattering_angle_deg=90" --step "60,source_mode=1,target_present=1,scattering_angle_deg=135" --output compton-scan.json --package compton-scan.nuclemu
python -B -m nuclemu files inspect compton-scan.nuclemu
```

前两段本底工况实测结果：
- 段 1（空源本底 `source_mode=0, target_present=0`，60 s）：全谱计数 `339`，平均总率 `5.6500 s⁻¹`（理论 `6.0 s⁻¹`）；
- 段 2（无靶本底 `source_mode=1, target_present=0`，60 s）：全谱计数 `462`，平均总率 `7.7000 s⁻¹`（理论 `8.0 s⁻¹`）。

段 3–7（有靶散射谱 `source_mode=1, target_present=1`，各 60 s）以段 2 为无靶本底，对各角采用相同 ROI 道界扣除本底并作效率修正（`R_net = (N_有靶 − N_无靶) / 60`，`Y_corr = R_net / ε_peak(E')`）：

| 散射角 / ° | 全谱计数 | ROI 起止道 | 有靶 ROI 计数 | 同 ROI 无靶计数 | 峰心 / 道 | 换算能量 $E'$ / MeV | 净率 $R_{\text{net}}$ / s⁻¹ | 相对净率比 | $\varepsilon_{\text{peak}}(E')$ | 修正产额 $Y_{\text{corr}}$ / s⁻¹ | 修正比 $Y/Y_{20^\circ}$ | KN 理论比 |
|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20 | 3,564 | 562–666 | 3,079 | 30 | 614.125690 | 0.614576 | 50.8167 | 1.0000 | 0.3838 | 132.3910 | 1.0000 | 1.0000 |
| 45 | 2,374 | 434–526 | 1,896 | 26 | 480.379219 | 0.480682 | 31.1667 | 0.6133 | 0.4598 | 67.7887 | 0.5120 | 0.5190 |
| 75 | 1,602 | 299–376 | 1,158 | 33 | 337.240933 | 0.337386 | 18.7500 | 0.3690 | 0.5685 | 32.9803 | 0.2491 | 0.2463 |
| 90 | 1,439 | 252–324 | 1,015 | 39 | 288.155665 | 0.288247 | 16.2667 | 0.3201 | 0.6140 | 26.4923 | 0.2001 | 0.2022 |
| 135 | 1,477 | 176–236 | 1,058 | 47 | 206.041588 | 0.206042 | 16.8500 | 0.3316 | 0.7014 | 24.0217 | 0.1814 | 0.1804 |

`files inspect compton-scan.nuclemu` 返回 `format = "nuclemu.experiment/1"`、`experiment = "compton"`，包含 7 条 `COMP_` 前缀的 60 s `mca` 测量记录、1 条关联能量刻度记录及全部 7 段 `seed = 187` 采集轮次元数据。

### 课程专项测试入口

在仓库根目录运行（`test_compton.py` 包含 29 项模型与 CLI 专项测试，`test_compton_browser.py` 覆盖浏览器端到端验收）：

```text
python -B -m pytest -q tests/test_compton.py tests/test_compton_browser.py
```

## 公开参考

- [Geant4 Physics Reference Manual — Compton Scattering](https://geant4.web.cern.ch/documentation/dev/prm_html/PhysicsReferenceManual/electromagnetic/gamma_incident/compton/compton.html)
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)（$m_e c^2$、$r_e$）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{57}\text{Co}$、$^{22}\text{Na}$、$^{137}\text{Cs}$ 参考 γ 射线能量）
