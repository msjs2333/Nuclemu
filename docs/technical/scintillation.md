# 闪烁探测器的 γ 射线测量 · 技术参考

操作与空白记录表见[学生手册](../student/scintillation.md)，课堂安排与教学要点见[教师用书](../teacher/scintillation.md)，[本册目录](README.md)连接公共接口。本页汇总闪烁探测器的 γ 射线测量课程的物理模型、双路输出与条件刻度契约、设备绑定、适用边界与复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/scintillation.py`](../../nuclemu/experiments/scintillation.py)；[课程设计稿](../design/gamma-scintillation.md)。 |
| 模型常数、方程与公开出处 | [模型参考闪烁探测器节](model-reference.md#scintillation)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与条件刻度绑定 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `scintillation`，文件短码为 `GSC`，界面显示名称为“闪烁探测器的 γ 射线测量”。

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 源座 | `source_mode`（`0`: 空源座，`1`: Cs-137 γ 源，`2`: γ 刻度参考源；默认 `0`） | `source` |
| `absorber` | `sample` | 铅吸收片架 | `lead_mm`（`0`–`20 mm`，整数，默认 `0`） | `foil` |
| `detector` | `detector` | NaI(Tl) 闪烁探测器 | `high_voltage_v`（`500`–`1000 V`，整数，默认 `800`）、`threshold_ch`（`20`–`500 道`，整数，默认 `80`）；`output="gsc_spectrum"`，`outputs=("gsc_spectrum", "gsc_counter")` | `silicon` |
| `mca` | `instrument` | 多道谱仪 | `device="mca"`（`kind="spectrum"`, `channels=1024`, `input="gsc_spectrum"`, `axis=Axis("energy", "MeV")`, `calibration_parameters=("high_voltage_v",)`） | `mca` |
| `counter` | `instrument` | 积分计数器 | `device="counter"`（`kind="counter"`, `channels=1`, `input="gsc_counter"`） | `counter` |

连接关系：
- `source -> absorber`（`particle`，“入射 γ 光子”）
- `absorber -> detector`（`particle`，“透射 γ 光子”）
- `detector -> mca`（`signal`，“线性幅度脉冲”）
- `detector -> counter`（`signal`，“甄别计数脉冲”）

参数校验边界：
- `source_mode` 仅允许整数 `0`、`1`、`2`；
- `lead_mm` 仅允许 `0`–`20` 范围内的整数；
- `high_voltage_v` 仅允许 `500`–`1000` 范围内的整数；
- `threshold_ch` 仅允许 `20`–`500` 范围内的整数（均拒绝越界值、布尔值及非整数）。

### 单开关双输出与冻结 `SignalOutput` 契约

`detector` 部件通过 `outputs=("gsc_spectrum", "gsc_counter")` 与 `nuclemu/bindings.py` 自动派生单一输出开关，同时控制两路信号；两台读出仪器（`mca` 与 `counter`）保持各自独立的采集门、采集模式、保存、清空与载入控制。保持内部 `SignalOutput.response` 原文不变，目录、CLI 与交换文件自动使用其[公开响应标识](exchange.md#公开响应标识)。输出单位为 `count`，时间单位为 `s`。

- `id = "gsc_spectrum"`，`label = "NaI(Tl) 闪烁体多道幅度输出"`，`channels = 1024`
  - `response = "NaI(Tl)+PMT γ 射线脉冲幅度有效模型（v1）；含 (V/800)^6 幂律增益、0.6617 MeV 全能峰与晶体内康普顿连续台、铅窄束指数衰减（0.12485 mm⁻¹）、PMT 暗噪声与平滑环境本底，不模拟死时间、脉冲堆积与反散射峰。"`
- `id = "gsc_counter"`，`label = "NaI(Tl) 闪烁体积分甄别输出"`，`channels = 1`
  - `response = "NaI(Tl)+PMT 积分甄别计数输出（v1）；与同次抽样多道脉冲共享事件批，统计所有幅度不低于阈值道号（含超量程上溢）的脉冲，不模拟死时间与脉冲堆积。"`

## 物理模型与冻结参数

### 1. PMT 幂律增益与道址映射

$$G(V) = \left(\frac{V}{V_0}\right)^k, \qquad V_0 = 800.0\text{ V},\; k = 6.0$$

标称工作点 `800 V` 处线性道宽 $\Delta E_0 = 0.002\text{ MeV/道}$（`0..1023` 道对应 `0–2.046 MeV`）。任意沉积能量 $E$（MeV）在高压 $V$ 下的浮点脉冲道高与量化整数道号为（能量脉冲四舍五入至最近整数道，PMT 暗噪声脉冲向下取整 `floor(height)`）：

$$c(E, V) = \frac{E \cdot G(V)}{0.002}, \qquad \text{ch}_{\text{能量}} = \lfloor c + 0.5 \rfloor, \qquad \text{ch}_{\text{暗噪声}} = \lfloor h \rfloor$$

### 2. 单次事件批双路共享投影

每次 `measure(settings, start_s, end_s, rng)` 在同一曝光段内仅抽样**同一批物理脉冲**；对每个正脉冲计算整数道号 `ch` 后按以下规则同步投影至双路输出：
- 若 `0 <= ch < 1024`，累加至 `gsc_spectrum[ch]`；
- 若 `ch >= threshold_ch`（包含 `ch >= 1024` 的超量程上溢脉冲），累加至 `gsc_counter[0]`。

由此保证：在不存在超量程上溢脉冲时，多道谱仪 `ch >= threshold_ch` 的道计数之和与积分计数器读数逐次严格相等；即使在 `800 V` 工作点，指数环境本底偶发超过 `2.047 MeV`（`ch >= 1024`）的极少数高能光子也会被积分计数器计入；当高压升高导致 Cs-137 全能峰大量溢出（如 `975 V` 约 `95.40%` 溢出至上溢区、`1000 V` 几乎全峰上溢）时，积分计数器仍忠实计入全部超量程脉冲。

### 3. 放射源、铅窄束衰减与本底/暗噪声

| 物理组分 | 生效条件 | 冻结方程与常数 |
|---|---|---|
| Cs-137 全能峰 | `source_mode == 1` | $E_0 = 0.6617\text{ MeV}$，高斯分辨 $\sigma_0 = 0.022\text{ MeV}$（FWHM $\approx 51.8\text{ keV}$，约 7.8%）；无铅率 $R_{\text{peak},0} = 120.0\text{ s}^{-1}$，衰减后 $R_{\text{peak}}(x) = 120.0 \, T(x)$ |
| 晶体内康普顿连续台 | `source_mode == 1` | 康普顿边常数 $E_C = 0.4774\text{ MeV}$；能量在 $[0, E_C]$ 均匀分布，无铅率 $R_{\text{comp},0} = 180.0\text{ s}^{-1}$，衰减后 $R_{\text{comp}}(x) = 180.0 \, T(x)$ |
| 铅窄束透射因子 | 仅作用于 `source_mode == 1` | $T(x) = \exp(-\mu x)$，$\rho_{\text{Pb}} = 11.35\text{ g/cm}^3$，$\mu/\rho = 0.110\text{ cm}^2/\text{g}$，$\mu = 1.2485\text{ cm}^{-1} = 0.12485\text{ mm}^{-1}$，$\text{HVL} = \ln 2 / \mu \approx 5.552\text{ mm}$ |
| γ 刻度参考源 | `source_mode == 2`（不受 `lead_mm` 影响） | 三条孤立单色线：`0.1221 MeV`（$^{57}\text{Co}$）、`0.6617 MeV`（$^{137}\text{Cs}$）、`1.3325 MeV`（$^{60}\text{Co}$），每线期望全能峰率均为 `40.0 s⁻¹`，高斯标准差 $\sigma(E) = 0.022\sqrt{E / 0.6617}\text{ MeV}$ |
| PMT 热/暗噪声 | 所有 `source_mode`（仅依赖 `high_voltage_v`） | $R_{\text{noise}}(V) = 120.0\left(\frac{V}{800.0}\right)^4 + \mathbf{1}_{V > 900}\cdot 30.0\left(\exp\left(\frac{V - 900.0}{28.0}\right) - 1\right)$；单脉冲道高服从均值 $\bar{c}_{\text{noise}}(V) = 14.0 \, G(V)$ 道的指数分布并向下取整 `floor(h)` |
| 环境 γ 本底 | 所有 `source_mode` | 总率 $R_{\text{bg}} = 6.0\text{ s}^{-1}$；单光子等效沉积能量服从均值 `0.50 MeV` 的指数分布，再经 $c(E, V)$ 映射并四舍五入至最近道 |

## 高压绑定条件刻度与反剧透契约

- **条件刻度语义**：`Device("mca", ..., calibration_parameters=("high_voltage_v",))` 声明能量刻度仅绑定工作高压 `high_voltage_v`，其适用性取决于**所选谱本身记录的采集高压**，而非仅看当前面板旋钮：
  - 同一 `high_voltage_v` 下切换 `source_mode`、`lead_mm` 或 `threshold_ch`，已保存的能量刻度保持适用；
  - 面板旋钮改至其他高压（如 `900 V`）后，此前在 `800 V` 保存的谱仍适用该 `800 V` 刻度；而在 `900 V` 下新采的谱则自动判为不适用，谱图与 ROI 自动退回道号显示，导出 CSV 的 `coordinate` 列留空；
  - 跨越多个不同 `high_voltage_v` 混合累计的道谱不满足单一工作点条件，即便后续再将面板旋钮切回 `800 V`，该混采谱仍无有效刻度，系统拒绝将任一单工作点刻度误套其上。
- **反剧透与公开状态边界**：
  - `particle_flow(settings)` 仅返回公开定性字段 `public_flow_fields=("kind", "path", "absorber_present")`（`kind="scintillation"`、`path` 按源座给出粒子通路、`absorber_present=lead_mm > 0`），不消耗随机数，不暴露内部增益幂次 $k$、衰减系数 $\mu$、暗噪声阈值或理论期望率；
  - 学生手册及装置文案严格遵循 [documentation-guide.md](documentation-guide.md)，不泄露 $k = 6.0$、$\mu = 0.12485\text{ mm}^{-1}$、半值层 `5.55 mm`、暗噪声/本底方程及理论计数率表，也不在学生侧引入未建模高阶效应（死时间、脉冲堆积、余脉冲、铅特征 X 射线、反散射峰、逃逸峰与积聚因子）。
- **存档与跨端语义**：支持 `.nuclemu`（v2）、条件刻度（v3）与 CSV/JSON 往返；默认下载文件名前缀为 `GSC_时间`。在固定随机种子与相同操作时间线下，CLI 与 GUI 逐道、逐窗严格一致。

## 固定种子 CLI 复验与示范数据

以下全部数值由当前仓库代码在固定种子 `seed = 187` 下实跑 `python -B -m nuclemu` CLI 命令生成（在独立临时目录执行并已清理），与下文复验命令一一对应。

### 1. 高压扫描（500–1000 V 与 800 V 空源本底，每段 20 s）

```powershell
python -B -m nuclemu run scintillation --seed 187 --device counter:counter --enable-output gsc_counter `
  --step "20,source_mode=0,lead_mm=0,high_voltage_v=800,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=500,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=600,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=650,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=700,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=750,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=800,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=850,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=900,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=950,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=1000,threshold_ch=80"
```

