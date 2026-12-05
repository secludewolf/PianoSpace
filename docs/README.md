# 文档目录与维护约定

目录核对日期为 2026-12-04。开发人员先读[接手指南](handoff.md)，使用者先读[项目 README](../README.md)。当前实现以源码、现行使用文档和实际验证为准，历史设计中未实现或待验的表述只描述对应阶段。

## 现行接手资料

| 文档 | 用途 |
|---|---|
| [接手指南](handoff.md) | 产品范围、阅读顺序、功能改动导航和接手自检 |
| [当前状态](project-status.md) | 版本、当前复跑结果、历史证据边界、待办和权限 |
| [开发操作](development.md) | 安装、隔离启动、变量、编辑与刷新 |
| [架构与数据流](architecture.md) | 源码／生成资源所有权、内部时钟、数据模型和缓存 |
| [验证指南](testing.md) | 按改动选测试、报告位置、浏览器与硬件边界、失败定位 |
| [维护与发布](operations.md) | Node／Docker、备份恢复、升级回退、发行步骤 |
| [协作规则](../AGENTS.md) | 最小修改、证据、阶段交付和安全边界 |

## 教学平台历史设计与课程规划

教学平台 W1–W5 已随 v0.5.0 交付，官方 8 门课程包（`piano-starter` v1.0.1 ＋ 7 门 `v2.0.0` 技能树课程）亦已落地；以下历史提案保留设计时状态，不作为当前未完成任务清单，当前交付与待办以[项目状态](project-status.md)为准。

- [W0 课程格式与能力合同](proposals/teaching-learning/w0-course-format-contract.md)：ZIP 容器、JSON 字段规范、能力枚举、达标规则与最小测试短课样例（已冻结 · 2026-11-28）。
- [W0 播放器桥接与存储合同](proposals/teaching-learning/w0-platform-bridge-and-storage.md)：路由导航、播放器输入/结果契约、SQLite v2 表结构、REST API 与异常态矩阵（已冻结 · 2026-11-28）。
- [教学平台与课程分离方案](proposals/teaching-learning/platform-course-workflow.md)：测试课程先行、作者工具包及内容迭代的提案。

- [章节学习设计资料包](proposals/teaching-learning/README.md)：软件设计、教材与练习衔接、课程文件方案、8 张 UI 概念图及待确认事项。
- [教学能力想法与决策记录](proposals/teaching-learning/ideas-and-decisions.md)：集中打磨 idea，未进入开发。
- [软件功能与工作包](proposals/teaching-learning/engineering-work-packages.md)：软件模块和 W0—W5 候选拆分。
- [章节学习开发路线](proposals/teaching-learning/development-roadmap.md)：2026-11-26 分阶段建议与验收条件，尚未开发、未冻结需求。

## 功能资料

