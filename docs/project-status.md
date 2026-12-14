# 当前状态、验证基线与后续工作

核对日期为 2026-12-14。应用版本为 v0.6.0（正式发布标签 `v0.6.0` 指向 `1bdfec0`；`main` 主干在 `v0.6.0` 基础上已增量落地失焦继续播放示例设置，尚未切新发布标签），在 `v0.5.0` 基础上交付 UI v2 统一、`piano-starter` v1.0.1、教学平台 P0 缺陷修复与 P1 跨包技能树 4 路线配套、长课阅读配套（视口懒加载示范／阶段导航条含吸顶防遮挡／推荐可选徽章）及**全部 7 门 v2 技能树课程包 `v2.0.0` 五阶讲练穿插体系**（连同 `piano-starter` v1.0.1 合计 **8 包 29 单元 109 课、78 SVG、370 份 MusicXML、8,940 音符**）。本文记录当前事实，阶段历史见[阶段记录](stage-summary.md)，功能入口见[接手指南](handoff.md)。

## 已交付与已知边界

| 领域 | 状态与依据 |
|---|---|
| 首版复刻 | [v0.1.0 审计](versions/v0.1.0/release-audit.md)完成代表场景，账号和分享不在个人部署范围 |
| 瀑布流 | v0.2.0 起交付。v0.3.2 补指法和下一组预览，v0.4.1 修复复杂谱面裁切并固定画幅缩小 |
| MIDI 输入与跟弹 | v0.3.0 起交付，v0.3.1 将开关收进设置。输入模拟、虚拟通路、历史用户实琴证据分列 |
| 曲库管理 | v0.4.0 交付搜索筛选、别名、标签、隐藏删除、拖放多选、原谱导出及 schema 1 迁移 |
| 教学平台（W1–W5 及 v2 跨包技能树配套） | v0.5.0 交付核心平台与 5 项 MIDI 能力；`4a3b28d` 进一步修复课内练习透传 `requiredCapabilities`、解耦自查与整课手动完成、统一 `difficulty` 兼容 `rhythmTolerance`、补齐内嵌示范 `0.9×` 速度及 Windows 目录重命名重试，并在 `formatVersion: 1`／schema 3 零迁移下落地 `track/order/satisfies/level/跨包 prerequisites/nextUnits`、首页 4 路线切换器、卡片单元胶囊、多 ZIP 批量导入与跨包导航（外部音视频 `media.audio` / `media.video` 仍暂缓并保留能力降级） |
| 官方零基础启蒙包（`piano-starter` v1.0.1） | 已交付并通过校验与浏览器验收：`courses/piano-starter/` 定位为 Lv.0 综合启蒙体验包（`U00–U08`，9 单元 22 课，15 SVG + 23 MusicXML + `SOURCES.md`），v1.0.1 已补齐 `track: "starter"`、`order: 0`、`satisfies`（覆盖 6 个 Lv.1 单元推荐前置）、`level: "Lv.0"`、`U08` Lv.2 `nextUnits` 与标准 `difficulty` 字段，按需打包导入 |
| v2 技能树课程体系（7 包 20 单元 87 课） | [总粗大纲](design/curriculum-master-syllabus.md)与全部 7 份子大纲规格已 100% 细化并升级至 `v2.0.0` 五阶讲练穿插蓝图，已补齐[生产准备指南](design/v2-course-production-guide.md)、[课程设计标准](design/v2-course-design-standard.md)、[滚动开发总计划](design/v2-course-development-plan.md)及 **Batch 0 零依赖制课工具链**；**全部 7 门 v2 课程包均已升级交付至 `v2.0.0`**（Batch V2-1：`piano-integration` 12 课 30 谱 83 练 ＋ `piano-play-melody` 14 课 41 谱 94 练；Batch V2-2：`piano-rhythm` 13 课 56 谱 89 练 ＋ `piano-technique` 14 课 66 谱 100 练；Batch V2-3：`piano-play-chords` 13 课 53 谱 94 练；Batch V2-4：**`piano-foundations`** 范式 G 声音先行 8 课 34 谱 45 练 ＋ **`piano-reading`** 范式 D 全 `sheet` 视奏先弹后核对 13 课 67 谱 82 练），合计 **347 份 MusicXML、587 项正文练习（385 必做 ＋ 202 推荐可选）＋ 62 项隐藏 `0.75×` 补练 `REM`**，全部 100% 保留 `v1.0.0` 既有 ID 兼容历史进度，全 8 包（含 `piano-starter` v1.0.1）联合批量导入与 4 路线联检通过 |
| UI | 曲库首页、学习中心与课程详情共用通栏浅白顶栏、主题令牌（`theme-tokens.css`）与暖米白底色；学习中心含路线切换条、推荐下一步引导、单元胶囊、内联示范谱自适应高度与 `390px` 窄屏无溢出、全局键盘范围继承（`pianospace.keyboard.range.v1`）；主播放器设置与教材内嵌示范支持全局同步的「失焦继续播放示例／失焦续播」开关（`pianospace.backgroundDemoPlay.v1`，默认关闭；开启后切后台仅续播示例并将传输前瞻放宽至 2.0s，活跃 MIDI 跟弹仍照常暂停）；曲库树形列表、下拉菜单、站内弹窗与管理标签 |
| 数据与部署 | Node.js 24＋SQLite，原谱文件保存；同 LAN 共享。Compose 使用 latest，可锁版本 |
| 离线 | 代表页面、谱例和采样缓存已验，不等于可离线修改共享曲库 |
| 许可 | 原站应用与部分素材授权待核实，具体来源与已确认许可证见[资源声明](resource-use.md) |

