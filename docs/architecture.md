# 架构、源码所有权与数据流

本文描述 v0.4.1 代码基线，核对日期为 2026-11-21。操作命令见[开发操作](development.md)，线上接口见[曲库 API](design/library-management-api.md)。

## 运行结构

```mermaid
flowchart LR
  Browser[浏览器曲库与播放器] -->|同源 HTTP| Server[Node HTTP 服务]
  Server --> DB[(SQLite 元数据)]
  Server --> Scores[原谱文件目录]
  Server --> Web[web 静态资源]
  Browser --> Audio[Web Audio 钢琴采样]
  MIDI[MIDI 设备] -->|Web MIDI| Browser
```

`server/app.mjs` 使用 Node.js 24 内置 `node:http` 和 `node:sqlite`，提供静态站点和曲库 API。浏览器使用 hash 路由，常用地址为 `/#/`、`/#/play/cloud/<id>`、`/#/play/builtin/hanon-01`。谱面解析、音频调度和跟弹运行在浏览器。服务端不保存播放进度或成绩，也不代理 MIDI 消息。

## 文件所有权

| 位置 | 编辑方式与职责 |
|---|---|
| `server/app.mjs` | 直接编辑，校验、迁移、CRUD、下载与静态文件 |
| `server/courses.mjs` | 直接编辑，SQLite v2 迁移、课程包存储与 `/api/learn/*` 接口 |
| `lib/course-package.mjs` | 直接编辑，课程包 ZIP/目录校验、Markdown 块解析与打包核心（服务端与作者 CLI 共用） |
| `lib/midi-input.js` | 直接编辑，实时 MIDI 唯一解析源码 |
| `scripts/build-frontend.mjs` | 直接编辑，用唯一匹配断言适配固定上游构建，连接独立功能模块 |
| `web/upstream/`、`web/upstream-manifest.json` | 固定参考输入与来源校验。升级基线时单独调查，不作为常规改动点 |
| `web/assets/index-CP54DnDJ.js`、`page-Do55fU4S.js` | 生成的入口和播放器。永久修改放在构建脚本，随后重建 |
| `web/index.html`、`web/manifest.webmanifest`、`web/sw.js` | 生成的页面壳和缓存，随构建更新并提交 |
| `web/assets/midi-input.js` | 从 `lib/midi-input.js` 复制并规范 LF 换行，不独立维护 |
| `web/assets/library-management.js`、`.css` | 可读独立源码，曲库管理模块 |
| `web/assets/learn-view.js`、`learn-markdown.js`、`learn-demo.js`、`learn-practice.js`、`learn.css` | 可读独立源码，教学平台前端（学习首页、课程详情、安全 Markdown 阅读、内嵌试听与课内练习桥接） |
| `web/assets/waterfall-*.js`、`waterfall.css` | 可读独立源码，同步快照、投影、谱面适配和绘制 |
| `web/assets/practice-*.js`、`practice.css`、`score-hands.js` | 可读独立源码，跟弹模型、控制、输入音源、反馈、手别修正 |
| `web/assets/table-CqKatb6L.js` 等其他原站模块、样式与采样 | 固定第三方资源，`assets:check` 对照 manifest 校验，变更需明确基线与许可 |
| `tools/`、`test/` | 模拟工具、验收驱动、自制谱与自动测试，不复制到 Docker 运行目录 |

修改独立模块后也要执行 `frontend:build`。构建为文件内容计算 Service Worker 版本，因此即使文件名保持不变，缓存版本也会更新。新增生产模块时同步维护构建脚本中的缓存清单和哈希输入，以及 `scripts/verify-assets.mjs` 的对应清单。

`scripts/sync-reference.mjs` 会重新下载并覆盖固定输入或资源，不是安装步骤。接手、构建和日常测试不需要参考站在线。

## 播放器数据与时钟

曲谱原字节经过浏览器解析、`score-hands.js` 跨谱表手别修正，再构建展开反复和合并连音后的时间轴。播放器仍保留原有的音频调度和一个帧更新循环。

