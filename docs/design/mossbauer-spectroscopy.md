# 穆斯堡尔透射谱实验

2026-12-15 · 设计与交付约定

课程标识为 `mossbauer`，文件缩写为 `MOSS`，界面名称为“穆斯堡尔透射谱”。学生使用轴向速度驱动的 $^{57}\text{Co}$(Rh) 穆斯堡尔源（`14.4 keV` 共振 γ 射线）、可切换铁基吸收体与多道定标器（MCS），在原生速度坐标轴（`mm/s`）上完成四项连续测量：采集空吸收体参考基线以验证并归一非均匀驻留与几何基线、测量 $\alpha\text{-Fe}$ 金属铁箔六线谱并建立两点速度刻度、改变驱动速度范围（如 `±4` / `±8` / `±10` / `±12 mm/s`）与往返扫描模式验证速度轴重标与双程镜像分辨、测量不锈钢单线、亚硝基铁氰化钠（SNP）四极双峰与赤铁矿（$\alpha\text{-Fe}_2\text{O}_3$）宽六线谱以提取同质异能移、四极分裂与超精细磁场。[实验目录](experiments.md)

## 测量任务

1. **空吸收体基线与非均匀驻留检验**：装入 $^{57}\text{Co}$(Rh) 源，吸收体选“空吸收体”，驱动保持默认 `velocity_max_mm_s = 8.0 mm/s`、单程等加速度，打开探测器输出，在多道定标器采谱（建议 30–60 s），导出谱数据观察两端换向区略高的平滑非均匀驻留基线 $R_0(k)$。
2. **$\alpha\text{-Fe}$ 六线透射谱与速度刻度**：保持 `8.0 mm/s` 单程驱动，切换吸收体为“α-Fe 金属铁箔”，采谱（建议 60 s）。将导出谱按空吸收体基线归一（$T(k) = R(k)/R_0(k)$），确认 6 条对称洛伦兹吸收谷，用 1、6 外线标准速度 `-5.312` 与 `+5.312 mm/s` 在多道定标器建立两点线性速度刻度（单位 `mm/s`）并保存；用 2、3、4、5 内线（`±3.076, ±0.840 mm/s`）独立检验速度刻度精度，并由线间距求 $^{57}\text{Fe}$ 激发态与基态核磁矩比 $\mu_e/\mu_g$ 与超精细磁场 $B_{\text{hf}}$。
3. **扫描速度范围与往返方向验证**：
   - 将 `velocity_max_mm_s` 改为 `4.0 mm/s`，确认原 `8.0 mm/s` 刻度自动失效并退回道号，且 $\alpha\text{-Fe}$ 外侧 1、6 线移出扫描窗口，仅余内侧 4 线；
   - 切至“α-Fe₂O₃ 赤铁矿”吸收体：在 `8.0 mm/s` 下外线超界仅见 4 线，扩至 `10.0` 或 `12.0 mm/s`（并用同工况 $\alpha\text{-Fe}$ 重做速度刻度）后 6 线全部现身；
   - 将 `drive_mode` 切至“往返等加速度”，观察前 256 道正向扫描（$-v_{\max}\to +v_{\max}$）与后 256 道反向扫描（$+v_{\max}\to -v_{\max}$）的两组镜像六线谱及相反弯曲的抛物线几何基线，验证方向区分与各道基线归一的必要性。
4. **单线、四极双峰与超精细相互作用分析**：在已标定工况下依次采集 310 不锈钢箔（单线同质异能移 $\delta$）、亚硝基铁氰化钠 SNP（四极分裂 $\Delta E_Q$ 与 $\delta$）及 $\alpha\text{-Fe}_2\text{O}_3$ 赤铁矿（$B_{\text{hf}}$、$\delta$ 与一阶四极位移 $\varepsilon$），在本地对归一透射谱做洛伦兹谷拟合与不确定度分析。

基线归一、洛伦兹吸收谷拟合与超精细参数反演均由学生使用导出的 CSV/JSON 数据在本地完成。工作台的多道定标器提供道谱显示、原生 `mm/s` 两点线性刻度、ROI 选区计数读数与 CSV/JSON 导出；由于吸收谱中共振处为计数低谷而非正峰，学生须以导出的归一透射谱定位谷心，再回填精准道位完成速度刻度。

## 装置与物理模型

