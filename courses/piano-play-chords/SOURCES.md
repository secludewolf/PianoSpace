# `piano-play-chords` 课程包素材来源与版权清单（v2.0.0）

- 课程包标识：`piano-play-chords`（`contentVersion: 2.0.0`）
- 单元范围：`PC01`（Lv.2 · 4 课）、`PC02`（Lv.3 · 5 课）、`PC03`（Lv.3 · 4 课），共计 3 单元 13 节微课、94 项正文练习 ＋ 14 项隐藏 `0.75×` 补练。
- 生成方式：全部 **10 张原创教学图（SVG）** 与 **53 份乐谱（MusicXML：保留 26 份 `S/P` ＋ 新增 27 份和弦微练／切片／变奏／移调／即兴谱）** 均由 `tools/course/generators/build-piano-play-chords.mjs` 通过项目自有工具链（`svg-kit.mjs` + `musicxml-builder.mjs`）程序化生成，0 外部受版权保护素材复用，全部音域严格控制在 61 键 `C2–C7` 内。

## 1. 教学示意图清单（10 张原创 SVG）

| 单元 | 文件路径 | 适用课次 | 来源与许可 |
|---|---|---|---|
| `PC01` | `units/PC01/media/pop-chords-cgaf.svg` | `L01–L02` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC01` | `units/PC01/media/chord-rhythm-patterns.svg` | `L03` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC02` | `units/PC02/media/pop-voice-leading.svg` | `L05` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC02` | `units/PC02/media/chords-dm-em-g7.svg` | `L06` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC02` | `units/PC02/media/broken-chord-158.svg` | `L07` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC02` | `units/PC02/media/alberti-vs-pop-sync.svg` | `L08` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC03` | `units/PC03/media/jazz-pop-7th-colors.svg` | `L10` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC03` | `units/PC03/media/lead-sheet-arrange-steps.svg` | `L11` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC03` | `units/PC03/media/transpose-c-g-f.svg` | `L12` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `PC03` | `units/PC03/media/improv-pentatonic-map.svg` | `L13` | PianoSpace 原创（`svg-kit.mjs` 生成） |

## 2. 练习与演奏曲谱清单（53 份 MusicXML）

| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |
|---|---|---|---|---|
| `PC01` | `S01` | `units/PC01/scores/cg-chord-switch.musicxml` | C 与 G 切换 | PianoSpace 原创教学短练 |
| `PC01` | `P01` | `units/PC01/scores/play-down-in-the-valley.musicxml` | 顺流而下（Down in the Valley） | 19 世纪美国传统民谣（公版旋律），PianoSpace 原创 3/4 拍 C/G 伴奏编配 |
| `PC01` | `W01A` | `units/PC01/scores/w01a-lh-c-triad-land.musicxml` | 热身：左手 C 三和弦稳落 | PianoSpace v2 原创微练谱 |
| `PC01` | `W01B` | `units/PC01/scores/w01b-lh-cg-slow-switch.musicxml` | 热身：左手 C ↔ G 慢速切换 | PianoSpace v2 原创微练谱 |
| `PC01` | `S02` | `units/PC01/scores/four-chords-loop.musicxml` | 万能四和弦循环 | PianoSpace 原创教学短练 |
| `PC01` | `P02` | `units/PC01/scores/play-starlight-diary.musicxml` | 星空日记 | PianoSpace 原创流行抒情小品 |
| `PC01` | `W02A` | `units/PC01/scores/w02a-lh-am-f-switch.musicxml` | 热身：新和弦 Am ↔ F 微切换 | PianoSpace v2 原创微练谱 |
| `PC01` | `W02B` | `units/PC01/scores/w02b-lh-g-am-f-bridge.musicxml` | 热身：G → Am → F → C 过渡桥 | PianoSpace v2 原创微练谱 |
| `PC01` | `S03` | `units/PC01/scores/city-pulse.musicxml` | 城市心跳 | PianoSpace 原创教学短练 |
| `PC01` | `P03` | `units/PC01/scores/play-sunny-avenue.musicxml` | 阳光大道 | PianoSpace 原创流行轻摇滚小品 |
| `PC01` | `W03A` | `units/PC01/scores/w03a-lh-half-pulse.musicxml` | 热身：左手二分柱式稳脉冲 | PianoSpace v2 原创微练谱 |
| `PC01` | `W03B` | `units/PC01/scores/w03b-lh-quarter-pulse.musicxml` | 热身：左手四分流行推进脉冲 | PianoSpace v2 原创微练谱 |
| `PC01` | `S04` | `units/PC01/scores/cafe-waltz-chords.musicxml` | 午后咖啡馆 | PianoSpace 原创教学短练 |
| `PC01` | `P04` | `units/PC01/scores/play-sea-breeze-letter.musicxml` | 海风来信 | PianoSpace 原创 PC01 毕业流行编配 |
| `PC01` | `W04A` | `units/PC01/scores/w04a-lh-waltz-cg.musicxml` | 热身：左手 3/4 根音＋双音三拍摇摆 | PianoSpace v2 原创微练谱 |
| `PC02` | `S05` | `units/PC02/scores/smooth-four-chords.musicxml` | 丝滑四和弦转位 | PianoSpace 原创教学短练 |
| `PC02` | `P05` | `units/PC02/scores/play-rainy-street.musicxml` | 雨后街道 | PianoSpace 原创流行抒情小品 |
| `PC02` | `W05A` | `units/PC02/scores/w05a-lh-c-gb-slide.musicxml` | 热身：C → G/B 留 1 指 G3 顺滑下移 | PianoSpace v2 原创微练谱 |
| `PC02` | `W05B` | `units/PC02/scores/w05b-lh-am-fa-common.musicxml` | 热身：Am → F/A 双共同音微调 | PianoSpace v2 原创微练谱 |
| `PC02` | `S06` | `units/PC02/scores/six-chords-walk.musicxml` | 六和弦色彩漫步 | PianoSpace 原创教学短练 |
| `PC02` | `P06` | `units/PC02/scores/play-vintage-postcard.musicxml` | 旧时光明信片 | PianoSpace 原创卡农色彩流行小品 |
| `PC02` | `W06A` | `units/PC02/scores/w06a-lh-dm-em-minors.musicxml` | 热身：副三和弦 Dm ↔ Em 怀旧切换 | PianoSpace v2 原创微练谱 |
| `PC02` | `W06B` | `units/PC02/scores/w06b-lh-g7-resolve.musicxml` | 热身：省五音 G7 → C 回家解决 | PianoSpace v2 原创微练谱 |
| `PC02` | `S07` | `units/PC02/scores/flowing-moonlight-158.musicxml` | 流动的月色（1-5-8 分解） | PianoSpace 原创教学短练（显式八分音符记谱） |
| `PC02` | `P07` | `units/PC02/scores/play-goodnight-town.musicxml` | 晚安小城 | PianoSpace 原创现代流行抒情独奏 |
| `PC02` | `W07A` | `units/PC02/scores/w07a-lh-158-cg.musicxml` | 热身：C 与 G 左手 1-5-8 画弧分解 | PianoSpace v2 原创微练谱 |
| `PC02` | `W07B` | `units/PC02/scores/w07b-lh-158-amf.musicxml` | 热身：Am 与 F 左手 1-5-8 画弧分解 | PianoSpace v2 原创微练谱 |
| `PC02` | `S08` | `units/PC02/scores/dual-rhythm-box.musicxml` | 双面节奏盒 | PianoSpace 原创教学短练 |
| `PC02` | `P08` | `units/PC02/scores/play-weekend-bicycle.musicxml` | 周末单车 | PianoSpace 原创活力轻摇滚流行小品 |
| `PC02` | `W08A` | `units/PC02/scores/w08a-lh-alberti-pure.musicxml` | 热身：纯阿尔贝蒂低音 1-5-3-5 | PianoSpace v2 原创微练谱 |
| `PC02` | `W08B` | `units/PC02/scores/w08b-lh-sync-block-pure.musicxml` | 热身：纯流行摇滚切分柱式 | PianoSpace v2 原创微练谱 |
| `PC02` | `S09` | `units/PC02/scores/texture-cube-drill.musicxml` | 织体魔方 | PianoSpace 原创教学短练 |
| `PC02` | `P09` | `units/PC02/scores/play-scarborough-fair-pop.musicxml` | 斯卡布罗集市（Scarborough Fair） | **合规说明**：仅采用 17 世纪英格兰传统多利亚民谣公版主旋律自主编配，**绝不包含** 1966 年受版权保护的《Canticle》对位副旋律与现代商业编曲 |
| `PC02` | `W09A` | `units/PC02/scores/w09a-lh-block-to-arp-34.musicxml` | 热身：3/4 柱式切流水分解 | PianoSpace v2 原创微练谱 |
| `PC02` | `C09` | `units/PC02/scores/c09-scarborough-climax-slice.musicxml` | 精磨切片：《斯卡布罗集市》高潮分解段 | 基于上述 17 世纪公版《Scarborough Fair》M5–M8 切片精磨 |
| `PC03` | `S10` | `units/PC03/scores/cafe-sevenths.musicxml` | 咖啡馆七和弦 | PianoSpace 原创教学短练（省五音三指法） |
| `PC03` | `P10` | `units/PC03/scores/play-tipsy-dusk.musicxml` | 微醺黄昏 | PianoSpace 原创轻爵士流行抒情小品 |
| `PC03` | `W10A` | `units/PC03/scores/w10a-lh-cmaj7-am7.musicxml` | 热身：省五音 Cmaj7 ↔ Am7 切换 | PianoSpace v2 原创微练谱 |
| `PC03` | `W10B` | `units/PC03/scores/w10b-lh-dm7-g7.musicxml` | 热身：Dm7 → G7 → Cmaj7 爵士终止 | PianoSpace v2 原创微练谱 |
| `PC03` | `S11` | `units/PC03/scores/three-step-arrange.musicxml` | 三步配伴奏模板 | PianoSpace 原创教学短练 |
| `PC03` | `P11` | `units/PC03/scores/play-danny-boy-chords.musicxml` | 丹尼男孩（伦敦德里小调 · 流行和声编配） | **合规说明**：仅采用 1855 年 George Petrie 采录出版的爱尔兰公版传统器乐旋律《Londonderry Air》自主编配七和弦伴奏，纯器乐版不含任何受版权保护歌词 |
| `PC03` | `W11A` | `units/PC03/scores/w11a-lh-leadsheet-roots.musicxml` | 热身：看和弦符号快抓根音与七和弦 | PianoSpace v2 原创微练谱 |
| `PC03` | `C11` | `units/PC03/scores/c11-danny-boy-block-var.musicxml` | 变奏挑战：《丹尼男孩》温和二分柱式版 | 基于 1855 年公版《Londonderry Air》M5–M8 原创二分柱式变奏 |
| `PC03` | `S12` | `units/PC03/scores/degree-transpose-drill.musicxml` | 级数移调演练（C → F → G） | PianoSpace 原创教学短练 |
| `PC03` | `P12` | `units/PC03/scores/play-same-sky-transpose.musicxml` | 同一片天空 | PianoSpace 原创升调流行小品（C → G 调） |
| `PC03` | `W12A` | `units/PC03/scores/w12a-lh-g-major-1564.musicxml` | 热身：G 大调 I–V–vi–IV 左手抓握 | PianoSpace v2 原创微练谱 |
| `PC03` | `W12B` | `units/PC03/scores/w12b-lh-f-major-1564.musicxml` | 热身：F 大调 I–V–vi–IV 左手抓握 | PianoSpace v2 原创微练谱 |
| `PC03` | `C12` | `units/PC03/scores/c12-same-sky-f-major.musicxml` | 移调拓展：《同一片天空》柔和 F 大调版 | PianoSpace v2 原创 F 大调（1♭）移调拓展 |
| `PC03` | `S13` | `units/PC03/scores/pentatonic-qa-demo.musicxml` | 五声音阶即兴示范 | PianoSpace 原创教学短练 |
| `PC03` | `P13` | `units/PC03/scores/play-your-own-melody.musicxml` | 属于你的旋律 | PianoSpace 原创 PC03 终极毕业编配（含五声音阶即兴尾声示范） |
| `PC03` | `W13A` | `units/PC03/scores/w13a-rh-pentatonic-pool.musicxml` | 热身：右手 C 大调五声音阶安全音池 | PianoSpace v2 原创微练谱 |
| `PC03` | `W13B` | `units/PC03/scores/w13b-rh-pentatonic-qa.musicxml` | 热身：右手五声音阶 2+2 问答句 | PianoSpace v2 原创微练谱 |
| `PC03` | `C13` | `units/PC03/scores/c13-your-own-melody-alt-improv.musicxml` | 即兴变奏：《属于你的旋律》尾 4 小节第二版 | PianoSpace v2 原创五声音阶即兴变奏示范 |
