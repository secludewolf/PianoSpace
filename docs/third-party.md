# 第三方代码与素材台账

状态日期：2026-10-26。用户授权分析和复用网页前端；以下记录各资源自身许可的核验状态。

| 项目 | 来源/证据 | 当前许可状态 | 后续处理 |
|---|---|---|---|
| 原站应用代码、文案、样式 | https://piano.cishoon.top/ 公开构建产物 | 未找到明确许可证据 | 核查源码仓库或作者授权；不擅自添加 MIT 声明 |
| fast-xml-parser 5.11.2 | [官方仓库](https://github.com/NaturalIntelligence/fast-xml-parser)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE` | 用于服务端 MusicXML 语法校验，部署时通过 `npm.cmd ci` 安装 |
| fflate 0.8.3 | [官方仓库](https://github.com/101arrowz/fflate)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE` | 用于服务端 MXL 解包及检查，部署时通过 `npm.cmd ci` 安装 |
| midi-file 1.2.4 | [官方仓库](https://github.com/carter-thaxton/midi-file)；锁定于 `package-lock.json` | MIT；本地包内含 `LICENSE.md` | 用于服务端 MIDI 事件解析，部署时通过 `npm.cmd ci` 安装 |
| Tone.js 15.1.22 | 本地播放器控制台输出版本；[该版本官方 LICENSE](https://github.com/Tonejs/Tone.js/blob/15.1.22/LICENSE.md) | MIT；原许可要求保留版权与许可声明 | 整理随包许可声明；未逐字节比对压缩模块与官方发行包 |
| OpenSheetMusicDisplay 2.1.3 | `web/assets/table-CqKatb6L.js` 内部版本字符串为 `2.1.3-release`，同时含 JSZip `3.10.1`；[2.1.3 官方 package.json](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/blob/2.1.3/package.json) 与这两项一致；[该版本 LICENSE](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/blob/2.1.3/LICENSE) | BSD 3-Clause；内部版本和依赖吻合，尚未逐字节比对压缩模块与官方发行包 | 再分发材料保留版权、条款与免责声明 |
| VexFlow | 乐谱模块中出现 VexFlow；OSMD [2.1.3 官方 package.json](https://github.com/opensheetmusicdisplay/opensheetmusicdisplay/blob/2.1.3/package.json) 依赖 `vexflow` 1.2.93；[VexFlow 官方仓库](https://github.com/0xfe/vexflow) | 官方仓库声明 MIT；1.2.93 为上游依赖声明，当前压缩产物未直接暴露 VexFlow 版本 | 核定本地实际版本并保留对应版本许可声明 |
| Salamander Grand Piano 音色 | 原站 `/samples/salamander/`；[Tone.js 音色仓库说明](https://github.com/Tonejs/audio/blob/master/salamander/README) | 官方说明署名 Alexander Holm、CC BY 3.0；本地 30 个 MP3 与 `tonejs.github.io/audio/salamander/` 同名文件 SHA-256 全部一致（2026-10-25） | 保留作品名、作者、[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 与来源链接；当前文件未经修改 |
| 自带曲谱、图标、字体 | 部分路径在入口/脚本中 | 尚未完成清点 | 分别记录来源，不默认与应用同许可 |
| 识谱 skill ZIP | `/skill/score-to-musicxml.zip` | 仅观察到下载入口，未安装 | 非核心依赖；需要时另行读取并评估 |

原站分析快照放在 `.reference/` 并被 Git 忽略。首版本地复刻在 `web/` 纳入了原站公开构建产物、示例曲谱、帮助截图及钢琴采样，并在 `web/upstream-manifest.json` 记录来源和 SHA-256；本地改动由 `scripts/build-frontend.mjs` 生成。用户已允许复用，但原站应用代码、文案、样式、自带曲谱、图标和帮助截图的公开再分发许可仍未确认。公开发布或将仓库设为公开前，应逐项核对许可证/取得授权并保留署名。不得把用户的复用许可表述成原作者授权。
