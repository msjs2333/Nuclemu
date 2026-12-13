# 实验框架与工作台设计

一次运行由实验定义创建独立会话。图形工作台与命令行向会话提交相同的装置操作并读取相同的结果。以 β 吸收为例，换一片箔会改变装置工况，模型据此给出下一段曝光的期望计数，计数器产生读数；界面、表格和导出器共享这次读数。

## 模块与状态

| 部件 | 职责与接口边界 |
|---|---|
| 物理基础库 | 定义时刻、时长、长度、能量、活度、计数率等量及其单位。常量、材料和响应表记录来源、版本与适用区间。材料定义可共享，每片箔的厚度和位置由实验实例持有。 |
| 实验定义与目录 | 独立模块声明标识、名称、装置组成、模型、参数范围、允许操作及输出。目录发现模块并检查依赖，GUI 和 CLI 共用同一份目录。 |
| 模型与仪器 | 模型读取装置工况、模拟区间和受控随机源。端口声明传递的量、单位、通道、时基，以及已计入的效率或展宽。仪器从可观测信号取得计数、道谱或时间差等结果。 |
| 会话与采集 | 会话持有时钟、装置实例、模型状态和随机源。采集器控制通道、采集窗与停止条件；本底和样品可以分别测量，并各自保存曝光。 |
| 工作台与文件输出 | 工作台根据设备类型选择面板，再绑定到当前会话的设备实例。写入器按产品和格式读取已经取得的结果。 |

## 时间与数值模型

**理想信号分接的内核测试。** 此处规定已知接线的测试用例。β 教学双窗另采用同工况分别取样的虚拟重复观测，按[课程操作验收](../release/workbench-acceptance.md)逐路核对，不属于此真实共享输入测试。 将一个理想探测器的输出无损分接到两台计数器，使用完全相同的采集窗，且两路均无独立丢失。两台计数器读取同一批脉冲，每个窗的计数应逐次相等。验收时逐窗比较两列整数；分别按同一平均率抽样只能复现各路的统计分布。

每场实验有一个实验室坐标时刻 `t_lab`，由会话内核推进。变速改变墙钟等待时间；模型可在同一物理区间内按窗积分、按道抽样或处理有时间关联的事件。世界暂停时状态冻结，关采集门只停止记录，已活化样品仍会衰变。

CLI 按十进制换工况时刻求相邻时刻之差，Web 按十进制墙钟时刻求差，再乘当前倍率。所得时长用于推进实验室时钟。时长须有限且非负，正值须能表示为非零有限的 binary64 秒数，加入当前时刻后也须得到可分辨的新时刻。曝光按开门区间累计，输入每次结算后更新累计可读曝光与计数，其中可包含当前统计窗已结算的部分。最近完整统计窗的读数在统计窗完成时更新。

### 图形和命令行的公共调用

两个入口由 `discover(paths)` 取得实验定义，再创建 `Session(experiment, seed)`。命令行可以一次推进整段曝光，图形端可以分多次推进。设置值、开始与停止操作都落在实验室时钟上。下面用 α 谱仪核对同轮暂停续采与清空后的新轮次：

```python
from nuclemu.catalog import discover
from nuclemu.core import Session
session = Session(discover()["alpha"], seed=187)
session.set("source_present", 1)
session.set_output("alpha_detector", True)
session.start(device="mca")
first_cycle = session.instrument("mca").cycle
session.advance(3)
session.stop(device="mca")
first = session.snapshot("mca")
session.advance(7)  # 探测器仍开启；暂停期间不增加谱仪曝光
session.start(device="mca")
assert session.instrument("mca").cycle == first_cycle + 1
session.advance(2)
session.stop(device="mca")
continued = session.snapshot("mca")
assert first.acquisition == continued.acquisition == 1
assert (first.exposure_s, continued.exposure_s) == (3, 5)
session.clear(device="mca")
session.start(device="mca")
assert session.instrument("mca").acquisition == 2
session.stop(device="mca")
session.set_output("alpha_detector", False)
```

`acquisition` 是设备的测量轮次，`cycle` 区分连续开门周期。同一轮次可包含多个门周期；暂停后继续沿用轮次和已有读数，每次实际重新开门递增 `cycle`，已在采集时重复开始不会另开周期。轮次曝光只累加开门区间，换箔等工况变更在同轮内分段。首次采集、清空后开始或重开文件后从零开始，才建立新轮次；显式载入测量数据的前缀续采规则见[文件交换](../technical/exchange.md)。[采集与轮次验收](../technical/measurement-workflow.md)