## 本轮状态梳理（2026-11-30）

- 继 2026-11-29 完成 UI v2（`58dafa0`）与 `piano-starter` v1.0.0（`eb90786`）后，本轮在 `main` 上连续落地两项里程碑：
  1. `8160eeb`：完成 v2 多路线技能树课程体系总粗大纲与全部 7 份完整版子大纲细化（7 门独立课程包、20 个粗章节、87 节微课，累计需复用 16 次 SVG／21 份 MusicXML、新增 47 张 SVG／137 份 MusicXML）。
  2. `4a3b28d`：完成教学平台 P0 缺陷修复（透传 `requiredCapabilities` 激活真力度/时值/休止检查、自查与整课完成解耦、`difficulty` 兼容、内嵌试听速度与窄屏折行、Windows `renameSync` 短退避重试）与 P1 跨包技能树配套（新增 `web/assets/learn-routes.js`、`test/learn-routes.test.mjs`、`tools/verify-learn-v2.mjs`），同步将 `courses/piano-starter/` 升至 `v1.0.1` 并更新[作者指南](design/course-authoring-guide.md)。
- 本轮实际执行并通过：`npm.cmd run frontend:build`、`npm.cmd run assets:check`（48 项）、`npm.cmd run docs:check`（81 份 Markdown）、`npm.cmd run course:validate -- courses/piano-starter`（`v1.0.1`，9 单元 22 课，0 未支持能力）、`npm.cmd test`（106 项全通过）、`npm.cmd run learn:verify`（CLI + W2/W3/W5/V2 浏览器全链路通过，含模拟 MIDI 实测 `practice.dynamics` `4/4` 达标落盘、多包批量导入、路线切换、启蒙包覆盖直通 `F02` 与 `390px` 零溢出）与 `git diff --check`。
- 下一步建议：用 61 键实体电钢琴抽验 `piano-starter` v1.0.1 关键课（尤其刚激活真实判定透传的 `U03/U04/U08`）按手感微调 `passRules`；按[总粗大纲](design/curriculum-master-syllabus.md)排期开工制作首批 v2 技能树课程包（如 `piano-foundations`＋`piano-reading` 或 `piano-play-chords`）；发版前补跑 `midi:verify` / `practice:verify` / 曲库回归再发布新版本镜像。未跟踪的本地 `work/` 保持不入库。

## 已有功能验证基线

环境为 Windows、Node.js 24.18.0、Git 2.54.0.windows.1、Docker CLI 29.5.3。浏览器回归使用本机 Chrome 158.0.8127.108 和 Edge 158.0.4370.61。运行结果适用于此次环境，不保证其他驱动和浏览器版本。

