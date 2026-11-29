# 开发接手指南

核对日期为 2026-11-29，应用版本为 v0.5.0，包含共享曲库、瀑布流、教学平台（`#/learn`）与全部 5 项 MIDI 跟弹能力。本文与[开发操作](development.md)、[架构与数据流](architecture.md)、[维护与发布](operations.md)、[验证指南](testing.md)、[当前状态](project-status.md)组成现行接手文档。历史需求、设计稿和验收证据通过[文档目录](README.md)查阅。

当前界面的桌面、窄屏和关键交互状态见[实装 UI 图册](design/current-ui.md)。

## 产品与已交付范围

PianoSpace 是个人自托管练琴网站，供 Windows 本机及受信任局域网使用。服务器保存共享曲库，浏览器负责解析播放和连接 MIDI 琴。所有能访问服务器的设备都能修改曲库。

| 能力 | 当前入口与边界 |
|---|---|
| 共享曲库 | MusicXML/XML、MXL、MIDI、ChordPro 导入与页面任意位置拖入，保存到根目录 |
| 曲库管理 | 同列表文件夹展开、显示名与别名、标签、组合搜索筛选、排序、多选移动、隐藏恢复、永久删除 |
| 导出 | 单首原谱与多首 ZIP，保留字节与格式。文件夹、标签、别名由整库备份保存 |
| 内置谱 | 首次启动导入哈农到受管曲库。删除登记保留，重启不补回，旧播放链接显示已删除 |
| 播放器 | 五线谱／简谱、双手声音和提示独立控制、预备拍、节拍器、速度、A–B、谱面反复、解释模式 |
| 观看布局 | 谱面、三段同屏、瀑布流。按曲子音域或 61／76／88 键（键盘范围全局继承上次手动选择，默认按曲子音域），布局偏好逐曲保存 |
| v0.4.1 谱面适配 | 当前行实际上下内容参与测量，固定三段画幅内等比缩小，切回纯谱面恢复显示比例 |
| MIDI 跟弹 | 齿轮菜单开启，支持等我弹、节奏跟弹、长音保持（`practice.duration`）、强弱力度（`practice.dynamics`）、休止静音（`practice.rest`）及网页音源。Windows 本机 Chrome／Edge 为主要验证环境 |
| 教学平台（`#/learn`） | ZIP 课程包导入／升级／卸载、安全 Markdown 阅读、内联实时谱例试听、课内练习桥接与讲解侧栏、自查与手动标记章节完成、作者预览空间隔离；作者规范见[课程制作指南](design/course-authoring-guide.md) |
| ChordPro | 歌词、和弦伴奏、新建／编辑。跟弹与瀑布流用于有确定音高和时值的谱型 |
| 离线 | 安全上下文中的页面、已读曲谱与音色缓存。离线时共享曲库写操作仍需服务器 |

后续需求需另行确认，包括账号与分享、麦克风识音、历史成绩、自动指法、完整曲库导入恢复界面、公网服务。当前没有这些功能的实施承诺。

## 第一次接手的顺序

1. 检查 `git status --short --branch`，记录已有未提交内容。`work/` 是当前机器上的未跟踪实验目录，主流程不依赖它，不加入交付。
2. 安装 Node.js 24.x、Git，使用锁文件执行 `npm.cmd ci`。页面测试还需要已安装的 Chrome 和 Edge。所有命令在仓库根目录执行。
3. 按[开发操作](development.md)运行基础检查，以新数据目录启动。先打开曲库，导入 `test/fixtures/simple.musicxml`，验证列表、播放器和暂停。
4. 按[架构文档](architecture.md)确认改动属于独立源码还是生成资源。修改生成播放器必须通过 `scripts/build-frontend.mjs` 的断言补丁。
5. 按[验证选择表](testing.md)运行与改动对应的检查。测试曲谱只进入独立目录，不把历史测试端口视为正在运行的服务。
6. 整理结果、边界与下一步，更新相关文档。检查 Git 差异，提交并推送已配置分支。发布镜像按[维护与发布](operations.md)执行。

## 定位一次功能改动

| 任务 | 先读和修改的位置 | 必查项 |
|---|---|---|
| 曲库 UI、标签或拖放 | `web/assets/library-management.js`、`.css` | 单首／批量、部分失败、窄屏、弹窗取消 |
| 曲库 API 或迁移 | `server/app.mjs`、[现行 API](design/library-management-api.md) | 旧库、文件原字节、内置删除记录、备份 |
| 谱面、播放器原有功能 | `scripts/build-frontend.mjs`、`web/upstream/` 对应固定输入 | 补丁唯一性、构建无漂移、纯谱面和两种渲染器 |
| 三段同屏／瀑布流 | `waterfall-player.js`、`waterfall-model.js`、`waterfall-view.js`、`waterfall.css` | 单一时钟、布局切换、缩放坐标、下一组指法 |
| 实时 MIDI 输入 | `lib/midi-input.js` | 原始消息、设备切换、踏板、断线、构建副本一致 |
| 跟弹规则／声音 | `practice-*.js`、`practice.css` | 等待屏障、独立输入音色、重复音、节奏窗、时值／力度／休止判定 |
| 教学平台／课程包 | `lib/course-package.mjs`、`server/courses.mjs`、`web/assets/learn-*.js`、`learn.css` | ZIP 安全校验、SQLite v3 迁移、预览空间隔离、`npm.cmd run learn:verify` |
| 离线／资源 | 构建脚本与 `scripts/verify-assets.mjs` | 预缓存清单、哈希、旧页面升级及实际断网行为 |
| Docker／发布 | `Dockerfile`、`compose.release.yaml`、`.github/workflows/publish-image.yml` | 标签固定检出、容器持久化、匿名拉取与摘要一致 |

以上播放器模块位于 `web/assets/`。这个目录同时含独立源码和生成文件，具体所有权见[架构文档](architecture.md)。

## 必须携带的上下文

- 应用以 Node 内置 HTTP／SQLite 和原生 ES modules 构成。前端包含固定的参考站构建资源，没有可运行的原站 Vue/React 源码工程。
- 应用路径相对当前工作目录解析。`PIANO_DATA_DIR` 选错会得到另一份曲库，原生数据目录与 Docker 卷互相独立。
- SQLite schema `user_version=3`（1=曲库管理，2=教学平台课程与记录，3=章节手动完成标记）与应用版本是两种版本号。迁移在服务模块导入时执行，测试必须在导入前设置数据目录。
- `latest` 已由发布流程维护。拉取镜像、重建容器和浏览器启用新缓存是三个独立步骤。
- 浏览器 MIDI 授权由浏览器处理。设备连接在运行浏览器的 Windows 电脑上，不经过服务端或 Docker USB 转发。
- 原站应用和部分素材的再分发授权尚未核实。沿用[资源声明](resource-use.md)和[第三方台账](third-party.md)，新增资源先登记来源。

## 接手完成自检

能在不询问前任开发者的情况下做到以下事项，即完成基础接手。

- 从全新克隆安装、构建、启动独立曲库，找到并运行内置哈农。
- 解释一个功能从源文件到浏览器加载资源、到缓存更新的路径。
- 用自制谱复现问题，选择恰当验证命令，区分模拟、系统虚拟端口和实琴证据。
- 找到实际数据库与曲谱目录，在停止写入后备份，并恢复到一个新目录验证。
- 确认待发布版本和 workflow 检出的 Git 标签一致，知道发布所需权限及缺失权限时的检查方式。
- 从[当前状态与待办](project-status.md)选择工作，不把历史设计中的“待开始”当作当前未实现项。
