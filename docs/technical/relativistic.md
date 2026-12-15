# 相对论电子的动量与动能 · 技术参考

操作与空白记录表见[学生手册](../student/relativistic.md)，课堂安排与教学要点见[教师用书](../teacher/relativistic.md)，[本册目录](README.md)连接公共接口。本页汇总“相对论电子的动量与动能”课程的元数据、设备绑定、数学模型方程与常数表、入口铝窗能损插值表、公开与反剧透契约、适用边界及复验入口。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/relativistic.py`](../../nuclemu/experiments/relativistic.py)；[课程设计稿](../design/relativistic-electrons.md)。 |
| 模型常数、方程与公开出处 | [模型参考相对论电子节](model-reference.md#relativistic)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与刻度绑定 | [文件交换](exchange.md)。 |

## 元数据、部件与设备绑定

课程标识为 `relativistic`，文件短码为 `REL`，界面显示名称为“相对论电子的动量与动能”。

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 源座 | `source_mode`（`0`: 空源座，`1`: Sr-90/Y-90 β 源，`2`: γ 能量刻度参考源；默认 `0`） | `source` |
| `magnet` | `sample` | 磁谱仪偏转腔 | `magnetic_field_mt`（`20`–`180 mT`，整数，默认 `80`）、`bend_radius_cm`（`4, 5, 6 cm`，整数选项，默认 `5`） | `foil` |
| `detector` | `detector` | 能量探测器 | `output="rel_detector"` | `silicon` |
| `mca` | `instrument` | 多道谱仪 | `device="mca"`（`kind="spectrum"`, `channels=1024`, `input="rel_detector"`, `axis=Axis("energy", "MeV")`） | `mca` |

连接关系：`source -> magnet`（`particle`，“入射 β 电子”）、`magnet -> detector`（`particle`，“选动量电子束”）、`detector -> mca`（`signal`，“能量幅度脉冲”）。

参数校验边界：
- `source_mode` 仅允许整数 `0`、`1`、`2`；
- `magnetic_field_mt` 仅允许 `20`–`180` 范围内的整数（拒绝越界值、布尔值及非整数）；
- `bend_radius_cm` 仅允许整数 `4`、`5`、`6`（拒绝其余整数、布尔值及非整数）。

### 冻结 `SignalOutput` 契约

保持内部 `SignalOutput.response` 原文不变。目录、Web 状态、CLI 与交换文件自动使用由完整原文计算的[公开响应标识](exchange.md#公开响应标识)。输出单位为 `count`，时间单位为 `s`。

- `id = "rel_detector"`
- `label = "能量探测器幅度输出"`
- `channels = 1024`
- `response = "Sr-90/Y-90 磁谱仪选动量与相对论电子能谱有效模型（v1）；按 pc=eBcR 选动量（2.5% 高斯动量狭缝展宽）、NIST ESTAR 25 mg/cm² 等效铝窗能损、0.0025 MeV/道线性量化与 √E 分辨率，不模拟散射尾、背散射与死时间。"`

## 物理模型与冻结参数

### 1. 基本常数与运动学方程

| 物理量 / 参数 | 符号 | 数值 | 单位 | 来源 / 说明 |
|---|---|---|---|---|
| 电子静止能量 | $m_e c^2$ | `0.51099895` | MeV | CODATA |
| 磁刚度换算常数 | $c_{\text{unit}}$ | `0.00299792458` | MeV/(mT·cm) | 精确定义值 |
| $^{90}\text{Y}$ β 端点动能 | $T_{\max}$ | `2.280` | MeV | NNDC NuDat 3（对应 $p_{\max} c \approx 2.7438\text{ MeV}$） |
| 入口窗等效铝面密度 | $\rho x$ | `0.025`（`25.0`） | g/cm²（mg/cm²） | 公开教学参数 |
| 透射率标度常数 | $K_{\text{beam}}$ | `25.0` | s⁻¹·MeV⁻⁴ | 内部隐藏模型参数 |
| 磁谱仪相对动量窗宽 | $\sigma_p / p_0$ | `0.025`（2.5%） | — | 内部隐藏模型参数 |
| 探测器固有分辨系数 | $a_{\text{det}}$ | `0.030` | MeV$^{1/2}$ | 内部隐藏模型参数 |
| 线性道宽 | $\Delta E_{\text{ch}}$ | `0.0025` | MeV/道 | 0–1023 道覆盖 0–2.5575 MeV |
| 环境本底总率 | $R_{\text{bg}}$ | `5.0` | s⁻¹ | 内部隐藏模型参数（所有 `source_mode`） |
| 本底指数衰变道宽 | $k_{\text{bg}}$ | `320` | 道 | 内部隐藏模型参数 |
| γ 参考源单线峰率 | $R_{\text{ref}}$ | `35.0` | s⁻¹ | 内部隐藏模型参数（每线相同） |

磁谱仪选动量、相对论动能与速度比：

$$p_0 c = 0.00299792458 \cdot B_{\text{mT}} \cdot R_{\text{cm}}\text{ (MeV)}$$

$$T(p_0) = \sqrt{(p_0 c)^2 + (m_e c^2)^2} - m_e c^2, \qquad \beta_0 = \frac{p_0 c}{T(p_0) + m_e c^2}$$

对照经典动能公式：$T_{\text{class}}(p_0) = (p_0 c)^2 / (2 m_e c^2)$。

### 2. 入口铝窗有效阻止本领简表

电子穿过前端等效铝面密度 $\rho x = 0.025\text{ g/cm}^2$ 时的有效碰撞阻止本领 $S(T)$ 采用本课程 9 节点固定简表在动能 $T$ 上做分段线性插值（区间外夹持边界值 `2.616` 与 `1.512`）。该简表参考 [NIST ESTAR](https://physics.nist.gov/PhysRefData/Star/Text/ESTAR.html) 铝电子碰撞阻止本领量级构建，用于与本仿真窗能损模型自洽修正（与 NIST ESTAR Aluminum(013) 原始表在低能节点存在细微数值差异；真实实验可另查 NIST ESTAR 数据库）：

| 电子动能 $T$ / MeV | $S(T)$ / (MeV·cm²/g) | $\Delta E_{\text{loss}}(T) = 0.025\,S(T)$ / MeV |
|---:|---:|---:|
| 0.15 | 2.616 | 0.0654 |
| 0.20 | 2.248 | 0.0562 |
| 0.30 | 1.888 | 0.0472 |
| 0.50 | 1.622 | 0.0406 |
| 0.80 | 1.498 | 0.0375 |
| 1.00 | 1.471 | 0.0368 |
| 1.50 | 1.464 | 0.0366 |
| 2.00 | 1.484 | 0.0371 |
| 2.50 | 1.512 | 0.0378 |

探测器期望沉积能量：

$$E_{\text{dep}} = \max\!\big(0,\; T(p_0) - S(T(p_0)) \cdot 0.025\big)$$

### 3. 透射电子计数率、峰展宽、参考源与本底

- **选动量 β 透射峰（`source_mode == 1`）**：仅当 $T(p_0) < T_{\max}$ 且 $E_{\text{dep}} > 0$ 时产生透射峰；当 $p_0 c \ge p_{\max} c$（如 `B = 160 mT, R = 6 cm`）时无透射峰，仅剩环境本底。期望透射计数率与总高斯展宽为：
  $$R_{\text{beam}}(p_0) = 25.0 \cdot (p_0 c)^2 \cdot \big(T_{\max} - T(p_0)\big)^2\text{ s}^{-1}$$
  $$\sigma_{\text{slit}} = \beta_0 \cdot 0.025\, p_0 c, \qquad \sigma_{\text{det}}(E) = (0.030\text{ MeV}^{1/2})\sqrt{E}, \qquad \sigma_{\text{tot}} = \sqrt{\sigma_{\text{slit}}^2 + \sigma_{\text{det}}(E_{\text{dep}})^2}$$
- **γ 能量刻度参考源（`source_mode == 2`）**：绕开磁谱仪直达探测器，不受 `magnetic_field_mt` 与 `bend_radius_cm` 影响；三条单色参考线为 `0.5110 MeV`（$^{22}\text{Na}$）、`1.1732 MeV`（$^{60}\text{Co}$）、`1.8361 MeV`（$^{88}\text{Y}$），每线期望全能峰率均为 `35.0 s⁻¹`，高斯标准差为 $\sigma_{\text{det}}(E)$。
- **多道量化与环境本底**：
  - 线性道映射：`MEV_PER_CHANNEL = 0.0025` MeV/道，道号取 `floor(pulse_mev / 0.0025 + 0.5)`，舍弃非正能量及超出 `0..1023` 的事件；
  - 平滑环境本底（所有 `source_mode` 均存在）：总率 `5.0 s⁻¹`，通道权重 $w_k \propto \exp(-k / 320)$（$k = 0,\dots,1023$），先按 `Poisson(5.0 * dt)` 抽总本底计数，再经预计算离散 CDF 分配到各道。

## 反剧透、粒子流与存档契约

- **公开与隐藏边界**：
  - **允许向学生公开**：磁刚度公式 $p c = 0.00299792458\, B_{\text{mT}}\, R_{\text{cm}}$、$m_e c^2$、经典与相对论动能公式、$^{90}\text{Sr}/^{90}\text{Y}$ 端点约 `2.28 MeV`、γ 参考源三线能量（`0.5110 / 1.1732 / 1.8361 MeV`）、入口窗等效铝面密度 `25.0 mg/cm²` 及本课程入口铝窗有效阻止本领简表。
  - **禁止向学生侧与前端公开状态泄露**：率标度常数 `25.0`、相对动量窗宽 `0.025`、探测器分辨系数 `0.030`、本底总率 `5.0 s⁻¹`、本底衰变道宽 `320`、参考源峰率 `35.0 s⁻¹`、理论预期计数/峰位表。
  - `particle_flow(settings)` 仅返回定性路径与开放工况（`source_mode`、`magnetic_field_mt`、`bend_radius_cm`），不消耗随机数，**不暴露**理论 $T_{\text{rel}}$、$E_{\text{dep}}$ 或期望计数率。
- **未建模项**：$^{90}\text{Sr}$ 低能分支（0.546 MeV）次级叠加、磁谱仪边缘漏磁畸变、狭缝散射、探测器内电子背散射低能尾、轫致辐射损失、死时间与脉冲堆积。
- **独立输出开关与刻度复用**：关闭 `rel_detector` 输出仅使新增计数为零，不清除已有计数，谱仪开门时仍累计实际曝光；切换 `source_mode`、`magnetic_field_mt` 或 `bend_radius_cm` 不改变多道电子学线性响应，同一能量刻度可跨刻度谱、空源本底谱与全部选动量电子谱复用。
- **文件命名与存档**：默认下载短码为 `REL`（文件名以 `REL_时间` 开头）；每条已保存谱独立冻结截止曝光、当前工况（`source_mode`、`magnetic_field_mt`、`bend_radius_cm`）与全部 1,024 道计数（含零计数道）。打包验收样本见 `packaging/samples/recipes.json` 与 `packaging/samples/REL.nuclemu`（`seed=187`, `duration_s=3`, `source_mode=1`, `magnetic_field_mt=80`, `bend_radius_cm=5`）。

## 复验与交付边界

### 固定种子 CLI 复验与示范数据

以下全部数值均由当前仓库代码（`nuclemu/experiments/relativistic.py`）在固定种子 `seed = 187` 下于临时目录实跑 CLI 命令生成，与下文命令一一对应。

#### 1. γ 刻度参考源与两点线性能量刻度（`source_mode = 2`，60 s）

```powershell
python -B -m nuclemu run relativistic --seed 187 --device spectrum:mca --enable-output rel_detector --step "60,source_mode=2" --roi 174:235 --output rel-ref.json
python -B -m nuclemu run relativistic --seed 187 --device spectrum:mca --enable-output rel_detector --step "60,source_mode=2" --roi 677:792
python -B -m nuclemu calibrate relativistic --device spectrum:mca --points 204.520 0.5110 734.150 1.8361 --output rel-cal.json
python -B -m nuclemu run relativistic --seed 187 --device spectrum:mca --enable-output rel_detector --calibration rel-cal.json --step "60,source_mode=2" --roi 424:515
```

该 60 s 参考谱全谱总计数 `6,537`（平均总率 `108.95 s⁻¹`）。生成的刻度文件 `rel-cal.json` 格式为 `nuclemu.calibration/3`，`conditions = {}`（不绑定磁场或半径工况），两点线性刻度 $E(c) = a + b c$ 参数为 `a = −0.0006958103 MeV`、`b = 0.0025019353 MeV/channel`：

| 参考谱线 | 参考能量 / MeV | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV | 偏差 / MeV |
|---|---:|---|---:|---:|---:|---:|
| $^{22}\text{Na}$（标定低峰） | 0.5110 | 174–235 | 2,095 | 204.520286 | 0.511001 | +0.000001 |
| $^{60}\text{Co}$（独立检验） | 1.1732 | 424–515 | 2,088 | 469.212644 | 1.173244 | +0.000044 |
| $^{88}\text{Y}$（标定高峰） | 1.8361 | 677–792 | 2,101 | 734.150405 | 1.836101 | +0.000001 |

其中 $^{60}\text{Co}$ 中峰独立检验偏差 `+0.000044 MeV`（`+0.044 keV`）远小于中峰自身统计误差与两外峰标定传递误差合成的总统计不确定度（约 `0.88 keV`）。

#### 2. 空源本底、磁谱仪扫描、$B\cdot R$ 对照、超端点截断与 `.nuclemu` 存档复验

```powershell
python -B -m nuclemu run relativistic --seed 187 --device spectrum:mca --enable-output rel_detector --calibration rel-cal.json --step "60,source_mode=0" --step "60,source_mode=1,magnetic_field_mt=40,bend_radius_cm=5" --step "60,source_mode=1,magnetic_field_mt=80,bend_radius_cm=5" --step "60,source_mode=1,magnetic_field_mt=120,bend_radius_cm=5" --step "120,source_mode=1,magnetic_field_mt=160,bend_radius_cm=5" --step "60,source_mode=1,magnetic_field_mt=120,bend_radius_cm=4" --step "60,source_mode=1,magnetic_field_mt=80,bend_radius_cm=6" --step "60,source_mode=1,magnetic_field_mt=180,bend_radius_cm=6" --output rel-scan.json --package rel-scan.nuclemu
python -B -m nuclemu files inspect rel-scan.nuclemu
```

无 β 峰的两段工况实测结果：
- 段 1（空源本底 `source_mode=0`，60 s）：全谱计数 `267`，平均总率 `4.4500 s⁻¹`（理论 `5.0 s⁻¹`）；
- 段 8（超端点截断 `source_mode=1, B=180 mT, R=6 cm`，60 s，$p_0 c = 3.2378\text{ MeV} > p_{\max} c \approx 2.7438\text{ MeV}$）：全谱计数 `315`，平均总率 `5.2500 s⁻¹`，无透射电子峰，仅剩环境本底。

段 2–7（选动量 β 电子谱）以同一 `rel-cal.json` 换算峰心沉积能量 $E_{\text{dep}}$，并按本课程入口铝窗有效阻止本领简表作两步插值迭代（$T^{(1)} = E_{\text{dep}} + 0.025\,S(E_{\text{dep}})$，$\Delta E_w = 0.025\,S(T^{(1)})$，$T_{\text{meas}} = E_{\text{dep}} + \Delta E_w$）恢复电子动能，与相对论/经典理论值对照如下：

| 段号与工况 $(B, R)$ | $p_0 c$ / MeV | 曝光 / s | 全谱计数 | ROI 起止道 | 区内计数 | 峰心 / 道 | 实测 $E_{\text{dep}}$ / MeV | $\Delta E_w$ / MeV | 修正 $T_{\text{meas}}$ / MeV | 理论 $T_{\text{rel}}$ / MeV | 经典 $T_{\text{class}}$ / MeV | $T_{\text{meas}} - T_{\text{rel}}$ / MeV |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 段 2（`40 mT, 5 cm`） | 0.5996 | 60 | 2,451 | 65–117 | 2,187 | 91.044810 | 0.227092 | 0.048923 | 0.276016 | 0.276797 | 0.351764 | −0.000781 |
| 段 3（`80 mT, 5 cm`） | 1.1992 | 60 | 5,071 | 249–355 | 4,788 | 301.769632 | 0.754312 | 0.037530 | 0.791843 | 0.792507 | 1.407056 | −0.000665 |
| 段 4（`120 mT, 5 cm`） | 1.7988 | 60 | 4,400 | 451–607 | 4,138 | 528.649589 | 1.321951 | 0.036649 | 1.358601 | 1.358931 | 3.165876 | −0.000330 |
| 段 5（`160 mT, 5 cm`） | 2.3983 | 120 | 2,595 | 661–862 | 2,041 | 761.379716 | 1.904227 | 0.037041 | 1.941268 | 1.941174 | 5.628224 | +0.000094 |
| 段 6（`120 mT, 4 cm`） | 1.4390 | 60 | 5,261 | 328–455 | 4,994 | 391.584101 | 0.979022 | 0.036769 | 1.015792 | 1.016041 | 2.026161 | −0.000250 |
| 段 7（`80 mT, 6 cm`） | 1.4390 | 60 | 5,368 | 328–455 | 5,106 | 391.896788 | 0.979805 | 0.036769 | 1.016574 | 1.016041 | 2.026161 | +0.000532 |

段 6 与段 7 具有相同 $B\cdot R = 480\text{ mT}\cdot\text{cm}$，实测修正动能分别为 `1.015792 MeV` 与 `1.016574 MeV`（差值 `0.000782 MeV` = `0.782 keV`，小于两谱峰心合成统计不确定度约 `0.90 keV`），在统计涨落内与理论相对论动能 `1.016041 MeV` 一致。

`files inspect rel-scan.nuclemu` 返回 `format = "nuclemu.experiment/2"`、`experiment = "relativistic"`，包含 8 条 `REL_` 前缀的 `mca` 测量记录（段 5 为 `120.0 s`，其余 7 段为 `60.0 s`）、1 条关联刻度记录及全部 8 段 `seed = 187` 采集轮次元数据。以下示例选择第 3 条测量（80 mT、5 cm），分别将 CSV 和 JSON 导回新实验文件。

```powershell
$relItemId = @((python -B -m nuclemu files inspect rel-scan.nuclemu | ConvertFrom-Json).items | Where-Object { $_.kind -eq 'measurement' })[2].id
python -B -m nuclemu files export rel-scan.nuclemu --item $relItemId --output rel-item.csv
python -B -m nuclemu files export rel-scan.nuclemu --item $relItemId --output rel-item.json
python -B -m nuclemu files inspect rel-item.csv
python -B -m nuclemu files inspect rel-item.json
python -B -m nuclemu run relativistic --seed 187 --device spectrum:mca --duration 1 --package rel-import-base.nuclemu
python -B -m nuclemu files import rel-import-base.nuclemu rel-item.csv --item $relItemId --output rel-reimport-csv.nuclemu
python -B -m nuclemu files import rel-import-base.nuclemu rel-item.json --item $relItemId --output rel-reimport-json.nuclemu
```

其中 60 s 测量导出的 CSV 按 `60 窗 × 1,024 道` 共含 `61,440` 行数据（含全部零计数道、`quantity=energy`、`unit=MeV` 及校准后 `coordinate`）。按道号汇总的 1,024 道计数与 JSON 单项记录逐道一致，两个导回文件均保留该测量的工况、曝光和关联刻度。

### 课程专项测试入口

在仓库根目录运行模型与浏览器专项测试：

```text
python -B -m pytest -q tests/test_relativistic.py tests/test_relativistic_browser.py
```

## 公开参考

- [Marvel, R. E., & Vineyard, M. F. (2011). *Relativistic Electron Experiment for the Undergraduate Laboratory*, arXiv:1108.5977](https://arxiv.org/abs/1108.5977)
- [NIST ESTAR: Stopping-Power & Range Tables for Electrons](https://physics.nist.gov/PhysRefData/Star/Text/ESTAR.html)
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)
