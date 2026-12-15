# 命令行实验

在仓库根目录执行 `python -m nuclemu`。安装项目后，`nuclemu` console script 调用相同的 `nuclemu.cli:main`。以下命令适用于 PowerShell；时间单位统一为秒，采集按模拟物理时间立即完成，无需等待同样长的墙钟时间。

Windows 目录包的终端命令使用 `nuclemu.exe`，例如 `.\nuclemu.exe serve --no-gui`；双击独立的 `Nuclemu-Desktop.exe` 打开桌面启动器。安装 Python 包后，`nuclemu-desktop` 提供同一桌面入口。两种桌面入口与 `serve --gui` 共用启动器设置。

```powershell
python -m nuclemu --help
python -m nuclemu list
python -m nuclemu list alpha
python -m nuclemu validate
python -m nuclemu gui
python -m nuclemu serve --gui
python -m nuclemu serve --gui --new-instance
python -m nuclemu serve --no-gui
```

`list` 给出实验 ID、测量问题、操作指引、参数定义和设备 `kind:id`、道数。目录中的谱仪定义提供物理轴的量和单位。装置部件列出用途、参数和设备绑定，连接区分粒子路径 `particle` 与电信号 `signal`。α 能损与 β 吸收用单片规格 `foil_spec_um` 和片数 `foil_count` 设置箔架，总厚度为两者乘积。仪器输入绑定探测输出，`--device` 使用读出仪器的实例 ID。`list alpha` 只显示该实验的详情。

`list` 与浏览器目录共用 `catalog.describe(experiment)`，查看资料不建立 Session、不采样。没有显式装置定义的本地模块仍可加载：目录用设备生成仪器部件，并将参数集中列在控制部件中。`validate` 加载并检查实验定义，不运行物理测量。

`gui` 惰性调用 `launch(paths=...)`，默认启动本机 Web 服务并打开默认浏览器中的实验工作台，不读取桌面启动器设置。额外模块目录照常传给工作台；停止服务使用启动命令所在终端的 `Ctrl+C`。`list`、`validate` 和 `run` 不启动 Web 服务或浏览器，不需要图形窗口。

`serve` 必须明确选择 `--gui` 或 `--no-gui`，漏选或同时使用两项会在启动前报用法错误。`serve --gui` 调用桌面服务窗口；窗口不可用时，终端报告原因并提示改用 `serve --no-gui`。`serve --no-gui` 在当前终端前台运行，使用自动端口，就绪后打印实际回环 URL，不初始化 Tk、不自动打开浏览器，也不读取任何桌面启动器设置。复制 URL 到浏览器即可进入工作台。终端 `Ctrl+C` 停止服务并释放端口，**不会代为保存实验**，应先在工作台缓存并下载需要带走的数据。启动失败写标准错误并返回非零状态。

普通 `serve --gui` 在课程目录、拟用端口和工作库存储配置相同时唤回已有桌面窗口，不另起服务或重复自动打开浏览器。`serve --gui --new-instance` 则在已有工作台时仍提供“打开已有工作台”“启动并列服务”选择，不直接绕过确认新开；课程或其他启动配置不同、只有终端服务在运行时，也提供同一选择。成功打开旧服务实际地址后，本次新启动结束，旧实验保留；选择并列则建立独立服务，仅在可识别的旧 Nuclemu 占用拟用端口时改用可用端口。未知程序占用固定端口时明确报错。不同配置遇旧工作台尚在启动、没有实际地址时，提示稍后重试。

`--new-instance` 仅用于 `serve --gui`，与 `--no-gui` 同用会报用法错误。终端前台模式与原有 `gui` 命令保持非交互，不弹旧／新选择或静默复用桌面服务；其中 `gui` 仍按原有行为打开浏览器。启动冲突直接报错，不在终端等候图形选择。