| 检查 | 最新实跑时间与结果 |
|---|---|
| frontend:build 与 assets:check | **2026-12-14 复验通过**，48 项来源资源、含 `page-Do55fU4S.js`（失焦续播开关与后台 2.0s 前瞻调度补丁）、`learn-demo.js`（视口懒渲染、全局同步「失焦续播」按钮与后台曲末/循环定时器）、`learn-routes.js`、`learn-markdown.js`、`learn-view.js` 与 `learn.css` 的离线预缓存校验通过 |
| npm.cmd test | **2026-12-14 通过**，116 项全通过（新增 `waterfall-transport.test.mjs` 后台示例播放 2.0s 前瞻与 MIDI 跟弹隔离单测；含 `test/course-builder.test.mjs` 8 项与 `test/learn-markdown.test.mjs` 3 项，永久联检全部 **8 门**真实课程包 = 29 单元 109 课跨包 DAG 0 错 0 环） |
| learn:verify | **2026-12-14 通过**，10 项 CLI 校验（含全 8 门真实课程包：7 门 `v2.0.0` ＋ `piano-starter` v1.0.1 ＋ 2 测试夹具）＋ W2、W3、W5 与 V2 浏览器全链路通过 |
| course:verify | **2026-12-04 通过**，全 8 门课程包 `--all --static-only`（29 单元 109 课、78 SVG、**370 份谱、8,940 音符**）0 错 0 警；**全部 7 门 `v2.0.0` 课程包均完成 `--check-all-exercises` 全量真浏览器验收**（`piano-foundations` 45/45、`piano-reading` 82/82、`piano-integration` 83/83、`piano-play-melody` 94/94、`piano-rhythm` 89/89、`piano-technique` 100/100、`piano-play-chords` 94/94，累计 **587/587 练习启动通过**）、全 649 组生产引擎配置审计、`v1.0.0 → v2.0.0` 升级进度保留及全 8 包一次性多 ZIP 批量导入＋4 路线联检全通过 |
| docs:check／差异检查 | **2026-12-14 通过**，85 份 Markdown 必要入口与本地链接有效，`git diff --check` 干净 |
| doctor | 2026-11-29 基线通过（Node／Git／Docker CLI，本轮未复跑） |
| npm.cmd audit | 2026-11-29 基线通过（0 vulnerabilities，`fast-xml-parser` 5.12.1，本轮未改依赖未复跑） |
| verify-library-ui.mjs | 2026-11-28 基线通过（Chrome 桌面／390px、拖放、标签、导出、旧链接、离线，本轮未复跑） |
| verify-library-upgrade.mjs | 2026-11-28 基线通过（v0.3.2 旧库迁移、二次启动、内置删除记录、旧备份回退，本轮未复跑） |
| verify-library-cache.mjs | 2026-11-28 基线通过（旧缓存隔离、新曲库接管及清理，本轮未复跑） |
| midi:verify | **2026-12-02 通过**（Chrome、Edge 模拟及 14 项单测通过，system=not-run，physicalHardware=not-tested） |
| practice:verify | **2026-12-14 通过**（Chrome、Edge 双浏览器八组页面、原生离线音频与 `verify-practice-targets` 全通过，system=not-run，hardware=not-tested；另完成 Chrome 专项 E2E 验证主播放器与教材示范失焦续播开关、刷新持久化、跨视图/多卡联动、活跃 MIDI 跟弹切后台仍暂停及 `390px` 零溢出） |

本次跟弹统一回归报告保存在本机 `.local/practice-suite-2026-12-13T17-05-26-591Z/report.json`。这些目录不进仓库，接手者按[验证指南](testing.md)重建证据。

本次未使用外接琴、重启 loopMIDI、操作用户曲库或升级已部署容器。历史系统与实琴通过记录见[MIDI 输入验证](design/midi-verification.md)和[跟弹交付审计](design/midi-practice-delivery.md)。

## 发布证据与当前权限

仓库内保留的最新 v0.6.0 发布记录指向[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.6.0)和[发布任务 47461880133](https://github.com/secludewolf/PianoSpace/actions/runs/47461880133)（标签基线 `1bdfec0`）。两个镜像标签 `0.6.0`／`latest` 摘要均为 `sha256:10005ac39e8b5ee64d551365eb53103a03fda692172bac8a7279a258dda35422`，均已通过匿名拉取与容器运行验证（含 `/api/learn/courses`、`learn-routes.js`、`learn-stage-nav`、`learn-badge-optional`、`IntersectionObserver` 与 `scroll-margin-top` 检查）；Release 同步附带 `compose.release.yaml` 与全部 8 门官方课程 ZIP 包（`piano-starter-1.0.1.zip` ＋ 7 门 `*-2.0.0.zip`）。

（此前 v0.5.0 发布记录见 [GitHub Release v0.5.0](https://github.com/secludewolf/PianoSpace/releases/tag/v0.5.0) 与[发布任务 46226249432](https://github.com/secludewolf/PianoSpace/actions/runs/46226249432)，镜像摘要为 `sha256:235d1ff06a097bc62b3c0d7f7aae7bfeb7057fbf50a4cde6622e5941f0789d89`；v0.4.2 发布记录见 [GitHub Release v0.4.2](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.2)，镜像摘要为 `sha256:dd5f3929e6d5c3bf93976511627d9190daae9aaebc83fb27542da4e9bc0785d2`；v0.4.1 发布记录见 [GitHub Release v0.4.1](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.1)。）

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
