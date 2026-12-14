# 可携实验文件与单项交换

整场交付使用 `.nuclemu`，即包含 `manifest.json` 和 `experiment.sqlite3` 的 ZIP。清单声明 `nuclemu.package/2`、整数版本 2、实验文档格式 `nuclemu.experiment/2`、实验与包标识、数据库文件名及 SHA-256。内嵌 SQLite 的版本也必须匹配。读入时校验版本、身份、摘要和数据库内容。旧版包、记录、测量、刻度及裸 SQLite 均拒绝读入。

## 保存什么

SQLite 将末态与目录放在 `manifest` 表，轮次元数据放在 `rounds`，手动缓存项目的描述放在 `items`，测量段放在 `segments`。测量产品使用 `nuclemu.measurement/2`。设备元数据中的读数单位为 `count`，时间单位为 `s`。谱仪另有 `axis: {"quantity": ..., "unit": ...}`，计数器为 `axis: null`。

`capture_session()` 读取 `Session.rounds`、`configuration_history` 和明确保存到 `Session.snapshots` 的快照，不读取未缓存的 `records` 或当前累计道谱。仪器的门状态、模式、目标、窗长和曝光可作为末态元数据保存，当前未缓存计数不随末态落盘。

Web 整场以 `live_calibrations` 保存各谱仪当前刻度对应的缓存 UUID，已保存谱使用各自的 `calibration_id`。当前刻度未显式缓存时记为 `null`。

例如：3 s 时保存一份 60 次的快照，继续采到 5 s，整场文件可以包含轮次曝光 5 s，但这份谱仍是 60 次、3 s，其率为 20 s⁻¹。若 5 s 再主动保存，则有两份各自独立命名的累计快照，两者可重叠，不能作为独立测量相加。另一轮全程没有保存时，仅有工况历史与曝光，没有伪造的零计数记录。

单项记录使用 UUID，保留包来源与原项目身份；`snapshot.id` 仍保留内核的本机会话编号。仪器与同轮身份、保存时刻和实际截止曝光保存在测量产品的 `snapshot` 中。原生项目和导入参考分别识别，同包导出再回导也不会向内核恢复两个同编号快照。

内核 `Snapshot.axis` 和 `Snapshot.response` 分别固定测量时的原生轴（计数器为 `None`）与公开响应标识。归档分别从测量设备元数据和测量项的 `response_context` 恢复这两个字段。直接调用 `Session.load_measurement()` 或整机载入接口也会核对这些字段与目标仪器是否相符。

双窗计数器的一次整机保存只在首项增加 `group={"items": [首项及同次测量项的 UUID], "members": [整机设备 ID]}`，用首项 UUID 选择整机。两窗各自保留曝光、计数、完整窗与实际部分窗。例如 A 取 1 s、B 取 5 s，3 s 保存时，A 有三行完整窗，B 有一行 3 s 的 `complete=false` 部分窗。没有曝光的一侧没有测量项，`members` 仍包含整机设备范围。

`list_items(doc)` 继续提供每个单项；学生记录表使用 `list_records(doc)`，将同次保存投影为首项的一行，带各侧的 `measurements` 摘要。`rename_record(doc, id, title)` 按稳定 UUID 改名，同次成员一起更新；名字相同不影响分析引用、载入或下载。新保存的默认名由 `default_record_name(definition)` 生成实验缩写和实际保存时间，调用方可在保存前用 `validate_record_name()` 核对用户输入。

手动保存刻度使用 `cache_calibration()`。通过 `bind_calibration()` 把测量项目关联到已保存、设备与工况相符的刻度，不将后来未保存的当前刻度自动附给旧谱。分析的 `reference`、`background` 和 `selected` 引用项目 UUID，不能使用实时产品的段下标。

## 公共 Python 调用

```python
from nuclemu.catalog import discover
from nuclemu.core import Session
from nuclemu.exchange import capture_session, save_package, load_package, reopen_session

experiment = discover()["alpha"]
s = Session(experiment, seed=187)
s.set_output("alpha_detector", True)
s.set("source_present", 1)
s.start(5, device="mca")
s.advance(3)
s.snapshot("mca")                 # 学生主动保存，曝光 3 s
s.advance(2)                       # 尚未主动保存的尾部不会进入文件
doc = capture_session(s)
save_package("alpha.nuclemu", doc)

loaded = load_package("alpha.nuclemu")
fresh = reopen_session(loaded, experiment)
assert fresh.instrument("mca").exposure_s == 0
fresh.set_output("alpha_detector", True)
fresh.start(1, device="mca")
fresh.advance(1)
fresh.snapshot("mca")
doc = capture_session(fresh, loaded)  # 保留旧项目及其身份，新增第二轮的 1 s 快照
```

