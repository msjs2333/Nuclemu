# 实验技术参考

Nuclemu · **A Virtual Nuclear Physics Lab**

本册连接课程模型、仪器读数和可携带文件，供维护者与课程作者核对。学生步骤见[学生实验手册](../student/README.md)，教学解释见[教师教学用书](../teacher/README.md)。

## 目录

1. [α 模型与谱数据](alpha.md)：ASTAR、单位、固定响应、原生能量轴与刻度。
2. [β 模型与计数窗](beta.md)：有效吸收曲线、输入与窗关系、逐窗字段和本底分析边界。
3. [放射性计数统计](counting.md)：固定工况的泊松模型、双窗输入与数据复验。
4. [康普顿散射](compton.md)：Klein-Nishina 有效散射模型、效率曲线、冻结输出响应与多道谱复验。
5. [卢瑟福散射](rutherford.md)：薄靶单次库仑散射方程、2.0° 等立体角有限接收角积分、单窗设备绑定与数据复验。
6. [相对论电子的动量与动能](relativistic.md)：磁刚度选动量与相对论动能方程、课程有效阻止本领简表（25 mg/cm² 等效铝窗）、冻结输出响应与多道谱复验。
7. [闪烁探测器的 γ 射线测量](scintillation.md)：PMT 幂律增益与暗噪声模型、单批脉冲双路投影（多道谱仪 + 积分计数器）、高压绑定条件刻度与铅窄束指数衰减复验。
8. [X 射线能谱与衰减](xray.md)：35 kV Mo 靶特征峰与滤波轫致辐射谱、NIST SRD 126 双对数插值（含 Cu/Zr K 吸收边）、硅 PIN 高斯展宽、`keV` 能量轴与固定种子复验。
9. [穆斯堡尔透射谱](mossbauer.md)：512 道多道定标器原生速度轴（mm/s）、单程与往返非均匀驻留基线权重、薄吸收体洛伦兹共振透射谷与双参数条件速度刻度复验。
10. [活化与半衰期](activation.md)：两片独立银箔库存解析演化、照射/转移/等待锁存阶段、精确分窗积分、平稳本底与 `--step wait:` 时序复验。
11. [正电子湮没寿命谱](pals.md)：两臂 512 道独立能谱与 1,024 道 `ns` 时间差谱三谱仪绑定、单开关三输出组、同对连续能量双门筛选、0/4 ns 提示刻度与三样品寿命复验。
12. [宇宙线 μ 子寿命与角分布](muon.md)：停止衰变 512 道 `µs` 时间差谱仪与 8° 接收锥双层望远镜单道计数器双独立支路、有限接受窗箱边积分、2/10 µs 电子参考刻度与 `seed = 187` 复验。
13. [公共架构与课程接口](../design/architecture.md)。
14. [采集与保存语义](measurement-workflow.md)。
15. [文件交换](exchange.md)与[CLI](../guides/cli.md)。
16. [课程文档编写原则与要求](documentation-guide.md)：三层读者边界、核物理自洽核验、内置阅读器约束与联动检查清单。
17. [长会话实测基线](session-baseline.md)与[三平台发布验收清单](../../packaging/samples/README.md)。

## 阅读与验证顺序

先明确模型的物理量、单位和适用域，再核设备实例、输入、门和窗，最后核保存快照及导出读回。历史查看读取保存值，不重新抽样。种子之外还需记录设置与操作时间线；重开后的新轮次与旧记录具有各自的随机来源。

复验至少包含实际曝光、有效零计数、暂停续采、跨工况和手动保存。涉及文件必须导出并重开，逐道或逐窗核对，不能仅检查按钮成功提示。只验证课程函数不能证明 GUI、CLI 和文件链路已经接通。

## 维护工作台与内置资料

启动器和命令行共用[更新机制](../design/auto-update.md)。打包验收使用 `nuclemu update --check-tls --json` 离线检查根证书，手动联网核对版本用 `nuclemu update --check --json`。

课程作者可用 `python -m nuclemu gui --path D:\MyLabs` 加载可信课程模块；Python入口为 `from nuclemu.gui import launch`、`launch(paths=("课程目录",))`。

Vue 3/TypeScript源码位于 `frontend/src/`。修改后在 `frontend/` 使用支持的Node.js版本运行 `npm ci`、`npm run build`，构建会检查类型并写入可离线资源 `nuclemu/static/`；源码和构建产物一起交付。学生机运行时从本机读取资源。学生正文为 `docs/student/alpha.md`、`docs/student/beta.md`、`docs/student/counting.md`、`docs/student/compton.md`、`docs/student/rutherford.md`、`docs/student/relativistic.md`、`docs/student/scintillation.md`、`docs/student/xray.md`、`docs/student/mossbauer.md`、`docs/student/activation.md`、`docs/student/pals.md`、`docs/student/muon.md`；通用工作台操作为 `docs/student/gui.md`。上述文档由 `frontend/src/studentMaterials.ts` 导入，供目录页“课程文档”（含不开实验的跨课“对照阅读”）与实验内左栏“实验资料”共用；内置课程的目录页卡片短简介由 `frontend/src/catalogIntros.ts` 按 `course.id` 单独维护（优先讲清物理现象和要探究的问题，仪器与操作可以省略、不要求测量方式；外部课程回退读取 `description` / `question` 摘要），不再从学生章首节截字提取。修改学生正文或目录短简介后均需重新构建。

在仓库根目录运行 `python tools/check_frontend.py`，可复现源码 CI 的前端检查。脚本在临时目录按锁文件安装依赖并构建，逐字节比对 `index.html`、`app.js` 和 `assets/`。若样式哈希有变化，提交前移除旧 CSS。保留静态目录根部的 `draw.js`、`style.css`、图片和字体。构建输入和生成文本由 `.gitattributes` 统一使用 LF。
