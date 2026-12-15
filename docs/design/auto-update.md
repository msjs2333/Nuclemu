# 桌面与命令行更新

## 入口和时机

`nuclemu/updater.py` 只用标准库，负责读取发布列表、选择本机包、下载和校验。Tk 和 CLI 共用这套逻辑。工作台服务、浏览器和实验文件不接触更新源。

- 独立桌面启动器在自己的服务就绪后才考虑自动检查。设置中的“启动时检查更新”默认关闭，旧版 `launcher.json` 仍可读取。开启后按 UTC 记录尝试时间 `last_update_check_utc`，失败也冷却 24 小时。`NUCLEMU_DISABLE_UPDATE_CHECK=1` 跳过自动检查。发现新版只改变按钮提示，不抢焦点、不弹窗、不下载。手动检查不受冷却影响。
- 网络和文件传输在后台执行。主线程通过 Tk 的 `after` 轮询队列，仅手动操作显示结果、进度和错误。取消或关闭时通知任务停止，丢弃迟到结果。普通 CLI 命令（包括 `serve --gui`）不自动检查。Linux 桌面包装脚本明确标识桌面入口。
- `nuclemu update [--check | --download] [--dir DIRECTORY] [--prerelease] [--json]` 默认只检查。下载仅保存文件，`--dir` 指定父目录。成功返回 0，检查或下载失败返回 1，参数错误返回 2。脚本按 JSON 的 `update_available` 判断有无新版。`--check-tls` 单独离线检查 CA 加载。

## 发布源与选择

从 [GitHub Releases](https://github.com/msjs2333/Nuclemu/releases) 读取[发布列表](https://docs.github.com/en/rest/releases/releases#list-releases)，允许用 `NUCLEMU_UPDATE_FEED` 指定可信 HTTPS 镜像，测试可注入传输函数。跳过草稿、无效版本和默认禁用的预发布。取语义版本最高者，忽略前缀 v 和构建元数据，预发布标识按数字和字符串分段比较，兼容 Python 的 rc、dev 写法。只允许高于本机 `__version__` 的版本下载。包修订不触发产品升级。

| 运行形态 | v0.1.0 的文件名 | 校验后的操作 |
| --- | --- | --- |
| Windows x64 | `Nuclemu-0.1.0-windows-x64-setup.exe` | 用户选择“退出并启动安装程序”后走原有保存、放弃或取消流程。仅服务正常停止且线程已退出才启动交互式安装器。取消、确认过期、关闭失败均不启动。 |
| macOS arm64 / x86_64 | `Nuclemu-0.1.0-macos-arm64.dmg` / `Nuclemu-0.1.0-macos-x86_64.dmg` | 可打开磁盘映像，退出应用后手动拖入替换。 |
| Linux amd64 | `nuclemu_0.1.0-1_amd64.deb` / `nuclemu-0.1.0-1-linux-amd64.tar.gz` | 安装路径 `/opt/nuclemu/nuclemu` 选 deb，其余选便携包，取相应格式最高数字修订。显示位置，不解压、不提权。 |
| 源码、pip、可编辑安装 | 无 | 提示按原安装方式更新。未知架构和缺包也不回退到其他架构。 |

## 信任与失败边界

仅接受 HTTPS，包括重定向。使用 [Python 默认 TLS 上下文](https://docs.python.org/3/library/ssl.html#ssl.create_default_context)，要求证书及主机名验证。Windows 使用系统证书，冻结 macOS 从系统 PEM 加载根证书，Linux 使用系统 CA（Debian 的 `ca-certificates`）。不随包复制构建机的私有证书。缺少信任根时提示修复系统证书，保留离线实验功能。

从同一条发布记录读取唯一的 `SHA256SUMS.txt` 和精确匹配的文件。校验清单中须有且仅有一个同名条目，摘要为 64 位十六进制。网络操作超时为 8 秒，单页发布列表、清单和安装包分别限制为 4 MiB、256 KiB 和 512 MiB。GitHub 列表每页 100 项，最多请求 10 页，无法确认读完时报告错误。镜像应一次返回完整列表。

接收时逐块计算 SHA-256，写入随关闭自动删除的临时文件。长度和摘要均通过后才在新建的私有子目录中写入并改为正式文件名。失败或取消清理临时文件，不覆盖已有文件。打开安装器或映像前再核对磁盘文件。启动系统程序时按 [PyInstaller 的外部程序说明](https://pyinstaller.org/en/stable/common-issues-and-pitfalls.html#launching-external-programs-from-the-frozen-application)处理库搜索路径。清单与文件共享同一发布源，不能防止发布账户或自定义镜像同时替换两者。

## 验证矩阵

- 离线单测覆盖乱序版本、草稿和预发布、两种 Mac 架构、两种 Linux 格式、Windows、源码和未知平台，以及重定向、超限、超时、取消、清单缺失、重名、篡改和 CLI JSON。
- 实际 Tk 窗口配合本地服务验证旧配置、开关、冷却、静默失败、进度、窗口销毁、DPI、退出取消和安全启动顺序。用替身接收安装请求。
- 三平台冻结验收在无外网请求的条件下检查 TLS 根证书和现有离线流程。实际联网检查另行记录，离线加载 CA 不代表连接发布站点成功。
