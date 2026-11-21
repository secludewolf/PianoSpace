# PianoSpace v0.2.0

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

日期：2026-10-30。状态：已发布。用户已验收通过并允许发布；功能提交 `1abcb23`，应用标签 `v0.2.0` 对应提交 `34473b5`，本次发布不改音乐调度与数据库结构。

[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.2.0) · [Docker Hub](https://hub.docker.com/r/secludewolf/pianospace/tags) · [发布验证工作流](https://github.com/secludewolf/PianoSpace/actions/runs/40914820858) · [结构化证据](publish-evidence.json)

## 新增与修复

- 播放器提供谱面、三段同屏、瀑布流三种布局，按浏览器逐曲记忆。
- 瀑布流与实际演奏顺序、谱面游标和琴键对应，覆盖预备拍、反复、A–B 循环、循环空拍、变速、暂停与结束。
- 设置中的键盘范围统一为按曲子音域、61、76、88 键；三种布局共用范围，播放中切换不重播。兼容旧的 88 键偏好。
- 左手绿色、右手橙色，声音与提示独立控制，同音双手可辨；补充各八度 C 标记与跨 tempo 琶音预览精度。
- 修复三段同屏“解释”按钮的图标文字对齐；提供桌面、横屏平板和窄屏适配。

MusicXML/MXL 和 MIDI 提供瀑布流，ChordPro 沿用歌词伴奏界面。详细操作见[使用说明](../../design/waterfall-usage.md)，验收方法和证据见[执行结果](../../design/waterfall-acceptance.md)、[验证记录](../../design/waterfall-verification.md)。

## 安装与升级

镜像：`secludewolf/pianospace:0.2.0`，平台为 Linux amd64，可在 Windows Docker Desktop 的 Linux 容器模式运行。保留既有 `0.1.0`，本次不发布或覆盖 `latest`。

首次运行或使用当前仓库的 Compose 文件升级：

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

访问 `http://127.0.0.1:4173/`。升级前备份现有 `pianospace-data` 卷或原生数据；保持原 Compose 项目名与命名卷，不使用 `down -v`。本次无数据库迁移，原生 `data/` 与 Docker 卷仍为两份独立曲库。

更新后关闭所有该地址的 PianoSpace 标签再重新打开，让新页面缓存接管；单独刷新旧页可能继续使用旧样式。音域档位在“设置 → 键盘”选择。

如需回退，将 Compose 的 image 改为 `secludewolf/pianospace:0.1.0` 后重新 pull／up，保留同一卷。该版本不包含瀑布流及新键盘档位；本轮未替用户升级或回退任何运行曲库。

## 验证与边界

本机发布前运行 19 项测试、前端构建、48 项资源校验及文档检查。成功工作流 `40914820858` 额外核对版本与标签、重建产物一致性、镜像启动、页面/API/内置谱/瀑布流资源、样例上传及容器重启后文件一致性，并在登出 Docker Hub 后匿名拉取再启动验证，全部通过。本机 Docker 服务未启动，容器验证在 GitHub Actions 的 Linux runner 执行，没有升级本机运行数据。

`0.2.0` 镜像摘要：`sha256:8fc7c31db4951d130065a5aff91ce53b7ff3f546a1e16abdf657110d7fc75cca`。Docker Hub 公开标签接口再次确认存在，平台 linux/amd64。`0.1.0` 摘要仍为 `sha256:6758e5e4a0d397049bb90cb7f8398265226022a52f497a793cc6a6b388909353`，与发布前一致。

首次发布在容器上传检查因测试请求漏传 title 返回 400，补齐请求后重跑成功。应用代码和 v0.2.0 标签保持原样。首次失败记录（运行编号 40914479022）已清理。

用户已确认代表复杂谱的声音、视觉和暂停行为正常。实体平板性能、操作系统休眠恢复与扬声器毫秒级延迟未作通过承诺。仅用于个人学习及受信任局域网，不新增账号、识音、评分或 MIDI 设备接入。

镜像继续包含[资源来源与使用声明](../../resource-use.md)和第三方许可证；“仅供学习”不构成原站或素材的再分发许可，既有未核实项仍保留。
