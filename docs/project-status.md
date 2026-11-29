# 当前状态、验证基线与后续工作

核对日期为 2026-11-29。应用版本为 v0.5.0，交付教学平台 W1–W5、5 项 MIDI 跟弹能力（含长音保持、强弱力度、休止静音）、子章节手动/自查联动完成及全站统一 UI。本文记录当前事实，阶段历史见[阶段记录](stage-summary.md)，功能入口见[接手指南](handoff.md)。

## 已交付与已知边界

| 领域 | 状态与依据 |
|---|---|
| 首版复刻 | [v0.1.0 审计](versions/v0.1.0/release-audit.md)完成代表场景，账号和分享不在个人部署范围 |
| 瀑布流 | v0.2.0 起交付。v0.3.2 补指法和下一组预览，v0.4.1 修复复杂谱面裁切并固定画幅缩小 |
| MIDI 输入与跟弹 | v0.3.0 起交付，v0.3.1 将开关收进设置。输入模拟、虚拟通路、历史用户实琴证据分列 |
| 曲库管理 | v0.4.0 交付搜索筛选、别名、标签、隐藏删除、拖放多选、原谱导出及 schema 1 迁移 |
| 教学平台（W1–W5 及进阶判定） | v0.5.0 已正式发布：SQLite schema 3 迁移（含 `learning_lesson_marks`）、`/api/learn/*` 服务端存储、安全 Markdown 阅读与内联实时谱例试听、课内跟弹桥接与偏好隔离、讲解侧栏、幂等重试、子章节手动/自查联动完成、`practice.duration` / `practice.dynamics` / `practice.rest` 全部 5 项 MIDI 能力支持（外部音视频 `media.audio` / `media.video` 暂缓并保留能力降级）、完整 `test-suite` 与独立作者工具包指南 |
| 官方零基础课程（`piano-starter` v1.0.0） | 已交付并通过校验与真浏览器验收：`courses/piano-starter/` 含阶段 0–4（`U00–U08`，9 单元 22 课）、15 张原创 SVG、23 份原创／公版自编 MusicXML 与 `SOURCES.md`，按需 `npm.cmd run course:pack` 打包导入，不捆绑进默认镜像或曲库 |
| UI | 曲库首页、学习中心与课程详情共用通栏浅白顶栏、主题令牌（`theme-tokens.css`）与暖米白底色；学习路线双栏卡片、胶囊速度切换、内联示范谱自适应高度与 `390px` 窄屏无溢出、全局键盘范围继承（`pianospace.keyboard.range.v1`）；曲库树形列表、下拉菜单、站内弹窗与管理标签 |
| 数据与部署 | Node.js 24＋SQLite，原谱文件保存；同 LAN 共享。Compose 使用 latest，可锁版本 |
| 离线 | 代表页面、谱例和采样缓存已验，不等于可离线修改共享曲库 |
| 许可 | 原站应用与部分素材授权待核实，具体来源与已确认许可证见[资源声明](resource-use.md) |

## 本轮状态梳理（2026-11-29）

- 应用版本 `package.json` 仍为 `0.5.0`（上次正式镜像发布标签 `v0.5.0` 指向 `29bb6b9`）。本轮在 `main` 上完成了 UI v2 视觉统一（含 `.learn-demo-score` 渲染塌陷与 `390px` 窄屏溢出修复）以及首门正式零基础入门课程 `courses/piano-starter/` `v1.0.0`（`U00–U08` 共 9 单元 22 课）制作、打包与真浏览器验收。
- 本轮实际执行并通过：`npm.cmd run frontend:build`、`npm.cmd run assets:check`（48 项）、`npm.cmd run course:validate -- courses/piano-starter`（9 单元 22 课，0 项未支持能力）、`npm.cmd run course:pack`（`79,408` 字节）、全 22 课 Playwright Edge 渲染与示范试听验收、`npm.cmd run learn:verify`（W1/W2/W3/W5 全通过）、`npm.cmd run docs:check`（73 份 Markdown）与 `npm.cmd test`（101 项通过）。
- 下一步建议：用 61 键实体电钢琴抽验 `piano-starter` 关键课（`L02`/`L09`/`L11`/`L16`/`L22`）以按手感微调 `passRules`；为 Windows 下 `server/courses.mjs` 升级导入 `renameSync` 偶发 `EPERM` 补短退避重试；按需规划进阶课程 `piano-intermediate`（阶段 5–7）或新版镜像／Release 发布。未跟踪的本地 `work/` 保持不入库。

## 已有功能验证基线（本轮未复跑）

环境为 Windows、Node.js 24.18.0、Git 2.54.0.windows.1、Docker CLI 29.5.3。浏览器回归使用本机 Chrome 158.0.8127.88 和 Edge 158.0.4370.45。运行结果适用于此次环境，不保证其他驱动和浏览器版本。

