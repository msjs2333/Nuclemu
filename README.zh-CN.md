# Nuclemu

*A Virtual Nuclear Physics Lab*

[English](README.md)

Nuclemu 是面向本科实验课的本地核物理仿真软件。学生在浏览器中操作源座、铝箔、探测器和仪器，保存读数，再用实际曝光和计数处理自己的测量数据。工作台与实验模型均在本机运行。

## 已可使用的实验

| 实验 | 可以完成的测量 | 学生资料 |
|---|---|---|
| α 粒子在铝箔中的能量损失 | 采集 1,024 道谱，选择峰区 ROI，建立两点能量刻度，改变箔厚并跟踪谱峰移动。 | [α 能损实验](docs/student/alpha.md) |
| β 射线吸收 | 用 A、B 两窗记录虚拟重复观测，分别测本底和透射计数。导出整数计数与实际曝光，在本地计算净率及不确定度。 | [β 吸收实验](docs/student/beta.md) |
| 放射性计数统计 | 在固定工况重复取数，比较样本均值与方差，研究曝光窗长对相对涨落的影响。 | [计数统计实验](docs/student/counting.md) |
| 康普顿散射 | 用三线 γ 参考源建立 1,024 道能量刻度，测无靶本底与多角度散射谱，拟合电子静止能量并经效率修正检验 Klein-Nishina 角分布。 | [康普顿散射实验](docs/student/compton.md) |
| 卢瑟福散射 | 在 10°–45° 测量薄金箔与薄铝箔的 α 散射计数与本底，检验 sin⁻⁴(θ/2) 角分布、有限接收角效应与靶核 Z² 依赖。 | [卢瑟福散射实验](docs/student/rutherford.md) |
| 相对论电子的动量与动能 | 用三线 γ 参考源建立 1,024 道能量刻度，经磁谱仪选动量并作入口薄铝窗能损修正，检验相对论与经典动能关系并估算电子静止能量 m_e c²。 | [相对论电子实验](docs/student/relativistic.md) |
| 闪烁探测器的 γ 射线测量 | 同一 NaI(Tl) 探测器联用积分计数器与 1,024 道谱仪，扫描高压坪曲线与甄别阈值，验证高压绑定能量刻度并测量铅对 Cs-137 全能峰的指数衰减。 | [闪烁探测器 γ 测量实验](docs/student/scintillation.md) |
| X 射线能谱与衰减 | 用多线参考源建立 1,024 道 keV 能量刻度，识别 35 kV Mo 靶特征峰与滤波轫致辐射谱，扣除局部连续本底拟合 Al/Cu 窄束衰减并观测 Zr K 吸收边对 Mo Kβ 的选择性滤波。 | [X 射线能谱与衰减实验](docs/student/xray.md) |
| 穆斯堡尔透射谱 | 使用轴向速度驱动 Co-57(Rh) 源与 512 道多道定标器，完成空吸收体基线归一、α-Fe 六线条件速度刻度（mm/s）、速度范围与往返镜像验证，以及 310 不锈钢、SNP 与赤铁矿的超精细参数提取。 | [穆斯堡尔透射谱实验](docs/student/mossbauer.md) |
| 活化与半衰期 | 独立测空架本底，对富集 ¹⁰⁹Ag 箔与天然银箔分别照射并按等长时间窗连续计数，提取单组分与双组分半衰期，并检验等待时间、重复照射与关门衰变效应。 | [活化与半衰期实验](docs/student/activation.md) |
| 正电子湮没寿命谱 | 联用起始臂与停止臂 512 道独立能谱仪及 1,024 道 ns 时间差谱仪，通过同对双能窗筛选抑制偶然本底，用 0/4 ns 提示延迟建立时间刻度与系统分辨，对比铝、PMMA 与 PE 的寿命特征。 | [正电子湮没寿命谱实验](docs/student/pals.md) |
| 宇宙线 μ 子寿命与角分布 | 以 512 道 µs 时间差谱仪完成 2/10 µs 电子参考刻度、偶然本底核对与有限接受窗寿命拟合，并用独立双层符合望远镜扫描 0°–75° 相对天顶角计数率分布。 | [宇宙线 μ 子实验](docs/student/muon.md) |