### 参数、部件与设备绑定

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 速度驱动源座 | `source_mode`（`0`: 空源座，`1`: Co-57(Rh) 穆斯堡尔源；默认 `0`）、`velocity_max_mm_s`（`2.0`–`12.0 mm/s`，浮点，默认 `8.0`）、`drive_mode`（`0`: 单程等加速度，`1`: 往返等加速度；默认 `0`） | `source` |
| `absorber` | `sample` | 吸收体支架 | `absorber`（`0`: 空吸收体，`1`: α-Fe 金属铁箔，`2`: 310 不锈钢箔，`3`: 亚硝基铁氰化钠 SNP，`4`: α-Fe₂O₃ 赤铁矿；默认 `0`） | `foil` |
| `detector` | `detector` | 14.4 keV 比例计数器 | `output="moss_spectrum"` | `silicon` |
| `mca` | `instrument` | 多道定标器 | `device="mca"`（`kind="spectrum"`, `channels=512`, `input="moss_spectrum"`, `axis=Axis("velocity", "mm/s")`, `calibration_parameters=("velocity_max_mm_s", "drive_mode")`） | `mca` |

连接关系：
- `source -> absorber`（`particle`，“多普勒调制 γ 射线”）
- `absorber -> detector`（`particle`，“透射 γ 射线”）
- `detector -> mca`（`signal`，“单道选能计数脉冲”）

