# 本地开发操作

本文记录 v0.4.1 的开发入口，核对日期为 2026-11-21。先读[接手指南](handoff.md)，按[架构与源码所有权](architecture.md)选择改动点，测试选择见[验证指南](testing.md)，发布见[维护指南](operations.md)。

## 安装与基础检查

需要 Node.js 24.x（使用内置 node:sqlite）、Git。浏览器测试需要本机已安装的 Chrome 和 Edge，项目 Playwright 使用 chrome／msedge channel。仅下载 Playwright Chromium 不能替代这些 channel。Docker Engine 仅容器验证需要，loopMIDI 仅系统 MIDI 验证需要。所有命令从仓库根目录执行。

```powershell
git clone https://github.com/secludewolf/PianoSpace.git
Set-Location PianoSpace
npm.cmd ci
npm.cmd run doctor
npm.cmd run frontend:build
npm.cmd test
npm.cmd run assets:check
npm.cmd run docs:check
```

首次安装需访问 npm。页面与固定参考资源已在仓库，启动无需参考站在线。doctor 把 Docker 视为可选能力。当前没有 lint、TypeScript 或 Vite 开发服务器命令。迁移与缓存回归需要完整 Git 历史和 v0.3.2 标签、早期 e5db60f 提交，浅克隆先补历史。

## 隔离启动

```powershell
$env:PIANO_HOST='127.0.0.1'
$env:PIANO_PORT='4236'
$env:PIANO_DATA_DIR='.local/dev-library'
npm.cmd start
```

打开 http://127.0.0.1:4236/，展开哈农并播放、暂停。拖入 test/fixtures/simple.musicxml，检查元信息、编辑、搜索、标签和导出。另开终端执行测试，结束服务按 Ctrl+C。即使不操作页面，首次启动也会建库和导入内置谱。

环境变量仅在当前 PowerShell 及其子进程生效。npm start 不自动加载 .env。恢复默认前可在本终端移除设置，再启动默认 127.0.0.1:4173 和 data/。

```powershell
Remove-Item Env:PIANO_HOST, Env:PIANO_PORT, Env:PIANO_DATA_DIR -ErrorAction SilentlyContinue
```

局域网测试把 PIANO_HOST 设置为当前网卡 IPv4 或 0.0.0.0，浏览器使用主机实际 IP。0.0.0.0 是监听地址。允许访问的设备都有曲库写权限。本机 MIDI 使用 localhost／127.0.0.1，普通局域网 HTTP 的 Web MIDI 与离线能力另行确认。

## 编辑、刷新与目录

服务端修改后重启本次开发实例。页面修改后运行 frontend:build，再检查 git diff -- web/。关闭同地址全部标签后重开以启用新 worker。若仍旧，核对 Network 实际脚本和 Application → Service Workers 的 waiting 状态。清除站点数据会删除浏览器偏好和离线缓存。

| 配置 | 默认与用途 |
|---|---|
| PIANO_HOST／PIANO_PORT | 127.0.0.1／4173。测试可设端口 0，读日志取得实际端口 |
| PIANO_DATA_DIR | data，相对当前工作目录。导入服务模块前即需设置 |
| PIANO_VERIFY_LAN | 仅曲库 UI 验收使用的当前网卡地址 |
| PIANOSPACE_TAG | 仅 Compose 镜像插值，默认 latest |
| DOCKERHUB_TOKEN | 仅 GitHub Actions 仓库 Secret，普通开发无需获取 |

| 目录 | 提交与用途 |
|---|---|
| data/、backups/ | 默认真实曲库和备份，被忽略 |
| .local/、.reference/ | 隔离数据与报告、公开资源调查快照，被忽略 |
| node_modules/ | 锁文件安装依赖，被忽略 |
| web/ | 固定资源、独立源码和生成文件，按源码所有权规则提交 |
| docs/、test/fixtures/ | 文档和自制谱，跟仓库提交，用户曲谱不移入此处 |
| work/ | 本机未跟踪实验目录，主流程不依赖，不批量暂存 |

scripts/sync-reference.mjs 会覆盖固定基线，reference:snapshot 会生成新的公开资源快照。两者只在明确调查参考站或更新基线时使用，日常开发不需要。

## Git

主仓库为 https://github.com/secludewolf/PianoSpace.git，维护分支为 main。接手者配置自己的 Git 身份和授权，不复制前任凭据。变更分支可用 codex/<task> 或维护者约定名称。

提交前检查 git diff --check、差异及敏感信息，只暂存本次文件。推送后核对本地 HEAD 与目标远端分支一致。阶段收尾更新验证结果和下一步。源码推送和镜像发布分别验证，发布按维护指南执行。
