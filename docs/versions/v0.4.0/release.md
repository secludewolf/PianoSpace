# PianoSpace v0.4.0

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

- 曲库采用单栏树形列表，支持搜索显示名、原曲名、别名与文件名，并可组合筛选、排序和快速切换标签。
- 将曲谱拖到页面任意位置即可上传到根目录。支持多选移动、隐藏与恢复、单首原谱下载和多首 ZIP 导出。
- 内置谱可与导入谱一样管理。永久删除内置谱后，重启或升级不会重新添加。
- 曲名与标签在站内编辑。标签支持候选区与保留区、批量修改和悬浮删除确认。点弹窗外的空白处可关闭，确认类弹窗按取消处理。

镜像为 `secludewolf/pianospace:0.4.0` 和 `secludewolf/pianospace:latest`（linux/amd64）。本次发布将两个标签指向同一镜像。资源来源与许可见[资源声明](../../resource-use.md)。

## 升级

先备份现有曲库卷中的数据库和曲谱。将本版本的 `compose.release.yaml` 更新到原部署目录，沿用原 Compose 项目与数据卷，再执行：

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

新版 Compose 默认跟随 `latest`。如需锁定版本，在部署目录的 `.env` 设置 `PIANOSPACE_TAG=0.4.0`。运行中的容器需要拉取并重建才能更新。升级后关闭所有同地址的 PianoSpace 标签页，再重新打开以启用新版缓存。

旧曲库在首次启动时迁移，原始谱文件保持原样。若需回退至旧版，请使用升级前的备份。曲库升级验收和界面说明见[验收记录](../../design/library-management-verification.md)与[UI 图册](../../design/library-management-ui.md)。
