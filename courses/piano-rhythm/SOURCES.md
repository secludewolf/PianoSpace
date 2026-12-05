# `piano-rhythm` 课程包素材来源与版权清单（v2.0.0）

- 课程包标识：`piano-rhythm`（`contentVersion: 2.0.0`）
- 单元范围：`B01`（Lv.1 · 4 课）、`B02`（Lv.2 · 4 课）、`B03`（Lv.3 · 5 课），共计 3 单元 13 节微课、89 项正文练习（含 10 项隐藏 `0.75×` 慢速补练 `REM`）。
- 资产组成：11 张教学图（5 张复用自 `courses/piano-starter/` ＋ 6 张原创）与 **56 份乐谱**（26 份保留原谱 `S01–S13 / P01–P13` ＋ 30 份 v2.0.0 新增单音/五指节奏剥离微练谱，全部由 `tools/course/generators/build-piano-rhythm.mjs` 生成或复用），全部音域严格控制在 61 键 `C2–C7` 内，100% 原创或全球公版旋律自主编配。

## 1. 教学示意图清单（11 张 SVG：5 复用 ＋ 6 新增原创）

| 单元 | 文件路径 | 适用课次 | 来源与许可 |
|---|---|---|---|
| `B01` | `units/B01/media/time-sig-44.svg` | `L01` | 复用项目内 `courses/piano-starter/units/U03/media/time-sig-44.svg`（PianoSpace 原创） |
| `B01` | `units/B01/media/note-values.svg` | `L02` | 复用项目内 `courses/piano-starter/units/U03/media/note-values.svg`（PianoSpace 原创） |
| `B01` | `units/B01/media/time-sig-34.svg` | `L03` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `B02` | `units/B02/media/rest-symbols.svg` | `L05` | 复用项目内 `courses/piano-starter/units/U04/media/rest-symbols.svg`（PianoSpace 原创） |
| `B02` | `units/B02/media/tie-repeat.svg` | `L06` | 复用项目内 `courses/piano-starter/units/U04/media/tie-repeat.svg`（PianoSpace 原创） |
| `B02` | `units/B02/media/eighth-notes.svg` | `L07` | 复用项目内 `courses/piano-starter/units/U07/media/eighth-notes.svg`（PianoSpace 原创） |
| `B02` | `units/B02/media/pickup-measure.svg` | `L08` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `B03` | `units/B03/media/dotted-quarter-rhythm.svg` | `L09` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `B03` | `units/B03/media/syncopation-grid.svg` | `L10` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `B03` | `units/B03/media/triplet-subdivision.svg` | `L11` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `B03` | `units/B03/media/time-sig-68.svg` | `L12` | PianoSpace 原创（`svg-kit.mjs` 生成） |

## 2. 主题短练与课末曲谱清单（26 份：`S01–S13 / P01–P13`）

| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |
|---|---|---|---|---|
| `B01` | `S01` | `units/B01/scores/steady-pulse-44.musicxml` | 匀速脚步（4/4 稳拍） | PianoSpace 原创教学短练 |
| `B01` | `P01` | `units/B01/scores/play-aunt-rhody.musicxml` | 告诉罗迪阿姨 | 19 世纪美国传统民谣（公版），PianoSpace 稳拍简编 |
| `B01` | `S02` | `units/B01/scores/bell-echoes.musicxml` | 钟声回响 | 复用项目内 `courses/piano-starter/units/U03/scores/bell-echoes.musicxml`（PianoSpace 原创） |
| `B01` | `P02` | `units/B01/scores/play-westminster-chimes.musicxml` | 威斯敏斯特钟声（大本钟） | 18 世纪传统钟楼旋律（公版），PianoSpace 长音保持简编 |
| `B01` | `S03` | `units/B01/scores/waltz-34.musicxml` | 三拍小圆舞曲 | 复用项目内 `courses/piano-starter/units/U03/scores/waltz-34.musicxml`（PianoSpace 原创） |
| `B01` | `P03` | `units/B01/scores/play-blue-danube-excerpt.musicxml` | 蓝色多瑙河（3/4 片段） | J. Strauss II（1825–1899，公版），PianoSpace 入门简编 |
| `B01` | `S04` | `units/B01/scores/rhythm-parade.musicxml` | 节拍巡游（混合时值） | PianoSpace 原创教学短练 |
| `B01` | `P04` | `units/B01/scores/play-saints-marching.musicxml` | 圣徒进行曲 | 19 世纪末美国传统福音进行曲（公版），PianoSpace C4–G4 稳拍简编 |
| `B02` | `S05` | `units/B02/scores/breath-and-rest.musicxml` | 呼吸与停顿 | 复用项目内 `courses/piano-starter/units/U04/scores/breath-and-rest.musicxml`（PianoSpace 原创） |
| `B02` | `P05` | `units/B02/scores/play-clock-symphony-rest.musicxml` | 时钟交响曲（休止片段） | F. J. Haydn（1732–1809，公版），PianoSpace 休止静音简编 |
| `B02` | `S06` | `units/B02/scores/lake-ripples.musicxml` | 湖面波纹 | 复用项目内 `courses/piano-starter/units/U04/scores/lake-ripples.musicxml`（PianoSpace 原创） |
| `B02` | `P06` | `units/B02/scores/play-swanee-river-tie.musicxml` | 故乡的亲人（延音线片段） | S. Foster（1826–1864，公版），PianoSpace 延音线简编 |
| `B02` | `S07` | `units/B02/scores/brisk-steps.musicxml` | 轻快小步 | 复用项目内 `courses/piano-starter/units/U07/scores/brisk-steps.musicxml`（PianoSpace 原创） |
| `B02` | `P07` | `units/B02/scores/play-oh-susanna-eighth.musicxml` | 哦，苏珊娜（八分主句） | S. Foster（1826–1864，公版），PianoSpace 成对八分简编 |
| `B02` | `S08` | `units/B02/scores/light-pickup.musicxml` | 轻盈起步（弱起） | PianoSpace 原创教学短练 |
| `B02` | `P08` | `units/B02/scores/play-clementine-pickup.musicxml` | 亲爱的克莱门汀（弱起双手） | 19 世纪美国传统民谣（公版），PianoSpace 3/4 弱起双手简编 |
| `B03` | `S09` | `units/B03/scores/dotted-quarter-breath.musicxml` | 一拍半的呼吸（附点四分） | PianoSpace 原创教学短练 |
| `B03` | `P09` | `units/B03/scores/play-nutcracker-march.musicxml` | 胡桃夹子 · 进行曲（主题） | P. I. Tchaikovsky（1840–1893，公版），PianoSpace C 调简编 |
| `B03` | `S10` | `units/B03/scores/offbeat-groove.musicxml` | 反拍律动（切分） | PianoSpace 原创教学短练 |
| `B03` | `P10` | `units/B03/scores/play-entertainer-sync.musicxml` | 演艺人（切分片段） | S. Joplin（1868–1917，公版），PianoSpace C 调拉格泰姆切分简编 |
| `B03` | `S11` | `units/B03/scores/triplet-waltz-step.musicxml` | 三步轻舞（三连音） | PianoSpace 原创教学短练（`divisions=6`） |
| `B03` | `P11` | `units/B03/scores/play-moonlight-triplets.musicxml` | 月光奏鸣曲第一乐章（片段） | L. v. Beethoven（1770–1827，公版），PianoSpace A 小调入门简编 |
| `B03` | `S12` | `units/B03/scores/venice-cradle-68.musicxml` | 威尼斯摇篮（6/8 拍） | PianoSpace 原创教学短练（`♩.=56`，`<sound tempo="84"/>`） |
| `B03` | `P12` | `units/B03/scores/play-barcarolle-68.musicxml` | 霍夫曼的故事 · 船歌（6/8） | J. Offenbach（1819–1880，公版），PianoSpace C 调 6/8 简编 |
| `B03` | `S13` | `units/B03/scores/rhythm-bridge-mix.musicxml` | 节奏变奏桥 | PianoSpace 原创教学短练 |
| `B03` | `P13` | `units/B03/scores/play-humoresque-rhythm.musicxml` | 幽默曲（B03 毕业版） | A. Dvořák（1841–1904，公版），PianoSpace C 调节奏综合简编 |

## 3. v2.0.0 单音剥离与五指节奏微练谱清单（30 份：全部为 PianoSpace 原创）

