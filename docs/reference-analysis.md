# 参考站分析

> 公开资源的历史调查记录，未重新抓取参考站。接手构建使用仓库固定基线，见[架构](architecture.md)，来源与许可见[第三方台账](third-party.md)。

核验日期：2026-10-24（Asia/Shanghai）。参考地址：https://piano.cishoon.top/#/ 。

## 证据与限制

公开 HTTP 读取成功；浏览器自动化多次超时。以下是 HTML、JS、CSS、manifest 与 Service Worker 的静态证据，不是实际操作通过记录。没有登录、写入或下载私有数据。

当前观察的入口构建资源：

- `/assets/index-CP54DnDJ.js`：曲库、导入、存储、API 客户端、音频基础。
- `/assets/page-Do55fU4S.js`：练习播放器。
- `/assets/table-CqKatb6L.js`：符号表及乐谱相关依赖。
- `/assets/stats-page-DPUXxWQ1.js`：统计页面。
- `/assets/index-GEgUKeLJ.css`：样式。

运行 `npm.cmd run reference:snapshot` 产生独立时间目录和 `manifest.json`，记录响应类型、字节数、SHA-256、URL 和抓取时间。该清单不包含所有运行资源，不能证明已经离线完整。

## 已观察的功能

| 模块 | 公开代码所示行为 |
|---|---|
| 导入 | MusicXML（xml/musicxml/mxl）、MIDI（mid/midi）、ChordPro（cho/chordpro），2MB 限制 |
| 曲库 | 本机曲库、账号曲库、文件夹、移动、重命名、删除、本机上传到账号 |
| 播放 | 暂停、跳转、变速、BPM、游标与滚动、左右手声音及提示开关 |
| 练习 | 预备拍、节拍器、A–B 循环、空拍间隔、逐遍提速 |
| 谱面 | 五线谱/简谱、缩放、全屏、指法键盘、当前与下一组提示 |
| 教学 | 谱面符号解释、效果对比、符号表 |
| 弹唱 | ChordPro 编辑、歌词同步、自动和弦伴奏（不含旋律） |
| 账号 | 邮箱验证码注册、登录、重置密码、昵称、修改密码、退出、注销 |
| 分享 | 生成/撤销链接、匿名阅读与练习、登录后保存到曲库 |
| 其他 | 使用统计、帮助、联系信息、外部识谱 skill 下载入口 |

没有证据证明支持 MIDI 硬件输入、麦克风识音、自动评分或自动生成指法。PDF/图片需先通过站外流程转换，不属于站内识谱。

## 技术事实

- HTML 与模块中有 Vite 构建痕迹；不能据此认定使用 Vue/React。
- 五线谱使用 `OpenSheetMusicDisplay`，SVG 输出；简谱有单独 SVG 逻辑。
- 音频含 Tone.js，采样基础路径 `/samples/salamander/`。
- 浏览器曲库是 IndexedDB `piano-trainer`，含 `songs`、`folders`；偏好用 localStorage。
- 同源 `/api/` 提供云端数据；服务端语言与数据库未知。
- Service Worker 不缓存 `/api/`；静态构建资源与采样 cache-first，页面 network-first。
- 服务器响应头显示 nginx，不能据此推断完整部署结构。

## 复用收益与剩余工作

优先保留现有播放器、谱面渲染、提示、解析和界面交互，减少重新实现同步音乐逻辑的成本。现有构建产物可供分析，但不是可维护的原始源码仓库。

仍需：完整资源清单、来源许可核验、API 契约还原、本地后端与持久存储、账号/分享范围决定、部署与缓存适配，以及真实浏览器和局域网验收。拿到原始源码时优先使用源码；未拿到前不得把压缩产物冒充源码。
