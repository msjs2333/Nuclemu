# Nuclemu 文档

第一次使用可从[安装与启动](guides/installation.zh-CN.md)开始。启动器显示就绪后，在默认浏览器中选择课程。英文安装说明见 [Install and start Nuclemu](guides/installation.md)。

## 做实验与备课

| 要做的事 | 从这里开始 |
| --- | --- |
| 测量 α 粒子穿过铝箔后的能量变化 | [α 实验](student/alpha.md)包含参考谱刻度、加箔测量步骤和记录表。 |
| 测量 β 射线透射计数与本底 | [β 实验](student/beta.md)说明双窗计数、曝光和净计数率的处理。 |
| 测量计数的统计涨落 | [放射性计数统计](student/counting.md)说明等长窗采样、均值与方差及相对涨落。 |
| 测量 γ 光子康普顿散射峰移与角分布 | [康普顿散射](student/compton.md)说明三线 γ 能量刻度、无靶本底扣除、电子静止能量拟合与经探测效率修正后检验 Klein-Nishina 角分布。 |
| 测量 α 粒子薄靶散射角分布 | [卢瑟福散射](student/rutherford.md)说明 10°–45° 角分布扫描、有限圆孔张角分析与金/铝靶 Z² 对照。 |
| 测量相对论电子的动量与动能 | [相对论电子的动量与动能](student/relativistic.md)说明三线 γ 独立能量刻度、磁谱仪选动量、薄铝入口窗能损修正与相对论/经典动能对比。 |
| 测量闪烁探测器的高压坪、阈值曲线与 γ 铅衰减 | [闪烁探测器的 γ 射线测量](student/scintillation.md)说明高压坪曲线、甄别阈值扫描、高压绑定能量刻度与 Cs-137 全能峰铅吸收衰减。 |
| 测量 X 射线特征峰、连续谱衰减与 K 吸收边滤波 | [X 射线能谱与衰减](student/xray.md)说明 keV 参考源刻度、Mo 靶谱识别、局部连续本底扣除、Al/Cu 窄束衰减拟合与 Zr K 吸收边选择性滤波。 |
| 测量 ⁵⁷Fe 14.4 keV 穆斯堡尔透射谱与超精细分裂 | [穆斯堡尔透射谱](student/mossbauer.md)说明空吸收体基线归一、α-Fe 六线条件速度刻度、往返镜像分辨与三种铁基材料超精细参数反演。 |
| 测量中子活化银箔的单/双组分衰变与半衰期 | [活化与半衰期](student/activation.md)说明独立空架本底、两银箔独立库存、照射/转移/等待阶段、单组分与双组分半衰期测定及等待与重复照射对照。 |
| 测量 ²²Na 正电子湮没寿命谱与双能窗符合 | [正电子湮没寿命谱](student/pals.md)说明两臂独立能谱与同对双门筛选、0/4 ns 提示时间刻度与系统分辨、负侧带偶然本底估算与铝／PMMA／PE 寿命分析。 |
| 操作仪器、保存读数或重开实验 | [工作台操作](student/gui.md)与[装置接线](student/apparatus-overview.md)。 |
| 准备一堂实验课 | [教师教学用书](teacher/README.md)按实验给出课堂安排、测点和讨论题。 |
| 用脚本重复测量 | [命令行指南](guides/cli.md)含固定种子、分段采集和文件读回示例。 |

[学生实验手册](student/README.md)中的 α 能损、β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量、X 射线能谱与衰减、穆斯堡尔透射谱、活化与半衰期和正电子湮没寿命谱十一章也是工作台目录页“课程文档”（含跨课“对照阅读”）与实验内左栏“实验资料”的正文。

## 编写课程与维护软件

- [实验技术参考](technical/README.md)收录十一门课程的模型、单位和适用范围。核对采集轮次及导出字段时可查[测量流程](technical/measurement-workflow.md)和[文件交换](technical/exchange.md)；编写或修订课程教材与文案时遵循[课程文档编写原则与要求](technical/documentation-guide.md)。
- 从[课程架构与接口](design/architecture.md)和[可运行的课程模块](../examples/courses/)了解如何接入新实验。
- 图像贡献者可查阅[绘图规范](art/art-contributing.md)、[素材索引](art/art-assets.md)和[工作台图像来源](art/runtime-artwork.md)。
- [桌面包验收记录](release/desktop-release-delivery.md)列有各平台已测范围。[工作台验收](release/workbench-acceptance.md)记录装置、仪器和文件操作的检查场景。

## 设计与规划

当前可运行的课程为 α 能损、β 吸收、放射性计数统计、康普顿散射、卢瑟福散射、相对论电子的动量与动能、闪烁探测器的 γ 射线测量、X 射线能谱与衰减、穆斯堡尔透射谱、活化与半衰期和正电子湮没寿命谱。[实验设计目录](design/experiments.md)列出规划中的 12 门实验，[交付规划](design/plan.md)说明开发顺序。[远景系列](vision/README.md)收录课堂部署、课程编排和模型扩展的设想。
