# Linux amd64 离线包

本包面向 Debian 12（glibc 2.36）及兼容的 x86_64 桌面系统。携带 Python、Tk、SQLite、内置课程及浏览器资源，不需要安装 Python、Node 或联网下载 Python 包。运行工作台仍需已有可用的浏览器。图形环境须提供 X11（Wayland 会话可用 XWayland）、字体及系统库；本包不携带 glibc。

系统依赖：`libc6 >= 2.36`、`libx11-6`、`libxext6`、`libxft2`、`libxrender1`、`libfontconfig1`、`libfreetype6`、`libexpat1`、`zlib1g`。建议已有 `xdg-utils` 和中文字体。课机断网安装前应由管理员准备这些系统组件；`.deb` 的依赖声明会检查必需库。

手动检查更新或主动开启桌面启动检查时，需要系统提供可信 CA 证书（Debian 的 `ca-certificates`）。默认关闭自动检查。可用 `nuclemu update --check-tls` 离线检查证书加载。

## 安装与使用

```sh
sudo dpkg -i nuclemu_0.3.4-1_amd64.deb
nuclemu list
nuclemu serve --no-gui
```

应用菜单中的 **Nuclemu** 或终端的 `nuclemu-desktop` 打开桌面启动器。桌面菜单入口不创建终端。`nuclemu serve --gui` 使用相同的设置与实例归属；`serve --no-gui` 在终端打印实际地址，不需要显示设备，不读取桌面设置，也不自动打开浏览器。Ctrl+C 停止终端服务，不代为保存实验。

偏好保存在当前用户的 `~/.nuclemu/launcher.json`。升级使用 `sudo dpkg -i 新包.deb`，卸载使用 `sudo dpkg -r nuclemu`。卸载只移除程序，不修改用户偏好和自行另存的 `.nuclemu` 文件。卸载前关闭本包启动器及前台服务。

便携包无需 root：解压整个 `tar.gz` 到用户可写目录，在其中运行 `./nuclemu-desktop` 或 `./nuclemu serve --no-gui`。保留 `_internal` 与两个入口同级。移动目录后从新路径运行即可；同一用户的桌面偏好与实例仍共享。

## 构建与隔离验收

在仓库根目录构建专用 Debian 12 镜像并冻结应用。仓库已含生产前端；前端变更后须先重建资源。

```sh
docker build --target builder -t nuclemu-linux-builder -f packaging/linux/Dockerfile packaging/linux
docker run --rm -v "$PWD:/src" -e NUCLEMU_SOURCE_SHA="$(git rev-parse HEAD)" nuclemu-linux-builder python packaging/linux/build.py
```

产物位于 `dist/release/`，每个文件附 SHA256。`BUILD-INFO.json` 记录源码、版本和运行时基线；`licenses/` 按实际携带的共享库查询 Debian 所属包，仅保留相应版权通知及其引用的许可全文，另列入 Python 和 PyInstaller 许可。`--revision 0` 可制作较早候选供隔离升级验收，正式默认候选为 `0.3.4-1`。构建过程需下载工具与系统包。目标机可离线运行实验。实际验收范围见随本次交付的记录，尚未实测的平台不列为已支持。

验收脚本在可丢弃容器内以 root 调用，应用进程使用隔离的普通用户。`accept.sh /artifacts /samples /evidence` 使用前一候选 `-0`、当前 `-1` 的 `.deb` 和当前便携包，按发布验收清单核对各课存档与逐窗读数，并检查偏好保留、菜单入口及便携目录移动。两个候选均使用当前存档契约。`runtime-smoke.sh /artifacts /evidence` 在仅安装声明系统库的 `runtime` 镜像核对无需系统 Python、Node、显示设备和外网的运行。`browser-smoke.sh /artifacts /samples /evidence` 在 `acceptance` 镜像配置临时用户的默认 Firefox，由桌面入口打开工作台，根据同一清单重开实验文件并保存截图和报告。三个脚本均以 `--network none` 运行，宿主目录只挂载指定的包、样本和证据位置。 [样本与发布验收清单](../samples/README.md)

0.0.1 的安装、`0.0.1-0` 到 `0.0.1-1` 升级、卸载、偏好及旧实验保留、便携目录移动和无显示服务已在 Debian 12 amd64 容器中通过。菜单入口和默认浏览器交接使用 Xvfb、Openbox 与 Firefox 153.7.0esr 复验。浏览器容器因用户命名空间受限，以测试环境变量关闭内容沙箱；这项记录不代表实体桌面、安全策略、Wayland 或其他发行版已获实机验证。