| 段号 | 工况（`lead_mm=0, threshold_ch=80`） | 实际曝光 / s | 实测计数 | 实测计数率 / s⁻¹ | 理论期望率 / s⁻¹ |
|---:|---|---:|---:|---:|---:|
| 1 | `source_mode=0`（空源本底），`800 V` | 20 | 98 | 4.90 | 4.76 |
| 2 | `source_mode=1`（Cs-137），`500 V` | 20 | 1 | 0.05 | 0.0 |
| 3 | `source_mode=1`（Cs-137），`600 V` | 20 | 20 | 1.00 | 1.0 |
| 4 | `source_mode=1`（Cs-137），`650 V` | 20 | 2,489 | 124.45 | 122.0 |
| 5 | `source_mode=1`（Cs-137），`700 V` | 20 | 3,408 | 170.40 | 169.4 |
| 6 | `source_mode=1`（Cs-137），`750 V` | 20 | 4,348 | 217.40 | 215.5 |
| 7 | `source_mode=1`（Cs-137），`800 V` | 20 | 4,920 | 246.00 | 244.8 |
| 8 | `source_mode=1`（Cs-137），`850 V` | 20 | 5,321 | 266.05 | 266.0 |
| 9 | `source_mode=1`（Cs-137），`900 V` | 20 | 5,811 | 290.55 | 287.0 |
| 10 | `source_mode=1`（Cs-137），`950 V` | 20 | 6,698 | 334.90 | 334.5 |
| 11 | `source_mode=1`（Cs-137），`1000 V` | 20 | 11,885 | 594.25 | 587.2 |