桌面启动器关闭活动实验时提供“保存并关闭”“放弃并关闭”“取消”。保存使用系统文件选择窗口，写盘成功后才关闭服务。取消选址可重试或取消关闭，写盘失败保留原文件和本场实验。例如 3 s 保存快照后继续采到 5 s，再保存并关闭，文件中的测量仍为 3 s。需要 5 s 的读数时，应取消关闭、回仪器保存后再关闭。可用 `nuclemu files inspect FILE.nuclemu` 检查保存的文件。浏览器内的退出确认已改变或换场时，过期的原生确认不能覆盖目标文件或关闭新场次。

macOS 应用菜单、Dock 和常规退出快捷键也进入上述关闭确认；确认或文件选择器已打开时再次退出，沿用本次确认，不直接结束活动实验。

桌面启动器将偏好保存在当前用户的 `~/.nuclemu/launcher.json`。`port` 为 `0` 表示自动分配，也可指定 `1–65535` 的整数。`open_browser` 默认 `false`，开启后新启动的桌面服务首次就绪时自动打开浏览器。文件不存在时使用默认值，不创建设置文件。文件无效或无法读取时显示原因，可在设置窗口填写有效值并明确保存以恢复。保存采用相邻临时文件替换，失败保留原文件并报告错误。保存不改变当前服务、实验或实际链接。新端口供下一次启动尝试使用，启动失败后可以修改设置并重试。设置不进入实验文件。

## 检查更新

在支持更新的版本中，启动器的“检查更新”按钮可手动查看当前和最新版本。独立桌面入口的“启动时检查更新”（`check_updates`）默认关闭。开启后在服务就绪时后台检查，尝试时间写入 `last_update_check_utc`（Unix 秒）。24 小时内不再自动检查。发现新版只改变按钮文字，断网或限流不弹窗。设置环境变量 `NUCLEMU_DISABLE_UPDATE_CHECK=1` 可禁用自动检查。所有 CLI 入口（包括 `serve --gui`）均不自动检查。

```powershell
python -m nuclemu update --check --json
python -m nuclemu update --check --prerelease
python -m nuclemu update --check-tls --json
.\nuclemu.exe update --download --dir .\downloads
```

`update` 默认只检查稳定版。`--prerelease` 包含预发布。`--check-tls` 仅检查本地证书加载。`--download` 在指定目录或 `~/.nuclemu/updates` 的新子目录中保存校验通过的包，输出完整路径，不运行安装器。源码、pip 和可编辑安装仅提供升级指引。检查或下载成功返回 0，失败返回 1（含无更高版本可下载），参数错误返回 2。`--json` 输出单个对象，版本检查可读取 `current`、`latest`、`update_available`、`target`、`asset`、`release_url` 和 `guidance`，下载成功另有 `path` 与 `sha256`，操作失败含 `error`。

默认连接 GitHub Releases。环境变量 `NUCLEMU_UPDATE_FEED` 可以指定提供相同 JSON 格式的 HTTPS 发布列表或单条发布记录。只使用可信来源，镜像同时提供安装包和校验清单。Linux 联网检查需要系统 CA 证书，Debian 可使用 `ca-certificates`。平台选择和安装行为见[更新设计](../design/auto-update.md)。

## 外部课程目录

额外实验目录通过重复 `--path DIRECTORY` 指定，可放在子命令前或后。目录内非下划线开头的 `.py` 文件须导出公共 `Experiment` 类型的 `EXPERIMENT`。模块会执行 Python 代码，只加载自己信任的目录。重复实验 ID、无效定义及目录不存在均报错。

仓库中的[混合仪器示例](../../examples/mixed/beam_profile.py)用同一列校准脉冲驱动位置谱仪和监视计数器。两个输出共用开关，两台仪器可分别开门。可在仓库根目录运行以下命令。

```sh
python -m nuclemu --path examples/mixed list profile-lab
python -m nuclemu --path examples/mixed calibrate profile-lab --device profile --points 0 -100 100 100 --output position.json
python -m nuclemu --path examples/mixed run profile-lab --set offset=-10 --enable-output monitor --duration 2 --calibration position.json --package both.nuclemu
python -m nuclemu --path examples/mixed gui
```