| 单元 | 谱例 ID | 文件路径 | 练习内容 | 来源 |
|---|---|---|---|---|
| `B01` | `W01A` | `units/B01/scores/tap-44-c4-quarter.musicxml` | 纯 C4 均匀四分稳拍 | PianoSpace 原创 |
| `B01` | `W01B` | `units/B01/scores/tap-44-strong-weak.musicxml` | C4/G4 强弱拍交替 | PianoSpace 原创 |
| `B01` | `D01` | `units/B01/scores/five-finger-44-steady.musicxml` | 五指 4/4 上下行稳拍 | PianoSpace 原创 |
| `B01` | `W02A` | `units/B01/scores/tap-44-half-hold.musicxml` | 纯 C4 二分满拍保持 | PianoSpace 原创 |
| `B01` | `W02B` | `units/B01/scores/tap-44-whole-hold.musicxml` | 纯 C4 全音符数 4 拍 | PianoSpace 原创 |
| `B01` | `D02` | `units/B01/scores/five-finger-qh-mix.musicxml` | 五指四分＋二分切换 | PianoSpace 原创 |
| `B01` | `W03A` | `units/B01/scores/tap-34-c4-waltz.musicxml` | 纯 C4 3/4 强弱弱律动 | PianoSpace 原创 |
| `B01` | `W03B` | `units/B01/scores/tap-34-dotted-half.musicxml` | 单音附点二分按满 3 拍 | PianoSpace 原创 |
| `B01` | `D03` | `units/B01/scores/five-finger-34-waltz.musicxml` | 五指 3/4 圆舞起伏 | PianoSpace 原创 |
| `B01` | `W04` | `units/B01/scores/tap-44-qhw-mix.musicxml` | 纯 C4 四／二／全混排 | PianoSpace 原创 |
| `B01` | `D04` | `units/B01/scores/five-finger-qhw-switch.musicxml` | 五指长短时值切换 | PianoSpace 原创 |
| `B02` | `W05A` | `units/B02/scores/tap-44-quarter-rest.musicxml` | 纯 C4 四分音＋四分休止 | PianoSpace 原创 |
| `B02` | `W05B` | `units/B02/scores/tap-44-half-rest.musicxml` | 纯 C4 二分长音＋二分休止 | PianoSpace 原创 |
| `B02` | `D05` | `units/B02/scores/five-finger-rest-lift.musicxml` | 五指呼吸抬手静音 | PianoSpace 原创 |
| `B02` | `W06` | `units/B02/scores/tap-44-tie-hold.musicxml` | 纯 C4 跨线延音不重弹 | PianoSpace 原创 |
| `B02` | `D06A` | `units/B02/scores/five-finger-tie-melody.musicxml` | 五指跨线延音旋律 | PianoSpace 原创 |
| `B02` | `D06B` | `units/B02/scores/five-finger-repeat-loop.musicxml` | 反复记号无缝接回微练 | PianoSpace 原创 |
| `B02` | `W07A` | `units/B02/scores/tap-44-eighth-steady.musicxml` | 纯 C4 均匀 1 & 2 & 八分 | PianoSpace 原创 |
| `B02` | `W07B` | `units/B02/scores/tap-44-q-to-e-switch.musicxml` | 纯 C4 四分切八分防抢拍 | PianoSpace 原创 |
| `B02` | `W08` | `units/B02/scores/tap-44-pickup-c4.musicxml` | 纯 C4 4/4 第 4 拍弱起 | PianoSpace 原创 |
| `B02` | `D08` | `units/B02/scores/five-finger-34-pickup.musicxml` | 五指 3/4 第 3 拍弱起 | PianoSpace 原创 |
| `B03` | `W09A` | `units/B03/scores/tap-44-dotted-q.musicxml` | 纯 C4 附点四分「1 – 2 &」 | PianoSpace 原创 |
| `B03` | `W09B` | `units/B03/scores/five-finger-dotted-sway.musicxml` | 五指附点摇摆长音 | PianoSpace 原创 |
| `B03` | `W10A` | `units/B03/scores/tap-44-sync-c4.musicxml` | 纯 C4 反拍切分敲击 | PianoSpace 原创 |
| `B03` | `W10B` | `units/B03/scores/five-finger-sync-groove.musicxml` | 五指切分律动微练 | PianoSpace 原创 |
| `B03` | `W11A` | `units/B03/scores/tap-44-triplet-c4.musicxml` | 纯 C4 均匀三连音 | PianoSpace 原创 |
| `B03` | `W11B` | `units/B03/scores/five-finger-triplet-run.musicxml` | 五指三连音上下行 | PianoSpace 原创 |
| `B03` | `W12A` | `units/B03/scores/tap-68-c4-sway.musicxml` | 纯 C4 6/8 两大拍摇曳 | PianoSpace 原创 |
| `B03` | `W12B` | `units/B03/scores/five-finger-68-lullaby.musicxml` | 五指 6/8 摇篮句 | PianoSpace 原创 |
| `B03` | `W13` | `units/B03/scores/tap-44-dotted-rest-mix.musicxml` | 毕业附点＋休止混合热身 | PianoSpace 原创 |
