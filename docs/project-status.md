# 当前状态、验证基线与后续工作

核对日期为 2026-11-21。本次接手整理前 HEAD 为 `8263c96`，应用版本 v0.4.1，发布标签基线为 `a6be0c6`。本文记录当前事实，阶段历史见[阶段记录](stage-summary.md)，功能入口见[接手指南](handoff.md)。

## 已交付与已知边界

| 领域 | 状态与依据 |
|---|---|
| 首版复刻 | [v0.1.0 审计](versions/v0.1.0/release-audit.md)完成代表场景，账号和分享不在个人部署范围 |
| 瀑布流 | v0.2.0 起交付。v0.3.2 补指法和下一组预览，v0.4.1 修复复杂谱面裁切并固定画幅缩小 |
| MIDI 输入与跟弹 | v0.3.0 起交付，v0.3.1 将开关收进设置。输入模拟、虚拟通路、历史用户实琴证据分列 |
| 曲库管理 | v0.4.0 交付搜索筛选、别名、标签、隐藏删除、拖放多选、原谱导出及 schema 1 迁移 |
| UI | 暖白单栏树形列表；操作用下拉菜单，表单用站内弹窗，点击外部关闭；标签候选／保留区、管理标签及悬浮删除确认 |
| 数据与部署 | Node.js 24＋SQLite，原谱文件保存；同 LAN 共享。Compose 使用 latest，可锁版本 |
| 离线 | 代表页面、谱例和采样缓存已验，不等于可离线修改共享曲库 |
| 许可 | 原站应用与部分素材授权待核实，具体来源与已确认许可证见[资源声明](resource-use.md) |

## 本次直接验证

环境为 Windows、Node.js 24.18.0、npm 11.16.0、Git 2.54.0.windows.1。浏览器回归使用本机 Chrome 157.0.8103.80 和 Edge 158.0.4370.33。运行结果适用于此次环境，不保证其他驱动和浏览器版本。

| 检查 | 2026-11-21 实际结果 |
|---|---|
| doctor | Node／Git 通过，Docker CLI 存在但 Engine 未运行，属于可选能力 |
| frontend:build 与 git diff --exit-code -- web/ | 通过，已提交生成资源可重现 |
| npm.cmd test | 85 项通过 |
| assets:check | 48 项来源资源、适配模块与缓存哈希检查通过 |
| verify-library-ui.mjs | Chrome 桌面／390px、拖放、标签候选／保留、悬浮确认、空白关闭、导出、旧链接、离线通过 |
| verify-library-upgrade.mjs | v0.3.2 旧库迁移、二次启动、早期内置删除记录、旧备份回退通过 |
| verify-library-cache.mjs | 旧缓存隔离、新曲库接管及清理通过 |
| 干净目录安装 | Git 归档代码＋本次文档，在 .local/handoff-clean-20261121 重新 npm ci、构建、85 项测试、资源与文档检查通过；不依赖主目录 node_modules |
| 备份恢复脚本 | 新曲库上传自制谱，停止服务后 backup，restore 到新目录，原 ID 和文件字节一致 |
| midi:verify | Chrome、Edge 模拟及真实 API 能力探测通过，system=not-run，physicalHardware=not-tested |
| practice:verify | 双浏览器八组页面检查、原生音源、目标解析和 85 项 Node 测试通过，system=not-run，hardware=not-tested |
| docs:check／差异检查 | 51 份 Markdown 必要入口与本地链接有效，文档目录覆盖全部 docs Markdown，git diff --check 通过 |

浏览器统一回归的机器报告保存在本机 `.local/practice-suite-2026-11-21T08-02-30-814Z/report.json`，MIDI 模拟报告保存在 `.local/midi/2026-11-21T08-02-17-674Z/report.json`。这些目录不进仓库，接手者按[验证指南](testing.md)重建证据。首次受限环境中 Edge 启动退出，普通 Windows 环境重跑成功，原失败报告仍保留在 `.local/midi/2026-11-21T08-01-34-775Z/`。

本次未使用外接琴、重启 loopMIDI、操作用户曲库或升级已部署容器。历史系统与实琴通过记录见[MIDI 输入验证](design/midi-verification.md)和[跟弹交付审计](design/midi-practice-delivery.md)。

## 发布证据与当前权限

仓库内保留的 v0.4.1 发布记录指向[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.4.1)和[发布任务 41853849118](https://github.com/secludewolf/PianoSpace/actions/runs/41853849118)。当时两个镜像标签 0.4.1／latest 摘要均为 `sha256:0221f313c1aeabb7e22c71db909e4feaf796ca34abda926fe3332a247be8f7c7`。

2026-11-21 受限环境中的 gh release 请求返回 401、Actions 请求返回 404。切换到普通 Windows 环境后，只读复核确认 v0.4.1 Release 为非草稿、41853849118 发布任务 completed／success。Git 远端 main 与本地提交一致。两种环境的凭据访问能力不同，排障时不要把受限环境返回的 404 当成远端对象不存在。Docker Engine 未运行，本次未重拉容器。接手者使用自己的 GitHub 身份及发布权限按[发布流程](operations.md)执行。

## 后续工作入口

| 项目 | 建议动作与完成证据 | 优先级／性质 |
|---|---|---|
| 复杂谱面适配回归可复现 | 将有上下和弦文字、加线、指法的自制谱及三尺寸几何、点击定位验证固化到浏览器工具；原 Gate of Steiner 用户谱不随仓库分发 | 后续验证改进 |
| 新硬件接入 | 新琴或驱动更换时记录型号／浏览器版本，重做识别、和弦、重复、踏板、断线及输入声音 | 条件触发的人工补验 |
| 第二台实体设备曲库管理 | 两台真实设备刷新核对标签、移动、隐藏；已有双地址测试只覆盖同机上下文 | 补充验收 |
| 发布权限 | 本次已只读确认现有 Release／workflow，下一次发布前仍需核对接手者的 Actions 触发与仓库 Secret 管理权限 | 下一次发布前 |
| 资源授权 | 向原作者核实未确认资源许可，或明确替换资源后重新验收 | 已知待核实项 |
| XML 依赖低危公告 | npm audit 检出 fast-xml-parser 5.11.2 的 GHSA-474x-hrwr-fgx4。公告要求启用非默认 stopNodes，当前 server/app.mjs 两处 XMLParser 配置未启用该选项。公告修复版为 5.12.0，npm 建议升级候选为 5.12.1，升级后仍需验证 MusicXML／MXL 标题与上传校验 | 依赖维护待办 |
| 曲库增强 | 重复导入提醒、最近打开、带标签别名目录的完整备份恢复 UI | 需求候选，未安排开发 |
| 更多练习能力 | 历史成绩、麦克风识音、指法辅助、多端同步等先另立需求和验收 | 需求候选 |

当前没有据本次测试确认的功能阻塞缺陷。候选功能不作为本轮已授权的开发任务。每次接续先记录目标、源码基线和验证条件，再更新对应设计、实现与结果。

依赖公告来自 2026-11-21 的 npm audit，严重度为 low，本次保留现有锁版本并记录待办。公告入口为 [GHSA-474x-hrwr-fgx4](https://github.com/advisories/GHSA-474x-hrwr-fgx4)，后续以实际更新时公告和测试结果为准。