内部 `SignalOutput` 定义如下（目录、CLI 和文件自动使用由完整原文计算的[公开响应标识](../technical/exchange.md#公开响应标识)）：
- `id="moss_spectrum"`，`label="穆斯堡尔透射多道定标输出"`，`channels=512`
  - 冻结 `response` 精确字符串：
    `"Co-57(Rh) 14.4 keV 穆斯堡尔透射多道定标有效模型（v1）；512 道等加速度单程/往返相位扫描、换向与源位移非均匀驻留基线、薄吸收体洛伦兹共振透射谷（α-Fe、SS-310、SNP、α-Fe₂O₃）与平滑本底，不模拟厚吸收体饱和展宽、余弦展宽与探测器死时间。"`

**条件刻度设计**：`calibration_parameters=("velocity_max_mm_s", "drive_mode")`。切换 `absorber`（空吸收体 / α-Fe / SS-310 / SNP / α-Fe₂O₃）或 `source_mode` 时保留当前速度刻度；只要改变 `velocity_max_mm_s` 或 `drive_mode`，速度与相位道的映射改变，原刻度自动失效并退回道号。

### 物理方程与教学参数

- **相位道与多普勒速度映射（$N = 512$ 道，$k = 0\dots 511$）**：
  - **单程等加速度（`drive_mode == 0`）**：
    $$u_k = \frac{k + 0.5}{512}, \qquad v_k = -v_{\max} + 2 v_{\max} u_k$$
  - **往返等加速度（`drive_mode == 1`）**：
    - 正向半程（$0 \le k < 256$）：$u_k = \frac{k + 0.5}{256}$，$v_k = -v_{\max} + 2 v_{\max} u_k$（速度升序 $-v_{\max} \to +v_{\max}$）；
    - 反向半程（$256 \le k < 512$）：$u_k = \frac{(k - 256) + 0.5}{256}$，$v_k = +v_{\max} - 2 v_{\max} u_k$（速度降序 $+v_{\max} \to -v_{\max}$）。
- **非均匀驻留与几何基线权重 $w_k$**（满足 $\frac{1}{512}\sum_{k=0}^{511} w_k = 1$）：
  - 令 $x_k = 2 u_k - 1 \in (-1, 1)$：
    - 单程（`drive_mode == 0`）：$w_{\text{raw}}(k) = 1 + 0.08\, x_k^2$（两端换向区有效驻留略高，边缘较中心高约 `8.0%`）；
    - 往返（`drive_mode == 1`）：
      - 正向半程（$k < 256$）：$w_{\text{raw}}(k) = 1 + 0.08\, x_k^2 + 0.04\,(1 - x_k^2)$（换向驻留叠加源向探测器靠近时的抛物线立体角增益）；
      - 反向半程（$k \ge 256$）：$w_{\text{raw}}(k) = 1 + 0.08\, x_k^2 - 0.04\,(1 - x_k^2)$（反向时源位移立体角符号相反，呈现相反弯曲的基线）；
  - 归一化：$w_k = 512\, w_{\text{raw}}(k) / \sum_{m=0}^{511} w_{\text{raw}}(m)$。
- **洛伦兹共振透射函数**（相对室温 $\alpha\text{-Fe}$ 零速基准）：
  $$T_{\text{res}}(v) = 1 - \sum_{j} \frac{d_j \, (\Gamma_j / 2)^2}{(v - v_j)^2 + (\Gamma_j / 2)^2}$$
  各吸收体固定教学参数（参考 [MIT 穆斯堡尔实验讲义](https://web.mit.edu/shawest/Public/jlab/Mossbauer/labguide.pdf)与文献典型室温值）：
  1. **空吸收体（`absorber == 0`）**：无共振谷，$T_{\text{nonres}} = 1.00$；
  2. **$\alpha\text{-Fe}$ 金属铁箔（`absorber == 1`）**：$T_{\text{nonres}} = 0.88$，$\Delta_g = 3.916\text{ mm/s}$，$\Delta_e = 2.236\text{ mm/s}$（$\mu_e/\mu_g = -3\Delta_e/\Delta_g = -1.7130$，$B_{\text{hf}} = 33.0\text{ T}$），6 线位 `-5.312, -3.076, -0.840, +0.840, +3.076, +5.312 mm/s`，深度 `0.18, 0.12, 0.06, 0.06, 0.12, 0.18`（3:2:1:1:2:3），线宽 $\Gamma = 0.28\text{ mm/s}$；
  3. **310 不锈钢箔（`absorber == 2`）**：$T_{\text{nonres}} = 0.88$，单线 $v_1 = -0.090\text{ mm/s}$，深度 `0.20`，$\Gamma = 0.34\text{ mm/s}$；
  4. **亚硝基铁氰化钠 SNP（`absorber == 3`）**：$T_{\text{nonres}} = 0.90$，同质异能移 $\delta = -0.257\text{ mm/s}$，四极分裂 $\Delta E_Q = 1.705\text{ mm/s}$，双峰 `-1.1095, +0.5955 mm/s`，深度各 `0.15`，$\Gamma = 0.28\text{ mm/s}$；
  5. **$\alpha\text{-Fe}_2\text{O}_3$ 赤铁矿（`absorber == 4`）**：$T_{\text{nonres}} = 0.86$，$B_{\text{hf}} = 51.7\text{ T}$（$\Delta_g = 6.1351\text{ mm/s}$，$\Delta_e = 3.5031\text{ mm/s}$），$\delta = +0.370\text{ mm/s}$，一阶四极位移 $\varepsilon = -0.100\text{ mm/s}$，6 线位 `-8.052, -4.349, -0.846, +1.786, +5.289, +8.592 mm/s`，深度 `0.16, 0.11, 0.055, 0.055, 0.11, 0.16`，$\Gamma = 0.30\text{ mm/s}$。
- **计数率与泊松抽样**：
  - 无源环境本底总率 $R_{\text{bg}} = 102.4\text{ s}^{-1}$（每道均一 `0.20 s⁻¹`，不依赖 $w_k$）；
  - 装入 $^{57}\text{Co}$(Rh) 源（`source_mode == 1`）时，无吸收总透射基线率 $R_0 = 25600.0\text{ s}^{-1}$（平均每道 `50.0 s⁻¹`，60 s 平均每道 `3000` 计数，相对统计涨落约 `1.8%`）；
  - 第 $k$ 道期望计数率：
    $$\lambda_k = \frac{R_{\text{bg}}}{512} + \mathbf{1}_{\text{source\_mode}=1}\cdot \frac{R_0}{512}\, w_k\, T_{\text{nonres}}\, T_{\text{res}}(v_k)$$
  - 每次 `measure(settings, start, end, rng)` 对每道独立调用 `poisson(lambda_k * (end - start), rng)`。

### 理论预期核对表

#### 表 1：单程等加速度下 $\alpha\text{-Fe}$ 六线理论道位（$N = 512$）

| $v_{\max}$ / (mm/s) | 线 1 (`-5.312`) | 线 2 (`-3.076`) | 线 3 (`-0.840`) | 线 4 (`+0.840`) | 线 5 (`+3.076`) | 线 6 (`+5.312`) | 窗口内可见线数 |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 4.0 | 超界 | 58.64 | 201.74 | 309.26 | 452.36 | 超界 | 4 |
| 8.0 | 85.52 | 157.07 | 228.62 | 282.38 | 353.93 | 425.48 | 6 |
| 10.0 | 119.51 | 176.75 | 234.00 | 277.00 | 334.25 | 391.49 | 6 |
| 12.0 | 142.18 | 189.88 | 237.58 | 273.42 | 321.12 | 368.82 | 6 |

#### 表 2：四种共振吸收体特征参数汇总（相对室温 $\alpha\text{-Fe}$）

| 吸收体 | 谱线结构 | 线位 / (mm/s) | $\delta$ / (mm/s) | $\Delta E_Q$ 或 $4\varepsilon$ / (mm/s) | $B_{\text{hf}}$ / T |
|---|---|---|---:|---:|---:|
| $\alpha\text{-Fe}$ | 6 线 | `-5.312, -3.076, -0.840, +0.840, +3.076, +5.312` | 0.000 | 0.000 | 33.0 |
| 310 不锈钢 | 单线 | `-0.090` | -0.090 | 0.000 | 0.0 |
| SNP | 2 线 | `-1.1095, +0.5955` | -0.257 | 1.705 | 0.0 |
| $\alpha\text{-Fe}_2\text{O}_3$ | 6 线 | `-8.052, -4.349, -0.846, +1.786, +5.289, +8.592` | +0.370 | -0.400（$\varepsilon=-0.100$） | 51.7 |

#### 表 3：非均匀驻留基线权重 $w_k$ 关键道位

| 扫描模式 | `ch 0` | `ch 128` | `ch 255` | `ch 384` | `min(w)` | `max(w)` |
|---|---:|---:|---:|---:|---:|---:|
| 单程（`drive_mode = 0`） | 1.0516 | 0.9934 | 0.9740 | 0.9937 | 0.9740 | 1.0516 |
| 往返（`drive_mode = 1`） | 1.0516 | 1.0130 | 1.0516 | 0.9351 | 0.9351 | 1.0516 |

### 模型边界与未建模项

- **未建模项**：不模拟厚吸收体透射积分导致的饱和线宽展宽、有限立体角余弦多普勒展宽、多普勒驱动非线性畸变、非 14.4 keV 杂散本底的独立单道甄别漂移与探测器死时间。
- **前端界面与装置呈现约定**：
  - `frontend/src/SpectrumPanel.vue` 的 `quantityLabel` 新增 `'velocity': '速度'` 本地化映射（同步更新 `tests/test_native_units_browser.py` 的中文标签断言，同时保留自定义外部物理量透传）。
  - 复用直线台（`linear-bench`）侧视零件切图（`part-source-side` / `part-source-empty-side`、`part-holder-side`、`part-detector-side`、`rig-mca.webp`），并在源座下方叠加简洁的 SVG 轴向驱动滑轨/往复指示箭头（装源且开启动画时沿光轴做轻幅往复位移示意）；吸收体支架槽按不同铁基样品（α-Fe 深钢灰、SS-310 亮银灰、SNP 暗琥珀红、α-Fe₂O₃ 铁锈红）呈现材质色块。`particle_flow` 仅返回公开工况（`kind="mossbauer"`, `path`, `absorber`, `velocity_max_mm_s`, `drive_mode`），不泄露任何内部线位、深度或基线权重常数。

## 打包样本与验收标准

- **课程样本**：`packaging/samples/MOSS.nuclemu`（`packaging/samples/recipes.json` 注册 `mossbauer`，固定种子 `187`，包含 10 s `8.0 mm/s` 单程 α-Fe 透射谱与 `mm/s` 两点条件速度刻度，兼容三平台 `verify.py` / `smoke.ps1` 共享验收）。
- **课程封面**：`nuclemu/static/cover-mossbauer-spectroscopy.webp`（960 × 600 无损不透明 RGB WebP，由常驻 `main` 绘图代理交付并经独立审图）。
- **文档与测试**：完整三层文档（`docs/student/mossbauer.md`、`docs/teacher/mossbauer.md`、`docs/technical/mossbauer.md`）、全部联动索引与阅读器接入、单测覆盖条件刻度失效、往返方向与非均匀驻留归一、固定种子 CLI 拟合与 CSV/JSON 往返、Edge 1366×768 端到端回归。
