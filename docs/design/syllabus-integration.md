# `piano-integration` 子大纲细化规格（`I01` 初级 ＋ `I02` 中级 ＋ `I03` 高级 · 完整版）

更新：2026-11-29｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-integration/`（待制谱）

---

## 1. 板块定位与边界分析

**`I01` 结合 · 初级** 是整个 Lv.1 技能树的**核心多前置汇聚枢纽**（推荐前置：`R01 识谱·入门` + `B01 节奏·入门` + `T01 技巧·入门`）。它专门攻克成人学琴最大的“双手合手崩溃断崖”，用严格的 **四级合手阶梯** 平滑把单手能力转化为双手协作。

### 1.1 双手合手四级阶梯与边界

| 阶梯 | 对应课次 | 合手复杂度 | 本单元做什么 / 不做什么 |
|---|---|---|---|
| **第 1 级** | `L01` 左右手交替接力 | 零重合（轮流演奏） | 专注换手交接不断拍；双手都在 C 手位不移位 |
| **第 2 级** | `L02` 左手全音符托底 | 每小节仅第 1 拍重合 | 第 1 拍齐落后左手稳按 4 拍不动，右手自由走旋律 |
| **第 3 级** | `L03` 左手二分音符伴奏 | 每小节第 1、3 拍重合 | 提升左手换音频率至每 2 拍一次，平滑衔接经典双手曲 |
| **第 4 级** | `L04` 切片分段合手与平衡 | 混合长音＋音量分层 | 教 Piano Marvel 切片法（分手 → 2 小节合手 → 拼接）＋右手亮／左手柔意识；经典名曲留给 `PM01` |

### 1.2 对应原总大纲知识项与前置关系
- **多前置建议**：`piano-reading:R01` + `piano-rhythm:B01` + `piano-technique:T01`。
- **下游解锁**：与 `R01` 共同解锁 **`PM01` 演奏·旋律 1**；与 `F02`、`T02` 共同解锁 **`PC01` 演奏·和弦 1**；与 `B02`、`T02` 共同解锁本包 **`I02` 结合·中级**。
- **覆盖原知识项**：`U05–U06`、`K12`（双手协调与分工）。

---

## 2. 课程包工程结构（`courses/piano-integration/`）

```text
courses/piano-integration/
  course.json           # formatVersion: 1, courseId: "piano-integration", track: "integration"
  SOURCES.md
  units/
    I01/                # 本细化规格覆盖范围（4 课）
      unit.json
      L01.md ~ L04.md
      media/*.svg       # 1 张 SVG（新增 1 张）
      scores/*.musicxml # 7 份 MusicXML（复用 2 份 + 新增 5 份：含每课末尾双手演奏片段／完整曲）
    I02/                # 结合·中级（4 课，已细化）
      unit.json
      L05.md ~ L08.md
      media/*.svg       # 2 张 SVG（复用 1 张 + 新增 1 张）
      scores/*.musicxml # 8 份 MusicXML（复用 2 份 + 新增 6 份：含 4 课末尾双手演奏片段）
    I03/                # 结合·高级（4 课，已细化）
      unit.json
      L09.md ~ L12.md
      media/*.svg       # 2 张新增 SVG
      scores/*.musicxml # 8 份新增 MusicXML（4 份短练 + 4 份公版名曲末尾演奏曲）
```

---

## 3. `I01` 逐课细化规格（4 节微课）

### `L01` · 合手第 1 级：左右手交替接力（不重合）（约 6 分钟）

- **单课目标**：双手同时摆上各自 C 手位（LH `C3–G3`、RH `C4–G4`），按大谱表轮流接力完成对话，换手瞬间不断拍。
- **练习谱例**：
  - 技能短练 `S01` `scores/hand-dialogue.musicxml`（**复用 `piano-starter/U05`**，原创《左右对话》，4/4，`♩=80`，8 小节大谱表交替不重合）。
  - **末尾演奏片段 `P01` `scores/play-yankee-doodle-alt.musicxml`（新增·公版自编）**：美国传统民谣《扬基歌（Yankee Doodle）》左右手接力 4 小节片段（4/4，`♩=84`，第 1–2 小节右手、第 3–4 小节左手低音回应，在欢快耳熟曲调里验收换手不断拍）。
- **交互块与配置**：
  - `DEMO-I01-01`：`demo.synth`，`score: S01`，`speed: 0.9`
  - `EX-I01-01`：`practice.wait`，`score: S01`，`hand: "both"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-I01-P01`：`demo.synth`，`score: P01`，`speed: 0.9`
  - `EX-I01-P01`（末尾双手接力演奏）：`practice.rhythm`，`score: P01`，`hand: "both"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`，`remediationRef: "REM-I01-P01"`
  - `REM-I01-P01`：`practice.rhythm`，`score: P01`，`hand: "both"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
- **必要步骤**：`["EX-I01-01", "EX-I01-P01"]`。

---

### `L02` · 合手第 2 级：左手全音符托底 + 右手旋律（约 6 分钟）

- **单课目标**：迈出真正双手同时发声的第一步——每小节第 1 拍双手整齐齐落，随后左手稳按 4 拍不动、专注走好右手旋律。
- **练习谱例**：
  - 技能短练 `S02` `scores/starlight-duet.musicxml`（**复用 `piano-starter/U06`**，原创《星光伴奏》，4/4，`♩=76`，LH 全音符 `C3/F3/G3` + RH 旋律，8 小节）。
  - **末尾演奏片段 `P02` `scores/play-long-long-ago-duet.musicxml`（新增·公版自编）**：贝利《很久以前（Long, Long Ago）》左手全音符托底 4 小节片段（4/4，`♩=76`，C 调双手，`C3/G3` 全音符托底 + 温暖经典主旋律）。
- **交互块与配置**：
  - `DEMO-I01-02`：`demo.synth`，`score: S02`，`speed: 0.9`
  - `EX-I01-03`：`practice.wait`，`score: S02`，`hand: "both"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-I01-P02`：`demo.synth`，`score: P02`，`speed: 0.9`
  - `EX-I01-P02`（末尾双手演奏）：`practice.rhythm` + `practice.duration`，`score: P02`，`hand: "both"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`，`remediationRef: "REM-I01-P02"`
  - `REM-I01-P02`：`practice.rhythm` + `practice.duration`，`score: P02`，`hand: "both"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`
- **必要步骤**：`["EX-I01-03", "EX-I01-P02"]`。

---

### `L03` · 合手第 3 级：左手二分音符伴奏与同步落键（约 7 分钟）

- **单课目标**：把左手低音切换频率提升到每小节 2 次（第 1 拍与第 3 拍双手同步齐落），克服“左手一动、右手就乱”的常见同步难题。
- **练习谱例**：
  - 技能短练 `S03` `scores/sync-duet.musicxml`（**新增（原创）**《同步小步》，4/4，`♩=78`，大谱表 C3–G3 & C4–G4，8 小节，左手稳定二分音符托底）：
    - M1：RH `E4(q) F4(q) G4(h)`｜LH `C3(h) G3(h)`
    - M2：RH `F4(q) E4(q) D4(h)`｜LH `F3(h) G3(h)`
    - M3：RH `C4(q) D4(q) E4(h)`｜LH `C3(h) E3(h)`
    - M4：RH `D4(h) D4(h)`｜LH `G3(w)`
    - M5：RH `E4(q) F4(q) G4(h)`｜LH `C3(h) G3(h)`
    - M6：RH `F4(q) E4(q) D4(h)`｜LH `F3(h) G3(h)`
    - M7：RH `E4(q) D4(q) C4(q) D4(q)`｜LH `C3(h) G3(h)`
    - M8：RH `C4(w)`｜LH `C3(w)`
  - **末尾演奏片段 `P03` `scores/play-auld-lang-syne-duet.musicxml`（新增·公版自编）**：苏格兰民谣《友谊地久天长（Auld Lang Syne）》双手简编 4 小节片段（4/4，`♩=78`，C 调双手，左手二分音符稳定同步托底 + 右手耳熟主旋律）。
- **交互块与配置**：
  - `DEMO-I01-03`：`demo.synth`，`score: S03`，`speed: 0.9`
  - `EX-I01-05`：`practice.wait`，`score: S03`，`hand: "both"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-I01-P03`：`demo.synth`，`score: P03`，`speed: 0.9`
  - `EX-I01-P03`（末尾双手同步演奏）：`practice.rhythm`，`score: P03`，`hand: "both"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`，`remediationRef: "REM-I01-P03"`
  - `REM-I01-P03`：`practice.rhythm`，`score: P03`，`hand: "both"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
- **必要步骤**：`["EX-I01-05", "EX-I01-P03"]`。

---

### `L04` · 合手第 4 级：切片分段合手法与音量平衡（约 7 分钟）

- **单课目标**：掌握终身受用的“切片分段合手法”（分手熟弹 → 2 小节合手循环 → 拼接整曲），并在双手抒情短曲中初步听出“右手旋律稍亮、左手低音轻托”的声部层次。
- **教学插图**：`media/chunking-hands.svg`（**新增（原创）**：三步合手切片流程图——① 分手弹顺 → ② 用播放器 A–B 循环只合 2 小节 → ③ 逐段拼接完整演奏，并图示右手主旋律 > 左手低音托底的音量层次）。
- **练习谱例**：`S04` `scores/evening-calm.musicxml`（**新增（原创）**《暮色微风》，4/4，`♩=74`，大谱表 C3–G3 & C4–G4，8 小节，融合全音符/二分音符左手与歌唱性右手旋律）：
  - M1：RH `E4(h) G4(h)`｜LH `C3(w)`
  - M2：RH `F4(q) E4(q) D4(h)`｜LH `G3(w)`
  - M3：RH `C4(q) D4(q) E4(q) F4(q)`｜LH `C3(h) F3(h)`
  - M4：RH `E4(w)`｜LH `C3(w)`
  - M5：RH `G4(h) F4(q) E4(q)`｜LH `C3(h) F3(h)`
  - M6：RH `D4(h) E4(h)`｜LH `G3(h) C3(h)`
  - M7：RH `D4(q) E4(q) D4(h)`｜LH `G3(w)`
  - M8：RH `C4(w)`｜LH `C3(w)`
- **交互块与配置**：
  - `DEMO-I01-04`：`demo.synth`，`score: S04`，`speed: 0.9`
  - `EX-I01-07`：`practice.rhythm` + `practice.duration`，`score: S04`，`hand: "both"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `CHK-I01-04`：`self-check` ——「双手平衡与切片练法自查：双手合奏时右手旋律是否比左手低音清晰明亮？遇到卡顿小节时是否尝试过先切 2 小节练顺再拼接？」
- **必要步骤**：`["EX-I01-07", "CHK-I01-04"]`。

---

## 4. `I01` 素材复用与新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/I01/media/chunking-hands.svg` | **新增（原创）** | `L04` |
| MusicXML | `units/I01/scores/hand-dialogue.musicxml` | 复用 `courses/piano-starter/units/U05/scores/hand-dialogue.musicxml` | `L01`（短练） |
| MusicXML | `units/I01/scores/play-yankee-doodle-alt.musicxml` | **新增（公版《扬基歌》接力 4 小节）** | `L01`（末尾演奏） |
| MusicXML | `units/I01/scores/starlight-duet.musicxml` | 复用 `courses/piano-starter/units/U06/scores/starlight-duet.musicxml` | `L02`（短练） |
| MusicXML | `units/I01/scores/play-long-long-ago-duet.musicxml` | **新增（公版《很久以前》全音符托底 4 小节）** | `L02`（末尾演奏） |
| MusicXML | `units/I01/scores/sync-duet.musicxml` | **新增（原创）** | `L03`（短练） |
| MusicXML | `units/I01/scores/play-auld-lang-syne-duet.musicxml` | **新增（公版《友谊地久天长》双手 4 小节）** | `L03`（末尾演奏） |
| MusicXML | `units/I01/scores/evening-calm.musicxml` | **新增（原创 8 小节完整双手曲）** | `L04`（完整演奏） |

---

## 5. `I02` 结合 · 中级：伴奏分工、移位衔接与表情（4 课：`L05–L08`）

- **多前置建议**：`I01` + `piano-rhythm:B02`（休止/八分音符）+ `piano-technique:T02`（移位/三和弦齐落）。
- **核心目标**：把 Lv.2 习得的强弱表情、句尾休止、左手伴奏分工与右手移位／八分音符无缝合进双手协作中，成为迈向 `PM02`（纯谱面经典独奏）与 `PC02/PC03`（流行编配）的枢纽。
- **覆盖原知识项**：`U08`、`U12`、`K18`（声部与音色层次）、`K28`（乐句与表达）。

### `L05` · 双手强弱层次对比（`f` 呼喊与 `p` 回声）（约 6 分钟）
- **单课目标**：双手协同控制下键速度，把强句（`f`）与回声句（`p`）的音量反差清晰拉开，做到两只手同步收放而不顾此失彼。
- **教学插图**：`media/dynamics-scale.svg`（**复用 `piano-starter/U08`**）。
- **练习谱例**：
  - 技能短练 `S05` `scores/valley-echo.musicxml`（**复用 `piano-starter/U08`**，原创《山谷回声》，4/4，`♩=76`，8 小节 `f`/`p` 双手交替）。
  - **末尾演奏片段 `P05` `scores/play-beethoven-5th-dyn.musicxml`（新增·公版自编）**：贝多芬《第五交响曲“命运”》C 调入门双手 4 小节强弱片段（4/4，`♩=82`，经典饱满 `f` 动机＋遥远 `p` 回声，`practice.dynamics` 实测）。
- **交互块与配置**：
  - `DEMO-I02-05` + `EX-I02-05`（`wait + dynamics`, both, `sheet`）+ `EX-I02-06`（`rhythm + dynamics`, both, `sheet`, relaxed, `minDynamicContrast: 15`, `remediationRef: REM-I02-06` 0.75×）
  - `DEMO-I02-P05` + `EX-I02-P05`（`rhythm + dynamics`, both, `sheet`, relaxed, `maxDynamicErrors: 2, minDynamicContrast: 12`）
- **必要步骤**：`["EX-I02-05", "EX-I02-06", "EX-I02-P05"]`。

### `L06` · 渐强渐弱（`< / >`）与句尾休止呼吸（约 6 分钟）
- **单课目标**：让双手沿着乐句弧线自然渐强至高点再渐弱回收，并在句尾四分休止处双手齐齐轻巧抬手静音，弹出像呼吸般的句读感。
- **练习谱例**：
  - 技能短练 `S06` `scores/rising-breeze.musicxml`（**复用 `piano-starter/U08`**，原创《微风渐起》，3/4，`♩=76`，8 小节含渐强渐弱记号与双手句尾休止）。
  - **末尾演奏片段 `P06` `scores/play-chopin-prelude-7.musicxml`（新增·公版自编）**：肖邦《前奏曲 Op.28 No.7》C 调入门 4 小节呼吸片段（3/4，`♩=72`，温柔三拍强弱起伏与句尾轻落）。
- **交互块与配置**：
  - `DEMO-I02-06` + `EX-I02-07`（`rhythm + dynamics + rest`, both, `sheet`, relaxed, `maxRestViolations: 1, minDynamicContrast: 12`）
  - `DEMO-I02-P06` + `EX-I02-P06`（`rhythm + dynamics`, both, `sheet`, relaxed, `minDynamicContrast: 10`）
  - `CHK-I02-06`（乐句收尾柔和轻落、不砸最后一个音自查）
- **必要步骤**：`["EX-I02-07", "EX-I02-P06", "CHK-I02-06"]`。

### `L07` · 左手伴奏＋右手旋律音量分层（70% vs 30%）（约 7 分钟）
- **单课目标**：突破“两只手一样响”的瓶颈——让右手重心自然下沉唱出清晰主旋律，左手贴键轻柔做柱式／分解伴奏，听觉上立刻呈现立体前景与背景。
- **教学插图**：`media/voicing-balance.svg`（**新增（原创）**：右手旋律层 70%（深触键歌唱）vs 左手伴奏层 30%（贴键轻抚）立体音量分层示意图）。
- **练习谱例**：
  - 技能短练 `S07` `scores/boat-accompaniment.musicxml`（**新增（原创）**《轻舟伴歌》，4/4，`♩=78`，8 小节大谱表，左手柔和 C/G/Am/F 二分/四分托底＋右手突出主旋律）。
  - **末尾演奏片段 `P07` `scores/play-wild-rose-balance.musicxml`（新增·公版自编）**：舒伯特《野玫瑰》双手分层 4 小节片段（4/4，`♩=80`，C 调简编，清晰右手歌唱＋左手轻巧托底）。
- **交互块与配置**：
  - `DEMO-I02-07` + `EX-I02-08`（`rhythm`, both, `combined`, relaxed）
  - `DEMO-I02-P07` + `EX-I02-P07`（`rhythm`, both, `sheet`, relaxed）
  - `CHK-I02-07`（闭眼倾听验证：右手旋律是否明显高于左手伴奏音量、没有被左手低音盖住？）
- **必要步骤**：`["EX-I02-08", "EX-I02-P07", "CHK-I02-07"]`。

### `L08` · 含移位与八分音符的双手流畅衔接（约 7 分钟）
- **单课目标**：左手稳拍托底的同时，右手顺畅完成手位平移（C→G）与成对八分音符流动，做到移位不断拍、两手互不干扰，完成 `I02` 毕业验收。
- **练习谱例**：
  - 技能短练 `S08` `scores/shifting-duet.musicxml`（**新增（原创）**《跨步二重奏》，4/4，`♩=78`，8 小节大谱表，左手稳拍二分／全音符配右手八分音符与一次 C→G 移位）。
  - **末尾完整演奏 `P08` `scores/play-hungarian-dance-5.musicxml`（新增·公版自编）**：勃拉姆斯《匈牙利舞曲第 5 号》慢速入门 8 小节双手片段（4/4，`♩=80`，A 小调／C 调简编，融合移位、八分音符与 `f/p` 强弱对比，`REM-I02-P08` 0.75× 补练）。
- **交互块与配置**：
  - `DEMO-I02-08` + `EX-I02-09`（`wait`, both, `combined`）+ `EX-I02-10`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-I02-10` 0.75×）
  - `DEMO-I02-P08` + `EX-I02-P08`（`rhythm + dynamics`, both, `combined`, relaxed, `remediationRef: REM-I02-P08` 0.75×）
  - `CHK-I02-08`（右手移位瞬间左手拍点不断档、整体放松自查）
- **必要步骤**：`["EX-I02-10", "EX-I02-P08", "CHK-I02-08"]`。

### `I02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/I02/media/dynamics-scale.svg` | 复用 `courses/piano-starter/units/U08/media/dynamics-scale.svg` | `L05` |
| SVG | `units/I02/media/voicing-balance.svg` | **新增（原创）** | `L07` |
| MusicXML | `units/I02/scores/valley-echo.musicxml` | 复用 `courses/piano-starter/units/U08/scores/valley-echo.musicxml` | `L05`（短练） |
| MusicXML | `units/I02/scores/play-beethoven-5th-dyn.musicxml` | **新增（贝多芬《命运》强弱 4 小节）** | `L05`（末尾演奏） |
| MusicXML | `units/I02/scores/rising-breeze.musicxml` | 复用 `courses/piano-starter/units/U08/scores/rising-breeze.musicxml` | `L06`（短练） |
| MusicXML | `units/I02/scores/play-chopin-prelude-7.musicxml` | **新增（肖邦《Op.28 No.7》呼吸 4 小节）** | `L06`（末尾演奏） |
| MusicXML | `units/I02/scores/boat-accompaniment.musicxml` | **新增（原创）** | `L07`（短练） |
| MusicXML | `units/I02/scores/play-wild-rose-balance.musicxml` | **新增（舒伯特《野玫瑰》分层 4 小节）** | `L07`（末尾演奏） |
| MusicXML | `units/I02/scores/shifting-duet.musicxml` | **新增（原创）** | `L08`（短练） |
| MusicXML | `units/I02/scores/play-hungarian-dance-5.musicxml` | **新增（勃拉姆斯《匈牙利舞曲 5》8 小节）** | `L08`（完整演奏） |

---

## 6. `I03` 结合 · 高级：复杂对位、多声部与整曲准备（4 课：`L09–L12`）

- **多前置建议**：`I02` + `piano-rhythm:B03`（附点/切分/三连音）+ `piano-technique:T03`（转位/琶音/踏板支线）。
- **核心目标**：打通通往完整演奏作品（`PM03`）与高阶流行即兴（`PC03`）的最后 4 道关卡——复杂节奏对位、双声部复调对话、宽幅伴奏高潮营造，以及**失误不停顿恢复的完整演出心理准备**。
- **覆盖原知识项**：`U14–U16`、`K18`（多声部独立）、`K28`（高潮与表达）、`K30`（结构记忆与演出准备）。

### `L09` · 复杂节奏下的双手独立（右手附点／切分＋左手稳拍）（约 7 分钟）
- **单课目标**：让左手成为坚不可摧的节拍器锚点，右手在其上方从容叠入附点四分与切分旋律，彻底告别“右手一切分、左手跟着歪”。
- **练习谱例**：
  - 技能短练 `S09` `scores/dual-track-march.musicxml`（**新增（原创）**《双轨行进》，4/4，`♩=76`，左手稳健柱式／低音锚拍＋右手附点与切分旋律，6 小节，`REM-I03-09` 0.75× 补练）。
  - **末尾演奏片段 `P09` `scores/play-carmen-habanera.musicxml`（新增·公版自编）**：比才《卡门·哈巴涅拉》经典节奏对位 4 小节入门片段（4/4，`♩=78`，C/Am 调简编，左手固定哈巴涅拉附点低音＋右手柔滑旋律）。
- **交互块与配置**：`DEMO-I03-09` + `EX-I03-09`（`rhythm`, both, `sheet`, relaxed, `remediationRef: REM-I03-09`）+ `DEMO-I03-P09` + `EX-I03-P09`（`rhythm`, both, `sheet`, relaxed）。
- **必要步骤**：`["EX-I03-09", "EX-I03-P09"]`。

### `L10` · 复调与内声部平衡（双旋律对话入门）（约 7 分钟）
- **单课目标**：体会左手不再只是“陪衬伴奏”，而是与右手轮流当主角进行卡农式模仿对话，学会用耳朵同时倾听两条独立旋律线。
- **教学插图**：`media/polyphony-dialogue.svg`（**新增（原创）**：高音提问旋律 vs 低音晚一小节模仿应答的交错声部高亮图）。
- **练习谱例**：
  - 技能短练 `S10` `scores/two-voice-canon.musicxml`（**新增（原创）**《双声部小卡农》，4/4，`♩=76`，左右手相差 1 小节卡农模仿，6 小节）。
  - **末尾演奏片段 `P10` `scores/play-bach-two-voice-excerpt.musicxml`（新增·公版自编）**：巴赫风格入门二声部模仿 4 小节片段（4/4，`♩=78`，清晰巴洛克复调对话）。
- **交互块与配置**：`DEMO-I03-10` + `EX-I03-10`（`wait`, both, `sheet`）+ `DEMO-I03-P10` + `EX-I03-P10`（`rhythm`, both, `sheet`, relaxed）+ `CHK-I03-10`（轮到左手接应主题时是否主动把左手声音提亮成为主角自查）。
- **必要步骤**：`["EX-I03-10", "EX-I03-P10", "CHK-I03-10"]`。

### `L11` · 宽幅琶音伴奏与音乐高潮营造（约 7 分钟）
- **单课目标**：把左手流动性分解琶音与右手长句歌唱融为一体，从 `p` 渐强铺垫到全曲情感高潮 `f` 再温柔沉静收束。
- **练习谱例**：
  - 技能短练 `S11` `scores/between-sea-sky.musicxml`（**新增（原创）**《山海之间》，3/4，`♩=76`，8 小节大谱表，左手分解流托起右手宽广旋律，含 `p → mf → f → p` 动态曲线）。
  - **末尾演奏片段 `P11` `scores/play-liebestraum-theme.musicxml`（新增·公版自编）**：李斯特《爱之梦第 3 号》主题极简 C 调 4 小节高潮呼吸片段（3/4，`♩=70`，浪漫派深情歌唱）。
- **交互块与配置**：`DEMO-I03-11` + `EX-I03-11`（`rhythm + dynamics + duration`, both, `sheet`, relaxed, `minDynamicContrast: 15`, `remediationRef: REM-I03-11` 0.75×）+ `DEMO-I03-P11` + `EX-I03-P11`（`rhythm + dynamics`, both, `sheet`, relaxed）。
- **必要步骤**：`["EX-I03-11", "EX-I03-P11"]`。

### `L12` · 整曲演出准备：结构记忆、安全锚点与失误恢复（约 8 分钟）
- **单课目标**：养成真正的演奏者心理——在曲谱中标出 A/B/C 三个**安全起奏锚点**，练会“弹错一两个音绝不喊停重来，而是稳住拍子立刻接回下一拍”，完成整个 **`piano-integration` 结合板块毕业**！
- **教学插图**：`media/performance-recovery.svg`（**新增（原创）**：整曲 A/B/C 安全起奏锚点标注法 + 失误顺拍恢复决策流程图）。
- **练习谱例**：
  - 技能短练 `S12` `scores/anchor-recovery-drill.musicxml`（**新增（原创）**《安全锚点演练》，4/4，`♩=76`，8 小节清晰标出 3 个段落起奏点，供结合 A–B 循环随机抽段起奏）。
  - **末尾完整演奏 `P12` `scores/play-traumerei-excerpt.musicxml`（新增·公版自编）**：舒曼《童年情景·梦幻曲（Träumerei）》C 调简化 8 小节完整抒情片段（4/4，`♩=66`，要求不停顿一气呵成完整演奏）。
- **交互块与配置**：`DEMO-I03-12` + `EX-I03-12`（`rhythm`, both, `sheet`, relaxed）+ `DEMO-I03-P12` + `EX-I03-P12`（`rhythm + duration + dynamics`, both, `sheet`, relaxed, `remediationRef: REM-I03-P12` 0.75×）+ `CHK-I03-12`（整曲演出复盘：是否不停顿完整弹完？如用手机随手录了一遍，能听出最满意和最想改进的 1 个小节吗？）。
- **必要步骤**：`["EX-I03-12", "EX-I03-P12", "CHK-I03-12"]`。

### `I03` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/I03/media/polyphony-dialogue.svg` | **新增（原创）** | `L10` |
| SVG | `units/I03/media/performance-recovery.svg` | **新增（原创）** | `L12` |
| MusicXML | `units/I03/scores/dual-track-march.musicxml` | **新增（原创）** | `L09`（短练） |
| MusicXML | `units/I03/scores/play-carmen-habanera.musicxml` | **新增（比才《哈巴涅拉》对位 4 小节）** | `L09`（末尾演奏） |
| MusicXML | `units/I03/scores/two-voice-canon.musicxml` | **新增（原创）** | `L10`（短练） |
| MusicXML | `units/I03/scores/play-bach-two-voice-excerpt.musicxml` | **新增（巴赫风格二声部 4 小节）** | `L10`（末尾演奏） |
| MusicXML | `units/I03/scores/between-sea-sky.musicxml` | **新增（原创）** | `L11`（短练） |
| MusicXML | `units/I03/scores/play-liebestraum-theme.musicxml` | **新增（李斯特《爱之梦 No.3》4 小节）** | `L11`（末尾演奏） |
| MusicXML | `units/I03/scores/anchor-recovery-drill.musicxml` | **新增（原创）** | `L12`（短练） |
| MusicXML | `units/I03/scores/play-traumerei-excerpt.musicxml` | **新增（舒曼《梦幻曲》8 小节）** | `L12`（完整演奏） |

---

## 7. 全包制作与验收标准
- 覆盖 `I01 + I02 + I03` 共 **3 单元 12 课**，打通从零基础四级合手到复调对位、宽幅高潮与整曲演出准备的全链路；通过 `course:validate`、`course:pack` 与 Playwright 全 12 课验收。