### 2. 800 V 三线参考源标定与 900 V 条件刻度退回验证（60 s）

```powershell
python -B -m nuclemu run scintillation --seed 187 --device spectrum:mca --enable-output gsc_spectrum --step "60,source_mode=2,high_voltage_v=800" --roi 46:76
python -B -m nuclemu run scintillation --seed 187 --device spectrum:mca --enable-output gsc_spectrum --step "60,source_mode=2,high_voltage_v=800" --roi 612:720
python -B -m nuclemu calibrate scintillation --device spectrum:mca --set high_voltage_v=800 --set source_mode=2 --points 60.628 0.1221 666.042 1.3325 --output gsc-cal-800v.json
python -B -m nuclemu run scintillation --seed 187 --device spectrum:mca --enable-output gsc_spectrum --calibration gsc-cal-800v.json --step "60,source_mode=2,high_voltage_v=800" --roi 295:367
python -B -m nuclemu run scintillation --seed 187 --device spectrum:mca --enable-output gsc_spectrum --calibration gsc-cal-800v.json --step "60,source_mode=2,high_voltage_v=900" --roi 620:725 --output gsc-900v.csv
```

- `gsc-cal-800v.json` 写出 `format = "nuclemu.calibration/3"`、`conditions = {"high_voltage_v": 800}`，线性映射为 $E(c) = 0.0008868612 + 0.0019992930\,c\text{ (MeV)}$。
- 800 V 60 s 参考谱全谱计数 `14,849`（`247.483 s⁻¹`），三峰核验结果如下：

