# Windows 部署与维护准备

> 历史版本资料。本文的范围、计划、测试数字与部署地址对应当时版本；当前开发请先读[接手指南](../../handoff.md)，现行数据与接口见[架构](../../architecture.md)和[曲库 API](../../design/library-management-api.md)。

状态：本机服务和局域网地址已实际启动；用户确认同网手机/平板能打开测试曲库。用户选择跳过手机端写入操作，改以窄网页视口验证布局。

## 环境

- Windows 本机，Node.js 24.x；运行 `npm.cmd ci` 安装锁定的依赖，不需要 Docker。
- 默认监听 `127.0.0.1:4173`；局域网将 `PIANO_HOST` 设置为当前以太网/Wi-Fi IPv4，例如 `192.168.1.2`，而非使用 `0.0.0.0` 同时开放其他网卡。`PIANO_PORT` 可改端口。
- 仅在受信任局域网使用，无账号隔离，能访问服务的设备可修改共享曲库。不设置公网映射，不自动修改防火墙。
- 页面和 API 同源；任何原站 URL 不应成为核心运行依赖。

## 启动与停止

在 PowerShell 的项目根目录：

```powershell
npm.cmd ci
npm.cmd start
```

按 `Ctrl+C` 停止。启动会在 `data/piano.sqlite` 和 `data/scores/` 保存曲库。端口占用时临时设置 `$env:PIANO_PORT='4176'` 再启动。

### Docker 镜像 0.1.0

本节保留首版说明。当前 `compose.release.yaml` 默认跟随 `latest`，新版升级见[v0.4.0 发布说明](../v0.4.0/release.md)。复现下方 0.1.0 示例时请使用 v0.1.0 标签的 Compose 文件。

镜像 `secludewolf/pianospace:0.1.0` 使用 Node.js 24 Linux 基础镜像，包含 `v0.1.0` 标签的 `server/`、`web/`、运行依赖及资源来源/许可声明。镜像不包含 `data/`、用户曲谱、备份和原站原始快照。镜像已公开发布；原站应用和部分素材的再分发许可仍待核实，见[资源声明](../../resource-use.md)。

从 Docker Hub 拉取并启动：

```powershell
docker pull secludewolf/pianospace:0.1.0
docker compose -f compose.release.yaml up -d
```

`http://127.0.0.1:4173/` 为本机入口。容器默认监听 `0.0.0.0:4173`，端口映射允许同网设备通过主机 IP 访问；没有账号鉴权，须由主机防火墙限定受信任局域网。`pianospace-data` 是 Docker 管理的持久卷，与原生 `data/` 分开。容器重启仍使用原卷；停止运行 `docker compose -f compose.release.yaml down`，再次启动运行 `docker compose -f compose.release.yaml up -d`。更新镜像前先备份卷中的数据库与曲谱；当前不提供原生曲库到 Docker 卷的自动迁移。

仓库维护者在 GitHub Actions 中配置 `DOCKERHUB_TOKEN` 仓库密钥，再手动运行 `Publish Docker image` 工作流。工作流检出 Git 标签 `v0.1.0`，核对 `package.json` 为 `0.1.0`、构建镜像、启动并检查页面/API/内置曲谱，再推送 `0.1.0` 标签。镜像发布后须检查工作流结果和公开拉取结果，并验证曲谱持久化。

局域网访问示例：

```powershell
$env:PIANO_HOST='192.168.1.2'
npm.cmd start
```

地址按 `Get-NetIPAddress -AddressFamily IPv4` 的当前结果替换。Windows 防火墙若阻止第二台设备连接，仅为所需端口和受信任子网配置入站访问，不对公网开放。当前实测证明实体设备可打开页面，尚未验证实体设备写入一致性。

## 备份与恢复

先停止服务，再运行 `npm.cmd run backup`。它把数据库与曲谱复制到新的 `backups/<时间戳>/`，不覆盖已有备份。恢复时运行：

```powershell
node scripts/restore.mjs backups/<时间戳> .local/restored
$env:PIANO_DATA_DIR='.local/restored'
npm.cmd start
```

恢复拒绝覆盖已存在的目标目录。检查 `/api/songs` 中曲目与文件夹数量并打开曲目播放后，再考虑切换工作数据。不要只复制 SQLite 文件而漏掉 `scores/`。

## 更新与回退