从工作台载入 `both.nuclemu`，可分别查看位置谱、计数和位移刻度。整场文件保留测量数据，重新打开时仍需本地课程目录。用 `--device profile --roi 0:100` 限定单台谱仪，可在 `run` 输出中读取重心对应的位移（µm）。示例使用确定性脉冲，适合检查门和接线，不能用它验证随机计数分布。

```powershell
python -m nuclemu list --path D:\MyLabs
python -m nuclemu gui --path D:\MyLabs
python -m nuclemu --path D:\MyLabs serve --no-gui --path D:\OtherLabs
```

## 设置和多段采集

`run EXPERIMENT --duration SECONDS` 打开一次定时采集门。`--set KEY=VALUE` 可重复，使用 `list` 显示的参数单位，不接受带单位的数值字符串。`--seed` 默认为 0。

重复 `--step "SECONDS,KEY=VALUE,..."` 可在同一 Session 中连续采集多个工况，与 `--duration` 二选一。每个 step 是独立测点：前一步定时结束后，入口清空目标仪器，再设置参数并开启新轮；此前各点仍保留在本次命令的测量产品中。未指定的参数沿用上一段，第一段沿用实验默认值和 `--set` 的初值。即使相邻两段设置相同，也保留两次独立采集。普通 `Session.stop(device=...)` 暂停后再 `start(device=...)` 继续的是同一轮，本身不清空；CLI 多 step 不表示这种续采。当前没有计数限停或脚本内手动停门。

默认摘要显示每段起止时间、曝光、设置、各设备累计计数和计数率。`--device KIND:ID` 选择设备；也可用精确实例 ID 或唯一 kind。实例 ID 优先于其他设备的同名 kind；多个同类设备用 `kind:id` 区分。

```powershell
python -m nuclemu run beta --set source_present=1 --duration 2.5 --set foil_spec_um=100 --set foil_count=4 --seed 42 --device counter:counter --enable-output beta_detector
python -m nuclemu run beta --step 1 --step 1 --device counter:counter --enable-output beta_detector
```

### 具名探测输出与独立采集门

探测输出和读出仪器分别控制。`list` 显示输出 ID、计数和时间单位，以及仪器的 `input` 绑定。`--enable-output ID` 可重复，在第一段采集前开启指定输出，并在各段间保持开启。未列出的输出保持关闭。探测输出关闭时仍可开门，得到有实际曝光的零计数，摘要显示 `off (zero input)`。

`--device` 同时选择实际开门、摘要和导出的仪器；未指定时所有仪器开相同的定时门。各段只显示实际取得的设备读数。`--background` 要先用 `--device` 定位一台仪器，段编号按该仪器本次调用的采集顺序从 1 开始。

```powershell
python -m nuclemu list split-signal --path examples/courses
python -m nuclemu run split-signal --path examples/courses --seed 187 --device counter:a --enable-output detector --duration 10
python -m nuclemu run split-signal --path examples/courses --seed 187 --duration 1
```

第二条对 A 实际开门 10 s，探测器全程开启；第三条探测器保持关闭，A/B 均有 1 s 曝光和零计数。CLI 当前只提供整次调用的初始输出开关及逐段参数设置，不提供中途切换输出或不同仪器的复杂开关脚本。核对第 3–7 s 关闭探测器的双仪器时间线可运行 `python -m examples.split_signal`，或直接使用公共 `Session.set_output()`、`start(..., device=...)`、`stop(device=...)`。两端比较必须使用同一完整物理操作时间线。

## β 本底与样品

下面在同一 Session 中先采 1.25 s 本底，再采 4 片铝箔的 2.5 s 有源计数。`--background 1` 用第 1 个独立测点对其余段的计数器计算净率及独立泊松标准不确定度；编号从 1 开始，各段分别使用实际曝光，允许负净率。

```powershell
python -m nuclemu run beta --seed 42 --device counter:counter --enable-output beta_detector --set foil_spec_um=100 --step "1.25,source_present=0" --step "2.5,source_present=1,foil_count=4" --background 1 --output beta.json --output beta.csv
```