| 参考谱线 | 参考能量 / MeV | ROI 起止道 | 区内计数 | 峰心 / 道 | 换算能量 / MeV | 偏差 / MeV |
|---|---:|---|---:|---:|---:|---:|
| $^{57}\text{Co}$（标定低峰） | 0.1221 | 46–76 | 2,683 | 60.628 | 0.122100 | 0.000000 |
| $^{137}\text{Cs}$（独立检验中峰） | 0.6617 | 295–367 | 2,426 | 330.705 | 0.662064 | +0.000364 |
| $^{60}\text{Co}$（标定高峰） | 1.3325 | 612–720 | 2,501 | 666.042 | 1.332500 | 0.000000 |

- 切换至 `high_voltage_v=900` 时，60 s 全谱计数 `16,529`，ROI `620:725`（$^{137}\text{Cs}$ 峰右移至 `670.764` 道，区内计数 `2,375`）输出提示 `calibration does not apply to this segment; channel axis retained`，导出 `gsc-900v.csv` 共 `1,024` 行且 `coordinate` 列 `0` 行非空（全部留空）。

### 3. 800 V 铅吸收衰减与 `.nuclemu` / CSV / JSON 往返验证（每段 60 s）

```powershell
python -B -m nuclemu run scintillation --seed 187 --device spectrum:mca --enable-output gsc_spectrum --calibration gsc-cal-800v.json --roi 295:367 `
  --step "60,source_mode=0,lead_mm=0,high_voltage_v=800" `
  --step "60,source_mode=1,lead_mm=0,high_voltage_v=800" `
  --step "60,source_mode=1,lead_mm=5,high_voltage_v=800" `
  --step "60,source_mode=1,lead_mm=10,high_voltage_v=800" `
  --step "60,source_mode=1,lead_mm=15,high_voltage_v=800" `
  --output gsc-pb.csv --output gsc-pb.json --package gsc-pb.nuclemu
python -B -m nuclemu files inspect gsc-pb.nuclemu
```

