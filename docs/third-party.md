# 第三方代码与素材台账

> 来源与许可调查按各条日期保留。当前固定资源仍由 web/upstream-manifest.json 校验；此台账不将公开访问或已发布镜像视为再分发授权。接手入口见[指南](handoff.md)。

状态日期：2026-10-27。用户授权分析和复用网页前端；以下记录各资源自身许可的核验状态。

| 项目 | 来源/证据 | 当前许可状态 | 后续处理 |
|---|---|---|---|
| 原站应用代码、文案、样式 | https://piano.cishoon.top/ 公开构建产物 | 未找到明确许可证据 | 核查源码仓库或作者授权；不擅自添加 MIT 声明 |
| fast-xml-parser 5.11.2 | [官方仓库](https://github.com/NaturalIntelligence/fast-xml-parser)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE` | 用于服务端 MusicXML 语法校验，部署时通过 `npm.cmd ci` 安装 |
| fflate 0.8.3 | [官方仓库](https://github.com/101arrowz/fflate)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE` | 用于服务端 MXL 解包及检查，部署时通过 `npm.cmd ci` 安装 |
| midi-file 1.2.4 | [官方仓库](https://github.com/carter-thaxton/midi-file)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE.md` | 用于服务端 MIDI 事件解析，部署时通过 `npm.cmd ci` 安装 |
| Tone.js 15.1.22 | 本地播放器控制台输出版本；[该版本官方 LICENSE](https://github.com/Tonejs/Tone.js/blob/15.1.22/LICENSE.md) | MIT；已从该版本 npm 发行包保留[许可原文](licenses/tone-15.1.22-LICENSE.txt) | 未逐字节比对本地压缩模块与官方发行包 |
| OpenSheetMusicDisplay 2.1.3 | `web/assets/table-CqKatb6L.js` 内部版本字符串为 `2.1.3-release`，同时含 JSZip `3.10.1`；[2.1.3 官方 package.json](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/blob/2.1.3/package.json) 与这两项一致 | BSD 3-Clause；已从该版本 npm 发行包保留[版权、条款与免责声明](licenses/opensheetmusicdisplay-2.1.3-LICENSE.txt) | 未逐字节比对本地压缩模块与官方发行包 |
| VexFlow | 乐谱模块中出现 VexFlow；OSMD [2.1.3 官方 package.json](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/blob/2.1.3/package.json) 依赖 `vexflow` 1.2.93 | 该版本 npm 发行包为 MIT，已保留[许可原文](licenses/vexflow-1.2.93-LICENSE.txt)；本地嵌入版本未独立证明 | 核定本地实际版本 |
| Salamander Grand Piano 音色 | 原站 `/samples/salamander/`；[Tone.js 音色仓库说明](https://github.com/Tonejs/audio/blob/master/salamander/README) | 官方说明署名 Alexander Holm、CC BY 3.0；本地 30 个 MP3 与 `tonejs.github.io/audio/salamander/` 同名文件 SHA-256 全部一致（2026-10-25）；已添加[署名信息](licenses/salamander-ATTRIBUTION.md) | 当前音频文件未经修改；其他原站素材仍需单独核查 |
| 自带曲谱、图标、帮助图片 | 原站 `/builtin/hanon-01.musicxml` 1 项、`/icons/` 3 项、`/help/` 6 项；路径、抓取时间与 SHA-256 均见 `web/upstream-manifest.json` | 路径与文件已清点，再分发许可未核实 | 分别核对权利人及许可，不默认与应用同许可 |
| 识谱 skill ZIP | `/skill/score-to-musicxml.zip` | 仅观察到下载入口，未安装 | 非核心依赖；需要时另行读取并评估 |

原站分析快照放在 `.reference/` 并被 Git 忽略。首版本地复刻在 `web/` 纳入了原站公开构建产物、示例曲谱、帮助截图及钢琴采样，并在 `web/upstream-manifest.json` 记录来源和 SHA-256；本地改动由 `scripts/build-frontend.mjs` 生成。用户已允许复用，但原站应用代码、文案、样式、自带曲谱、图标和帮助截图的公开再分发许可仍未确认。公开发布或将仓库设为公开前，应逐项核对许可证/取得授权并保留署名。不得把用户的复用许可表述成原作者授权。面向使用者的说明见[资源来源与使用声明](resource-use.md)。

上述 Tone.js、OSMD 和 VexFlow 许可文件于 2026-10-26 从对应版本的官方 npm 发行包逐字节提取，来源、包文件及许可文件的 SHA-256 见[许可证据](versions/v0.1.0/evidence/vendor-license-notices-2026-10-26.json)。这一步保存了已知组件的声明，不推定原站应用整体为开源，也不证明压缩模块与发行包完全相同。

2026-10-27 再次只读抓取原站公开首页、manifest、service worker 及其直接列出的 4 个 JS 和 1 个 CSS 资源，共 8 项；新快照保存在独立的 `.reference/2026-10-27T13-58-15.779Z/`，可提交的来源、时间、大小和 SHA-256 见[公开资源复核记录](versions/v0.1.0/evidence/upstream-public-metadata-2026-10-27.json)。首页入口构建文件名较 2026-10-24 基线已有变化；在首页及这 4 个 JS 文件中未找到原站应用的源码仓库或再分发许可说明。两个版本的播放器与乐谱模块除导入文件名外字符一致；首页与统计模块新增“支持一下”收款相关文案。该检查不能证明授权不存在，也未完整核对首页逻辑及 CSS；当前复刻仍基于 `web/upstream-manifest.json` 所记录的 2026-10-24 资源。