每个测量段保留起止时刻、工况、设备实例 ID 和整数读数。程序可用 `collect` 批量整理记录；持续更新的面板用 `MeasurementView.product()` 读取同样的结构。这个视图仅合并新封闭的测量窗，调用方按只读方式使用。选择仪器、改变横轴和导出都使用已有读数。谱的 `roi_centroid` 按所选道区（含两端）计算计数加权峰心，零计数区没有可报告的峰心。

若在模拟时刻 30 s 换片，先按原厚度结算此前的曝光，再让新厚度生效。跨工况的测量需注明变化或分段输出。同一探测器连续两个 5 s 窗获得 7 和 9 次计数，则覆盖这两个窗的总数为 16。增加一次图形刷新不消耗模型的随机数。固定模型版本、数值环境、种子与操作时刻后，GUI 与 CLI 应能复现同一科学读数。

**α、β 的定计数采集。** 仪器在每个完整统计窗结束时，先累计该窗全部读数和曝光，再检查本轮累计计数。首次达到或超过目标即暂停该仪器，保留完整末窗。例如目标 100 次，三个连续的 1 s 窗分别读出 42、47、18 次，应在第三窗末暂停，实得 107 次、曝光 3 s。

统计窗由仪器的仿真时间和窗长确定。一次 CLI 推进即使跨过多个窗，也须逐窗判断；一次 GUI 刷新也可落在窗内。验收时固定输入、操作时间线和仪器窗长，分别逐窗推进、一次推进 5 s、改变 GUI 刷新频率，三者均应在第 3 s 得到上述结果。未来若有仪器要求在第 N 个脉冲到达时精确停采，需单独声明该能力，并由带可观测到达时刻的事件输入支持。

## 接入一个实验

1. **装配。** 作者在实验模块里实例化源、样品和探测器，选择可复用模型或实现新模型。空间布置描述照射路径，信号连接描述仪器读到什么。
2. **声明。** 列出可调量、单位、有效范围、默认值和输出。模型注明覆盖的物理过程与已包含的响应。固定距离标定的经验计数模型不能支撑开放调距的实验，装配校验应指出冲突。
3. **运行。** 框架从定义创建会话，应用参数操作，推进物理时间，开始或停止采集。专用仪器可自行处理符合窗、驱动相位等内部状态，通过公开接口提供读数。
4. **验证。** 作者提供一组输入工况及期望的物理响应。将模块加入本地目录以后，两个入口都应能发现和运行它，无需改动内核或主菜单。作者文档需包括一个计数示例、一个关联谱示例及对应的错误诊断。

当前本地目录按单个 Python 文件加载实验定义。可从已安装的 Python 包导入共用模型，并以模块的 `__file__` 定位旁边的参考数据。目录本身不会加入 Python 的模块搜索路径；多文件课程库可安装为包，再由目录中的实验定义导入。

Web 目录读取 `Experiment` 的 `question` 和 `guide` 展示测量问题与步骤。部件可用 `Component.parameters` 绑定参数，用 `Component.output` 绑定信号输出，用 `Component.device` 或 `devices` 绑定读出仪器。`Connection` 描述照射路径（`particle`）、信号连线（`signal`）或自定义连接。允许只画部分装置，未分配的参数、开关和仪器仍有独立入口。省略装置图时，目录按信号输入生成接线。

`bindings.derive_bindings` 按部件声明顺序推导操作目标，再按定义顺序补齐余下的设备和输出。CLI、Web 及下载命名共用这套规则。Vue 从目录的 `bindings.instruments` 和 `bindings.switches` 读取结果。整场重开时依据本机注册的课程重新推导，文件不能指定动作目标。