- 段 1（`source_mode=0` 空源本底，60 s）：全谱计数 `7,582`（`126.367 s⁻¹`），ROI `295:367` 内本底计数 `24`（`0.4000 s⁻¹`）。
- 段 2–5（`source_mode=1`，`lead_mm = 0, 5, 10, 15 mm`，各 60 s）以段 1 同一 ROI 扣本底（`R_net = (N_roi - 24) / 60`）：

| 铅厚 `lead_mm` / mm | 全谱计数 | ROI `295:367` 计数 | 峰心 / 道 | 换算能量 / MeV | 净计数率 $R_{\text{net}}$ / s⁻¹ | $\ln R_{\text{net}}$ |
|---:|---:|---:|---:|---:|---:|---:|
| 0 | 25,600 | 7,218 | 331.127 | 0.662907 | 119.9000 | 4.786658 |
| 5 | 17,101 | 3,892 | 330.679 | 0.662012 | 64.4667 | 4.166148 |
| 10 | 12,651 | 2,043 | 330.996 | 0.662645 | 33.6500 | 3.516013 |
| 15 | 10,260 | 1,102 | 331.200 | 0.663052 | 17.9667 | 2.888518 |

- 对上述 4 点作 $\ln R_{\text{net}}$ 对 `lead_mm` 的普通最小二乘线性拟合，得线性衰减系数 $\mu = 0.12689\text{ mm}^{-1}$（`1.2689 cm⁻¹`）、质量衰减系数 $\mu/\rho = 0.1118\text{ cm}^2/\text{g}$、半值层 $x_{1/2} = 5.463\text{ mm}$（相对理论值 `0.12485 mm⁻¹` / `0.110 cm²/g` / `5.552 mm` 偏差约 `1.6%`，处于 60 s 泊松统计涨落范围内）；4 个铅厚下全能峰能量重心均稳定在 `0.6620–0.6631 MeV`。
- 打包与往返核验：`files inspect gsc-pb.nuclemu` 返回 `format = "nuclemu.experiment/2"`、`experiment = "scintillation"`，含 `5` 条 `GSC_` 前缀的 60 s `mca` 测量记录、`1` 条 `high_voltage_v = 800` 关联刻度及 `5` 段 `seed = 187` 轮次元数据（每段 `initial_outputs = {"gsc_spectrum": true, "gsc_counter": true}`）；`gsc-pb.csv` 共 `5,120` 行（`5 × 1,024` 道）且全部带有效 `coordinate`；对单项 `mca` 记录执行 `nuclemu files export` 导出 `.csv`/`.json` 后再经 `nuclemu files import` 导回 `.nuclemu` 包均通过校验。

### 4. 同批脉冲双输出与 1000 V 上溢一致性验证（每段 20 s）

```powershell
python -B -m nuclemu run scintillation --seed 187 --enable-output gsc_spectrum `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=800,threshold_ch=80" `
  --step "20,source_mode=1,lead_mm=0,high_voltage_v=1000,threshold_ch=80" `
  --output gsc-dual.json --package gsc-dual.nuclemu
```

| 工作高压 / V | 多道谱仪全谱计数（`0..1023`） | 多道谱仪 `ch >= 80` 之和 | 积分计数器读数 | 差值（`ch >= 1024` 超量程上溢脉冲） |
|---:|---:|---:|---:|---:|
| 800 | 8,570 | 4,905 | 4,908 | 3（环境本底高能尾 `E > 2.047 MeV`） |
| 1000 | 30,203 | 9,153 | 11,567 | 2,414（含上溢至约 `1262` 道的 Cs-137 全能峰） |

### 课程专项测试入口

在仓库根目录运行模型、CLI 与浏览器专项测试：

```text
python -B -m pytest -q tests/test_scintillation.py tests/test_scintillation_browser.py
```

## 公开参考

- [NIST XCOM: Photon Cross Sections Database](https://physics.nist.gov/PhysRefData/Xcom/html/xcom1.html)（铅在 `0.6617 MeV` 处窄束质量衰减系数）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{57}\text{Co}$、$^{137}\text{Cs}$、$^{60}\text{Co}$ 参考 γ 射线能量）
- Knoll, G. F., *Radiation Detection and Measurement*, 4th ed.（NaI(Tl) 闪烁体、PMT 幂律增益与积分甄别坪曲线）
