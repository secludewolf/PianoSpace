# 琴间新增教学能力提案

更新：2026-11-28｜状态：**首版产品边界与 W0 技术合同已冻结，待授权后进入 W1 工程实施。**

## 本目录的用途

集中保存新增章节式学练能力的产品想法、UI、课程文件组织和工程拆分，供持续讨论、修改与补全。用户明确要求先打磨 idea，思路明确后再考虑开发。本目录不是当前功能说明、已批准任务列表或发布计划。

课程内容、页面细节、文件语法、数据模型、达标规则、首版范围均可调整。P/W 编号只便于讨论，不代表开发任务已激活，也不代表工期或版本承诺。

## 阅读导航

| 文档 | 讨论内容 |
| --- | --- |
| [平台与课程分离的迭代方案](platform-course-workflow.md) | 本轮重点：平台与测试课程先行，作者工具包交付后再制作正式课程 |
| [W0 课程格式与能力合同](w0-course-format-contract.md) | ZIP 安全边界、`course.json`/`unit.json` 规范、能力清单、达标规则与最小样例 |
| [W0 播放器桥接与存储合同](w0-platform-bridge-and-storage.md) | 路由导航、`CoursePracticeLaunch`/结果契约、SQLite v2 表结构、REST API 与异常态 |
| [功能设计稿 v0.2](functional-specification.md) | 已确认首版产品规则、学习与制课流程、状态及验收场景 |
| [软件功能设计](software-design.md) | 产品目标、学习循环、进度与能力、判定边界 |
| [UI 设计与图册](ui-design.md) | 学习首页、课程详情、练习、结果与教材衔接，8 张 PNG |
| [课程文件结构与 MusicXML 边界](course-format-design.md) | Markdown、MusicXML、JSON、ZIP 的分工与候选目录 |
| [软件功能与工作包](engineering-work-packages.md) | 从软件角度的新增模块、对象、接口责任和 W0—W5 候选拆分 |
| [能力阶段路线](development-roadmap.md) | 从用户能力角度讨论 P0—P7，包含首版与后续候选 |
| [想法与决策记录](ideas-and-decisions.md) | 已明确边界、待讨论问题、变更记录与维护方式 |
| [接续说明](continuation.md) | 图稿已知问题、待确认点和将来转入正式设计的条件 |
| [课程大纲原文](source/钢琴学练一体课程流程大纲.md) | 用户提供的 U00—U18、K01—K40 基线，保留原样 |
| [教程与交互软件调研及课程大纲蓝图](curriculum-research-and-syllabus-draft.md) | Simply Piano 等 5 款软件与 Faber/Alfred 教材调研、6 大卡点破局与 U00–U08 试点蓝图 |

## 目录结构

```text
teaching-learning/
  README.md
  platform-course-workflow.md
  functional-specification.md
  software-design.md
  ui-design.md
  course-format-design.md
  engineering-work-packages.md
  development-roadmap.md
  ideas-and-decisions.md
  continuation.md
  source/                  原始课程大纲副本
  ui/                      8 张选定 UI 概念图
```

这是**设计提案目录**，不要与 course-format-design.md 中建议的“可运行课程包目录”混淆。本目录不包含已实现的课程功能、可运行课程包或已校验练习谱。

## 当前证据与限制

- 当前项目为 C:/Users/18638/Desktop/AI/Piano。2026-11-26 已只读核对相关跟弹代码，未重新执行播放器或实琴回归。
- 本目录由原 docs/design/chapter-learning 集中整理而来，已有文档、8 张图与原大纲均保留。
- UI 为 imagegen 内置工具生成的视觉示意，06/07 使用修订版。不能作为精确乐谱、键盘几何或程序验收依据。
- 原大纲来自 C:/Users/18638/Documents/Codex/2026-11-25/new-chat/outputs/钢琴学练一体课程流程大纲.md，source 中保留副本。
- 本轮方向改为平台功能与测试课程先行，正式 U00—U03 不再作为平台首版交付前置；可作为后续课程试点候选。文件格式与精确范围仍待评审。

## 后续如何更新

每轮讨论更新对应专题文档，并在想法与决策记录中写清“提出、讨论中、已确认、暂缓、被替代”。只在用户明确确认时把建议升级为已确认；不要把归档或要求继续讨论当成开发批准。

不在原大纲副本中直接改写课程路线；新设想写入提案文档。新图用新文件名，图册明确选择哪版，记录已知瑕疵。暂不生成实施任务、修改生产代码或触发镜像发布。
