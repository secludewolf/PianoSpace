# `piano-integration` 课程包素材来源与版权清单（v2.0.0）

- 课程包标识：`piano-integration`（`contentVersion: 2.0.0`）
- 单元范围：`I01`（Lv.1 · 4 课）、`I02`（Lv.2 · 4 课）、`I03`（Lv.3 · 4 课），共计 3 单元 12 节深度微课（83 项正文练习 ＋ 10 项隐藏 `0.75×` 补练）。
- 资产组成：5 张教学图（1 张复用自 `courses/piano-starter/` ＋ 4 张原创）与 30 份乐谱（4 份复用自 `courses/piano-starter/` ＋ 26 份由 `tools/course/generators/build-piano-integration.mjs` 生成，含 7 份 v2.0.0 新增切片教学谱），全部音域严格控制在 61 键 `C2–C7` 内，100% 原创或全球公版名曲自主编配。

## 1. 教学示意图清单（5 张 SVG：1 复用 ＋ 4 新增原创）

| 单元 | 文件路径 | 适用课次 | 来源与许可 |
|---|---|---|---|
| `I01` | `units/I01/media/chunking-hands.svg` | `L04` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `I02` | `units/I02/media/dynamics-scale.svg` | `L05` | 复用项目内 `courses/piano-starter/units/U08/media/dynamics-scale.svg`（PianoSpace 原创） |
| `I02` | `units/I02/media/voicing-balance.svg` | `L07` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `I03` | `units/I03/media/polyphony-dialogue.svg` | `L10` | PianoSpace 原创（`svg-kit.mjs` 生成） |
| `I03` | `units/I03/media/performance-recovery.svg` | `L12` | PianoSpace 原创（`svg-kit.mjs` 生成） |

## 2. 练习与演奏曲谱清单（30 份 MusicXML：4 复用 ＋ 26 新增）

