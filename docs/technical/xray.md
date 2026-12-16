# X 射线能谱与衰减 · 技术参考

操作与空白记录表见[学生手册](../student/xray.md)，课堂安排与教学要点见[教师用书](../teacher/xray.md)，[本册目录](README.md)连接公共接口。本页汇总 X 射线能谱与衰减课程的物理模型、NIST SRD 126 节点与 K 吸收边插值规则、设备绑定、适用边界与复验依据。

| 维护任务 | 权威内容 |
|---|---|
| 课程实现与参数校验 | [`experiments/xray.py`](../../nuclemu/experiments/xray.py)；[课程设计稿](../design/xray-spectroscopy.md)。 |
| 模型常数、方程与公开出处 | [模型参考 X 射线节](model-reference.md#xray)与下文[物理模型与冻结参数](#物理模型与冻结参数)。 |
| 门、轮次、主动保存与文件语义 | [测量工作流](measurement-workflow.md)与[架构](../design/architecture.md)。 |
| 文件导入导出与刻度绑定 | [文件交换](exchange.md)。 |

## 参数、部件与设备绑定

课程标识为 `xray`，文件短码为 `XSA`，界面显示名称为“X 射线能谱与衰减”。

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | X 射线源座 | `source_mode`（`0`: 空源座，`1`: Mo 靶 X 射线源（35 kV），`2`: X 射线刻度参考源；默认 `0`） | `source` |
| `absorber` | `sample` | 金属吸收片架 | `absorber_material`（`0`: 铝箔 Al · 250 µm/片，`1`: 铜箔 Cu · 20 µm/片，`2`: 锆箔 Zr · 25 µm/片；默认 `0`）、`foil_count`（`0`–`8` 片，整数，默认 `0`） | `foil` |
| `detector` | `detector` | 硅 PIN X 射线探测器 | `output="xsa_spectrum"` | `silicon` |
| `mca` | `instrument` | 多道谱仪 | `device="mca"`（`kind="spectrum"`, `channels=1024`, `input="xsa_spectrum"`, `axis=Axis("energy", "keV")`, `calibration_parameters=()`） | `mca` |

连接关系：
- `source -> absorber`（`particle`，“入射 X 射线”）
- `absorber -> detector`（`particle`，“透射 X 射线”）
- `detector -> mca`（`signal`，“脉冲幅度信号”）

参数校验边界：
- `source_mode` 仅允许整数 `0`、`1`、`2`；
- `absorber_material` 仅允许整数 `0`、`1`、`2`；
- `foil_count` 仅允许 `0`–`8` 范围内的整数（均拒绝越界值、布尔值及非整数）。

### 冻结 `SignalOutput` 契约

保持内部 `SignalOutput.response` 原文不变，目录、CLI 与交换文件自动使用其[公开响应标识](exchange.md#公开响应标识)。输出单位为 `count`，时间单位为 `s`，能量轴单位为 `keV`。

- `id = "xsa_spectrum"`，`label = "硅 PIN X 射线探测器多道输出"`，`channels = 1024`
  - `response = "Si-PIN X 射线能谱有效模型（v1）；35 kV Mo 靶（Mo Kα 17.444 keV、Mo Kβ 19.608 keV 与滤波轫致辐射连续谱）、Al/Cu/Zr 窄束指数衰减（基于 NIST SRD 126 节点对数插值，含 Cu/Zr K 吸收边）与高斯能量展宽，不模拟脉冲堆积、逃逸峰、康普顿散射与荧光再发射。"`

## 物理模型与冻结参数

### 1. 道址映射与硅 PIN 能量分辨

多道谱仪共 `1024` 道，标称线性道宽 $\Delta E = 0.04\text{ keV/道}$，道 $c \in \{0, 1, \dots, 1023\}$ 对应能量区间 $[c\Delta E, (c+1)\Delta E]$、道心 $E_c = (c + 0.5)\times 0.04\text{ keV}$（覆盖 `0.02–40.94 keV`）。

硅 PIN 探测器高斯能量标准差：

$$\sigma(E) = \sqrt{\sigma_0^2 + F\varepsilon\, E}, \qquad \sigma_0 = 0.060\text{ keV},\; F\varepsilon = 0.00046\text{ keV}$$

单色谱线 $(E_0, R_0)$ 分配至道 $c$ 的期望计数率由标准正态累积分布函数 $\Phi$ 在道区间上精确积分给出：

$$r_c(E_0, R_0) = R_0 \left[\Phi\!\left(\frac{(c+1)\Delta E - E_0}{\sigma(E_0)}\right) - \Phi\!\left(\frac{c\Delta E - E_0}{\sigma(E_0)}\right)\right]$$

各特征线与参考线在道址与分辨率上的精确值为：`5.895 keV`（道心 `146.875`，$\sigma = 0.0794\text{ keV}$，FWHM `0.1871 keV`）、`13.946 keV`（道心 `348.150`，$\sigma = 0.1001\text{ keV}$，FWHM `0.2357 keV`）、`17.444 keV`（道心 `435.600`，$\sigma = 0.1078\text{ keV}$，FWHM `0.2539 keV`）、`19.608 keV`（道心 `489.700`，$\sigma = 0.1123\text{ keV}$，FWHM `0.2645 keV`）、`26.345 keV`（道心 `658.125`，$\sigma = 0.1254\text{ keV}$，FWHM `0.2952 keV`）。

### 2. NIST SRD 126 质量衰减系数节点与双对数插值

三种吸收材料的质量衰减系数 $(\mu/\rho)_m(E)$（单位 `cm²/g`）直接取自 [NIST SRD 126](https://physics.nist.gov/PhysRefData/XrayMassCoef/tab3.html) 元素表，在任意相邻节点 $(E_1, y_1)$、$(E_2, y_2)$ 之间按双对数线性插值：

$$\ln(\mu/\rho)(E) = \ln y_1 + \frac{\ln E - \ln E_1}{\ln E_2 - \ln E_1}\big(\ln y_2 - \ln y_1\big)$$

存在 K 吸收边 $E_K$ 的材料保留边下（$E < E_K$）与边上（$E \ge E_K$）双支节点，插值不跨越吸收边；低于 `5.0 keV` 或高于 `40.0 keV` 钳位至端点节点值。

| 材料 | 密度 $\rho$ / (g/cm³) | 单片厚度 $d_m$ | K 吸收边 $E_K$ / keV | 冻结节点 `(E / keV, μ/ρ / (cm²/g))` |
|---|---:|---:|---:|---|
| 铝 Al ($Z=13$, `0`) | 2.6989 | 250 µm (`0.025 cm`) | — | `(5.0, 193.4)`, `(8.0, 50.33)`, `(10.0, 26.23)`, `(15.0, 7.955)`, `(20.0, 3.441)`, `(30.0, 1.128)`, `(40.0, 0.5685)` |
| 铜 Cu ($Z=29$, `1`) | 8.960 | 20 µm (`0.002 cm`) | 8.9789 | 下支：`(5.0, 189.9)`, `(8.0, 52.55)`, `(8.9789-, 38.29)`；上支：`(8.9789+, 278.4)`, `(10.0, 215.9)`, `(15.0, 74.05)`, `(20.0, 33.79)`, `(30.0, 10.92)`, `(40.0, 4.862)` |
| 锆 Zr ($Z=40$, `2`) | 6.506 | 25 µm (`0.0025 cm`) | 17.9976 | 下支：`(5.0, 475.5)`, `(8.0, 135.6)`, `(10.0, 74.17)`, `(15.0, 24.63)`, `(17.9976-, 15.01)`；上支：`(17.9976+, 94.70)`, `(20.0, 72.37)`, `(30.0, 24.85)`, `(40.0, 11.39)` |

窄束透射因子（$n = \text{foil\_count} \in \{0, \dots, 8\}$）：

$$T_m(E, n) = \exp\!\big(-(\mu/\rho)_m(E)\cdot \rho_m \cdot n d_m\big)$$

### 3. 放射源谱组分与 $O(1024)$ 泊松抽样

| 物理组分 | 生效条件 | 冻结方程与常数 |
|---|---|---|
| Mo 靶特征 X 射线 | `source_mode == 1` | Mo Kα：`17.444 keV`，无吸收率 $R_{K\alpha,0} = 180.0\text{ s}^{-1}$；Mo Kβ：`19.608 keV`，无吸收率 $R_{K\beta,0} = 36.0\text{ s}^{-1}$；透射净率 $R_i = R_{i,0}\, T_m(E_i, n)$，按高斯 CDF 逐道积分 |
| 滤波连续轫致辐射谱 | `source_mode == 1` | 管压 $E_{\max} = 35.0\text{ keV}$；无吸收片谱形权函数 $S_0(E_c) \propto \frac{E_{\max} - E_c}{E_c}\exp\!\left(-(7.5 / E_c)^3\right)$ 定义于 $E_c \in [4.0, 35.0)\text{ keV}$，在对应道上归一化使无吸收总连续计数率严格等于 $R_{\text{brem},0} = 240.0\text{ s}^{-1}$；插入吸收片后各道独立乘以 $T_m(E_c, n)$ |
| X 射线刻度参考源 | `source_mode == 2`（不受吸收片影响） | 三条孤立单色线：`5.895 keV`（$^{55}\text{Fe}$ Mn Kα）、`13.946 keV`（$^{241}\text{Am}$ Np Lα）、`26.345 keV`（$^{241}\text{Am}$ γ），每线期望率均为 `50.0 s⁻¹`，按 $\sigma(E)$ 逐道积分 |
| 环境与电子学低计数本底 | 所有 `source_mode` | 全 1024 道均匀分布，每道期望率 `0.0025 s⁻¹`，全谱总率 $R_{\text{bg}} = 2.56\text{ s}^{-1}$（60 s 期望 `153.6` 计数） |

每次 `measure(settings, start_s, end_s, rng)` 按实际曝光时长 $\Delta t = \text{end\_s} - \text{start\_s}$ 计算 1024 道的期望计数率数组 `rate[c]`，再逐道独立调用 `poisson(rate[c] * dt, rng)`。该实现既严格满足独立泊松统计与分段曝光可加性，又保证任意曝光长度均为 $O(1024)$ 常数时间开销。

## 刻度适用域、反剧透与交换契约

- **刻度适用域**：`Device("mca", ..., axis=Axis("energy", "keV"), calibration_parameters=())` 声明无参数条件绑定；固定探测器电子学增益下的 `keV` 能量刻度跨源模式、吸收材料与片数均保持适用，是否显示物理坐标取决于所选谱是否关联或应用了有效 `keV` 刻度。
- **反剧透与公开状态边界**：
  - `particle_flow(settings)` 仅返回公开工况字段 `("kind", "path", "material", "thickness_um", "areal_density_g_cm2")`（`kind="xray"`、`path` 按源座给出粒子通路、`source_mode == 2` 时直达探测器不经吸收片架），不消耗随机数，不暴露内部 $\mu/\rho$ 节点、透射率、$\sigma_0/F\varepsilon$ 或理论期望计数率；
  - 学生手册及装置文案严格遵循 [documentation-guide.md](documentation-guide.md)，不泄露具体 $\mu/\rho$ / $\mu$ / HVL 数值、无吸收率、`0.04 keV/道` 或 $\sigma_0/F\varepsilon$ 常数，也不在学生侧引入未建模次级效应（硅逃逸峰、脉冲堆积、死时间、吸收片特征荧光再发射、宽束积聚因子与 Kα1/Kα2 精细劈裂）。
- **存档与跨端语义**：支持 `.nuclemu`（v2）、能量刻度（v3）与 CSV/JSON 往返；默认下载文件名前缀为 `XSA_时间`。CSV 导出含全部 1,024 道，`quantity="energy"`、`unit="keV"`。在固定随机种子与相同操作时间线下，CLI 与 GUI 逐道严格一致。

## 固定种子 CLI 复验与示范数据

以下全部数值由当前仓库代码在固定种子 `seed = 187` 下实跑 `python -B -m nuclemu` CLI 命令生成（在仓库外独立临时目录执行并已清理），与下文复验命令一一对应。经逐字核对，`nuclemu/experiments/xray.py` 中的 `SPECTRUM_RESPONSE` 与[课程设计稿](../design/xray-spectroscopy.md)及本页冻结契约完全一致，公开响应标识为 `sha256:9224ad6b5a051ee8335bbedf0d71a7666af3272bc38a375de83069c99eb1ae8d`。

### 1. 三线参考源 `keV` 能量刻度与中峰独立检验（实际曝光 60 s）

```powershell
python -B -m nuclemu run xray --seed 187 --device spectrum:mca --enable-output xsa_spectrum --step "60,source_mode=2" --roi 139:155
python -B -m nuclemu run xray --seed 187 --device spectrum:mca --enable-output xsa_spectrum --step "60,source_mode=2" --roi 646:670
python -B -m nuclemu calibrate xray --device spectrum:mca --set source_mode=2 --points 146.93 5.895 658.164 26.345 --output xsa-cal.json
python -B -m nuclemu run xray --seed 187 --device spectrum:mca --enable-output xsa_spectrum --calibration xsa-cal.json --step "60,source_mode=2" --roi 338:358
```

- `xsa-cal.json` 写出 `format = "nuclemu.calibration/3"`、`quantity = "energy"`、`unit = "keV"`、`conditions = {}`，线性映射为 $E(c) = 0.0176160623 + 0.0400012519\,c\text{ (keV)}$。
- `source_mode = 2`（60 s）全谱计数 `9,206`（`153.433 s⁻¹`），三峰核验结果如下：

| 参考谱线 | 参考能量 / keV | 实际曝光 / s | ROI 起止道 | 区内计数 | 峰心 / 道（原始道心） | 换算能量 / keV | 偏差 / keV |
|---|---:|---:|---|---:|---|---:|---:|
| $^{55}\text{Fe}$ Mn Kα（标定低峰） | 5.895 | 60 | `139–155` | 3,021 | `146.930`（`146.930487`） | 5.895000 | 0.000000 |
| $^{241}\text{Am}$ Np Lα（独立检验中峰） | 13.946 | 60 | `338–358` | 3,090 | `348.135`（`348.135275`） | 13.943463 | −0.002537 |
| $^{241}\text{Am}$ γ（标定高峰） | 26.345 | 60 | `646–670` | 2,950 | `658.164`（`658.164068`） | 26.345000 | 0.000000 |

> 精度说明：上述 `xsa-cal.json` 由 CLI 终端显示的两外峰标定点 `146.93`（`5.895 keV`）与 `658.164`（`26.345 keV`）建立（表中两外峰 `5.895000` / `26.345000 keV` 即对应这两个输入标定点；若以未截断原始道心 `146.930487`、`658.164068` 代入同一 `xsa-cal.json`，分别得 `5.895019`、`26.345003 keV`）。中峰换算能量 `13.943463 keV`（偏差 `−0.002537 keV`）按该刻度与导出道谱未截断原始道心 `348.135275081` 计算（CLI 终端四位小数显示为 `13.9435 keV`）；若直接代入终端取三位小数的显示道心 `348.135`，按同一对标定点算得 `13.943452 keV`（偏差 `−0.002548 keV`），两者仅差 `0.011 eV`。下文第 2、3 节表格中的换算能量同样按未截断原始道心与 `xsa-cal.json` 计算（其中表 2 段 11 与表 3 段 12–14 若改用三位小数显示道心，第四位小数相差 `0.0001 keV`）。

### 2. 空源本底、Mo 靶无箔及 Al/Cu/Zr 窄束衰减复验（14 段，每段实际曝光 60 s）

```powershell
python -B -m nuclemu run xray --seed 187 --device spectrum:mca --enable-output xsa_spectrum --calibration xsa-cal.json --roi 426:445 `
  --step "60,source_mode=0" `
  --step "60,source_mode=1,absorber_material=0,foil_count=0" `
  --step "60,source_mode=1,absorber_material=0,foil_count=1" `
  --step "60,source_mode=1,absorber_material=0,foil_count=2" `
  --step "60,source_mode=1,absorber_material=0,foil_count=4" `
  --step "60,source_mode=1,absorber_material=0,foil_count=6" `
  --step "60,source_mode=1,absorber_material=0,foil_count=8" `
  --step "60,source_mode=1,absorber_material=1,foil_count=1" `
  --step "60,source_mode=1,absorber_material=1,foil_count=2" `
  --step "60,source_mode=1,absorber_material=1,foil_count=3" `
  --step "60,source_mode=1,absorber_material=1,foil_count=4" `
  --step "60,source_mode=1,absorber_material=2,foil_count=1" `
  --step "60,source_mode=1,absorber_material=2,foil_count=2" `
  --step "60,source_mode=1,absorber_material=2,foil_count=4" `
  --output xsa-atten.csv --output xsa-atten.json --package xsa-atten.nuclemu
python -B -m nuclemu files inspect xsa-atten.nuclemu
```

- **段 1（空源本底，`source_mode = 0`，60 s）**：全谱计数 `153`（`2.550 s⁻¹`，理论期望 `153.6`），Mo Kα 对应道区 `426:445` 内计数 `3`（`0.0500 s⁻¹`，左/右侧带 `406:425` / `446:465` 分别为 `3` / `5`）。
- **段 2–14（Mo 靶无箔及 Al/Cu/Zr 有箔，各 60 s）**：使用固定 Mo Kα 峰区 ROI `426:445`（$M = 20$ 道）及紧邻等宽连续本底带 `L = 406:425`、`R = 446:465`（各 $W = 20$ 道）。无箔与 Al/Cu 工况采用对称线性扣底 $B_{\text{est}} = \frac{1}{2}(N_L + N_R)$；Zr 有箔工况（段 12–14）右侧带 `446:465` 跨越 `17.9976 keV` Zr K 吸收边（1、2、4 片下右左比 $N_R / N_L$ 分别骤降至约 `35.6%`、`28.4%`、`24.0%`），改用左单侧带 $B_{\text{est,L}} = N_L$ 扣底（该单侧近似虽避开了 K 边跳变，但可能受局部连续谱斜率轻微影响）：

| 段号 | 材料与片数 | 总厚度 / mm | 实际曝光 / s | 全谱计数 | ROI `426:445` 计数 | $N_L$ / $N_R$（扣底方式） | 峰心 / 道（换算能量 / keV） | Mo Kα 净率 $R_{\text{net}}$ / s⁻¹ | $\ln R_{\text{net}}$ |
|---:|---|---:|---:|---:|---:|---|---:|---:|---:|
| 2 | Mo 无箔 · 0 片 | 0.000 | 60 | 27,666 | 11,170 | `565 / 433`（双侧） | 435.602（17.4422） | 177.8500 ± 1.7810 | 5.180940 |
| 3 | Al · 1 片 | 0.250 | 60 | 16,265 | 8,097 | `347 / 319`（双侧） | 435.623（17.4431） | 129.4000 ± 1.5151 | 4.862908 |
| 4 | Al · 2 片 | 0.500 | 60 | 11,333 | 5,741 | `252 / 238`（双侧） | 435.605（17.4424） | 91.6000 ± 1.2762 | 4.517431 |
| 5 | Al · 4 片 | 1.000 | 60 | 6,273 | 2,861 | `109 / 119`（双侧） | 435.521（17.4390） | 45.7833 ± 0.9003 | 3.823920 |
| 6 | Al · 6 片 | 1.500 | 60 | 3,626 | 1,397 | `41 / 75`（双侧） | 435.538（17.4397） | 22.3167 ± 0.6294 | 3.105334 |
| 7 | Al · 8 片 | 2.000 | 60 | 2,360 | 733 | `32 / 27`（双侧） | 435.610（17.4426） | 11.7250 ± 0.4558 | 2.461723 |
| 8 | Cu · 1 片 | 0.020 | 60 | 10,440 | 4,744 | `190 / 233`（双侧） | 435.572（17.4410） | 75.5417 ± 1.1607 | 4.324684 |
| 9 | Cu · 2 片 | 0.040 | 60 | 4,921 | 1,994 | `65 / 94`（双侧） | 435.651（17.4442） | 31.9083 ± 0.7516 | 3.462867 |
| 10 | Cu · 3 片 | 0.060 | 60 | 2,556 | 763 | `24 / 37`（双侧） | 435.550（17.4402） | 12.2083 ± 0.4650 | 2.502119 |
| 11 | Cu · 4 片 | 0.080 | 60 | 1,530 | 366 | `14 / 21`（双侧） | 435.617（17.4429） | 5.8083 ± 0.3226 | 1.759294 |
| 12 | Zr · 1 片 | 0.025 | 60 | 15,080 | 8,747 | `399 / 142`（左单侧） | 435.606（17.4424） | 139.1333 ± 1.5939 | 4.935433 |
| 13 | Zr · 2 片 | 0.050 | 60 | 9,768 | 6,618 | `278 / 79`（左单侧） | 435.585（17.4416） | 105.6667 ± 1.3840 | 4.660289 |
| 14 | Zr · 4 片 | 0.100 | 60 | 5,109 | 3,900 | `167 / 40`（左单侧） | 435.600（17.4422） | 62.2167 ± 1.0629 | 4.130623 |

- **衰减拟合与峰位稳定性核验**：13 个 Mo 工况下 Mo Kα 换算峰心均稳定在 `17.4390–17.4442 keV`；对 $\ln R_{\text{net}}$ 与厚度 $x$ 作普通最小二乘（OLS）与加权最小二乘（WLS，$w_i = 1/u^2(\ln R_{\text{net},i})$）拟合，结果与 NIST SRD 126 双对数理论值在 60 s 泊松涨落内高度吻合：
  - **Al（0, 1, 2, 4, 6, 8 片）**：OLS $\mu = 1.3738\text{ mm}^{-1}$、$\mu/\rho = 5.0902\text{ cm}^2/\text{g}$、$\text{HVL} = 504.6\ \mu\text{m}$（相对理论 `1.3831 mm⁻¹` 偏差 `-0.67%`）；WLS $\mu = 1.3692 \pm 0.0130\text{ mm}^{-1}$、$\mu/\rho = 5.0733\text{ cm}^2/\text{g}$（偏差 `-1.00%`）。
  - **Cu（0, 1, 2, 3, 4 片）**：OLS $\mu = 43.3293\text{ mm}^{-1}$、$\mu/\rho = 48.3586\text{ cm}^2/\text{g}$、$\text{HVL} = 16.0\ \mu\text{m}$（相对理论 `43.9592 mm⁻¹` 偏差 `-1.43%`）；WLS $\mu = 43.4191 \pm 0.4021\text{ mm}^{-1}$、$\mu/\rho = 48.4588\text{ cm}^2/\text{g}$（偏差 `-1.23%`）。
  - **Zr · Mo Kα（0 片双侧扣底，1, 2, 4 片左单侧扣底）**：OLS $\mu = 10.5566\text{ mm}^{-1}$、$\mu/\rho = 16.2259\text{ cm}^2/\text{g}$、$\text{HVL} = 65.7\ \mu\text{m}$（相对理论 `10.6311 mm⁻¹` 偏差 `-0.70%`）；WLS $\mu = 10.5115 \pm 0.1881\text{ mm}^{-1}$、$\mu/\rho = 16.1567\text{ cm}^2/\text{g}$（偏差 `-1.12%`）。注意 1、2、4 片采用左单侧本底近似时，可能受 Mo Kα 附近局部连续谱斜率影响而引入微小系统偏差。

### 3. 锆（Zr）K 吸收边阶跃与 Mo Kβ 选择性滤波核验（段 2、12、13、14）

从同批 `xsa-atten.json` 提取 Mo Kβ 固定 ROI `480:499`（$M = 20$ 道）及均高于 Zr K 边的对称本底带 `L = 460:479`、`R = 500:519`（各 $W = 20$ 道）：

| 段号 | 锆箔片数（厚度） | 实际曝光 / s | Kβ ROI `480:499` 计数 | $N_L$ / $N_R$ | Kβ 峰心 / 道（换算能量 / keV） | Mo Kβ 净率 / s⁻¹ | 实测 $T(\text{K}\alpha)$ | 实测 $T(\text{K}\beta)$ | 峰强比 $R_{K\beta}/R_{K\alpha}$ |
|---:|---|---:|---:|---|---:|---:|---:|---:|---:|
| 2 | 0 片（0.000 mm） | 60 | 2,594 | `444 / 372` | 489.596（19.6021） | 36.4333 ± 0.8816 | 1.0000 | 1.0000 | 0.2049 |
| 12 | 1 片（0.025 mm） | 60 | 705 | `107 / 127` | 489.373（19.5932） | 9.8000 ± 0.4605 | 0.7823 | 0.2690 | 0.0704 |
| 13 | 2 片（0.050 mm） | 60 | 213 | `27 / 41` | 489.333（19.5916） | 2.9833 ± 0.2528 | 0.5941 | 0.0819 | 0.0282 |
| 14 | 4 片（0.100 mm） | 60 | 26 | `5 / 6` | 490.038（19.6198） | 0.3417 ± 0.0894 | 0.3498 | 0.0094 | 0.0055 |

- **Zr · Mo Kβ 拟合（0, 1, 2 片）**：OLS $\mu = 50.0489\text{ mm}^{-1}$、$\mu/\rho = 76.9272\text{ cm}^2/\text{g}$、$\text{HVL} = 13.8\ \mu\text{m}$（相对理论 `49.5207 mm⁻¹` 偏差 `+1.07%`）；WLS $\mu = 51.0321 \pm 1.4346\text{ mm}^{-1}$、$\mu/\rho = 78.4385\text{ cm}^2/\text{g}$（偏差 `+3.05%`）。`4` 片锆箔下 $R_{K\beta}/R_{K\alpha}$ 由 `0.2049` 降至 `0.0055`。
- **Zr K 边连续谱逐道阶跃（段 12，`Zr · 1 片`）**：边下 4 道 `446–449`（`17.86–17.98 keV`）实测道计数为 `[15, 25, 17, 17]`（合计 `74`），边上 4 道 `450–453`（`18.02–18.14 keV`）骤降至 `[6, 1, 4, 4]`（合计 `15`），在 `17.9976 keV` 吸收边处呈现锐利跳变。

### 4. `.nuclemu` / CSV / JSON 打包与单项往返核验

- `files inspect xsa-atten.nuclemu` 返回 `format = "nuclemu.experiment/2"`、`experiment = "xray"`，含 `14` 条 `XSA_` 前缀 60 s `mca` 测量记录、`1` 条 `keV` 刻度及 `14` 段 `seed = 187` 轮次元数据（每段 `initial_outputs = {"xsa_spectrum": true}`）。
- `xsa-atten.csv` 共 `14,336` 行（`14 × 1,024` 道），`quantity = "energy"`、`unit = "keV"`，全部 `14,336` 行均带有效物理坐标 `coordinate`。
- 对段 2（Mo 无箔 60 s）单项记录执行 `nuclemu files export` 导出 `.csv` 与 `.json`（`format = "nuclemu.item/2"`）后，再分别经 `nuclemu files import` 导回 `.nuclemu` 包均通过校验（记录总数由 `15` 增至 `17`）。

### 课程专项测试入口

在仓库根目录运行模型、CLI 与浏览器专项测试：

```text
python -B -m pytest -q tests/test_xray.py tests/test_xray_browser.py
```

## 公开参考

- [NIST SRD 126: X-Ray Mass Attenuation Coefficients](https://physics.nist.gov/PhysRefData/XrayMassCoef/tab3.html)（Al、Cu、Zr 在 `5–40 keV` 处的质量衰减系数表与 Cu/Zr K 吸收边能量）
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)（$^{55}\text{Fe}$ Mn Kα、$^{241}\text{Am}$ Np Lα 与 γ、Mo Kα/Kβ 特征能量）
- Knoll, G. F., *Radiation Detection and Measurement*, 4th ed.（硅 PIN 半导体 X 射线探测器能量分辨、轫致辐射滤波与 K 吸收边滤波原理）
