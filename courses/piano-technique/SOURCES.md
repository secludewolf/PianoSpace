# `piano-technique` 课程包素材来源与版权清单（v2.0.0）

- 课程包标识：`piano-technique`（`contentVersion: 2.0.0`）
- 单元范围：`T01`（Lv.1 · 4 课）、`T02`（Lv.2 · 5 课）、`T03`（Lv.3 · 5 课），共计 3 单元 14 节微课、100 项正文练习（含 7 项隐藏 `0.75×` 慢速补练 `REM`）。
- 资产组成：14 张教学图（3 张复用自 `courses/piano-starter/` ＋ 11 张原创）与 **66 份乐谱**（28 份保留原谱 `S01–S14 / P01–P14` ＋ 38 份 v2.0.0 新增原子机能微练谱，全部由 `tools/course/generators/build-piano-technique.mjs` 生成或复用），全部音域严格控制在 61 键 `C2–C7` 内，100% 原创或全球公版名曲自主编配。

## 1. 教学示意图清单（14 张 SVG：3 复用 ＋ 11 新增原创）

| 单元 | 文件路径 | 适用课次 | 来源与许可 |
|---|---|---|---|
| `T01` | `units/T01/media/rh-c-position.svg` | `L01` | 复用项目内 `courses/piano-starter/units/U01/media/rh-c-position.svg`（PianoSpace 原创） |
| `T01` | `units/T01/media/lh-c-position.svg` | `L02` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T01` | `units/T01/media/dynamics-scale.svg` | `L03` | 复用项目内 `courses/piano-starter/units/U08/media/dynamics-scale.svg`（PianoSpace 原创） |
| `T01` | `units/T01/media/legato-staccato.svg` | `L04` | 复用项目内 `courses/piano-starter/units/U07/media/legato-staccato.svg`（PianoSpace 原创） |
| `T02` | `units/T02/media/finger-extension.svg` | `L05` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T02` | `units/T02/media/hand-shift-preview.svg` | `L06` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T02` | `units/T02/media/thumb-under-cross.svg` | `L07` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T02` | `units/T02/media/scales-c-g-f.svg` | `L08` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T02` | `units/T02/media/triad-drop-relax.svg` | `L09` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T03` | `units/T03/media/triad-inversions.svg` | `L10` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T03` | `units/T03/media/arpeggio-wrist-arc.svg` | `L11` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T03` | `units/T03/media/seventh-chords-fingering.svg` | `L12` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T03` | `units/T03/media/ornaments-grace-mordent.svg` | `L13` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `T03` | `units/T03/media/sustain-pedal-sync.svg` | `L14` | PianoSpace 原创（`svg-kit.mjs` 生成） |

## 2. 融合练习曲与课末名曲清单（28 份：`S01–S14 / P01–P14`）

| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |
|---|---|---|---|---|
| `T01` | `S01` | `units/T01/scores/five-finger-walk.musicxml` | 五指漫步 | 复用项目内 `courses/piano-starter/units/U01/scores/five-finger-walk.musicxml`（PianoSpace 原创） |
| `T01` | `P01` | `units/T01/scores/play-jingle-bells-rh.musicxml` | 铃儿响叮当（副歌） | J. Pierpont（1822–1893，公版），PianoSpace 右手五指简编 |
| `T01` | `S02` | `units/T01/scores/lh-five-finger.musicxml` | 左手稳步走 | PianoSpace 原创左手大谱表教学谱 |
| `T01` | `P02` | `units/T01/scores/play-ode-lh-excerpt.musicxml` | 欢乐颂（左手低音版） | L. v. Beethoven（1770–1827，公版），PianoSpace 左手简编 |
| `T01` | `S03` | `units/T01/scores/dynamics-stairs-rh.musicxml` | 力度阶梯 | PianoSpace 原创教学短练 |
| `T01` | `P03` | `units/T01/scores/play-brahms-lullaby-dyn.musicxml` | 摇篮曲（强弱呼吸） | J. Brahms（1833–1897，公版），PianoSpace 力度简编 |
| `T01` | `S04` | `units/T01/scores/legato-staccato-rh.musicxml` | 水流与雨滴 | PianoSpace 原创连断奏教学谱 |
| `T01` | `P04` | `units/T01/scores/play-lightly-row-articulation.musicxml` | 划小船（连断奏） | 19 世纪德国传统民谣（公版），PianoSpace 连断奏简编 |
| `T02` | `S05` | `units/T02/scores/wing-stretch.musicxml` | 舒展的翅膀 | PianoSpace 原创扩缩指教学谱 |
| `T02` | `P05` | `units/T02/scores/play-spring-song-ext.musicxml` | 春之歌（扩指片段） | F. Mendelssohn（1809–1847，公版），PianoSpace C 调扩指简编 |
| `T02` | `S06` | `units/T02/scores/air-shift.musicxml` | 空中换位 | PianoSpace 原创手位平移教学谱 |
| `T02` | `P06` | `units/T02/scores/play-swan-lake-shift.musicxml` | 天鹅湖主题（移位片段） | P. I. Tchaikovsky（1840–1893，公版），PianoSpace 移位简编 |
| `T02` | `S07` | `units/T02/scores/thumb-thread.musicxml` | 穿针引线 | PianoSpace 原创穿跨指教学谱 |
| `T02` | `P07` | `units/T02/scores/play-joy-to-the-world-scale.musicxml` | 普世欢腾（下行音阶） | G. F. Handel（1685–1759，公版），PianoSpace 下行音阶简编 |
| `T02` | `S08` | `units/T02/scores/three-scales-tour.musicxml` | 三调漫游 | PianoSpace 原创 C/G/F 大调音阶教学谱 |
| `T02` | `P08` | `units/T02/scores/play-mozart-k545-excerpt.musicxml` | C 大调奏鸣曲 K.545（片段） | W. A. Mozart（1756–1791，公版），PianoSpace 入门双手简编 |
| `T02` | `S09` | `units/T02/scores/steady-triads.musicxml` | 稳健和声柱 | PianoSpace 原创双手三和弦齐落教学谱 |
| `T02` | `P09` | `units/T02/scores/play-happy-farmer-chords.musicxml` | 快乐的农夫（和弦片段） | R. Schumann（1810–1856，公版），PianoSpace C 调简编 |
| `T03` | `S10` | `units/T03/scores/close-inversions.musicxml` | 就近换和弦 | PianoSpace 原创左手转位大谱表教学谱 |
| `T03` | `P10` | `units/T03/scores/play-bach-bwv846-block.musicxml` | C 大调前奏曲 BWV 846（柱式） | J. S. Bach（1685–1750，公版），PianoSpace 柱式骨架简编 |
| `T03` | `S11` | `units/T03/scores/flowing-arpeggio.musicxml` | 流水琶音 | PianoSpace 原创短琶音教学谱 |
| `T03` | `P11` | `units/T03/scores/play-bach-bwv846-arp.musicxml` | C 大调前奏曲 BWV 846（分解） | J. S. Bach（1685–1750，公版），PianoSpace 双手分解简编 |
| `T03` | `S12` | `units/T03/scores/velvet-sevenths.musicxml` | 柔和爵士色 | PianoSpace 原创省五音七和弦教学谱 |
| `T03` | `P12` | `units/T03/scores/play-gymnopedie-7th.musicxml` | 吉诺佩蒂第 1 号（片段） | E. Satie（1866–1925，公版），PianoSpace C 调大七简编 |
| `T03` | `S13` | `units/T03/scores/pearl-ornaments.musicxml` | 琴键上的珍珠 | PianoSpace 原创装饰音显式十六分音符展开教学谱 |
| `T03` | `P13` | `units/T03/scores/play-boccherini-minuet.musicxml` | 小步舞曲（装饰音片段） | L. Boccherini（1743–1805，公版），PianoSpace 显式十六分装饰简编 |
| `T03` | `S14` | `units/T03/scores/cloud-resonance.musicxml` | 云端回响 | PianoSpace 原创踏板/手连奏教学谱 |
| `T03` | `P14` | `units/T03/scores/play-chopin-nocturne-op9-2.musicxml` | 夜曲 Op.9 No.2（毕业简编） | F. Chopin（1810–1849，公版），PianoSpace C 调双支线抒情简编 |

## 3. v2.0.0 原子机能微练谱清单（38 份：全部为 PianoSpace 原创）

| 单元 | 谱例 ID | 文件路径 | 原子训练内容 | 来源 |
|---|---|---|---|---|
| `T01` | `W01A` | `units/T01/scores/rh-five-up-down.musicxml` | 右手 1-2-3-4-5 顺指上行 | PianoSpace 原创 |
| `T01` | `W01B` | `units/T01/scores/rh-finger45-lift.musicxml` | 右手 4/5 指独立轻提 | PianoSpace 原创 |
| `T01` | `D01` | `units/T01/scores/rh-same-note-bounce.musicxml` | 右手同音轻巧回弹 | PianoSpace 原创 |
| `T01` | `W02A` | `units/T01/scores/lh-five-mirror.musicxml` | 左手 5-4-3-2-1 镜像顺指 | PianoSpace 原创 |
| `T01` | `W02B` | `units/T01/scores/lh-finger45-arch.musicxml` | 左手 4/5 指立指支撑 | PianoSpace 原创 |
| `T01` | `D02` | `units/T01/scores/lh-thumb-balance.musicxml` | 左手 1 指收敛均衡 | PianoSpace 原创 |
| `T01` | `W03A` | `units/T01/scores/rh-piano-feather-touch.musicxml` | 右手 p 轻抚慢落手感 | PianoSpace 原创 |
| `T01` | `W03B` | `units/T01/scores/rh-p-f-contrast.musicxml` | 右手 p→f 两档反差对比 | PianoSpace 原创 |
| `T01` | `D03` | `units/T01/scores/rh-three-tier-dyn.musicxml` | 右手 p/mf/f 三档阶梯跟拍 | PianoSpace 原创 |
| `T01` | `W04` | `units/T01/scores/rh-legato-transfer.musicxml` | 右手纯连奏重心交接 | PianoSpace 原创 |
| `T01` | `D04A` | `units/T01/scores/rh-staccato-bounce.musicxml` | 右手纯断奏手腕轻弹 | PianoSpace 原创 |
| `T01` | `D04B` | `units/T01/scores/rh-legato-staccato-switch.musicxml` | 同音型连断即时切换 | PianoSpace 原创 |
| `T02` | `W05A` | `units/T02/scores/rh-ext-1-2.musicxml` | 1–2 指柔和扩指打开 | PianoSpace 原创 |
| `T02` | `W05B` | `units/T02/scores/rh-ext-sixth-a4.musicxml` | 5 指外伸六度 A4 回松 | PianoSpace 原创 |
| `T02` | `D05A` | `units/T02/scores/rh-contract-shift.musicxml` | 缩指换位收拢手掌 | PianoSpace 原创 |
| `T02` | `D05B` | `units/T02/scores/rh-ext-contract-mix.musicxml` | 扩缩交替稳拍微练 | PianoSpace 原创 |
| `T02` | `W06A` | `units/T02/scores/rh-shift-c-to-g.musicxml` | C→G 手位预瞄平移 | PianoSpace 原创 |
| `T02` | `W06B` | `units/T02/scores/rh-shift-g-f-c.musicxml` | G→F→C 三手位空降 | PianoSpace 原创 |
| `T02` | `D06` | `units/T02/scores/rh-shift-bridge-rhythm.musicxml` | 移位前后不断拍稳拍 | PianoSpace 原创 |
| `T02` | `W07A` | `units/T02/scores/rh-thumb-under-ef.musicxml` | E4(3)→F4(1) 穿指微练 | PianoSpace 原创 |
| `T02` | `W07B` | `units/T02/scores/rh-cross-over-fe.musicxml` | F4(1)→E4(3) 跨指微练 | PianoSpace 原创 |
| `T02` | `D07A` | `units/T02/scores/rh-c-scale-up.musicxml` | C 大调上行穿指稳拍 | PianoSpace 原创 |
| `T02` | `D07B` | `units/T02/scores/rh-c-scale-down.musicxml` | C 大调下行跨指稳拍 | PianoSpace 原创 |
| `T02` | `W08A` | `units/T02/scores/rh-g-scale-drill.musicxml` | G 大调音阶 123–12345 | PianoSpace 原创 |
| `T02` | `W08B` | `units/T02/scores/rh-f-scale-drill.musicxml` | F 大调音阶 1234–1234 | PianoSpace 原创 |
| `T02` | `D08` | `units/T02/scores/lh-c-scale-drill.musicxml` | 左手 C 大调音阶 54321–321 | PianoSpace 原创 |
| `T02` | `W09A` | `units/T02/scores/rh-thirds-drop.musicxml` | 右手三度双音齐落卸力 | PianoSpace 原创 |
| `T02` | `W09B` | `units/T02/scores/lh-cfg-triads.musicxml` | 左手 C/F/G 三和弦齐按 | PianoSpace 原创 |
| `T02` | `D09` | `units/T02/scores/both-block-triads-steady.musicxml` | 双手同步柱式和弦稳拍 | PianoSpace 原创 |
| `T03` | `W10A` | `units/T03/scores/lh-c-inversions-cycle.musicxml` | 左手 C 原位↔一转↔二转 | PianoSpace 原创 |
| `T03` | `W10B` | `units/T03/scores/lh-c-fc-common-tone.musicxml` | 左手 C↔F/C 共同音锚点 | PianoSpace 原创 |
| `T03` | `W11A` | `units/T03/scores/rh-c-arp-arc.musicxml` | 右手 C 和弦 1-2-3-5 画弧 | PianoSpace 原创 |
| `T03` | `W11B` | `units/T03/scores/lh-c-arp-arc.musicxml` | 左手 C3–G3–C4 画弧短琶音 | PianoSpace 原创 |
| `T03` | `W12A` | `units/T03/scores/lh-cmaj7-am7-shell.musicxml` | 左手 Cmaj7/Am7 省五音 | PianoSpace 原创 |
| `T03` | `W12B` | `units/T03/scores/lh-dm7-g7-shell.musicxml` | 左手 Dm7/G7 省五音 | PianoSpace 原创 |
| `T03` | `W13A` | `units/T03/scores/rh-appoggiatura-drill.musicxml` | 短倚音显式十六分轻掠 | PianoSpace 原创 |
| `T03` | `W13B` | `units/T03/scores/rh-mordent-drill.musicxml` | 上波音显式十六分回弹 | PianoSpace 原创 |
| `T03` | `W14` | `units/T03/scores/both-pedal-sync-chord.musicxml` | 单和弦切分踏板/连奏热身 | PianoSpace 原创 |
