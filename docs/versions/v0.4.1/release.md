# PianoSpace v0.4.1

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

- 修复复杂乐谱在三段同屏中上下裁切的问题。播放器把和弦文字、指法和加线音符计入当前谱面行的实际高度。
- 当前行放不下时等比缩小，谱面区保持在同屏布局分配的空间内。切回纯谱面时恢复原比例。

Docker 镜像为 `secludewolf/pianospace:0.4.1` 和 `secludewolf/pianospace:latest`（linux/amd64）。

在原部署目录使用 Release 附带的 `compose.release.yaml`，沿用原数据卷。若在 `.env` 固定过镜像版本，请改为 `PIANOSPACE_TAG=0.4.1`，或移除该设置以跟随 `latest`。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

升级后关闭同地址的 PianoSpace 标签页，再重新打开以启用新版缓存。测试范围见[瀑布流验证记录](../../design/waterfall-verification.md)。
