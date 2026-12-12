# 卢瑟福散射 · 技术参考

[学生正文](../student/rutherford.md) · [教师用书](../teacher/rutherford.md) · [本册目录](README.md)

## 模型、常数与适用域

课程标识为 `rutherford`，文件短码为 `RUTH`，界面名称为“卢瑟福散射”。物理模型采用真空固定靶、无反冲、单次库仑散射近似，叠加探测器有限圆孔接收角二维数值平均与真空室低本底泊松抽样。

### 物理常数与薄靶参数

- 入射粒子（²⁴¹Am 准直 α 束）：主线动能 `E_α = 5.486 MeV`，电荷数 `z = 2`（[NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)）。
- 基本常数（[NIST CODATA](https://physics.nist.gov/cuu/Constants/)）：`αħc = 1.4399645 MeV·fm`，`N_A = 6.02214076 × 10²³ mol⁻¹`。
- 薄靶厚度均取 `t = 1.0 µm = 1.0 × 10⁻⁴ cm`：
  - 金箔（Au，`target = 1`）：`Z_Au = 79`，`ρ = 19.32 g/cm³`，`M = 196.96657 g/mol`，原子面密度 `n_Au t = 5.907 × 10¹⁸ cm⁻²`；
  - 铝箔（Al，`target = 2`）：`Z_Al = 13`，`ρ = 2.70 g/cm³`，`M = 26.98154 g/mol`，原子面密度 `n_Al t = 6.026 × 10¹⁸ cm⁻²`。

### 微分截面与有限圆孔等立体角积分

点角度卢瑟福微分截面为：

```text
dσ_R / dΩ (θ) = [ z Z αħc / (4 E_α) ]² · sin⁻⁴(θ/2)
```

对金箔，前置因子 `[ z Z_Au αħc / (4 E_α) ]² = 1.0749 b/sr`（`1 b = 10⁻²⁴ cm² = 100 fm²`）。

可旋转硅探测器准直圆孔对靶心张角半宽 `α_a = 2.0°`，立体角：

```text
ΔΩ = 2π (1 − cos α_a) = 3.828 × 10⁻³ sr
```

开放标称散射角为 `θ₀ ∈ [10°, 45°]` 整数角，参数校验严格拒绝 `< 10°`（含 `0°`）、`> 45°` 或非整数输入。在圆孔接收立体角内，实际散射角 `θ` 满足球面余弦关系：

```text
cos θ = cos θ₀ cos ρ + sin θ₀ sin ρ cos φ    (ρ ∈ [0, α_a], φ ∈ [0, 2π))
```

孔径平均截面定义为：

```text
⟨dσ_R / dΩ⟩(θ₀) = (1 / ΔΩ) ∬_{ρ ≤ α_a} [dσ_R / dΩ (θ)] sin ρ dρ dφ
```

实现时对 `10°–45°` 全部 36 个整数角采用**等立体角（`cos ρ` 均匀划分，`nr = 20, nphi = 48`）**的确定性二维中点网格预计算缓存：令 `u = cos ρ` 在 `[cos α_a, 1]` 均匀取 `nr = 20` 个中点，`φ` 在 `[0, 2π)` 均匀取 `nphi = 48` 个中点，各格点等权平均。在最陡峭的 `10°` 处，该网格相对加密收敛值的偏差约 `3.08 × 10⁻⁶`（远优于 `10⁻⁴`），保证快速且精确复现。

### 有效束流、计数率与未建模项

- 有效准直入射束流 `I_0 = 5.0 × 10⁶ s⁻¹`（已将固定灵敏探测效率归入有效束流，不再另乘效率）。
- 仅当 `source_present == 1` 且 `target in (1, 2)` 时产生散射净率：

```text
R_scat(θ₀) = I_0 · (n_t t) · ΔΩ · ⟨dσ_R / dΩ⟩(θ₀)
```

- 真空室硅探测器本底率 `R_bg = 0.2 s⁻¹`（空源座 `source_present = 0` 或无靶 `target = 0` 工况均为 `0.2 s⁻¹`）。关闭探测输出由公共层给零输入，本底不因撤源或撤靶而消失。
- 总期望率 `R = R_bg + R_scat`，在每个有效曝光区间 `[t_1, t_2)` 上按 `Poisson(R · (t_2 − t_1))` 独立抽样。

下表为 `nr = 20, nphi = 48` 等立体角中点网格算得的理论核对值（Au/Al 期望净率比约为 `36.20`）：

| 散射角 / ° | 点角度 sin⁻⁴(θ/2) | 圆孔平均 sin⁻⁴(θ/2) | 有限角偏离比 | Au 净率 / s⁻¹ | Al 净率 / s⁻¹ |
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

明确**不模拟**：箔内能损与多次小角散射（Molière 展宽）、大角度核反冲修正（对 Al 在 `10°–20°` 区间质心/实验室修正 `< 2%`）、原子电子屏蔽、探测器死时间及 `0°` 直射束剖面扫描。详见[模型参考](model-reference.md#rutherford)。

## 部件、设备绑定与冻结输出定义

| 部件 ID | 类型 | 显示名 | 绑定参数 / 输出 / 设备 | 复用插图 |
|---|---|---|---|---|
| `source` | `source` | 准直 α 源座 | `source_present`（`0`: 空源座，`1`: Am-241 准直 α 源；默认 `0`） | `source` |
| `target` | `sample` | 散射靶架 | `target`（`0`: 无靶，`1`: 金箔 (Au, 1.0 µm)，`2`: 铝箔 (Al, 1.0 µm)；默认 `0`） | `foil` |
| `detector` | `detector` | 可旋转硅探测器 | `scattering_angle_deg`（`10`–`45`°，整数，默认 `15`°）；`output="rutherford_detector"` | `silicon` |
| `counter` | `instrument` | 散射计数器 | `device="counter"`（`kind="counter"`, `channels=1`, `background_conditions={"source_present": 0}`, `input="rutherford_detector"`） | `counter` |

连接关系：`source -> target`（`particle`，“准直 α 粒子束”）、`target -> detector`（`particle`，“散射 α 粒子”）、`detector -> counter`（`signal`，“计数脉冲”）。

`SignalOutput` 定义（**冻结后严禁随意更改 `response` 字符串**，以保证 `.nuclemu` 存档响应版本识别兼容，且严禁在公开 `response` 中泄露 `I_0` 或具体本底率等隐藏常数）：

- `id = "rutherford_detector"`，`label = "可旋转硅探测器脉冲输出"`，`channels = 1`
- 冻结 `response` 精确字符串：
  `"5.486 MeV 准直 α 束薄靶单次卢瑟福散射有效模型（v1）；采用 2.0° 圆孔等立体角有限接收角积分（有效角区 10°–45°）与含低本底泊松取样，不模拟多次散射与死时间。"`

装置元数据 `particle_flow(settings)` 仅提供确定性的散射角、靶材与定性状态展示信息，不消耗 RNG，且前端状态不得暴露隐藏束流 `I_0` 或具体本底率。

## 原始数据、换角分段与文件边界

- **单窗计数器模式**：复用现有 `CounterPanel` 单设备模式，支持手动、定时与定计数采集（定计数在完整统计窗末判定并保留完整末窗）。沿用 `beta` 与 `counting` 约定：**GUI 不额外挂载 `CounterAnalysis`**，由学生导出原始整数计数与实际曝光在本地扣本底；CLI 通过 `--background <段号>` 由调用者显式指定作为本底参考的测量段计算净率（不依赖 `background_conditions` 自动校验），而设备声明的 `background_conditions={"source_present": 0}` 用于快照元数据标记 `background_eligible`。
- **运行中换角与跨工况窗**：推荐流程为每角采集完先暂停保存并清空再换角。若在采集中途更改 `scattering_angle_deg`（或切换 `target` / `source_present`），底层按生效时刻切分 `segments` 与 `InstrumentWindow.parts`，但跨越变更时刻的统计窗会混合前后工况；分析与复验须按工况一致的完整窗筛选。
- **存档与导出**：整场存档 `.nuclemu` 为包含 SQLite 数据库（`experiment.sqlite3`）的 ZIP 归档，默认下载文件名前缀为 `RUTH_` 加保存时间戳；单项记录支持 CSV 与 JSON 导出、导入缓存与仪器载入续采。详见[文件交换](exchange.md)与[公共采集语义](measurement-workflow.md)。

## 复验入口

### 固定种子 CLI 实跑复验

以下命令在当前仓库根目录使用固定种子 `seed = 42` 依次采集空源本底（100 s）、有源无靶核对（60 s）、金箔 10°/15°/20°/30°/45° 五个典型散射角及铝箔 15° 对照测点，并以第 1 段空源记录作为独立本底计算净计数率与泊松标准不确定度：

```sh
python -B -m nuclemu run rutherford --seed 42 --device counter --enable-output rutherford_detector \
  --step 100,source_present=0,target=0 \
  --step 60,source_present=1,target=0,scattering_angle_deg=15 \
  --step 10,source_present=1,target=1,scattering_angle_deg=10 \
  --step 15,source_present=1,target=1,scattering_angle_deg=15 \
  --step 20,source_present=1,target=1,scattering_angle_deg=20 \
  --step 60,source_present=1,target=1,scattering_angle_deg=30 \
  --step 100,source_present=1,target=1,scattering_angle_deg=45 \
  --step 60,source_present=1,target=2,scattering_angle_deg=15 \
  --background 1
```

对应 `seed = 42` 的实跑确定性示范表如下（本底段 100 s 测得 `20` 次，`0.200000 s⁻¹`；15° 处实测 Au/Al 净率比为 `427.000000 / 11.716667 = 36.44`，与理论比值 `36.20` 在统计误差内一致；有源无靶段实测净率 `-0.033333 ± 0.069121 s⁻¹`，在统计涨落内与零一致且保留负值）：

| 段号 | 工况 | 散射角 / ° | 实际曝光 / s | 整数计数 | 总计数率 / s⁻¹ | 净计数率 / s⁻¹ | 近似 u / s⁻¹ |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | 空源 / 无靶（本底） | 15 | 100 | 20 | 0.200000 | — | — |
| 2 | 有源 / 无靶 | 15 | 60 | 10 | 0.166667 | -0.033333 | 0.069121 |
| 3 | 有源 / Au 1.0 µm | 10 | 10 | 22786 | 2278.600000 | 2278.400000 | 15.095099 |
| 4 | 有源 / Au 1.0 µm | 15 | 15 | 6408 | 427.200000 | 427.000000 | 5.336853 |
| 5 | 有源 / Au 1.0 µm | 20 | 20 | 2684 | 134.200000 | 134.000000 | 2.590753 |
| 6 | 有源 / Au 1.0 µm | 30 | 60 | 1728 | 28.800000 | 28.600000 | 0.694262 |
| 7 | 有源 / Au 1.0 µm | 45 | 100 | 582 | 5.820000 | 5.620000 | 0.245357 |
| 8 | 有源 / Al 1.0 µm | 15 | 60 | 715 | 11.916667 | 11.716667 | 0.447896 |

### `.nuclemu` 存档与 JSON/CSV 往返复验

下面脚本使用同一时间线与 `seed = 42` 驱动 `Session`，逐段保存单窗快照、打包写出 `.nuclemu` 存档并重新读回，再逐项导出 JSON 与 CSV 核对一致（与上表实跑整数计数完全一致）：

```python
import pathlib, tempfile
from nuclemu.catalog import discover
from nuclemu.core import Session
from nuclemu.exchange import (
    capture_session, save_package, load_package,
    native_snapshot_id, export_item, load_item,
)
from nuclemu.results import net_count_rate

s = Session(discover()["rutherford"], seed=42)
s.set_output("rutherford_detector", True)
steps = [
    ("本底", 100, {"source_present": 0, "target": 0, "scattering_angle_deg": 15}),
    ("有源无靶", 60, {"source_present": 1, "target": 0, "scattering_angle_deg": 15}),
    ("Au-10°", 10, {"source_present": 1, "target": 1, "scattering_angle_deg": 10}),
    ("Au-15°", 15, {"source_present": 1, "target": 1, "scattering_angle_deg": 15}),
    ("Au-20°", 20, {"source_present": 1, "target": 1, "scattering_angle_deg": 20}),
    ("Au-30°", 60, {"source_present": 1, "target": 1, "scattering_angle_deg": 30}),
    ("Au-45°", 100, {"source_present": 1, "target": 1, "scattering_angle_deg": 45}),
    ("Al-15°", 60, {"source_present": 1, "target": 2, "scattering_angle_deg": 15}),
]
snaps = []
for idx, (label, dur, cfg) in enumerate(steps):
    if idx > 0:
        req = s.begin_clear("counter")
        s.finish_clear("counter", req.token, "discard")
    s.configure(cfg)
    s.start(device="counter", duration_s=dur, window_s=dur)
    s.advance(dur)
    snaps.append((label, s.snapshot("counter")))

doc = capture_session(s)
with tempfile.TemporaryDirectory() as td:
    pkg = pathlib.Path(td) / "rutherford-example.nuclemu"
    save_package(pkg, doc)
    loaded = load_package(pkg)
    assert loaded == doc
    for _, snap in snaps:
        item_id = native_snapshot_id(doc, snap)
        for fmt in ("json", "csv"):
            bundle = load_item(export_item(loaded, item_id, fmt))
            expected_item = next(i for i in loaded["items"] if i["id"] == item_id)
            assert bundle["items"] == [expected_item]

bg = snaps[0][1]
for label, snap in snaps[1:]:
    net, unc = net_count_rate(snap.counts[0], snap.exposure_s, bg.counts[0], bg.exposure_s)
    print(f"{label}: N={snap.counts[0]}, t={snap.exposure_s}, net={net:.6f}, u={unc:.6f}")
```

专项测试入口（覆盖物理模型、存档与浏览器工作台）：

```sh
python -B -m pytest -q tests/test_rutherford.py tests/test_rutherford_browser.py
```

文件与命令行复验不代替浏览器工作台按钮、弹窗与布局验收。

## 公开参考

- [MIT 8.13/8.14 Junior Lab — Rutherford Scattering](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/pages/experiments/rutherford-scattering/)
- [NIST CODATA Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/)
- [NNDC NuDat 3](https://www.nndc.bnl.gov/nudat3/)
