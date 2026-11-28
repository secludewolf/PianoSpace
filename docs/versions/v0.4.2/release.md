# PianoSpace v0.4.2

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

- 修复存储层与服务端稳定性问题：支持删除磁盘原谱已缺失的曲目记录；删除目录或替换原谱后清理旧文件失败时记录告警而不误报 500；启动时自动清理 `.tmp` 崩溃残留；拦截 `null` JSON 与非法 URL 编码返回 `400`；区分 16 KiB JSON 与 2 MB 文件超限提示；为 `HEAD` 静态请求补齐 `Content-Length` 与空体；启用 SQLite `busy_timeout = 5000` 并为备份脚本加入 WAL 告警与 `PRAGMA quick_check`／文件对账。
- 修复前端曲库与离线缓存问题：编辑曲目新增标签按规范化键查重避免 `409`；批量失败弹窗点击重试先关闭旧弹窗；特殊文件名上传兜底标题并限制长度；编辑和弦谱不误覆盖空显示名；删除内置谱同步标记本机离线删除状态。
- 修复播放器与 MIDI 跟弹边界：MIDI 断线重连后点击「开始练习」与空格键一致续练当前轮次；三段同屏缩放时修正跨谱表音符单手隐藏遮罩坐标；为 MIDI 设备并发切换/关闭和空采样缓冲增加保护。
- 升级 `fast-xml-parser` 至 `5.12.1`，`npm audit` 告警归零。

Docker 镜像为 `secludewolf/pianospace:0.4.2` 和 `secludewolf/pianospace:latest`（linux/amd64）。

在原部署目录使用 Release 附带的 `compose.release.yaml`，沿用原数据卷。若在 `.env` 固定过镜像版本，请改为 `PIANOSPACE_TAG=0.4.2`，或移除该设置以跟随 `latest`。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

升级后关闭同地址的 PianoSpace 标签页，再重新打开以启用新版缓存。验证记录见[项目状态](../../project-status.md)和[阶段记录](../../stage-summary.md)。
