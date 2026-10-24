# 第三方代码与素材台账

状态日期：2026-10-25。用户授权分析和复用网页前端；以下记录各资源自身许可的核验状态。

| 项目 | 来源/证据 | 当前许可状态 | 后续处理 |
|---|---|---|---|
| 原站应用代码、文案、样式 | https://piano.cishoon.top/ 公开构建产物 | 未找到明确许可证据 | 核查源码仓库或作者授权；不擅自添加 MIT 声明 |
| fast-xml-parser 5.11.2 | [官方仓库](https://github.com/NaturalIntelligence/fast-xml-parser)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE` | 用于服务端 MusicXML 语法校验，部署时通过 `npm.cmd ci` 安装 |
| fflate 0.8.3 | [官方仓库](https://github.com/101arrowz/fflate)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE` | 用于服务端 MXL 解包及检查，部署时通过 `npm.cmd ci` 安装 |
| midi-file 1.2.4 | [官方仓库](https://github.com/carter-thaxton/midi-file)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE.md` | 用于服务端 MIDI 事件解析，部署时通过 `npm.cmd ci` 安装 |
| Tone.js | 主 JS 中出现 Tone.js | 具体打包版本和许可待核实 | 对照实际版本的官方 LICENSE 并保留声明 |
| OpenSheetMusicDisplay / VexFlow | 播放器与共享模块符号 | 具体版本及随包声明待核实 | 记录版本、官方来源及 NOTICE/LICENSE |
| Salamander 音色 | `/samples/salamander/` | 文件来源、版本、署名要求待核实 | 核验后补全资源与声明 |
| 自带曲谱、图标、字体 | 部分路径在入口/脚本中 | 尚未完成清点 | 分别记录来源，不默认与应用同许可 |
| 识谱 skill ZIP | `/skill/score-to-musicxml.zip` | 仅观察到下载入口，未安装 | 非核心依赖；需要时另行读取并评估 |

原站分析快照放在 `.reference/` 并被 Git 忽略。首版本地复刻在 `web/` 纳入了原站公开构建产物、示例曲谱、帮助截图及钢琴采样，并在 `web/upstream-manifest.json` 记录来源和 SHA-256；本地改动由 `scripts/build-frontend.mjs` 生成。用户已允许复用，但上述资源的公开再分发许可仍未确认。公开发布或将仓库设为公开前，应逐项核对许可证/取得授权并保留署名。不得把用户的复用许可表述成原作者授权。
