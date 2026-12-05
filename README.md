# 琴间 PianoSpace

你的私人练琴空间。项目仓库：[secludewolf/PianoSpace](https://github.com/secludewolf/PianoSpace)。

以 [此瞬练琴](https://piano.cishoon.top/#/) 为参考，先实现可在本地部署的功能复刻，再进行独立调整与迭代。

当前版本为 v0.6.0，完整交付全套 8 门官方钢琴课程体系（`piano-starter` v1.0.1 ＋ 7 门 `v2.0.0` 五阶讲练穿插技能树课程，共 29 单元 109 课）、学习中心 4 路线切换与多 ZIP 批量导入、长课阶段导航与懒加载示范、全部 5 项 MIDI 跟弹能力及全站统一 UI v2。共享曲库与课程数据由本地 Node.js＋SQLite 服务保存。版本内容与升级步骤见[发布说明](docs/versions/v0.6.0/release.md)。

首版范围：Windows 本机＋局域网，个人共享曲库和完整播放器；账号与分享未纳入本版。

## Docker 镜像

镜像仓库在 [Docker Hub](https://hub.docker.com/r/secludewolf/pianospace)。Compose 默认使用 `secludewolf/pianospace:latest`，需要锁定版本时在 `.env` 设置 `PIANOSPACE_TAG=0.6.0`。启动或升级：

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

本机访问 `http://127.0.0.1:4173/`。容器监听所有容器网卡，端口映射同时在主机网卡开放；仅在受信任局域网使用，并由 Windows 防火墙限制访问。曲库保存在具名卷，逻辑名为 `pianospace-data`，实际名称通常带 Compose 项目前缀；它与原生启动的 `data/` 是两份独立曲库。升级沿用原部署目录及项目身份，先备份再拉取重建。备份、恢复与发布见[维护指南](docs/operations.md)。

## 启动

需要 Node.js 24.x。在项目目录执行：

```powershell
npm.cmd ci
npm.cmd start
```

本机打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)；在运行命令的终端按 `Ctrl+C` 停止。首次启动会在被 Git 忽略的 `data/` 创建 SQLite 数据库和曲谱目录。`npm.cmd ci` 按锁文件安装曲谱格式校验依赖，首次部署和更新依赖后执行。

局域网使用时，将 `PIANO_HOST` 指向当前电脑的局域网 IPv4 地址，例如：

```powershell
$env:PIANO_HOST='192.168.1.2'
npm.cmd start
```

然后在同一局域网设备访问 `http://192.168.1.2:4173/`。示例地址是测试时的本机地址，可能变化；查当前地址请运行 `Get-NetIPAddress -AddressFamily IPv4`。若其他设备无法连接，检查 Windows 防火墙入站规则。无账号模式下，能访问服务的设备都能修改曲库；只在受信任局域网使用，不做公网端口映射。完整操作见 [部署文档](docs/versions/v0.1.0/deployment.md)。

## 快速检查

在 Windows PowerShell 的项目根目录执行（Node.js 24.x、Git）：

```powershell
npm.cmd run doctor
npm.cmd run frontend:build
npm.cmd test
npm.cmd run assets:check
npm.cmd run docs:check
```

本地开发无需重新抓取参考站。`reference:snapshot` 仅在资源调查时运行，把公开资源保存到被 Git 忽略的 `.reference/`。

项目验证：`npm.cmd test`、`npm.cmd run assets:check`、`npm.cmd run frontend:build`。从参考站重新抓取资源的 `scripts/sync-reference.mjs` 仅在明确需要升级基线时运行，随后重建前端、复核差异和许可。

## 文档入口

开发人员从[接手指南](docs/handoff.md)开始，按[文档目录](docs/README.md)查阅现行规则和历史证据。当前事实、复跑结果、待办与权限边界集中在[项目状态](docs/project-status.md)。

- [本地开发操作](docs/development.md)
- [架构、源码所有权与数据流](docs/architecture.md)
- [测试与故障定位](docs/testing.md)
- [维护、备份恢复与发布](docs/operations.md)

- [曲谱管理开发设计与验收](docs/design/library-management-development.md) · [API 契约](docs/design/library-management-api.md) · [UI 图册](docs/design/library-management-ui.md)
- [课程作者工具包与制作指南](docs/design/course-authoring-guide.md)（校验：`npm.cmd run course:validate`、打包：`npm.cmd run course:pack`、教学平台验收：`npm.cmd run learn:verify`）

曲库管理页支持树形文件夹、列表上方搜索与排序、快捷标签和「已隐藏」视图。从曲目右侧菜单打开编辑弹窗，可修改显示名、别名与标签。将曲谱拖到曲库页面任意位置即可上传到根目录，失败项可在站内弹窗中重试。

- [MIDI 跟弹使用与自动回归](docs/design/midi-practice-usage.md)
- [MIDI 跟弹交付审计与实琴证据边界](docs/design/midi-practice-delivery.md)
- [MIDI 跟弹功能与 UI 设计](docs/design/midi-practice-design.md)
- [MIDI 跟弹开发计划与验收入口](docs/design/midi-practice-development.md)
- [MIDI 跟弹前置验证与模拟工具](docs/design/midi-preparation.md)
- [v0.3.2 发布说明与升级](docs/versions/v0.3.2/release.md)
- [v0.4.0 发布说明与升级](docs/versions/v0.4.0/release.md)
- [v0.4.1 发布说明与升级](docs/versions/v0.4.1/release.md)
- [v0.4.2 发布说明与升级](docs/versions/v0.4.2/release.md)
- [v0.5.0 发布说明与升级](docs/versions/v0.5.0/release.md)
- [v0.6.0 发布说明与升级](docs/versions/v0.6.0/release.md)
- [瀑布流功能与 UI 设计](docs/design/waterfall-view.md)
- [瀑布流使用说明](docs/design/waterfall-usage.md)
- [瀑布流开发计划、技术与验收准备](docs/design/waterfall-development.md)
- [协作与变更规则](AGENTS.md)
- [参考站分析与证据边界](docs/reference-analysis.md)
- [第三方代码与素材台账](docs/third-party.md)
- [资源来源与使用声明](docs/resource-use.md)
- [首版需求](docs/versions/v0.1.0/requirements.md)
- [技术设计与待定决策](docs/versions/v0.1.0/technical-design.md)
- [实施计划](docs/versions/v0.1.0/implementation-plan.md)
- [数据模型](docs/versions/v0.1.0/data-model.md)
- [部署与维护准备](docs/versions/v0.1.0/deployment.md)
- [已观察的 API 契约](docs/versions/v0.1.0/api-contract.md)
- [测试与验收](docs/versions/v0.1.0/acceptance.md)
- [本轮验收记录](docs/versions/v0.1.0/verification.md)
- [v0.1.0 交付审计](docs/versions/v0.1.0/release-audit.md)
- [任务清单](docs/versions/v0.1.0/task-list.md)
- [开发准备与能力](docs/development.md)
- [阶段记录](docs/stage-summary.md)

用户已允许分析与复用参考网页前端。项目不据此声称拥有原站代码和素材的再分发许可，详见[资源来源与使用声明](docs/resource-use.md)。
