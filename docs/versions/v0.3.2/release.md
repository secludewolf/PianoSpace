# PianoSpace v0.3.2

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

- 三段同屏和瀑布流在高亮琴键上显示曲谱指法，恢复下一组音的指法预览。
- 修复三段同屏的谱面大小调节。纯瀑布流隐藏谱面大小选项。

镜像：`secludewolf/pianospace:0.3.2`（linux/amd64）。使用本版本的 Compose 文件，在现有部署目录执行以下命令，继续使用原数据卷。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

升级后关闭所有同地址的 PianoSpace 标签页，再重新打开，让新版缓存接管。
