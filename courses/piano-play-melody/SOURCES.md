# `piano-play-melody` 课程包素材来源与版权清单（v2.0.0）

- 课程包标识：`piano-play-melody`（`contentVersion: 2.0.0`）
- 单元范围：`PM01`（Lv.1 · 4 课）、`PM02`（Lv.2 · 5 课，全 `sheet`）、`PM03`（Lv.3 · 5 课，全 `sheet`），共计 3 单元 14 节微课、94 项正文练习（含 11 项慢速补练 `REM`）。
- 资产组成：0 张 SVG（纯独奏乐谱实战路线）与 **41 份 MusicXML**（14 份完整代表作 `S01–S14` ＋ 27 份精确截取分段切片谱，全部由 `tools/course/generators/build-piano-play-melody.mjs` 生成或复用自 `courses/piano-starter/`），全部音域严格控制在 61 键 `C2–C7` 内，100% 原创或全球公版名曲自主编配。

## 1. 教学示意图清单（0 张 SVG）

- 本课程包定位为纯旋律独奏曲库验收线，全 14 课聚焦五线谱直读、分段精练与完整曲目表现，无独立 SVG 插图。

## 2. 完整独奏代表作乐谱清单（14 份：`S01–S14`）

| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |
|---|---|---|---|---|
| `PM01` | `S01` | `units/PM01/scores/mary-lamb.musicxml` | 玛丽有只小羊羔 | 复用项目内 `courses/piano-starter/units/U01/scores/mary-lamb.musicxml`（传统公版童谣，PianoSpace 简编） |
| `PM01` | `S02` | `units/PM01/scores/twinkle-steady.musicxml` | 小星星 | 复用项目内 `courses/piano-starter/units/U03/scores/twinkle-steady.musicxml`（传统公版童谣，PianoSpace 12 小节简编） |
| `PM01` | `S03` | `units/PM01/scores/ode-to-joy-both.musicxml` | 欢乐颂 | 复用项目内 `courses/piano-starter/units/U06/scores/ode-to-joy-both.musicxml`（L. v. Beethoven，公版，PianoSpace 双手简编） |
| `PM01` | `S04` | `units/PM01/scores/new-world-largo.musicxml` | 自新大陆 Largo 主题 | 复用项目内 `courses/piano-starter/units/U06/scores/new-world-largo.musicxml`（A. Dvořák，公版，PianoSpace 双手简编） |
| `PM02` | `S05` | `units/PM02/scores/surprise-symphony.musicxml` | 惊愕交响曲主题 | 复用项目内 `courses/piano-starter/units/U07/scores/surprise-symphony.musicxml`（J. Haydn，公版，PianoSpace 简编） |
| `PM02` | `S06` | `units/PM02/scores/amazing-grace.musicxml` | 奇异恩典 | 复用项目内 `courses/piano-starter/units/U08/scores/amazing-grace.musicxml`（传统公版圣咏，PianoSpace 双手表情版） |
| `PM02` | `S07` | `units/PM02/scores/greensleeves-am.musicxml` | 绿袖子 | 16 世纪英格兰传统公版民谣，PianoSpace A 小调双手简编 |
| `PM02` | `S08` | `units/PM02/scores/minuet-g-major.musicxml` | G 大调小步舞曲 BWV Anh.114 | C. Petzold (1677–1733) / J. S. Bach (1685–1750，公版)，PianoSpace 原调 16 小节简编 |
| `PM02` | `S09` | `units/PM02/scores/fur-elise-intro.musicxml` | 致爱丽丝 | L. v. Beethoven（1770–1827，公版），PianoSpace 经典 A 段入门版 |
| `PM03` | `S10` | `units/PM03/scores/bach-minuet-dm.musicxml` | D 小调小步舞曲 BWV Anh.132 | J. S. Bach（1685–1750，公版），PianoSpace 1♭ 16 小节复调简编 |
| `PM03` | `S11` | `units/PM03/scores/burgmuller-arabesque.musicxml` | 阿拉伯风格曲 Op.100 No.2 | F. Burgmüller（1806–1874，公版），PianoSpace 16 小节入门完整版 |
| `PM03` | `S12` | `units/PM03/scores/clementi-op36-1-expo.musicxml` | 小奏鸣曲 Op.36 No.1 呈示部 | M. Clementi（1752–1832，公版），PianoSpace C 大调呈示部 16 小节简编 |
| `PM03` | `S13` | `units/PM03/scores/tchaikovsky-sweet-dreams.musicxml` | 甜梦 | P. I. Tchaikovsky（1840–1893，公版），PianoSpace C 调 16 小节歌唱简编 |
| `PM03` | `S14` | `units/PM03/scores/moonlight-letter-solo.musicxml` | 月光下的信笺 | PianoSpace 原创现代抒情 ABA 毕业独奏曲（16 小节） |

## 3. v2.0.0 曲目分段切片乐谱清单（27 份：均精确截取自对应原曲）