- 单台仪器用设备 ID 切换和开关门。一个部件声明多台计数器时，按 `devices` 顺序形成一组计数窗，整组操作用绑定 ID。重复图示只产生一个操作目标，优先采用第一个成员尚未归组的完整计数组。
- 混合机箱和多台谱仪按设备分面板。每台保留自己的门、曝光和测量记录。部件的 `kind` 不决定仪器能力，设备的 `kind` 决定读出面板。自定义设备默认显示逐道计数。
- `frontend/src/adapters/coursePresentation.ts` 按课程 ID 注册专属插图和动画。学生资料与装置概览也按 ID 索引。没有专属资料时，工作台显示接线表和本地课程的文字说明，支持学生阅读器的 Markdown 子集。原始 HTML 作为文本显示。
- `particle_flow` 可包含内部模型数据，默认不向页面提供。课程作者用 `Experiment.public_flow_fields` 明确选出需要展示的几何量或装置状态，例如铝箔厚度。请勿列入待测量或理论计数率。

多页共用同一个现场。设置操作携带本页已见的值，只比较正在修改的字段。停止操作核对开门周期，保存、清空和载入确认各自核对令牌。退出弹窗绑定开始确认时的轮次，另一页取消后再发起退出时，旧弹窗不能下载或丢弃新一轮现场。

Web 每次刷新最多结算 10 000 个采样边界。还有到期边界或下一个统计窗已无法由物理时钟分辨时，工作台暂停在最后已结算时刻并提示原因。可调整统计窗、倍率或停止采集，再显式恢复仿真。暂停期间仍可下载整场文件或退出。普通 Python 和 CLI 推进不设这项刷新预算。

部件可用 `Component.illustration` 选择内置设备插图。源座、箔架、硅探头、β 探头、多道谱仪和计数器分别对应 `source`、`foil`、`silicon`、`beta-probe`、`mca` 和 `counter`。省略此项或使用未知图名时，界面以部件名称标记连接节点。仪器面板和测量始终由设备绑定决定。

例如，将下列内容保存为可信课程目录中的 `counter_lab.py`，使用 `python -m nuclemu gui --path 课程目录` 进入工作台，也可用 `python -m nuclemu run clock-pulses --path 课程目录 --duration 3 --enable-output pulses` 检查读数。

```python
from math import floor
from nuclemu.core import Component, Connection, Device, Experiment, Parameter, SignalOutput

def count_pulses(settings, start, end, rng):
    # 周期信号在整数秒发出一个脉冲，分窗计数之和等于整段计数。
    pulses = floor(end) - floor(start)
    return {"pulses": (pulses * settings["enabled"],)}

EXPERIMENT = Experiment(
    "clock-pulses", "周期脉冲计数", "改变采集时长并检查累计读数。",
    (Parameter("enabled", "发生器开关", "", 1, 0, 1, integer=True),),
    (Device("scaler", "counter", "脉冲计数器", input="pulses"),), count_pulses,
    outputs=(SignalOutput("pulses", "逻辑脉冲输出", response="One count per periodic pulse."),),
    question="每秒一个脉冲，3 秒内会记录多少个？",
    guide=("启用发生器和信号输出，定时采集 3 秒，读取计数器。",),
    components=(
        Component("generator", "source", "脉冲发生器", parameters=("enabled",), output="pulses"),
        Component("readout", "instrument", "数字计数器", device="scaler"),
    ),
    connections=(Connection("generator", "readout", "signal", "逻辑脉冲"),),
)
```

模型返回值以输出 ID 为键。目录加载时会报告未声明的参数、设备或连线端点，并给出模块位置。编辑装置显示文字和浏览资料都不创建会话或推进时钟。

### 具名探测输出与独立采集门

每个实验在 `Experiment.outputs` 中声明 `SignalOutput`，每台仪器用 `Device.input` 显式绑定输出 ID。输出声明道数、计数单位 `count`、时基 `s` 和已包含的响应说明 `response`。模型给出区间 `[start_s, end_s)` 的非负整数计数。仪器与输入的道数须一致。一个输出连接多台理想读出仪器时，框架只抽样一次，再分发同一组计数，不额外抽样或再乘效率。

