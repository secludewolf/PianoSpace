# 当前状态、验证基线与后续工作

核对日期为 2026-11-28。应用版本为 v0.4.2，完成存储层、前后端边界缺陷修复与 `fast-xml-parser@5.12.1` 安全升级。本文记录当前事实，阶段历史见[阶段记录](stage-summary.md)，功能入口见[接手指南](handoff.md)。

## 已交付与已知边界

| 领域 | 状态与依据 |
|---|---|
| 首版复刻 | [v0.1.0 审计](versions/v0.1.0/release-audit.md)完成代表场景，账号和分享不在个人部署范围 |
| 瀑布流 | v0.2.0 起交付。v0.3.2 补指法和下一组预览，v0.4.1 修复复杂谱面裁切并固定画幅缩小 |
| MIDI 输入与跟弹 | v0.3.0 起交付，v0.3.1 将开关收进设置。输入模拟、虚拟通路、历史用户实琴证据分列 |
| 曲库管理 | v0.4.0 交付搜索筛选、别名、标签、隐藏删除、拖放多选、原谱导出及 schema 1 迁移 |
| 教学平台（首版 W1–W5） | 已完成 SQLite schema 2 迁移、`/api/learn/*` 服务端存储、安全 Markdown 阅读与内嵌试听、课内跟弹桥接与偏好隔离、讲解侧栏、幂等重试、完整 `test-suite` 与独立作者工具包指南（未发布新版镜像） |
| UI | 暖白单栏树形列表；操作用下拉菜单，表单用站内弹窗，点击外部关闭；标签候选／保留区、管理标签及悬浮删除确认 |
| 数据与部署 | Node.js 24＋SQLite，原谱文件保存；同 LAN 共享。Compose 使用 latest，可锁版本 |
| 离线 | 代表页面、谱例和采样缓存已验，不等于可离线修改共享曲库 |
| 许可 | 原站应用与部分素材授权待核实，具体来源与已确认许可证见[资源声明](resource-use.md) |

## 本次直接验证

环境为 Windows、Node.js 24.18.0、Git 2.54.0.windows.1、Docker CLI 29.5.3。浏览器回归使用本机 Chrome 158.0.8127.88 和 Edge 158.0.4370.45。运行结果适用于此次环境，不保证其他驱动和浏览器版本。

| 检查 | 2026-11-28 实际结果 |
|---|---|
| doctor | Node／Git／Docker CLI 通过 |
| frontend:build 与 assets:check | 通过，48 项来源资源、适配模块与新缓存哈希 `pianospace-c7b00c8915a5` 校验通过 |
| npm.cmd test | 88 项通过（含幽灵曲目删除、畸形输入 400、超限 JSON 文案、HEAD、MIDI 并发取消、空采样安全、跨谱表缩放换算） |
| npm.cmd audit | 0 vulnerabilities（`fast-xml-parser` 已由 5.11.2 升至 5.12.1） |
| verify-library-ui.mjs | Chrome 桌面／390px、拖放、标签候选／保留、悬浮确认、空白关闭、导出、旧链接、离线通过 |
| verify-library-upgrade.mjs | v0.3.2 旧库迁移、二次启动、早期内置删除记录、旧备份回退通过 |
| verify-library-cache.mjs | 旧缓存隔离、新曲库接管及清理通过 |
| midi:verify | Chrome、Edge 模拟及真实 API 能力探测通过，system=not-run，physicalHardware=not-tested |
| practice:verify | 双浏览器八组页面检查、原生音源、目标解析和 88 项 Node 测试通过，system=not-run，hardware=not-tested |
| docs:check／差异检查 | 62 份 Markdown 必要入口与本地链接有效，git diff --check 通过 |

本次跟弹统一回归报告保存在本机 `.local/practice-suite-2026-11-28T08-10-08-574Z/report.json`。这些目录不进仓库，接手者按[验证指南](testing.md)重建证据。

本次未使用外接琴、重启 loopMIDI、操作用户曲库或升级已部署容器。历史系统与实琴通过记录见[MIDI 输入验证](design/midi-verification.md)和[跟弹交付审计](design/midi-practice-delivery.md)。

## 发布证据与当前权限

仓库内保留的最新 v0.4.2 发布记录指向[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.2)和[发布任务 46125299218](https://github.com/secludewolf/PianoSpace/actions/runs/46125299218)（标签基线 `46aeff0`）。两个镜像标签 `0.4.2`／`latest` 摘要均为 `sha256:dd5f3929e6d5c3bf93976511627d9190daae9aaebc83fb27542da4e9bc0785d2`，均已通过匿名拉取与容器运行验证。2026-11-28 发布完成后已清理此前的 7 条历史 Actions 运行记录，当前 Actions 历史仅保留 `46125299218`。

（此前 v0.4.1 发布记录见 [GitHub Release v0.4.1](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.1)，镜像摘要为 `sha256:0221f313c1aeabb7e22c71db909e4feaf796ca34abda926fe3332a247be8f7c7`；其对应历史 Actions 记录已于本次清理。）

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