| 单元 | 谱例 ID | 文件路径 | 切片内容 | 来源与说明 |
|---|---|---|---|---|
| `PM01` | `W01` | `units/PM01/scores/mary-lamb-m1-4.musicxml` | 《玛丽有只小羊羔》M1–4 前半句 | 精确截取自 `S01`（公版童谣） |
| `PM01` | `D01` | `units/PM01/scores/mary-lamb-m5-8.musicxml` | 《玛丽有只小羊羔》M5–8 后半句 | 精确截取自 `S01`（公版童谣） |
| `PM01` | `W02` | `units/PM01/scores/twinkle-a4-stretch.musicxml` | 《小星星》M1–2 G4→A4 扩指热身 | 精确截取自 `S02` 并循环 2 遍（公版童谣） |
| `PM01` | `D02A` | `units/PM01/scores/twinkle-m1-4.musicxml` | 《小星星》A 段 M1–4 | 精确截取自 `S02`（公版童谣） |
| `PM01` | `D02B` | `units/PM01/scores/twinkle-m5-8.musicxml` | 《小星星》B 段 M5–8 模进 | 精确截取自 `S02`（公版童谣） |
| `PM01` | `D03` | `units/PM01/scores/ode-to-joy-bass-shift.musicxml` | 《欢乐颂》M3–4 / M7–8 低音切换 | 精确截取自 `S03`（Beethoven 公版） |
| `PM01` | `D04` | `units/PM01/scores/new-world-m5-8.musicxml` | 《自新大陆》M5–8 活跃切换与收束 | 精确截取自 `S04`（Dvořák 公版） |
| `PM02` | `D05` | `units/PM02/scores/surprise-m3-6-contrast.musicxml` | 《惊愕》M3–6 p 断奏→f 连奏对比 | 精确截取自 `S05`（Haydn 公版） |
| `PM02` | `D06` | `units/PM02/scores/amazing-grace-m7-12-arch.musicxml` | 《奇异恩典》M7–12 f→mf→p 拱形 | 精确截取自 `S06`（传统公版圣咏） |
| `PM02` | `W07` | `units/PM02/scores/greensleeves-m0-4.musicxml` | 《绿袖子》M0–4 弱起进门切片 | 精确截取自 `S07`（英格兰传统公版） |
| `PM02` | `D07` | `units/PM02/scores/greensleeves-b-m9-16.musicxml` | 《绿袖子》B 段 M9–16 切片 | 精确截取自 `S07`（英格兰传统公版） |
| `PM02` | `W08` | `units/PM02/scores/minuet-g-m1-4.musicxml` | 《G 大调小步舞曲》M1–4 主题切片 | 精确截取自 `S08`（Petzold/Bach 公版） |
| `PM02` | `D08` | `units/PM02/scores/minuet-g-m9-16.musicxml` | 《G 大调小步舞曲》M9–16 后乐段切片 | 精确截取自 `S08`（Petzold/Bach 公版） |
| `PM02` | `W09` | `units/PM02/scores/fur-elise-m0-4.musicxml` | 《致爱丽丝》M0–4 半音与接力切片 | 精确截取自 `S09`（Beethoven 公版） |
| `PM02` | `D09` | `units/PM02/scores/fur-elise-m8-12.musicxml` | 《致爱丽丝》M8–12 中段推进切片 | 精确截取自 `S09`（Beethoven 公版） |
| `PM03` | `W10` | `units/PM03/scores/bach-dm-a-m1-8.musicxml` | 《D 小调小步舞曲》A 段 M1–8 | 精确截取自 `S10`（Bach 公版） |
| `PM03` | `D10` | `units/PM03/scores/bach-dm-b-m9-16.musicxml` | 《D 小调小步舞曲》B 段 M9–16 | 精确截取自 `S10`（Bach 公版） |
| `PM03` | `W11` | `units/PM03/scores/arabesque-m1-6.musicxml` | 《阿拉伯风格曲》M1–6 十六分切片 | 精确截取自 `S11`（Burgmüller 公版） |
| `PM03` | `D11` | `units/PM03/scores/arabesque-b-m7-10.musicxml` | 《阿拉伯风格曲》B 段 M7–10 f 切片 | 精确截取自 `S11`（Burgmüller 公版） |
| `PM03` | `W12` | `units/PM03/scores/clementi-m1-4.musicxml` | 《小奏鸣曲》M1–4 主部切片 | 精确截取自 `S12`（Clementi 公版） |
| `PM03` | `D12` | `units/PM03/scores/clementi-m9-12.musicxml` | 《小奏鸣曲》M9–12 G 调副部切片 | 精确截取自 `S12`（Clementi 公版） |
| `PM03` | `C12` | `units/PM03/scores/clementi-m13-16.musicxml` | 《小奏鸣曲》M13–16 结束部切片 | 精确截取自 `S12`（Clementi 公版） |
| `PM03` | `W13` | `units/PM03/scores/sweet-dreams-a-m1-8.musicxml` | 《甜梦》A 段 M1–8 歌唱切片 | 精确截取自 `S13`（Tchaikovsky 公版） |
| `PM03` | `D13` | `units/PM03/scores/sweet-dreams-b-m9-12.musicxml` | 《甜梦》B 段 M9–12 高潮切片 | 精确截取自 `S13`（Tchaikovsky 公版） |
| `PM03` | `W14` | `units/PM03/scores/moonlight-a-m1-4.musicxml` | 《月光下的信笺》A 段 M1–4 切片 | 精确截取自 `S14`（PianoSpace 原创） |
| `PM03` | `D14` | `units/PM03/scores/moonlight-b-m5-12.musicxml` | 《月光下的信笺》B 段 M5–12 切片 | 精确截取自 `S14`（PianoSpace 原创） |
| `PM03` | `C14` | `units/PM03/scores/moonlight-a2-m13-16.musicxml` | 《月光下的信笺》A' 段 M13–16 切片 | 精确截取自 `S14`（PianoSpace 原创） |