当前源码已内置以上十二门课程；已发布的 Nuclemu 0.3.4 桌面安装包包含前十一门课程（宇宙线 μ 子寿命与角分布位于当前源码中，待下个版本打包发布）。完整范围见[实验目录规划](docs/design/experiments.md)与[交付规划](docs/design/plan.md)。

## 下载 0.3.4

桌面安装包和发布说明见 [v0.3.4 发布页面](https://github.com/msjs2333/Nuclemu/releases/tag/v0.3.4)。v0.3.4 安装包包含以上前十一门课程，支持教师自定义外部课程（从源码运行即可体验第十二门“宇宙线 μ 子寿命与角分布”）。桌面启动器和命令行可检查更新并用 SHA-256 校验下载文件。当前使用的 v2/v3 文件格式不兼容 v0.0.1-pre.1 旧档。请按系统与架构选择下列文件。

| 系统与架构 | 下载 |
|---|---|
| Windows x64 | [Nuclemu-0.3.4-windows-x64-setup.exe](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/Nuclemu-0.3.4-windows-x64-setup.exe) |
| macOS · Intel | [Nuclemu-0.3.4-macos-x86_64.dmg](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/Nuclemu-0.3.4-macos-x86_64.dmg) |
| macOS · Apple Silicon | [Nuclemu-0.3.4-macos-arm64.dmg](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/Nuclemu-0.3.4-macos-arm64.dmg) |
| Linux · Debian 12 amd64 | [nuclemu_0.3.4-1_amd64.deb](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/nuclemu_0.3.4-1_amd64.deb) 或 [nuclemu-0.3.4-1-linux-amd64.tar.gz](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/nuclemu-0.3.4-1-linux-amd64.tar.gz) |

下载后可用 [SHA256SUMS.txt](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/SHA256SUMS.txt) 核对文件。

包内已有 Python 和工作台资源，课机需有可用浏览器。Linux 还需备齐说明中列出的系统库。Windows 包未作发布者签名，macOS 包使用 ad-hoc 签名且尚未公证。安装步骤、已测系统、平台待验项、升级和卸载见[安装与启动](docs/guides/installation.zh-CN.md)。

### 首次启动

1. 安装对应平台的包，从开始菜单、Applications 或 Linux 应用菜单打开 **Nuclemu**。Linux 便携包在解压后的程序目录运行 `./nuclemu-desktop`。
2. 启动器显示“**已就绪**”后，点“**在浏览器中打开**”。默认不自动打开浏览器，实验期间保持启动器打开。
3. 在源码版目录中，点“**查看文档**”可直接阅读手册，无需开始实验。点“**对照阅读**”可并排查阅两门课程。从目录进入实验，在装置页选择源。有箔架的实验还可设置箔片。开启探测器输出，再打开仪器开始测量。步骤与空白表格可从“**实验资料**”查阅。
4. 在仪器上点“**保存**”留存读数，再到“**实验记录**”下载所选数据或整场 `.nuclemu` 文件，带走本次实验。

五门单臂能谱课使用 1,024 道（前四门以 MeV 为能量单位，X 射线能谱与衰减以 keV 为能量单位），穆斯堡尔透射谱使用 512 道、以 mm/s 为速度单位，正电子湮没寿命谱联用两台 512 道 keV 能谱仪与一台 1,024 道 ns 时间差谱仪，宇宙线 μ 子寿命与角分布将 512 道 µs 时间差谱仪与独立单道天顶角符合计数器组合在同一工作台。导出保留全部道号与计数，刻度适用时同时给出物理坐标。重开实验或导入记录时请使用当前格式的文件。参见[工作台说明](docs/student/gui.md)。

### 从源码运行

在仓库根目录使用 Python 3.11 或更高版本，桌面启动器还需要 Tk 支持：

```sh
python -m nuclemu serve --gui
```

仅运行终端服务可用 `python -m nuclemu serve --no-gui`，再访问打印的本机地址。原有 `python -m nuclemu gui` 仍可从终端启动服务并打开浏览器。终端服务用 Ctrl+C 停止，停止前请先下载数据。终端中断不会代为保存实验。

### 检查更新

可运行 `nuclemu update --check --json`（源码运行为 `python -m nuclemu update --check --json`），或在启动器点“检查更新”。启动时自动检查默认关闭。打包版本可用 `nuclemu update --download` 下载并校验本机安装包，再按提示安装。[更新选项](docs/guides/cli.md#检查更新)

## 命令行测量

CLI 与工作台共用仿真时钟、仪器模型和测量结果。例如先列出实验，再测 10 秒本底和有源、4 片铝箔下的 20 秒 β 计数。最后一个选项以第一段为本底计算净率。

```sh
python -m nuclemu list
python -m nuclemu run beta --device counter --enable-output beta_detector --step 10,source_present=0 --step 20,source_present=1,foil_count=4 --background 1
```

脚本测量、可信课程目录、刻度和文件导入导出见[命令行说明](docs/guides/cli.md)。

## 开发课程

课程作者可通过 `--path` 加入受信任的 Python 模块，复用已有装置和仪器接口。可先读[课程接口与框架](docs/design/architecture.md)，再参考[可运行的课程示例](examples/courses)。例如核对示例定义并载入工作台：

```sh
python -m nuclemu validate --path examples/courses
python -m nuclemu serve --gui --path examples/courses
```

课程模块会执行 Python 代码，只加载自己信任的目录。物理模型、单位、采集语义与可复验用例见[技术参考](docs/technical/README.md)。

## 文档入口

[文档总目录](docs/README.md)

| 读者或任务 | 入口 |
|---|---|
| 学生实验 | [学生手册](docs/student/README.md) · [α 能损](docs/student/alpha.md) · [β 吸收](docs/student/beta.md) · [计数统计](docs/student/counting.md) · [康普顿散射](docs/student/compton.md) · [卢瑟福散射](docs/student/rutherford.md) · [相对论电子](docs/student/relativistic.md) · [闪烁探测器 γ 测量](docs/student/scintillation.md) · [X 射线能谱与衰减](docs/student/xray.md) · [穆斯堡尔透射谱](docs/student/mossbauer.md) · [活化与半衰期](docs/student/activation.md) · [正电子湮没寿命谱](docs/student/pals.md) · [宇宙线 μ 子](docs/student/muon.md) · [工作台操作](docs/student/gui.md) |
| 教师备课 | [教师用书](docs/teacher/README.md) · [α 能损](docs/teacher/alpha.md) · [β 吸收](docs/teacher/beta.md) · [计数统计](docs/teacher/counting.md) · [康普顿散射](docs/teacher/compton.md) · [卢瑟福散射](docs/teacher/rutherford.md) · [相对论电子](docs/teacher/relativistic.md) · [闪烁探测器 γ 测量](docs/teacher/scintillation.md) · [X 射线能谱与衰减](docs/teacher/xray.md) · [穆斯堡尔透射谱](docs/teacher/mossbauer.md) · [活化与半衰期](docs/teacher/activation.md) · [正电子湮没寿命谱](docs/teacher/pals.md) · [宇宙线 μ 子](docs/teacher/muon.md) |
| 课程开发与维护 | [技术参考](docs/technical/README.md) · [框架与接口](docs/design/architecture.md) · [CLI](docs/guides/cli.md) |
| 范围与后续实验 | [交付规划](docs/design/plan.md) · [实验目录规划](docs/design/experiments.md) |
| 美术贡献 | [贡献指南](docs/art/art-contributing.md) · [资产说明](docs/art/art-assets.md)（英文） |

本项目采用 [GNU 通用公共许可证第 3 版](LICENSE)。
