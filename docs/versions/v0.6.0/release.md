# PianoSpace v0.6.0

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

- **完整交付全套 8 门官方钢琴课程体系（29 单元 · 109 课 · 78 张 SVG · 370 份 MusicXML · 8,940 音符）**：
  - **Lv.0 零基础一站式启蒙包** `piano-starter` **`v1.0.1`**（9 单元 22 课，15 SVG ＋ 23 谱 ＋ 32 练，完成后自动等效覆盖 6 个 Lv.1 单元推荐前置直通 Lv.2）。
  - **7 门技能树课程全量升级至 `v2.0.0` 五阶讲练穿插体系**（20 单元 87 课，63 SVG ＋ 347 谱 ＋ **587 项正文练习** ＋ 62 项 `0.75×` 慢速补练，按 7 套板块专属范式 A–G 编排、分层必做 3–5 项核心练习，100% 保留 `v1.0.0` ID 兼容老进度）：
    - `piano-foundations` v2.0.0（通识基础 · 2 单元 8 课 · 45 练）
    - `piano-reading` v2.0.0（识谱专项 · 3 单元 13 课 · 82 练 · 100% `sheet` 纯五线谱与先弹后听核对）
    - `piano-rhythm` v2.0.0（节奏律动 · 3 单元 13 课 · 89 练 · 单音剥离节奏递进）
    - `piano-technique` v2.0.0（演奏技巧 · 3 单元 14 课 · 100 练 · 含踏板可选支线）
    - `piano-integration` v2.0.0（双手结合枢纽 · 3 单元 12 课 · 83 练 · 切片分块合手）
    - `piano-play-melody` v2.0.0（旋律独奏曲库 · 3 单元 14 课 · 94 练 · 14 首跨时期完整名曲）
    - `piano-play-chords` v2.0.0（流行和弦编配与即兴 · 3 单元 13 课 · 94 练 · 万能四和弦到移调即兴）
- **教学平台 v2 技能树配套、长课阅读体验与 P0 修复（保持 `formatVersion: 1` 与 SQLite schema 3 零迁移）**：
  - 首页新增 **4 条预设学习路线切换**（全能主线 / 流行和弦线 / 古典独奏线 / 全部自由模式）、推荐下一步引导、卡片单元进度胶囊、跨课程前置可点击导航与**多 ZIP 一次批量导入**。
  - 新增课内 **H2 阶段快速导航条**（含 `scroll-margin-top: 76px` 防吸顶顶栏遮挡）、非必做练习 **「推荐可选」徽章**、内嵌示范谱 **视口懒渲染**（`IntersectionObserver` 240px 预载 ＋ 点击即渲染）及粗斜体内嵌代码解析修复。
  - 修复课内练习 `requiredCapabilities` 透传（真实激活长音/强弱/休止判定）、解耦自查与整课手动完成、统一 `difficulty` 兼容 `rhythmTolerance`、补齐示范 `0.9×` 速度档与 Windows 导入短退避重试；同步统一全站 UI v2 主题令牌（`theme-tokens.css`）并修复移动端窄屏溢出。
- **零依赖制课工具链与全量验收门禁**：
  - 新增 `tools/course/lib/musicxml-builder.mjs`、`svg-kit.mjs`、`verify-course.mjs`（`npm.cmd run course:verify`）与 7 门课程生成器，覆盖全 8 包跨包 DAG 无环校验、61 键音域、调号 `<alter>`、零裸 `<grace/>`、78 张 SVG 真实边界检测与 619/619 练习 Chrome 全量启动验证。

### Docker 镜像与课程包附件

Docker 镜像为 `secludewolf/pianospace:0.6.0` 和 `secludewolf/pianospace:latest`（linux/amd64）。

在原部署目录使用 Release 附带的 `compose.release.yaml`，沿用原数据卷（升级前建议先按[维护指南](../../operations.md)备份整库）。若在 `.env` 固定过镜像版本，请改为 `PIANOSPACE_TAG=0.6.0`，或移除该设置以跟随 `latest`。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

本 Release 同时附带全部 **8 门官方课程 ZIP 包**（`piano-starter-1.0.1.zip` 与 7 门 `*-2.0.0.zip`），升级完成后打开 `#/learn` 点击「导入课程包」即可多选一次性批量导入。升级后关闭同地址的 PianoSpace 标签页，再重新打开以启用新版缓存。验证记录见[项目状态](../../project-status.md)和[阶段记录](../../stage-summary.md)。