当前独立重复观测模型和种子下，上述命令的两段计数为 61、3774，净率约为 `1460.8 +/- 25.3551 1/s`。短曝光用于重现验收。课程建议先测 30 s 本底，再对各厚度测 5 s 有源计数。同一本底用于多个样品时，净率之间存在共享本底引入的相关性。

## α 参考谱、加箔谱与刻度

```powershell
python -m nuclemu run alpha --set source_present=1 --seed 187 --device spectrum:mca --enable-output alpha_detector --step "2.25,foil_spec_um=1,foil_count=0" --step "1.25,foil_spec_um=1,foil_count=5" --roi 845:875 --output alpha.json --output alpha.csv
```

在种子 187、探测输出全程开启、两个独立轮次的上述操作下，两段分别累计 172、86 个计数，曝光分别为 2.25、1.25 s。`--roi FIRST:LAST` 使用含两端的道号，输出 ROI 总计数和计数加权峰心。空 ROI 无重心。有适用刻度时，额外显示 `coordinate=数值 单位`。该参数要求选择一台 spectrum 设备。一个 ROI 会用于所有段，因此分析能损时须在每段中跟随同一条谱线的位置。

例如先运行以上命令，再在 Python 中使用导出的参考谱测得两点刻度，并在加箔谱跟踪最低能谱线：

```python
import json
from nuclemu.results import Calibration, roi_centroid

with open("alpha.json", encoding="utf-8") as stream:
    product = json.load(stream)
reference, foil = [s["readings"]["mca"] for s in product["segments"]]
c1 = roi_centroid(reference, 845, 875)
c2 = roi_centroid(reference, 950, 985)
if c1 is None or c2 is None:
    raise ValueError("Reference peaks require more exposure")
calibration = Calibration("alpha", "mca", 1024, c1, 5.155, c2, 5.805, quantity="energy", unit="MeV")
calibration.save("alpha-calibration.json")
shifted = roi_centroid(foil, 700, 735)
if shifted is not None:
    print("Energy loss / MeV:", calibration.coordinate(c1) - calibration.coordinate(shifted))
```

载入刻度后可再次运行相同采集计划。相同种子和调用计划产生相同计数；加载刻度、显示摘要和导出不会消耗随机数。

```powershell
python -m nuclemu run alpha --set source_present=1 --seed 187 --step "2.25,foil_spec_um=1,foil_count=0" --step "1.25,foil_spec_um=1,foil_count=5" --enable-output alpha_detector --device spectrum:mca --roi 845:875 --calibration alpha-calibration.json --output alpha-calibrated.csv
```

也可直接用 `calibrate EXPERIMENT --device KIND:ID --points CHANNEL1 VALUE1 CHANNEL2 VALUE2 --output CALIBRATION.json` 写出刻度。用实测峰心填写两道号，依道号递增排列。物理值用设备原生单位，例如 α 谱仪用 MeV，自定义速度谱仪可用 mm/s 和负值。刻度可换算全道域内的道号，超出道域时报错。读入时按实验、设备、道数、物理轴与刻度条件核验。α 更改箔厚仍使用无箔参考谱建立的刻度。推荐选峰方法见 [α 实验](../student/alpha.md)。

## 产品与 GUI 对齐

`run --package FILE.nuclemu` 在每个完成的 step 明确缓存一份快照，并将这些测点、轮次及配置写为可携整场文件。它与 `--output` 的普通测量 CSV/JSON 可以同时使用，但目标文件必须不同；指定 `--background` 时也保存本底和样品的缓存 UUID 引用，重开后可用原始计数和实际曝光复算净率；载入的刻度也作为已保存项目带入包内，并关联到适用测量。整场文件是含版本清单和 SQLite 的 `.nuclemu` 压缩包，可离线复制到另一目录或电脑。

```powershell
python -m nuclemu run alpha --set source_present=1 --seed 187 --device mca --enable-output alpha_detector --step "2.25,foil_spec_um=1,foil_count=0" --step "1.25,foil_spec_um=1,foil_count=5" --package alpha.nuclemu
python -m nuclemu files inspect alpha.nuclemu
python -m nuclemu files export alpha.nuclemu --item ITEM_UUID --output reference.csv
python -m nuclemu files import alpha.nuclemu reference.csv --item ITEM_UUID --output alpha-with-reference.nuclemu
```