| 模块／边界 | 说明 |
|---|---|
| `table-CqKatb6L.js` | 固定解析与时间轴模块，事件包含 MIDI 音高、手别、起止、指法及琶音信息 |
| `PlayerTransport` | 构建导出的内部适配边界，调度、暂停、seek、速度、循环与预备拍。压缩标识并非稳定公共 API |
| `StaffRenderer`／`JianpuRenderer` | 构建导出的五线谱／简谱内部边界。系统映射关联原谱小节与实际行 |
| `waterfall-player.js` | 从 transport 和渲染器读取快照，按音频时钟确定显示位置。`readScoreSystem(..., true)` 纳入当前行实际绘制范围 |
| `waterfall-model.js` | 未来四个四分拍投影，按实际反复／循环顺序产生音符、网格和边界 |
| `waterfall-view.js` | 按键盘真实几何画 Canvas，三段同屏按可用高度计算 `--score-fit`，对当前行等比缩小 |
| `practice-model.js`、`practice-wait.js`、`practice-rhythm.js` | 展开后的目标索引、持键等待与节奏一对一匹配 |
| `practice-controller.js`、`practice-controls.js` | 单一 transport 时钟、目标调度屏障、原生按钮与页内确认、会话生命周期 |
| `practice-audio.js`、`practice-feedback.js`、`practice-view.js` | 输入／伴奏分开拥有采样句柄，谱面与琴键反馈、设备与总结 |

时间轴用四分音符拍位置。Web MIDI 消息携带接收时间 `timeMs`，与 Web Audio 秒时钟通过采样锚点转换。速度／暂停／跳转后使用实际 transport 段，不通过帧增量累加第二套时间。输入层保留原始 MIDI 数值，手别从谱面声部目标判定。

三段同屏缩放整个谱面滚动容器。测量 SVG 包围范围、谱面点击坐标和练习反馈要将屏幕坐标转换回缩放前坐标。换布局应清除 fit 样式；改谱面缩放或重排后重新测量。相关回归位于 `test/waterfall-player.test.mjs` 和播放器浏览器工具。

## 数据库与文件

`PIANO_DATA_DIR/piano.sqlite` 保存元数据，`PIANO_DATA_DIR/scores/<storage_key>` 保存原谱字节。文件名用于显示与导出，不作为磁盘路径。

| 表 | 字段与语义 |
|---|---|
| `folders` | `id`、`name`、`created_at`。当前为单层目录，列表展开为目录及其曲目，不支持目录嵌套 |
| `songs` | `id`、`title`（自定义显示名，可空）、`filename`、`format`、`added_at`、`folder_id`、`size`、`storage_key`、`original_title`、`aliases`（JSON 数组）、`source`、`hidden` |
| `tags` | `id`、`name`、`name_key`。名称去首尾空白，NFKC＋小写键唯一 |
| `song_tags` | `song_id`／`tag_id` 联合主键，删除曲目或标签时级联解除关联 |
| `builtin_registry` | `builtin_key` 和可空 `song_id`。删除曲目后保留登记，用空引用表示已处理且删除 |

`PRAGMA user_version` 当前为 2（v0 → v1 补齐曲库管理表，v1 → v2 新增 `courses`、`learning_state`、`learning_attempts`、`learning_self_checks` 教学表，课程资源存放在独立的 `PIANO_DATA_DIR/courses/`）。启动先创建初始表，若版本为 0，则在事务内补字段、表和旧曲原标题，再提交版本 1，随后升级至版本 2。旧文件读取失败只跳过标题提取并打印警告。首次没有 `hanon-01` 登记时，复制包内哈农至曲库，新增目录和曲目。内置原文件仍随软件包存在，播放旧路由必须经登记表解析，避免绕过删除状态。

API `title` 按显示名、原曲名、去扩展名文件名回退。`displayName` 返回数据库的自定义名，`originalTitle` 从谱内读取。文件替换按现有格式校验并更新原标题，不改原文件名或自定义显示名。

每首永久删除先将文件改名为 `.delete-<storage_key>`，数据库事务成功后清理。启动根据数据库引用恢复或清理暂存。批量接口按曲目分别提交，整体有效目标下可部分成功。上传和文件替换先写新 key，元数据失败清理新文件。多次标签操作与元数据更新可能跨请求，维护时需保留部分失败信息。

容量上限写在服务端常量，单谱 2 MiB、总曲库 10000 首／2 GiB、MXL 选中 XML 解压量 8 MiB、多首导出输入总量 64 MiB。隐藏和内置曲目计入容量。JSON 默认正文上限 16 KiB，超限提示分别返回“请求体过大”与“文件超过 2MB”。

## 浏览器持久化与缓存

曲库以服务器为准，搜索和排序在客户端对当前可见性列表执行。文件夹、标签、别名在数据库中共享。布局、谱面和键盘偏好在各浏览器逐曲保存，新旧哈农入口映射至同一个内置偏好键。练习配置、MIDI 连接和成绩在播放器会话内。

Service Worker 的 BUILD 由页面壳、适配资源和 worker 内容哈希生成。构建不调用 `skipWaiting()` 或强制接管，旧标签关闭后才启用新 worker。`assets:check` 既核对 48 项来源资源，也检查自有模块、MIDI 源码副本和缓存哈希。不要用清空全部站点存储作为常规升级步骤，浏览器偏好和离线数据会受影响。