`reopen_session(doc, experiment, *, seed=None)` 是整场重开的兼容性边界，按已注册课程验证参数、设备、轴、输入与响应，再经 `Session.reopen()` 恢复设置、轮次和缓存快照。文件只提供数据，打开时不会执行文件脚本。Web 可把已解析的文档直接交给 `WebExchange.load`，一次打开只需解压一次。重开后所有门和探测输出均关闭，开始即从零曝光建立新轮，保留已存的目标和窗长。整场文件必须显式保存有效的顶层 `random_stream`，包括种子、派生规则和代次。重开时从已保存代次递增并派生新测量的随机流，既有观测按原值读取。缺少或无效的代次会导致拒读。

同一仪器的原生轮次按 `acquisition` 排序后，随机流代次可以相同或递增。跨仪器轮次及独立导入的记录不参与相互排序。

完整可跑例：

```powershell
python -m examples.portable_experiment --directory portable-output
```

该例实际保存 α 同轮两份参考谱：种子 187 下为 221 次/3 s、375 次/5 s，另存实测峰心建立的刻度；把 `.nuclemu` 复制到另一目录后重开，核对全部项目，再开始第二轮 1 s。例中同时写出第一份谱的 JSON 和 CSV，并将其作为参考导入一个新实验。省略 `--directory` 时使用临时目录，完成后清理。

## Web 与 CLI 共用的下载和导入

`package_download(doc)` 返回整场文件的 `(文件名, MIME, bytes)`，名称为 `{CODE}_{YYYYMMDD-HHMMSS-ffffff}.nuclemu`；它不接受记录勾选列表，始终包含全部手动缓存和元数据。`CODE` 来自目录的 `short_code`，内置 α 为 `AEL`、β 为 `BABS`。时间是本机实际保存时刻，精确到微秒，不取仿真时刻；同进程遇到相同或回退的系统时间时，按上一名称递增一微秒，重复下载无需推进仿真。

`batch_download(doc, [{"id": item_id, "format": "csv"}, ...])` 导出所选项目。文件名带实验短码与保存时间，例如 `{CODE}_{时间}_spectrum.csv`、`{CODE}_{时间}_calibration.json` 或 `{CODE}_{时间}_counts-A.csv`。多项下载为 `{CODE}_{时间}_records.zip`，成员可选择各自格式并按顺序号去重。课程未显式指定短码时由目录生成。CLI 显式指定的输出路径优先。

```python
from nuclemu.exchange import export_item, load_item, import_item

identity = loaded["items"][0]["id"]
data = export_item(loaded, identity, "csv")
bundle = load_item(data)
new_id = import_item(doc, bundle, identity)
```

单项 JSON 使用 `nuclemu.item/2`，包含所选项目及所依赖的刻度。单项 CSV 第一行以 `# ` 开头，保留同版本的快照元数据和刻度关联。表格工具可跳过该行读取计数，导入 Nuclemu 时须保留该行。全道谱保留零计数道，缺道、重道或曝光不符会报错。`run --output` 的分析 CSV 使用 `format` 列声明 `nuclemu.analysis/1`，仅供分析。重新导入需使用单项 CSV 或 JSON。

`import_item()` 完成校验后追加新 UUID，并保留原始来源和刻度依赖。相同名称可并存，导入只影响记录缓存，分析引用由调用方另行选择。实验或设备类型、道数、物理轴不匹配时拒绝导入。

记录页的导入选择使用 `list_records()`，一份整机读数只列首项。整机导入须选择首项，导入成功后可立即查看各测量成员。

## 公开响应标识

课程模块中的 `SignalOutput.response` 保留原文。`response_id()` 对完整的 UTF-8 原文求 SHA-256，空字符串也照此计算，返回 `sha256:` 加 64 位小写十六进制。目录 `outputs[].response`、Web 定义、CLI 列表及整场和单项文件均使用该标识。单项 CSV 首行中的 `definition.outputs[].response` 和 `items[].response_context.response` 遵循同一规则。`response_context.input` 仍为原输入端口。