| 检查 | 2026-11-29 实际结果 |
|---|---|
| doctor | Node／Git／Docker CLI 通过 |
| frontend:build 与 assets:check | 通过，48 项来源资源与本地适配产物校验通过 |
| npm.cmd test | 101 项通过（含曲库、课程包校验、SQLite v3 迁移与 `lesson-marks` / 自查联动、MIDI 输入、`practice.duration` / `practice.dynamics` / `practice.rest` 状态机与跨谱表缩放换算） |
| learn:verify | W1 CLI 校验打包、W2 阅读试听自查、W3 课内跟弹桥接与幂等重试、W5 全链路（SVG、双示范互斥、能力降级、手动标记、预览隔离、升级卸载）全部通过 |
| npm.cmd audit | 0 vulnerabilities（`fast-xml-parser` 已升至 5.12.1） |
| verify-library-ui.mjs | 2026-11-28 基线通过（Chrome 桌面／390px、拖放、标签、导出、旧链接、离线） |
| verify-library-upgrade.mjs | 2026-11-28 基线通过（v0.3.2 旧库迁移、二次启动、内置删除记录、旧备份回退） |
| verify-library-cache.mjs | 2026-11-28 基线通过（旧缓存隔离、新曲库接管及清理） |
| midi:verify | 2026-11-28 基线通过（Chrome、Edge 模拟及真实 API 探测，system=not-run，physicalHardware=not-tested） |
| practice:verify | 2026-11-28 基线通过（双浏览器八组页面检查，system=not-run，hardware=not-tested） |
| docs:check／差异检查 | 66 份 Markdown 必要入口与本地链接有效 |

本次跟弹统一回归报告保存在本机 `.local/practice-suite-2026-11-28T08-10-08-574Z/report.json`。这些目录不进仓库，接手者按[验证指南](testing.md)重建证据。

本次未使用外接琴、重启 loopMIDI、操作用户曲库或升级已部署容器。历史系统与实琴通过记录见[MIDI 输入验证](design/midi-verification.md)和[跟弹交付审计](design/midi-practice-delivery.md)。

## 发布证据与当前权限

仓库内保留的最新 v0.5.0 发布记录指向[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.5.0)和[发布任务 46226249432](https://github.com/secludewolf/PianoSpace/actions/runs/46226249432)（标签基线 `29bb6b9`）。两个镜像标签 `0.5.0`／`latest` 摘要均为 `sha256:235d1ff06a097bc62b3c0d7f7aae7bfeb7057fbf50a4cde6622e5941f0789d89`，均已通过匿名拉取与容器运行验证（含 `/api/learn/courses` 与教学静态资源检查）。

（此前 v0.4.2 发布记录见 [GitHub Release v0.4.2](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.2)，镜像摘要为 `sha256:dd5f3929e6d5c3bf93976511627d9190daae9aaebc83fb27542da4e9bc0785d2`；v0.4.1 发布记录见 [GitHub Release v0.4.1](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.1)。）

## 后续工作入口

| 项目 | 建议动作与完成证据 | 优先级／性质 |
|---|---|---|
| 复杂谱面适配回归可复现 | 将有上下和弦文字、加线、指法的自制谱及三尺寸几何、点击定位验证固化到浏览器工具；原 Gate of Steiner 用户谱不随仓库分发 | 后续验证改进 |
| 新硬件接入 | 新琴或驱动更换时记录型号／浏览器版本，重做识别、和弦、重复、踏板、断线及输入声音 | 条件触发的人工补验 |
| 第二台实体设备曲库管理 | 两台真实设备刷新核对标签、移动、隐藏；已有双地址测试只覆盖同机上下文 | 补充验收 |
| 发布权限 | 本次已只读确认现有 Release／workflow，下一次发布前仍需核对接手者的 Actions 触发与仓库 Secret 管理权限 | 下一次发布前 |
| 资源授权 | 向原作者核实未确认资源许可，或明确替换资源后重新验收 | 已知待核实项 |
| XML 依赖低危公告 | 已完成（2026-11-28）：`fast-xml-parser` 已升级至 5.12.1，`npm audit` 归零，MusicXML／MXL 解析与全套回归通过 | 已关闭 |
| 曲库增强 | 重复导入提醒、最近打开、带标签别名目录的完整备份恢复 UI | 需求候选，未安排开发 |
| 更多练习能力 | 历史成绩、麦克风识音、指法辅助、多端同步等先另立需求和验收 | 需求候选 |

当前没有据本次测试确认的功能阻塞缺陷。候选功能不作为本轮已授权的开发任务。每次接续先记录目标、源码基线和验证条件，再更新对应设计、实现与结果。

2026-11-28 已将 `fast-xml-parser` 升级至 5.12.1，[GHSA-474x-hrwr-fgx4](https://github.com/advisories/GHSA-474x-hrwr-fgx4) 对应告警已清零，并已完成 v0.4.2 标签、GitHub Release 与 Docker 镜像（`0.4.2`／`latest`）发布。
