# 维护、备份与发布

适用于 v0.5.0。开发启动见[开发操作](development.md)，本次环境和历史发行证据见[当前状态](project-status.md)。

## 部署与配置

原生服务从仓库根目录运行 npm.cmd start，默认监听 127.0.0.1:4173。数据目录默认 data/，通过 PIANO_DATA_DIR 可指定其他目录。进程工作目录决定 web/ 和相对数据路径，因此服务管理器也要设置工作目录。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
docker compose -f compose.release.yaml ps
docker compose -f compose.release.yaml logs --tail 80 app
```

Compose 将主机 4173 映射到容器 4173，容器内监听 0.0.0.0，数据挂在 /app/data。具名卷逻辑名为 pianospace-data，Docker 实际名称通常有 Compose 项目前缀。换部署目录、-p 或 COMPOSE_PROJECT_NAME 可能切换实际卷，升级必须沿用项目身份。用 docker compose config 和 docker inspect 检查实际挂载。

默认镜像为 secludewolf/pianospace:latest。可在部署目录 .env 写 PIANOSPACE_TAG=0.5.0 锁版本。这个 .env 由 Compose 插值读取，Node 直接启动不会读取。latest 更新不自动替换已运行容器，需 pull 再 up -d。

服务没有账号、鉴权或公网部署保护，只在受信任局域网开放，使用主机防火墙限定来源。浏览器 MIDI 设备位于客户端电脑，容器不需要 USB 映射。安全上下文和浏览器首次授权仍需满足。

## 原生备份与恢复

先停止使用该曲库的服务，以免数据库和文件复制到不一致时间点。backup 脚本不会自行停止服务或检测其他写入者。

```powershell
$env:PIANO_DATA_DIR='data'
npm.cmd run backup
```

脚本在 backups/<UTC时间戳>/ 复制 piano.sqlite 和 scores/，保留已备份目录。使用日志打印的实际备份路径，不直接复制文档占位符。

```powershell
New-Item -ItemType Directory -Force .local | Out-Null
node scripts/restore.mjs backups/<实际时间戳> .local/restored-library
$env:PIANO_DATA_DIR='.local/restored-library'
$env:PIANO_HOST='127.0.0.1'
$env:PIANO_PORT='4237'
npm.cmd start
```

restore 拒绝覆盖已有目标，目标父目录需存在。验证列表、隐藏项、标签和代表曲原谱字节后，再安排正式数据切换。备份不包含浏览器偏好、缓存、成绩会话或环境变量。格式化导出的 ZIP 仅含曲谱文件，不能用来替代整库备份。

## Docker 备份与恢复

镜像不包含 scripts/backup.mjs，不能在容器里直接调用 npm run backup。以下在原 Compose 目录执行，停止服务后从原容器的实际挂载复制整库，再启动原服务。

```powershell
docker compose -f compose.release.yaml stop app
$containerId = docker compose -f compose.release.yaml ps -aq app
if (-not $containerId) { throw '未找到原部署容器，先核对 Compose 项目' }
$backupDir = Join-Path (Get-Location) ('backups/docker-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backupDir -ErrorAction Stop | Out-Null
docker cp "${containerId}:/app/data/." $backupDir
if ($LASTEXITCODE -ne 0) { throw '复制失败，保留原卷并检查日志' }
Get-Item (Join-Path $backupDir 'piano.sqlite'), (Join-Path $backupDir 'scores')
docker compose -f compose.release.yaml start app
```

部署目录可能位于不同磁盘。备份同时包含数据库和文件，确认备份成功再升级。不要执行 down -v 或删除卷。

恢复先在安装有项目依赖的原生开发环境运行 restore.mjs，将备份复制到新目录，按前节隔离验证。若验证用新版本启动会迁移数据库，保留原备份，并为正式恢复另复制一份目标目录。

需要让容器使用恢复副本时，可在原部署目录创建本地 compose.restore.yaml，使用恢复副本的绝对路径覆盖同一个挂载目标。

```yaml
services:
  app:
    volumes:
      - type: bind
        source: C:/PianoRecovery/library
        target: /app/data
```

先停止原服务，核对合并配置，再使用两份配置启动。此后管理该恢复实例都要带上同样两份文件。

```powershell
docker compose -f compose.release.yaml -f compose.restore.yaml config
docker compose -f compose.release.yaml -f compose.restore.yaml up -d
```

示例恢复路径必须替换成实际副本。该流程保留原卷，便于检查和回退；操作前应验证宿主目录确实包含数据库和 scores。

## 发布流程

当前 .github/workflows/publish-image.yml 仅支持 workflow_dispatch，固定检出 v0.5.0。点击重新运行不会自动发布 main 的新代码。下一次发行需在准备提交中更新以下位置。

1. package.json 与 package-lock.json 的应用版本。
2. 新版本 release.md、README 当前版本、必要的使用与验证文档。
3. workflow 的 checkout ref、版本／标签断言、镜像构建／推送／拉取标签和容器版本检查。逐处搜索旧版本，保留历史 release 文档原值。
4. 核对本次实际功能对应的容器检查。保留 latest 推送和版本镜像摘要相等断言。

运行 frontend:build、test、assets:check、docs:check，执行相关浏览器验收，检查 git diff --check。准备提交、签入生成资源后，在该提交建立新的不可变版本标签。示例占位符要先替换为计划版本。

```powershell
git tag -a v<新版本> -m "PianoSpace v<新版本>"
git push --atomic origin main refs/tags/v<新版本>
gh workflow run publish-image.yml --ref main
gh run list --workflow publish-image.yml --limit 3
gh run watch <本次运行ID> --exit-status
```

工作流在 Linux 安装锁文件依赖、重建并验证 web 无漂移、运行 Node／资源／文档检查，构建 linux/amd64 镜像。它启动容器验证页面和 API、自制谱上传及容器重启后读回，再推送版本号和 latest，退出 Docker 登录后匿名拉取两个标签并比较摘要，最后启动公开镜像检查。

发布需要目标仓库写权限、Actions 触发权限，以及仓库 Secret DOCKERHUB_TOKEN，对 secludewolf/pianospace 有推送权限。凭据由维护者在平台配置，不从文档或聊天复制。普通开发和本地测试不依赖这些权限。401 是身份无效，404 也可能是权限不可见，不能据此断言发布记录被删除。

成功后用以下步骤完成发行并记录摘要。Release 说明正文来自本版文档，Compose 作为附件。

```powershell
gh release create v<新版本> compose.release.yaml --verify-tag --title "PianoSpace v<新版本>" --notes-file docs/versions/v<新版本>/release.md --latest
gh release view v<新版本>
```

历史已发布标签不强制移动。准备提交的 SHA 是应用标签基线，后续发布证据提交可以继续进入 main。源码、Release、镜像和用户已运行容器分别核验，不用其中一个代替其他结果。

## 回退与排障

v0.4.0 起曲库增加 schema 1 和受管内置谱。跨到 v0.3.x 回退应使用旧版本加升级前整库备份，不能只换镜像。v0.4.0／v0.4.1 当前结构相同，仍应先备份再做隔离回退。

| 问题 | 检查顺序 |
|---|---|
| 升级后看到空曲库 | PIANO_DATA_DIR、Compose 项目名与实际卷、启动工作目录 |
| 页面仍旧 | 容器镜像版本／摘要、Network 实际资源、waiting worker、同源其他标签 |
| LAN 无法访问 | 主机 IP、监听网卡、端口占用、主机防火墙 |
| 乐谱文件丢失 | 数据库对应的 storage_key 与 scores 文件，完整备份。不要重建空库覆盖 |
| 备份恢复失败 | 目标父目录、目标是否已经存在、数据库与文件是否来自同一停止写入时间点 |
| 镜像发布成功但用户还是旧版 | 是否固定 PIANOSPACE_TAG，是否 pull 并重建，是否启用新浏览器缓存 |

容器运行时无须本机 Docker Hub 登录。当前只有 amd64 发行证据，其他架构需另建验证。应用尚无后台备份调度、成绩同步或健康检查专用 API，可用 GET /api/songs 做只读就绪检查。