| 文档 | 定位与读取方式 |
|---|---|
| [曲库需求](design/library-management-requirements.md) | 已实现的产品需求，后续候选单列 |
| [课程作者工具包指南](design/course-authoring-guide.md) | 独立制课快速入门、格式参考、能力枚举、达标规则、CLI 与审核清单 |
| [v2 课程包开发准备与生产指南](design/v2-course-production-guide.md) | 7 门 v2 课程包构成与物料总账、11 类进阶 MusicXML 真机实测红线、47 张 SVG 5 类母版、公版版权核验与工具链排期 |
| [v2 课程设计标准与滚动细化规范](design/v2-course-design-standard.md) | `v2.0.0` 五阶讲练穿插单课负荷硬标准、7 套板块专属编排范式（A–G）、逐小节编谱 DSL、分级 `passRules` 标定矩阵与命名规范 |
| [v2 课程包滚动开发总计划](design/v2-course-development-plan.md) | Batch 0 制课工具链、Batch 1–5 初版交付与 Batch V2-0～V2-4 全 7 门课程 `v2.0.0` 升级进度追踪看板（100% 完工） |
| [技能树课程体系总粗大纲（v2）](design/curriculum-master-syllabus.md) | 6 板块 / 7 门 `v2.0.0` 课程包（20 单元 87 课，含 `piano-starter` 共 8 包 29 单元 109 课）、多前置依赖 DAG、4 条推荐学习路线与素材总表 |
| [`piano-foundations` 通识基础子大纲](design/syllabus-foundations.md) | 完整版（2 单元 8 课）：通识 · 入门（`F01` 4 课）＋ 基础（`F02` 4 课）规格与素材清单 |
| [`piano-reading` 识谱子大纲](design/syllabus-reading.md) | 完整版（3 单元 13 课，全 `sheet`）：识谱 · 入门（`R01` 4 课）＋ 基础（`R02` 5 课）＋ 进阶（`R03` 4 课） |
| [`piano-rhythm` 节奏律动子大纲](design/syllabus-rhythm.md) | 完整版（3 单元 13 课）：节奏 · 入门（`B01` 4 课）＋ 基础（`B02` 4 课）＋ 进阶（`B03` 5 课） |
| [`piano-technique` 技巧子大纲](design/syllabus-technique.md) | 完整版（3 单元 14 课，含踏板支线）：技巧 · 入门（`T01` 4 课）＋ 基础（`T02` 5 课）＋ 进阶（`T03` 5 课） |
| [`piano-integration` 结合子大纲](design/syllabus-integration.md) | 完整版（3 单元 12 课）：结合 · 初级（`I01` 4 课）＋ 中级（`I02` 4 课）＋ 高级（`I03` 4 课） |
| [`piano-play-melody` 演奏旋律子大纲](design/syllabus-play-melody.md) | 完整版（3 单元 14 课，14 首完整代表作）：旋律 1（`PM01` 4 课）＋ 旋律 2（`PM02` 5 课）＋ 旋律 3（`PM03` 5 课） |
| [`piano-play-chords` 演奏和弦子大纲](design/syllabus-play-chords.md) | 完整版（3 单元 13 课，流行编配与即兴）：和弦 1（`PC01` 4 课）＋ 和弦 2（`PC02` 5 课）＋ 和弦 3（`PC03` 4 课） |
| [`piano-starter` 零基础入门大纲](design/piano-starter-syllabus.md) | Lv.0 综合启蒙体验包 U00–U08（22 节短课）逐课规格、SVG/MusicXML 与分批制谱计划 |
| [曲库开发设计](design/library-management-development.md) | 已执行工作包与迁移规则，结果查验收记录 |
| [曲库 API](design/library-management-api.md) | 现行接口、输入限制、部分失败与隔离调用示例 |
| [曲库 UI 图册](design/library-management-ui.md) | 现行交互说明＋历史概念图，图稿不等于运行证据 |
| [UI 更新规格与实施计划](design/ui-update-plan.md) | 设计图册与 v0.5.0 现状逐页差异、视觉 Token、新增建议与分阶段实施验收 |
| [曲库验收](design/library-management-verification.md) | A01–A10 与运行工具，跨设备边界 |
| [瀑布流使用](design/waterfall-usage.md) | 当前布局、音域、缩放与缓存行为 |
| [瀑布流设计](design/waterfall-view.md) | 原始功能基线，后续调整见使用和验证 |
| [瀑布流开发计划](design/waterfall-development.md) | W1–W4 阶段记录 |
| [瀑布流技术设计](design/waterfall-technical.md) | 开发前调查与拟定接口，现行所有权见架构 |
| [瀑布流验收定义](design/waterfall-acceptance.md) | T 编号与执行结果 |
| [瀑布流验证记录](design/waterfall-verification.md) | 历史测试、用户验收及 v0.4.1 发行证据 |
| [MIDI 跟弹使用](design/midi-practice-usage.md) | 当前连接、练习、声音与总结操作 |
| [MIDI 设计](design/midi-practice-design.md) | 产品规则、匹配窗口与静态 UI |
| [MIDI 开发计划](design/midi-practice-development.md) | 已执行 M1–M6，不作新任务队列 |
| [MIDI 技术契约](design/midi-practice-technical.md) | 当前模块映射及原计划，开发前缺口按历史读取 |
| [MIDI 设计评审](design/midi-practice-review.md) | 设计时场景与样例来源，实际结果查验收矩阵 |
| [MIDI 验收矩阵](design/midi-practice-acceptance.md) | A01–A19／H01 对应证据 |
| [MIDI 开发记录](design/midi-practice-progress.md) | 分阶段调查、失败修复与验证过程 |
| [MIDI 交付审计](design/midi-practice-delivery.md) | 历史交付结论、人工实琴范围和限制 |
| [MIDI 前置工具](design/midi-preparation.md) | 诊断页、模拟、原始消息和虚拟端口工具 |
| [MIDI 前置验收](design/midi-verification.md) | 2026-10-30 输入层基线，与后续实琴证据分开 |