停止服务并备份数据，再更新代码；执行 `npm.cmd ci`、`npm.cmd run frontend:build`、`npm.cmd run assets:check`、`npm.cmd test`，启动后确认曲库和播放器。Service Worker 的缓存版本由预缓存页面、脚本、样式、图标和 worker 内容生成。脚本和样式响应要求浏览器重新校验；旧 worker 用同一缓存提供页面壳和模块，新 worker 等旧页面关闭后才接管。更新后关闭所有 PianoSpace 标签页，再打开页面；如果仍显示旧版本，再关闭并重新打开一次，让浏览器发现并启用待更新的 worker。若回退代码，使用备份恢复到独立目录并验证曲谱；当前数据模型尚无迁移机制，不对未来 schema 版本承诺直接回退。已用备份恢复数据配合较早的 `c4faaad` 服务读取曲库和打开曲谱，验证当前同结构版本的回退路径。

## PWA 与离线边界

在线练琴是本机与局域网的共同要求；安装和离线缓存按 localhost/HTTPS 等安全上下文能力验证。普通局域网 HTTP 不承诺 PWA 安装。页面缓存不等于服务器曲谱缓存，断网时必须明确告知不可读取，不能一直显示加载中。

如后续要求所有局域网设备都可安装 PWA，再扩展受信任 HTTPS 部署流程；本轮不安装证书或变更设备信任配置。

## 验收证据

2026-10-24 已用测试目录在端口 4174 运行、创建和弦谱及文件夹，停止后备份、恢复到独立目录并重启，API 返回原有曲目与文件夹。以太网地址 `192.168.1.2:4175` 从本机及 WSL 环境请求 `/api/songs` 返回 200，用户确认同网手机/平板可打开页面。另用早期 `c4faaad` 服务读取恢复出的 1 首曲谱和 1 个文件夹，浏览器打开曲谱成功。该次未验证实体设备写入或音频听感；后续本机听音、离线缓存和网页手机视口验收见[验收记录](verification.md)。

2026-10-25 更新后，先分别停止默认 4173 与局域网测试 4175 的旧 Node 进程，备份各自的数据目录，再用当前 `main` 启动。两地址的页面都返回 200，发送截断 MIDI 均返回 400，测试前后曲库仍为 0 首；旧 4174 隔离验收实例未重启。新备份位于 `backups/2026-10-24T17-23-07.194Z/` 和 `backups/2026-10-24T17-23-55.727Z/`（UTC 时间戳，本地日期为 10 月 25 日）。

并发修复后再次停止 4173 与 4175，分别备份到 `backups/2026-10-24T17-36-32.144Z/` 和 `backups/2026-10-24T17-36-38.960Z/`，再用修复后的代码启动。两地址页面均返回 200，曲库仍为 0 首、0 个文件夹；4174 未变更。

MusicXML 结构校验修复后，再次停止并备份 4173 与 4175，备份位于 `backups/2026-10-24T17-41-44.866Z/` 和 `backups/2026-10-24T17-41-50.385Z/`。重启后两地址首页均返回 200；错误根节点的 MusicXML 上传均返回 400，曲库仍为 0 首、0 个文件夹。4174 未变更。

ChordPro 校验和扩展名修复后，4173 与 4175 分别备份到 `backups/2026-10-24T17-47-07.141Z/` 和 `backups/2026-10-24T17-47-13.469Z/` 并重启。两地址首页均返回 200，无效和弦上传均返回 400；在 4175 上传 `.crd` 样例返回 201、读回内容一致，删除测试曲后曲库恢复为 0 首。4174 未变更。

随后用户在 4175 的网页上传 `test/fixtures/simple.musicxml`，页面显示成功，测试曲库出现“双手测试曲”。服务端读回文件与 2653 字节测试样本一致；该曲留在独立测试曲库中，4173 正式曲库不受影响。

Service Worker 更新策略修复后，4173 与 4175 停止并分别备份到 `backups/2026-10-24T17-55-54.486Z/` 和 `backups/2026-10-24T17-55-54.982Z/`。重启后两端首页均返回 200，脚本与 worker 的 `Cache-Control` 均为 `no-cache`，worker 不再调用 `skipWaiting()` 或 `clients.claim()`；随后补齐页面壳缓存与完整预缓存版本号，`assets:check` 核对版本与资源内容一致。4173 为 0 首，4175 保留测试曲 1 首。浏览器中关闭并重开两次后可见新版帮助文案，哈农播放器也成功加载；更多并行标签页升级组合待测。

2026-10-27 从当前提交 `6e07efe` 的 Git 归档再次在同机全新目录安装、重建并启动，测试曲谱可导入、读回和在浏览器显示；逐项命令与哈希见[当前提交全新部署记录](evidence/clean-deploy-current-2026-10-27.json)。这仍不代表其他电脑或未来 schema 版本已验收。
