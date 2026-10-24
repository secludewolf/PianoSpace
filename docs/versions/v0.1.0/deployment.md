# Windows 部署与维护准备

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

停止服务并备份数据，再更新代码；执行 `npm.cmd ci`、`npm.cmd run assets:check`、`npm.cmd run frontend:build`、`npm.cmd test`，启动后确认曲库和播放器。Service Worker 的缓存版本由前端构建脚本根据适配代码更新。若回退代码，使用备份恢复到独立目录并验证曲谱；当前数据模型尚无迁移机制，不对未来 schema 版本承诺直接回退。已用备份恢复数据配合较早的 `c4faaad` 服务读取曲库和打开曲谱，验证当前同结构版本的回退路径。

## PWA 与离线边界

在线练琴是本机与局域网的共同要求；安装和离线缓存按 localhost/HTTPS 等安全上下文能力验证。普通局域网 HTTP 不承诺 PWA 安装。页面缓存不等于服务器曲谱缓存，断网时必须明确告知不可读取，不能一直显示加载中。

如后续要求所有局域网设备都可安装 PWA，再扩展受信任 HTTPS 部署流程；本轮不安装证书或变更设备信任配置。

## 验收证据

2026-10-24 已用测试目录在端口 4174 运行、创建和弦谱及文件夹，停止后备份、恢复到独立目录并重启，API 返回原有曲目与文件夹。以太网地址 `192.168.1.2:4175` 从本机及 WSL 环境请求 `/api/songs` 返回 200，用户确认同网手机/平板可打开页面。另用早期 `c4faaad` 服务读取恢复出的 1 首曲谱和 1 个文件夹，浏览器打开曲谱成功。离线缓存的本机行为已记录于 [验收记录](verification.md)。实体设备写入和音频听感尚未验证。