| 单元 | 谱例 ID | 文件路径 | 曲目名称 | 来源与版权合规说明 |
|---|---|---|---|---|
| `I01` | `D01` | `units/I01/scores/d01-handoff-slice.musicxml` | 交棒切片 | PianoSpace 原创 v2.0.0 跨线接力切片谱 |
| `I01` | `S01` | `units/I01/scores/hand-dialogue.musicxml` | 左右对话 | 复用项目内 `courses/piano-starter/units/U05/scores/hand-dialogue.musicxml`（PianoSpace 原创） |
| `I01` | `P01` | `units/I01/scores/play-yankee-doodle-alt.musicxml` | 扬基歌（接力） | 18 世纪美国传统公版民谣，PianoSpace 左右手交替简编 |
| `I01` | `D02` | `units/I01/scores/d02-hold-together-slice.musicxml` | 第 1 拍齐落切片 | PianoSpace 原创 v2.0.0 全音符托底切片谱 |
| `I01` | `S02` | `units/I01/scores/starlight-duet.musicxml` | 星光伴奏 | 复用项目内 `courses/piano-starter/units/U06/scores/starlight-duet.musicxml`（PianoSpace 原创） |
| `I01` | `P02` | `units/I01/scores/play-long-long-ago-duet.musicxml` | 很久以前 | T. H. Bayly（1797–1839，公版），PianoSpace 双手全音符托底简编 |
| `I01` | `D03` | `units/I01/scores/d03-sync-beats13-slice.musicxml` | 第 1、3 拍齐落切片 | PianoSpace 原创 v2.0.0 纵向对齐切片谱 |
| `I01` | `S03` | `units/I01/scores/sync-duet.musicxml` | 同步小步 | PianoSpace 原创双手二分伴奏教学谱 |
| `I01` | `P03` | `units/I01/scores/play-auld-lang-syne-duet.musicxml` | 友谊地久天长 | 苏格兰传统公版民谣，PianoSpace 双手简编 |
| `I01` | `D04A` | `units/I01/scores/d04a-evening-m1-4.musicxml` | 暮色微风（M1–4 切片） | PianoSpace 原创 v2.0.0 切片合手谱（截取自《暮色微风》） |
| `I01` | `D04B` | `units/I01/scores/d04b-evening-m5-8.musicxml` | 暮色微风（M5–8 切片） | PianoSpace 原创 v2.0.0 切片合手谱（截取自《暮色微风》） |
| `I01` | `S04` | `units/I01/scores/evening-calm.musicxml` | 暮色微风 | PianoSpace 原创 8 小节双手完整教学曲 |
| `I02` | `S05` | `units/I02/scores/valley-echo.musicxml` | 山谷回声 | 复用项目内 `courses/piano-starter/units/U08/scores/valley-echo.musicxml`（PianoSpace 原创） |
| `I02` | `P05` | `units/I02/scores/play-beethoven-5th-dyn.musicxml` | 第五交响曲“命运” | L. v. Beethoven（1770–1827，公版），PianoSpace 双手强弱简编 |
| `I02` | `D06` | `units/I02/scores/d06-rest-breath-slice.musicxml` | 句尾齐抬呼吸切片 | PianoSpace 原创 v2.0.0 双手同步休止切片谱 |
| `I02` | `S06` | `units/I02/scores/rising-breeze.musicxml` | 微风渐起 | 复用项目内 `courses/piano-starter/units/U08/scores/rising-breeze.musicxml`（PianoSpace 原创） |
| `I02` | `P06` | `units/I02/scores/play-chopin-prelude-7.musicxml` | 前奏曲 Op.28 No.7 | F. Chopin（1810–1849，公版），PianoSpace C 调呼吸简编 |
| `I02` | `D07` | `units/I02/scores/d07-voicing-slice.musicxml` | 两手差速落键切片 | PianoSpace 原创 v2.0.0 声部分层切片谱 |
| `I02` | `S07` | `units/I02/scores/boat-accompaniment.musicxml` | 轻舟伴歌 | PianoSpace 原创双手声部分层教学谱 |
| `I02` | `P07` | `units/I02/scores/play-wild-rose-balance.musicxml` | 野玫瑰 | F. Schubert（1797–1828，公版），PianoSpace 双手分层简编 |
| `I02` | `S08` | `units/I02/scores/shifting-duet.musicxml` | 跨步二重奏 | PianoSpace 原创移位与八分衔接教学谱 |
| `I02` | `P08` | `units/I02/scores/play-hungarian-dance-5.musicxml` | 匈牙利舞曲第 5 号 | J. Brahms（1833–1897，公版），PianoSpace A 小调双手简编 |
| `I03` | `S09` | `units/I03/scores/dual-track-march.musicxml` | 双轨行进 | PianoSpace 原创复杂节奏双手独立教学谱 |
| `I03` | `P09` | `units/I03/scores/play-carmen-habanera.musicxml` | 卡门·哈巴涅拉 | G. Bizet（1838–1875，公版），PianoSpace 节奏对位简编 |
| `I03` | `S10` | `units/I03/scores/two-voice-canon.musicxml` | 双声部小卡农 | PianoSpace 原创二声部模仿卡农教学谱 |
| `I03` | `P10` | `units/I03/scores/play-bach-two-voice-excerpt.musicxml` | 巴洛克二声部模仿 | PianoSpace 原创巴赫风格二声部教学谱 |
| `I03` | `S11` | `units/I03/scores/between-sea-sky.musicxml` | 山海之间 | PianoSpace 原创宽幅分解与动态拱形教学谱 |
| `I03` | `P11` | `units/I03/scores/play-liebestraum-theme.musicxml` | 爱之梦第 3 号 | F. Liszt（1811–1886，公版），PianoSpace C 调浪漫简编 |
| `I03` | `S12` | `units/I03/scores/anchor-recovery-drill.musicxml` | 安全锚点演练 | PianoSpace 原创 A/B/C 三段锚点起奏教学谱 |
| `I03` | `P12` | `units/I03/scores/play-traumerei-excerpt.musicxml` | 童年情景·梦幻曲 | R. Schumann（1810–1856，公版），PianoSpace C 调抒情 8 小节简编 |