响应说明属于内部课程定义。目录和交换文件用 [SHA-256 响应标识](../technical/exchange.md#公开响应标识)校验版本，保持课程原文以及公开的输入端口和轴声明。

若同一个物理探测开关控制多组模型输出，可用 `Component.outputs` 声明输出组。`output` 指定主 ID，省略时采用首个成员。`Session.set_output()` 接受组内任一 ID，一次结算后原子切换全组，并留一次设置历史。各输出仍分别抽样，多个设备绑定同一个输出时按上述共享计数规则处理。

可运行课程位于 `examples/courses/split_signal.py`，在仓库根目录执行 `python -m examples.split_signal`。其公共调用为：

```python
session = Session(discover(["examples/courses"])["split-signal"], seed=187)
session.set_output("detector", True)
session.start(10, device="a")
session.start(10, device="b")
session.advance(3)
session.set_output("detector", False)
session.advance(4)
session.set_output("detector", True)
session.advance(3)
session.set_output("detector", False)
assert session.time_s == 10
assert session.instrument("a").exposure_s == 10
```

初始探测输出和仪器门均关闭。`set_output` 只控制探测输出，`start` / `stop` 的 `device` 只控制指定仪器；省略 `device` 时作用于全部仪器，不改变探测开关。`running` 表示至少一台仪器在采集，`clock_running` 表示至少有探测输出或仪器需要时间。所有需求停止后 `advance` 保持原时刻；若最后一个定时门在一次大步推进中途结束，则停在到期点。探测器单独运行也推进时间，关闭的仪器不累计曝光；仪器开门而输入关闭时仍累计曝光和合法的零计数。

`instrument(id)` 返回不可变状态，含 `running`、该仪器的测量轮次 `acquisition`、当前开门周期 `cycle`、累计有效 `exposure_s` 和 `remaining_s`。`exposure_s` 包含尚未结算的曝光。`counts` 与 `readable_exposure_s` 成对表示已结算的累计读数与曝光。原有无参数的 `active_acquisition` 在所有活动门编号相同时返回该编号，否则返回 `None`；独立仪器的命令应使用 `instrument(id)`，并用 `cycle` 识别不同开门周期。

独立门的输入结算使用 1 s 基准区间，实际操作、定时到期和仪器窗结束也可划定结算边界。每台仪器的计数统计窗由自己的 `window_s` 决定，例如 β 的 A 为 1 s、B 为 5 s。刷新按既有边界推进。设置、探测开关和实际门变更先结清操作时刻前的区间，再应用操作。在上述理想分接测试中，两台同时开门的仪器逐窗读数相等，A 的两个连续 5 s 门的总数等于同期 B 的一个 10 s 门。相同种子和完整操作时间线在不同刷新、变速和推进批次下得到相同读数。区间模型不提供脉冲到达时刻，也不支持事后任意切开已累计的窗。

推进目标和到期边界在转换为同一个 binary64 秒值时属于同一物理时刻。调度在该时刻只采样一次，同时处理所有到期的输入区间、定时门和统计窗。不同浮点值对应不同物理时刻。定时门和统计窗仍按各自的十进制曝光目标结算。时钟持续运行时，后续推进仍从请求的十进制目标继续，避免重复刷新引入时间漂移。

这项复现约定要求物理操作时间线也相同。另一台仪器在窗内开关门会增加区间边界；统计率模型因此可能在相同种子下产生不同的具体样本，而其区间分布仍由模型规定。例如同为 B 采集 10 s，增加 A 在 2.4 s 关门的操作，B 的固定种子计数可改变。同一场中实际共用输入的仪器仍逐区间严格相等，前后区间的计数严格相加。此接口没有固定的潜在事件流；需要跨不同门操作保持同一条事件实现的课程，须另行提供相应的信号模型。

采集记录的 `readings` 仅包含当时开门的仪器。结果视图分别合并每台仪器连续、同工况、同轮次的窗，输出的每段曝光只属于其列出的仪器，导出时按设备筛选。`MeasurementView.changed_start_since(record_count)` 返回从客户端记录游标起最早受影响的段索引，能同时覆盖多个仪器的尾段更新。

整场统一由 `exchange.reopen_session(doc, experiment, *, seed=None)` 按已注册的课程定义验证并重开。实验文件只提供数据，课程代码来自已安装或信任的本地课程目录。单项记录的阅览、参考和续采各按[文件交换规则](../technical/exchange.md#逐窗数据与载入仪器)验证。

### 测量轮次、可读快照与局部清空

独立仪器的 `start(duration_s=None, *, device=None, count_limit=None, window_s=None)` 在第一次采集时建立轮次，普通 `stop(device=...)` 是手动暂停；再次 `start(device=...)` 沿用该轮读数、已用曝光及剩余目标，分配新的 `cycle`。定时目标表示本轮累计曝光，定计数目标是正整数，统计窗 `window_s` 默认 1 s 并按本轮有效曝光划分。改变显示刷新或一次推进的长度不改变窗末判停。`stop_reason` 区分 `manual`、`time_limit`、`count_limit` 和 `clearing`。

可用 `configure_acquisition(device, *, duration_s=..., count_limit=..., window_s=...)` 应用采集设置，设置本身不开门。省略的目标保持，`duration_s=None` 或 `count_limit=None` 取消相应限制，两者均为 `None` 表示普通采集。达到 1 s 目标后改为总目标 3 s，再点击继续，只多采 2 s，沿用同轮；达到计数目标后可提高目标或改普通模式再继续。原目标未改且已满足时保持暂停。改目标不改已有快照；运行中调整统计窗长时，本窗按原长度完成，下一窗采用新值，待生效值由 `next_window_s` 表示。要做独立重测才清空；CLI 的各独立 step 在下一次采集前清空上一轮。

新统计窗从实际生效点起必须产生一个可分辨的结束时刻。若新窗紧接当前窗，配置时以当前窗的到期点核验。分辨率不足时整次设置保持原状。后续推进若遇到不可分辨的统计窗，则在结算该窗前报错。

执行 `python -m examples.acquisition_rounds` 可核对以下流程：42、47、18 次的三个完整 1 s 窗，在目标 100 次时得到 107 次、3 s；每 0.1 s 一个确定性脉冲，手停 2.4 s 再续采 0.6 s，保持同一轮次并得到 30 次、3 s。暂停期间输入不属于这台仪器。操作引起的部分窗只累计读数，不提前触发定计数判停；例如统计窗为 2 s，即使手动暂停于 1.5 s 时已超过计数目标，仍能续采到完整 2 s 窗再判停。

`snapshot(device, cache=True, writer=None)` 保存当时已经可读的累计状态，不调用模型、不停门。返回不可变 `Snapshot`，含快照 ID、设备、轮次、按键时刻 `time_s`、读数对应的 `exposure_s`、累计 `counts` 和保留工况的 `segments`；`cache=False` 仅查看，`Session.snapshots` 仅含显式保存的快照。可注入 `writer(snapshot)`，成功后才加入缓存；失败不加入快照，也不停门或丢弃读数。采到 3 s 和 5 s 保存两次，旧快照保持 3 s。若在 5.4 s 保存而输入已结算至 5 s，保存的是 5 s 的读数和曝光。`results.snapshot_product(experiment, snapshot, seed)` 将其转换为可导出的测量产品。快照不以当前门时钟代替实际已有数据的曝光。

`Snapshot.axis` 与 `Snapshot.response` 分别保留原测量物理轴和响应标识。载入仪器前逐台校验，与曝光、输入端口和部分窗原定长度一并检查，再替换整组读数。

清空确认使用 `request = begin_clear(device)`，再调用 `finish_clear(device, request.token, choice, writer=None)`，其中 `choice` 为 `save`、`discard` 或 `cancel`。开始确认时只结清并暂缓目标仪器，返回固定读数和防止旧确认生效的 token，其他仪器和探测输出继续运行。`save` 可先调用 `writer(snapshot)` 写入外部缓存，成功后加入显式快照并清空当前仪器；`discard` 直接清空，均保留已有快照和历史记录。取消或写入异常恢复原轮次、读数和剩余曝光，异常仍报告给调用方。重复提交已结束的 token 报错。程序执行独立重测可直接用 `clear(device=...)`；省略设备表示清全部仪器。

整台仪器的成员操作使用 `Session.snapshot_group(devices, *, cache=True, writer=None)`、`load_measurements(devices, snapshots, *, overwrite=False)`、`begin_clear_group(devices)` 和 `finish_clear_group(devices, tokens, choice, *, writer=None)`。保存与清空的 `writer` 一次接收实际可读快照的元组，成功后才提交全部成员。载入先核验全组再替换，按完整 `devices` 范围恢复读数，缺测侧清空。[β 整机可跑例](../technical/beta.md#一行填写示例的复验)与[文件字段](../technical/exchange.md#保存什么)给出调用和首项关联。

`Session.rounds` 提供轮次元数据，包括初始有效设置、实际曝光、状态和设置变更的位置；其中没有未保存的计数或道谱。设置未变不重复登记。保存于 3 s、继续采到 5 s 时，轮次曝光可以是 5 s，唯一保存的谱仍只有 3 s。文件层应分别使用这些元数据与显式快照，不根据轮次曝光补造读数。

`results.round_document(info)` 将轮次元数据转为 JSON 安全结构，包含初始目标及 `target_changes`。`configuration_document(session)` 提供初始设置、全实验按序生效的设置与输出开关变化，以及末态；轮次间的变更也会记录。文件读取层可将已验证的元数据、快照和配置历史转换为 `acquisition` 中的公开不可变数据类，再调用 `Session.reopen(experiment, seed=saved_seed, settings=saved_settings, time_s=saved_time, rounds=rounds, snapshots=snapshots, configuration_history=history, acquisition_settings=presets, random_stream=saved_stream)`。`acquisition_settings` 按设备提供 `duration_s`、`count_limit`、`window_s`，作为待机时的采集设置载入；`random_stream` 携带已保存的随机流方案、种子和代次，重开时递增代次并派生新流，供后续新测量复验。存档顶层代次早于任何原生轮次，或同一代次出现不同种子时，拒绝重开。工厂验证曝光、通道、累计计数、设备及轮次关联，只接受当前课程的规范设置；历史设置保留在原记录中，不经实时命令转换。重开后所有门和探测输出关闭，当前曝光和计数为零；按开始才建立新轮，编号接在原设备最后轮次之后，快照编号也继续分配。重开不恢复随机源进度，不补造未保存的末段，也不表示从原随机过程精确续跑。

所有入口用 `Session.configure(values)` 提交一次设置批次。课程可用 `Experiment.normalize_settings` 规范化实时设置，框架验证后结清一次变更前的工况并统一更新，单键 `set` 使用同一边界。失败批次保留原配置、已得统计、门状态和随机源。Web 和 Workbench 的参数设置、开始时长和仿真倍率支持无单位的数字字符串，布尔值会被拒绝。

### 具名选项、本底识别与课程分组

数值参数可追加 `options=((0, "本底"), (1, "有源"))`。非空选项是完整的允许值集合，必须含默认值；选项值仍满足参数范围与整数约束，且数值不重复。界面显示标签，模型、CLI 和测量工况仍使用数值。例如 β 的 `source_present` 显示“本底 / 有源”；其他实验可使用自己的键和值。未声明选项时保留原数值输入行为。

计数器可声明 `Device("counter", "counter", "计数器", input="detector", background_conditions={"source_present": 0})`。条件会在定义加载时归一为不可变键值对，并检查引用的参数和值。条件按“且”匹配记录中的工况。非空声明用于识别可选本底，空声明时可由使用者显式选择适用的参考段。

本底和样品须对应同一读出设备、互不重叠的有效曝光；同一段不能当作自己的独立本底。同一次开门中切换工况形成的不同曝光段也可以独立，不要求不同的 `acquisition`。本底行保留原读数并标为参考，其他适用样品以各自实际曝光计算净率及独立泊松标准不确定度，允许负净率。条件匹配只识别工况，不能证明所有几何和模型条件都适用；模块作者仍需说明。CLI 的显式 `--background` 选择行为保持兼容。

`Experiment.course` 是可选的非空课程名称，默认 `"核物理实验"`，目录按该文字分组；无需额外课程注册或插件体系。`describe()` 输出的相关字段例如：

```json
{
  "course": "核物理实验",
  "parameters": [{"key": "source_present", "label": "测量模式", "unit": "",
                  "default": 1, "minimum": 0, "maximum": 1, "integer": true,
                  "options": [{"value": 0, "label": "本底"}, {"value": 1, "label": "有源"}]}],
  "devices": [{"id": "counter", "kind": "counter", "label": "β 计数器", "channels": 1,
               "input": "detector", "axis": null,
               "calibration_parameters": [], "background_conditions": {"source_present": 0}}]
}
```

### 原生物理轴与观测

从 `nuclemu.core` 导入不可变的 `Axis(quantity, unit)`。两字段须为非空字符串，支持课程自定义。每台谱仪须显式声明 `axis`，计数器的 `axis` 为 `None`。量和单位均完全相同才匹配，框架不做自动换算。目录 `describe()` 与测量产品的设备元数据提供 `axis` 对象或 `null`，产品设备同时提供 `unit: "count"`、`time_unit: "s"`。

可调增益的谱仪可以声明 `Device("mca", "spectrum", "多道谱仪", 1024, input="detector", calibration_parameters=("gain",), axis=Axis("energy", "MeV"))`。只将该课程中会改变道号到物理坐标映射的参数列入 `calibration_parameters`。对同一观察范围，两点刻度仅在实验、设备、道数、物理轴及适用工况符合时给出物理坐标。

`Workbench.observation(snapshot=None)` 返回不可变 `Observation`，统一读取当前轮、所选段或显式快照。属性 `counts`、`exposure_s`、`time_s`、`acquisition` 都对应本次观测。`settings` 为相关设置的元组，空当前轮使用当前设置。`conditions` 只包含刻度参数，混合工况为 `None`，无条件为 `{}`。当前轮的读数与工况限定在当前轮次。Web 从同一接口取得观测，`calibration_context.settings` 使用 `conditions`；来源、选择或相关工况改变后拒绝过期的刻度提交。读数与 ROI 的物理字段为 `coordinate`（数值或 `null`）、`quantity` 和 `unit`，尺标状态使用 `analysis.physical_axis`。

教学作者可在相同接口上使用有符号坐标。例如为 1024 道的速度谱仪声明 `Axis("velocity", "mm/s")`，参考点为 0 道的 −5 mm/s 与 1000 道的 5 mm/s，500 道换算为 0 mm/s。框架按全道域 0–1023 线性换算，含标定点之间的插值和两端的外推。参考点道号递增，物理值可以递增或递减。文件结构、CSV 与 Python 示例见[原生物理坐标](../technical/exchange.md#原生物理坐标)。

### 本地会话的内存用量

会话保留输入结算区间的测量记录与仪器统计窗明细；停止或换工况时也会结清当时已发生的部分曝光。导出后仍可按窗查看历史，因此导出不会释放这些记录。对 1024 道的 α 谱，按 1 s 输入结算、600 秒固定工况的一次测量包含 600 个道谱元组；在 64 位 Python 的一次核对中，这些元组本身约占 4.9 MB，另有设置与测量记录开销。长曝光、多通道或同时打开多个实验时应按总窗数估计内存。界面按新增窗累计结果，刷新不会重复累计过去的读数。

## 仪器面板与结果

实验目录和导航有固定位置，仿真菜单只设置倍率，开始与暂停位于仪器面板。装配多道谱仪的实验提供道谱面板，有适用刻度时允许切换横轴。β 一台计数器的 A、B 两窗左右并列，各列大数下设置单次曝光；整机共同开始、继续与暂停，保存、清空和载入均一次处理整台计数器。来自不同实验的同型仪器复用面板；同场的两台同型仪器按实例区分。关闭面板只改变视图。切换实验时处理未保存结果，随后重新绑定面板，避免将新操作发送到先前的装置。

| 产品 | 建议导出 | 为解释数据应保留的内容 |
|---|---|---|
| 计数表 | CSV | 工况、通道、采集时长、原始计数、本底测量及曝光。净率可由各自按曝光归一的样品率和本底率求差。 |
| 道谱、标定谱 | CSV；图可另存 | 道址或物理轴、单位、每道计数、曝光、适用的刻度或筛选条件。 |
| 刻度 | 参考点表或结构化刻度文件，如 JSON | 通道、量程、参考点、映射函数及系数。保留原道址，便于应用另一份合适的刻度。 |
| 专用测量 | 按产品选择表或谱 | 例如 μ 子寿命的时间单位与接受窗，或穆斯堡尔透射谱的速度标定、扫描方向和各道曝光。 |

从多道谱仪右栏进入“谱分析”，先选峰并读取 ROI 峰心，再应用、载入或手动保存两点刻度。操作时谱图与采集状态仍可见。验收时逐道核对谱仪原生物理坐标，再切回道号核对原始计数。

使用者可一次选取多个测量产品并分别选择格式，例如将样品谱和本底谱存为 CSV，将同次能量刻度存为 JSON。是否保留中间事件由实验需要的操作决定；用于重新配对的两个独立时标，无法从已经累计好的边缘谱恢复。