将 `ITEM_UUID` 换为 `files inspect` 输出中所选的项目 ID。导入为新项目分配 ID 并保留来源，相同标题可以并存。可重新导入的单项 CSV 首行带快照元数据，`run --output` 的分析 CSV 用 `format` 列标识 `nuclemu.analysis/1`。`nuclemu list` 与可交换文件中的 `response` 使用相同的 `sha256:` 版本标识。文件命令拒绝响应明文、缺失标识、早期版本及裸 SQLite。版本及 3 s/5 s 快照重开示例见[可携实验文件](../technical/exchange.md)。

计数器整机记录按整套读数导出。`files export` 或 `files batch-export` 可用任一成员 UUID，CSV、JSON 含同次保存的测量成员，批量 ZIP 按整机命名。导入时用 `files inspect` 的 `records` 中对应的首项 UUID。

`--output` 可重复，扩展名必须为 `.csv` 或 `.json`，目标父目录须已存在。输出与 `--calibration` 输入须是不同文件，即使使用相对路径或链接别名。默认导出所有设备，可用 `--device` 限定。测量 JSON 保留各段设置、整数计数、设备描述、种子和曝光边界。分析 CSV 每段每道一行，包含设置、曝光和计数。`quantity`、`unit` 列取谱仪物理轴，`coordinate` 填当前道的物理坐标，无适用刻度时留空。计数器的三列均留空。

CLI 与浏览器工作台共用 `discover(paths)`、`catalog.describe(experiment)`、`Experiment.parameters/devices`、`Session` 和 `MeasurementView(session).product()`。装置中看到的参数键对应 CLI 的 `--set` 或 `--step`，部件绑定的仪器实例对应 `--device KIND:ID`。对齐时使用相同实验、种子、设备实例、参数变化顺序及每次开关门时刻；界面刷新可以拆分 `advance()`，不改变采集窗。CLI 每个 step 对应工作台一次定时采集；工作台的刷新、ROI、刻度和导出同样只消费现有产品。以相同产品的整数计数和曝光比较，避免把随机读数与模型期望率直接当作相等性条件。

运行入口验收：

```powershell
python -B -m pytest tests -k cli
```

## 单轮调参与不同仪器窗长

新实验默认空源；有源采集须显式设置 `source_present=1` 并开启探测输出。`--window DEVICE=SECONDS` 可重复，为各仪器设置读数窗长。`--change "SECONDS,KEY=VALUE,..."` 的时刻从本轮开始计，必须严格位于 `--duration` 内；到时调用公共设置入口，采集门保持开启。相同时刻的参数写在同一个 change 中。它不与 `--step` 或 `--background` 混用。

`SECONDS` 可以写成无单位的小数。CLI 先按十进制时刻求差，再逐段推进至换工况时刻和定时终点。输入按 1 s 基准边界、换工况、定时到期及统计窗结束等时刻结算。累计可读曝光与计数可包含已结算的部分窗，最近完整统计窗的读数在该窗完成时更新。

```powershell
python -m nuclemu run beta --seed 42 --set source_present=1 --set foil_spec_um=100 --set foil_count=0 --enable-output beta_detector --window counter=1 --window counter_b=5 --duration 5 --change "2.5,foil_count=4" --package beta-windows.nuclemu
python -m nuclemu files inspect beta-windows.nuclemu
python -m nuclemu files export beta-windows.nuclemu --item ITEM_UUID --output counter-windows.csv
```

该轮 A 有五个 1 s 窗，B 有一个 5 s 窗。A、B 按同一平均响应分别取样，是同工况的两组虚拟重复观测。按上述命令读取本次实得计数与实际曝光，并核对 A 第三窗保留换箔前后各 0.5 s 的工况。单项 JSON 保留 `windows`。单项 CSV 每窗每道一行，`parts` 保存窗内工况与原始计数，首行元数据保留累计工况段。`run --output` 输出累计工况段，需要可重新载入的逐窗文件时使用 `--package` 后 `files export`。