整场重开和载入续采要求标识与当前响应版本完全一致。阅览或叠加参考可保留版本不同的响应标识，并继续核对课程、设备、道数和轴。读入时拒绝明文、缺失或格式无效的标识，包括带现行版本号的早期文件。归档标识始终取自原测量，读取时无回填步骤。

## 原生物理坐标

每台谱仪以自身的 `quantity`、`unit` 定义物理轴。α 与康普顿谱仪使用 `energy`、`MeV`。刻度按实验、设备、道数、物理轴和工况检查，单位必须完全匹配。刻度文件、嵌入刻度和 Web 返回刻度共用以下结构。条件总是对象，空条件用 `{}`。

```json
{
  "format": "nuclemu.calibration/3",
  "mapping": "linear",
  "domain": [0, 1023],
  "experiment": "velocity-lab",
  "device": "mca",
  "channels": 1024,
  "channel1": 0,
  "value1": -5,
  "channel2": 1000,
  "value2": 5,
  "quantity": "velocity",
  "unit": "mm/s",
  "conditions": {}
}
```

`Calibration(experiment, device, channels, channel1, value1, channel2, value2, *, quantity, unit, conditions=())` 要求两道号在 `0..channels-1` 内严格递增，参考物理值须有限且不等，允许负值及递减关系。`coordinate(channel)` 在全道域线性插值或外推，拒绝域外道号。例如上述速度刻度中，500 道为 0 mm/s，1023 道约为 5.23 mm/s。`check(experiment, device, channels, parameters, axis)` 最后接收 `Axis` 或同形字典，`applies_to(settings)` 判断工况。`document()` 与 `from_document()` 按同一格式往返。

课程作者可将下面的演示模块保存到可信课程目录的 `velocity_lab.py`。它把三个等权计数固定放在 0、500、1000 道，供测试有符号坐标和导出表头。

```python
from math import floor

from nuclemu.core import Axis, Device, Experiment, SignalOutput


def demo_spectrum(settings, start, end, rng):
    count = floor(end) - floor(start)
    readings = [0] * 1024
    for channel in (0, 500, 1000):
        readings[channel] = count
    return {"scan": tuple(readings)}


EXPERIMENT = Experiment(
    "velocity-lab", "速度谱刻度示例", "查看零点两侧的物理坐标。",
    (),
    (Device("mca", "spectrum", "多道谱仪", 1024,
            input="scan", axis=Axis("velocity", "mm/s")),),
    demo_spectrum,
    outputs=(SignalOutput("scan", "扫描计数", 1024,
                          response="One count per second at each of three fixed channels."),),
)
```

```powershell
python -B -m nuclemu calibrate velocity-lab --path COURSE_DIR --device mca --points 0 -5 1000 5 --output velocity-cal.json
python -B -m nuclemu run velocity-lab --path COURSE_DIR --device mca --enable-output scan --duration 2 --calibration velocity-cal.json --roi 0:0 --output velocity.csv
```

该 ROI 含 2 个计数，道重心为 0，物理坐标为 −5 mm/s。分析 CSV 同时保留第 500 道的零坐标和每道的原始计数。

两种 CSV 均有 `quantity`、`unit` 和 `coordinate` 三列。谱仪的量和单位取自设备轴，适用刻度为该道提供坐标。没有适用刻度或累计观测混合了不同刻度工况时，坐标留空，原始道号、计数和可求的道重心保留。计数记录的三列均留空。分析 JSON 可在 `conditional_calibration` 保存完整刻度文档，使用者应逐段核对刻度条件。

## 逐窗数据与载入仪器

测量产品的 `windows` 保留窗口编号、累计曝光边界、整数计数、完整状态、该窗原定 `window_s`，以及窗内各工况的 `parts`。单项 CSV 每窗每道一行，`parts` 列保留窗内设置与原始读数。首行元数据同时保留累计工况段，读回时核对两种视图的工况、计数和曝光一致。

运行中改窗长记录为轮次 `window_changes`，保留请求时刻和实际生效曝光；当前窗按原定长度结清后才使用新长度。`instruments.next_window_s` 保存待生效值，重开待机时把它作为预设，不恢复未结清的现场窗。逐窗记录必须保存有限且为正的原定 `window_s`，完整窗的实际曝光应与之相符，部分窗的实际曝光须短于该长度。缺失或无效的窗长会导致拒读。载入部分窗后继续到该原定边界，再使用目标仪器的后续窗长。