## 资源与历史证据

| 文档／目录 | 定位 |
|---|---|
| [参考站分析](reference-analysis.md) | 原始公开资源调查，不能当成参考站当前状态 |
| [第三方台账](third-party.md) | 来源、依赖识别与许可待核实项 |
| [资源使用声明](resource-use.md) | 学习用途、来源及授权边界 |
| [音色署名](licenses/salamander-ATTRIBUTION.md) | 音色作者、来源与署名要求 |
| [许可证文本目录](licenses/) | 已确认组件的许可证副本 |
| [阶段记录](stage-summary.md) | 追加式历史与交付记录，当前状态另查 project-status |
| [首版运行证据](versions/v0.1.0/evidence/) | JSON、截图等历史验证材料 |
| [后续功能证据](design/evidence/) | MIDI、瀑布流、UI 的历史验证材料 |

证据中的时间、IP、端口、设备和本机路径属于当时环境。以 UTC 保存的 JSON 与北京时间叙述可能跨日。被忽略的 .local/、.reference/ 不是新机器接手的前置资料；用工具与自制谱重新生成即可。

## 按版本保存的资料

| 文档 | 用途 |
|---|---|
| [v0.1.0 需求](versions/v0.1.0/requirements.md) | 首版范围快照 |
| [v0.1.0 技术设计](versions/v0.1.0/technical-design.md) | 初始技术决策快照 |
| [v0.1.0 实施计划](versions/v0.1.0/implementation-plan.md) | 原工作包 WP1–WP5 |
| [v0.1.0 数据模型](versions/v0.1.0/data-model.md) | 旧库结构，现行字段看架构与曲库 API |
| [v0.1.0 API](versions/v0.1.0/api-contract.md) | 首版观察与接口快照，现行查曲库 API |
| [v0.1.0 部署记录](versions/v0.1.0/deployment.md) | 原部署与验收历史，当前命令看维护指南 |
| [v0.1.0 验收定义](versions/v0.1.0/acceptance.md) | 首版完成条件 |
| [v0.1.0 验证记录](versions/v0.1.0/verification.md) | 首版具体运行记录 |
| [v0.1.0 交付审计](versions/v0.1.0/release-audit.md) | 首版完成边界与证据 |
| [任务沿革](versions/v0.1.0/task-list.md) | 原任务及后续发行里程碑，当前待办查 project-status |
| [v0.2.0 发行](versions/v0.2.0/release.md) | 瀑布流版本和历史镜像证据 |
| [v0.3.0 发行](versions/v0.3.0/release.md) | MIDI 跟弹与页内确认 |
| [v0.3.1 发行](versions/v0.3.1/release.md) | 菜单开关、文件名显示补丁 |
| [v0.3.2 发行](versions/v0.3.2/release.md) | 指法及谱面大小修复 |
| [v0.4.0 发行](versions/v0.4.0/release.md) | 新曲库管理、schema 1 与 latest 标签 |
| [v0.4.1 发行](versions/v0.4.1/release.md) | 固定画幅的复杂谱面缩放 |
| [v0.4.2 发行](versions/v0.4.2/release.md) | 存储层与全栈缺陷修复、安全依赖升级 |
| [v0.5.0 发行](versions/v0.5.0/release.md) | 个人教学平台、全 5 项 MIDI 跟弹能力、手动完成与统一 UI |
| [v0.6.0 发行](versions/v0.6.0/release.md) | 全 8 门官方课程体系（7 门 `v2.0.0` ＋ `piano-starter` v1.0.1）、技能树 4 路线与长课阅读配套 |

## 如何维护本套文档

- 新功能先确定产品规则、数据／接口、交互和验收，再开发。设计图、计划和实际运行结果分别标明。
- 功能改变时同步对应使用、API、架构或操作步骤，更新当前状态与阶段记录。历史发布说明保留对应版本事实。
- 新增文档登记到本目录，必要的接手入口同步 scripts/check-docs.mjs 的 required 清单。
- 更新依赖、浏览器或环境时写出实际版本和未运行项。凭据、用户谱、备份、原站快照不放入仓库。
- 执行 npm.cmd run docs:check 和 git diff --check，再人工检查命令与内容真实性。验证工具通过不代替产品验收。
