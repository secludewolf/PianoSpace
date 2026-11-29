# PianoSpace v0.5.0

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

- **新增个人教学平台（`#/learn`）**：
  - 支持标准 ZIP 课程包导入、版本升级、卸载级联清理与本地备份恢复（SQLite 自动增量迁移至 `user_version = 3`）；提供独立作者校验打包 CLI（`course:validate` / `course:pack`）与[课程制作指南](../../design/course-authoring-guide.md)。
  - 安全 Markdown 教材阅读、相对路径插图渲染与**内联实时乐谱示范试听**（五线谱同步高亮光标、多示范互斥播放、胶囊变速控件）。
  - 课内练习桥接与播放器偏好隔离：支持可折叠讲解侧栏、幂等尝试保存与失败重试、作者预览空间隔离、自由跳课前置建议、**子章节手动标记完成与自查联动完成**及「必要步骤」徽标。
- **补齐全部 5 项 MIDI 跟弹判定能力**：
  - 在既有等我弹（`practice.wait`）与节奏跟弹（`practice.rhythm`）基础上，新增**长音保持判定**（`practice.duration`）、**强弱力度对比判定**（`practice.dynamics`，支持等我弹与节奏跟弹，含无力度感应键盘提示）与**休止静音判定**（`practice.rest`）；外部音视频（`media.audio` / `media.video`）保持安全能力降级与替代自查。
- **整体 UI 统一与体验修复**：
  - 曲库首页、学习中心与课程详情页统一通栏浅白顶栏、暖米白底色与双栏学习路线卡片设计；统一按钮高度、下拉框垂直居中与课程卡底部对齐。
  - 键盘音域范围支持全局继承上一次手动选择（`pianospace.keyboard.range.v1`，未选择时默认按曲子音域）。

Docker 镜像为 `secludewolf/pianospace:0.5.0` 和 `secludewolf/pianospace:latest`（linux/amd64）。

在原部署目录使用 Release 附带的 `compose.release.yaml`，沿用原数据卷（升级前建议先按[维护指南](../../operations.md)备份整库）。若在 `.env` 固定过镜像版本，请改为 `PIANOSPACE_TAG=0.5.0`，或移除该设置以跟随 `latest`。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

升级后关闭同地址的 PianoSpace 标签页，再重新打开以启用新版缓存。验证记录见[项目状态](../../project-status.md)和[阶段记录](../../stage-summary.md)。