恢复统计窗时，从已有前缀曝光（无前缀时为零）开始，按采集顺序以十进制累加各窗原定长度，保留截止点的精度。接收仪器已应用的待生效窗长也属于其后续预设。例如接收方当前为 5 s、下一窗已设 2 s，载入一份已测 1 s、原窗长 4 s 的部分窗后，先补到 4 s，再使用 2 s 窗，得到 0–4 s、4–6 s。

```python
from nuclemu.exchange import decode_measurement

decoded = decode_measurement("reference-3s.csv", experiment, "mca")
# 包或缓存有多份测量时，调用方还须显式指定项目。
fresh.load_measurement("mca", decoded.snapshot)
# 仪器已有曝光时须先由界面确认，再显式 overwrite=True。
fresh.set_output("alpha_detector", True)
fresh.start(device="mca")
fresh.advance(1)
```

`decode_measurement()` 与 `decode_measurements()` 校验设备、道数、物理轴、输入与响应契约，并返回 `DecodedMeasurement`。默认 `purpose="continuation"`，用于替换仪器读数和续采，要求输入与响应匹配当前课程。阅览或叠加参考显式传 `purpose="record"`，保留来源的输入与响应声明。解码不修改现场。仪器载入使用 `Session.load_measurement()` 或整机对应接口。已有实际曝光时需确认覆盖，零计数的有效测量也适用。

整机使用 `decode_measurements(source, experiment, devices, record_id=None, *, purpose="continuation")` 返回实际保存成员的元组，由整机载入接口一次应用。`export_item()`、`save_item()` 和 `batch_download()` 接受整机首项或任一成员 UUID，导出同次保存的全部成员和必要刻度。导入需选择首项，成功后重新分配成员 UUID 并更新首项关联。CSV 的 `item`、`device` 列区分成员，各侧窗口编号分别从 1 开始。

CLI 的 `files inspect` 同时给出单项 `items` 和记录视图 `records`。整机导入使用 `records` 中的首项 UUID。`run --package` 在未指定单设备时将同次保存的计数器读数组合在首项。改名与混合格式批量下载示例见下：

```powershell
python -m nuclemu files rename experiment.nuclemu --item UUID --title "样品读数" --output renamed.nuclemu
python -m nuclemu files batch-export experiment.nuclemu --item UUID:csv --item OTHER_UUID:json --output selected.zip
```

批量只选一项时写该项内容，多项写 ZIP；显式输出路径原样使用。组内成员、同名记录及不同格式的 ZIP 名称用批内序号区分。

载入的已测曝光是固定前缀。旧段与旧窗口保留原始时刻和工况，新窗按本场时钟记录，累计曝光和窗号连续。段的 `origin` 区分来源时间线；缺省表示本场。`snapshot.source` 标识载入记录，轮次 `loaded_exposure_s`/`loaded_source` 记录前缀来源与曝光。源记录在 100–103 s 测得的三窗可在本场 0 s 载入并续采至四窗；本场时间不会跳到 103 s。单项文件和整场重开保留这些扁平来源标识，不嵌套整份原档。

测量段和统计窗的 `parts` 中，`signal.input` 标识输出端口，`signal.consumers` 列出当时绑定该端口的仪器读数通道。判断两窗是否观测同一输入，需要同时核对来源实验、时间区间和端口。测量项保留输入及响应约定，导入、导出和整场重开均保留来源。

保存、导入、整场重开和覆盖仪器读数均先校验再提交。Web 载入测量、刻度和实验时，先解码并完成可独立于现场时钟的文件及兼容性校验，再同步采集时钟并应用操作。文件校验失败时保留现有目标文件、缓存、时钟、采集门及仪器读数。

## 验证

```powershell
python -B -m pytest tests -k "exchange or cli"
```

专项覆盖 3 s 快照与 5 s 轮次、同轮独立导出、另一目录离线重开、新轮零曝光、同名及同包回导、刻度关联、部分窗续采、旧版本与不匹配的设备契约拒读，以及失败保留原文件。浏览器验收另核对菜单、导入、参考叠加与覆盖确认。
