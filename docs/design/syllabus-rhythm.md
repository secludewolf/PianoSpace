# `piano-rhythm` 子大纲细化规格（`B01` 入门 ＋ `B02` 基础 ＋ `B03` 进阶 · 完整版）

更新：2026-11-29｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-rhythm/`（待制谱）

---

## 1. 板块定位与边界分析

**`B01` 节奏 · 入门** 专攻“稳定内心拍感”与“长音按满不早放”两大核心基本功，充分发挥 PianoSpace 的 `practice.rhythm` 与 `practice.duration` 实时量化优势，杜绝成人自学最常见的“越弹越快”和“戳完长音就抬手”。

### 1.1 教学目标与职责边界

| 维度 | `B01` 要解决的问题（做什么） | 明确留给其他板块（不做什么） |
|---|---|---|
| **稳拍能力** | 理解 `4/4` 与 `3/4` 拍号与强弱律动；紧跟节拍器保持匀速不抢拍、不拖拍 | 不引入休止符静音、延音线与八分音符（留给 `B02`） |
| **时值保持** | 分清四分（1 拍）、二分（2 拍）、附点二分（3 拍）、全音符（4 拍），按满 ≥ 75% 时值 | 不引入附点四分、切分、三连音与 6/8 拍（留给 `B03`） |
| **选曲去重** | 全部采用 `C4–G4` 固定五指原创节奏练习曲，消除手位干扰并避免与 `PM01` 名曲《小星星》撞车 | 经典名曲《小星星》完整版留给 `PM01` 旋律 1 |

### 1.2 对应原总大纲知识项与前置关系
- **前置建议**：`piano-foundations:F01`（认识白键与 1–5 指）。
- **下游解锁**：与 `R01`、`T01` 共同作为 **`I01` 结合·初级** 的多前置；与 `R01` 共同解锁本包 **`B02` 节奏·基础**。
- **覆盖原知识项**：`U03`、`K07`（节奏基础：拍号、小节、基础时值、数拍）。

---

## 2. 课程包工程结构（`courses/piano-rhythm/`）

```text
courses/piano-rhythm/
  course.json           # formatVersion: 1, courseId: "piano-rhythm", track: "rhythm"
  SOURCES.md
  units/
    B01/                # 本细化规格覆盖范围（4 课）
      unit.json
      L01.md ~ L04.md
      media/*.svg       # 3 张 SVG（复用 2 张 + 新增 1 张）
      scores/*.musicxml # 8 份 MusicXML（复用 2 份 + 新增 6 份：含 4 课末尾演奏片段／小曲）
    B02/                # 节奏·基础（4 课，已细化）
      unit.json
      L05.md ~ L08.md
      media/*.svg       # 4 张 SVG（复用 3 张 + 新增 1 张）
      scores/*.musicxml # 8 份 MusicXML（复用 3 份 + 新增 5 份：含 4 课末尾演奏片段／整曲）
    B03/                # 节奏·进阶（5 课，一课一节奏型，已细化）
      unit.json
      L09.md ~ L13.md
      media/*.svg       # 4 张新增 SVG
      scores/*.musicxml # 10 份新增 MusicXML（5 份短练 + 5 份公版名曲末尾演奏曲）
```

---

## 3. `B01` 逐课细化规格（4 节微课）

### `L01` · 4/4 拍号与四分音符稳拍（约 5 分钟）

- **单课目标**：读懂 `4/4` 拍号（每小节 4 拍、四分音符为 1 拍）与“强-弱-次强-弱”律动，在 `C4–G4` 固定手位下紧跟节拍器不越弹越快。
- **教学插图**：`media/time-sig-44.svg`（**复用 `piano-starter/U03`**）。
- **练习谱例**：
  - 技能短练 `S01` `scores/steady-pulse-44.musicxml`（**新增（原创）**《匀速脚步》，4/4，`♩=82`，纯 `C4–G4` 无扩指干扰，8 小节，28 音符，每 2 小节末尾以二分音符呼吸）：
    - M1：`C4(q) D4(q) E4(q) F4(q)`｜M2：`G4(q) G4(q) E4(h)`
    - M3：`F4(q) E4(q) D4(q) E4(q)`｜M4：`D4(q) D4(q) C4(h)`
    - M5：`E4(q) F4(q) G4(q) F4(q)`｜M6：`E4(q) D4(q) E4(h)`
    - M7：`F4(q) E4(q) D4(q) D4(q)`｜M8：`C4(q) E4(q) C4(h)`
  - **末尾演奏片段 `P01` `scores/play-aunt-rhody.musicxml`（新增·公版自编）**：美国传统民谣《告诉罗迪阿姨（Go Tell Aunt Rhody）》4 小节稳拍主句（4/4，`♩=84`，右手 `C4–G4` 四分+二分稳拍验收）。
- **交互块与配置**：
  - `DEMO-B01-01`：`demo.synth`，`score: S01`，`speed: 0.9`
  - `EX-B01-01`：`practice.rhythm`，`score: S01`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 0, minAccurate: 8, maxExtra: 2 }`
  - `DEMO-B01-P01`：`demo.synth`，`score: P01`，`speed: 0.9`
  - `EX-B01-P01`（末尾演奏练习）：`practice.rhythm`，`score: P01`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
- **必要步骤**：`["EX-B01-01", "EX-B01-P01"]`。

---

### `L02` · 二分音符与全音符：长音按满不早放（约 6 分钟）

- **单课目标**：通过符头形状识别四分/二分/全音符，克服“弹完立刻抬手”的习惯，用 `practice.duration` 实测把 2 拍和 4 拍长音饱满按满。
- **教学插图**：`media/note-values.svg`（**复用 `piano-starter/U03`**）。
- **练习谱例**：
  - 技能短练 `S02` `scores/bell-echoes.musicxml`（**复用 `piano-starter/U03`**，原创《钟声回响》，4/4，`♩=76`，纯二分与全音符，8 小节，13 音符）。
  - **末尾演奏片段 `P02` `scores/play-westminster-chimes.musicxml`（新增·公版自编）**：《威斯敏斯特钟声（大本钟）》4 小节 C 调长音片段（4/4，`♩=76`，二分与全音符悠扬钟声，实测长音按满）。
- **交互块与配置**：
  - `DEMO-B01-02`：`demo.synth`，`score: S02`，`speed: 0.9`
  - `EX-B01-02`：`practice.rhythm` + `practice.duration`，`score: S02`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 0, maxShortHold: 1, minHoldRatio: 0.75 }`，`remediationRef: "REM-B01-02"`
  - `REM-B01-02`：`practice.rhythm` + `practice.duration`，`score: S02`，`hand: "R"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `DEMO-B01-P02`：`demo.synth`，`score: P02`，`speed: 0.9`
  - `EX-B01-P02`（末尾演奏练习）：`practice.rhythm` + `practice.duration`，`score: P02`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 0, maxShortHold: 1, minHoldRatio: 0.75 }`
- **必要步骤**：`["EX-B01-02", "EX-B01-P02"]`。

---

### `L03` · 3/4 拍律动与附点二分音符（约 6 分钟）

- **单课目标**：感受三拍子“强-弱-弱（1-2-3）”圆舞曲摇摆感，掌握附点二分音符（3 拍长音）的数拍与保持。
- **教学插图**：`media/time-sig-34.svg`（**新增（原创）**：3/4 拍号含义与“强-弱-弱”三拍圆舞曲律动示意，配合附点二分音符占满整小节可视化）。
- **练习谱例**：
  - 技能短练 `S03` `scores/waltz-34.musicxml`（**复用 `piano-starter/U03`**，原创《三拍小圆舞曲》，3/4，`♩=84`，C4–G4，8 小节，16 音符）。
  - **末尾演奏片段 `P03` `scores/play-blue-danube-excerpt.musicxml`（新增·公版自编）**：小约翰·施特劳斯《蓝色多瑙河》3/4 主题 4 小节入门片段（3/4，`♩=84`，C4–G4，将经典圆舞曲分解音型与 3 拍附点二分结合）。
- **交互块与配置**：
  - `DEMO-B01-03`：`demo.synth`，`score: S03`，`speed: 0.9`
  - `EX-B01-03`：`practice.rhythm` + `practice.duration`，`score: S03`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 0, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `DEMO-B01-P03`：`demo.synth`，`score: P03`，`speed: 0.9`
  - `EX-B01-P03`（末尾演奏练习）：`practice.rhythm` + `practice.duration`，`score: P03`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `CHK-B01-03`：`self-check` ——「三拍子律动自查：弹奏时内心或口头是否稳定数着『1-2-3、1-2-3』，第 1 拍略带推进感，附点二分音符按满三拍？」
- **必要步骤**：`["EX-B01-03", "EX-B01-P03", "CHK-B01-03"]`。

---

### `L04` · 混合时值稳拍闯关：《节拍巡游》（约 6 分钟）

- **单课目标**：在同一首 8 小节短曲中自如切换四分、二分与全音符，做到“短音不抢拍、长音不缩水”，完成 `B01` 节奏入门验收。
- **练习谱例**：
  - 技能短练 `S04` `scores/rhythm-parade.musicxml`（**新增（原创）**《节拍巡游》，4/4，`♩=82`，右手 C4–G4，8 小节，19 音符）：
    - M1：`C4(q) D4(q) E4(h)`｜M2：`F4(h) G4(h)`
    - M3：`G4(q) F4(q) E4(q) D4(q)`｜M4：`E4(w)`
    - M5：`D4(h) E4(q) F4(q)`｜M6：`G4(h) E4(h)`
    - M7：`F4(q) E4(q) D4(h)`｜M8：`C4(w)`
  - **末尾完整演奏 `P04` `scores/play-saints-marching.musicxml`（新增·公版自编）**：《圣徒进行曲（When the Saints Go Marching In）》8 小节简化版（4/4，`♩=88`，全曲严格落在右手 `C4–G4`，混合四分、二分与全音符，以昂扬欢快的经典爵士/进行曲旋律完成 `B01` 毕业演出）。
- **交互块与配置**：
  - `DEMO-B01-04`：`demo.synth`，`score: S04`，`speed: 0.9`
  - `EX-B01-04`：`practice.rhythm` + `practice.duration`，`score: S04`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 0, maxExtra: 2, maxShortHold: 1, minHoldRatio: 0.75 }`，`remediationRef: "REM-B01-04"`
  - `REM-B01-04`：`practice.rhythm` + `practice.duration`，`score: S04`，`hand: "R"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `DEMO-B01-P04`：`demo.synth`，`score: P04`，`speed: 0.9`
  - `EX-B01-P04`（末尾完整演奏）：`practice.rhythm` + `practice.duration`，`score: P04`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `CHK-B01-04`：`self-check` ——「稳拍与时值复盘：从四分音符切换到二分／全音符时，拍速是否依然如一、没有在长音处心急提前进入下一小节？」
- **必要步骤**：`["EX-B01-04", "EX-B01-P04", "CHK-B01-04"]`。

---

## 4. `B01` 素材复用与新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/B01/media/time-sig-44.svg` | 复用 `courses/piano-starter/units/U03/media/time-sig-44.svg` | `L01` |
| SVG | `units/B01/media/note-values.svg` | 复用 `courses/piano-starter/units/U03/media/note-values.svg` | `L02` |
| SVG | `units/B01/media/time-sig-34.svg` | **新增（原创）** | `L03` |
| MusicXML | `units/B01/scores/steady-pulse-44.musicxml` | **新增（原创）** | `L01`（短练） |
| MusicXML | `units/B01/scores/play-aunt-rhody.musicxml` | **新增（公版《告诉罗迪阿姨》4 小节）** | `L01`（末尾演奏） |
| MusicXML | `units/B01/scores/bell-echoes.musicxml` | 复用 `courses/piano-starter/units/U03/scores/bell-echoes.musicxml` | `L02`（短练） |
| MusicXML | `units/B01/scores/play-westminster-chimes.musicxml` | **新增（公版《威斯敏斯特钟声》4 小节）** | `L02`（末尾演奏） |
| MusicXML | `units/B01/scores/waltz-34.musicxml` | 复用 `courses/piano-starter/units/U03/scores/waltz-34.musicxml` | `L03`（短练） |
| MusicXML | `units/B01/scores/play-blue-danube-excerpt.musicxml` | **新增（公版《蓝色多瑙河》3/4 主题 4 小节）** | `L03`（末尾演奏） |
| MusicXML | `units/B01/scores/rhythm-parade.musicxml` | **新增（原创）** | `L04`（短练） |
| MusicXML | `units/B01/scores/play-saints-marching.musicxml` | **新增（公版《圣徒进行曲》8 小节完整简版）** | `L04`（末尾演奏） |

---

## 5. `B02` 节奏 · 基础：休止、延音与八分细分（4 课：`L05–L08`）

- **多前置建议**：`B01` + `piano-reading:R01`。
- **核心能力**：充分动用 PianoSpace 的 `practice.rest`（休止静音核心窗口）与 `practice.duration`（跨小节延音线不重弹），攻克成对八分音符均匀细分（`1 & 2 &`）与弱起小节。
- **覆盖原知识项**：`U04`、`U07`、`K07–K08`（休止、延音线、八分细分与弱起）。

### `L05` · 四分与二分休止符：果断抬手静音（约 6 分钟）
- **单课目标**：识别四分、二分与全休止符，休止到来瞬间手指干净离键静音，内心不中断数拍。
- **教学插图**：`media/rest-symbols.svg`（**复用 `piano-starter/U04`**）。
- **练习谱例**：
  - 技能短练 `S05` `scores/breath-and-rest.musicxml`（**复用 `piano-starter/U04`**，原创《呼吸与停顿》，4/4，`♩=76`，含 5 处清晰休止，8 小节）。
  - **末尾演奏片段 `P05` `scores/play-clock-symphony-rest.musicxml`（新增·公版自编）**：海顿《第 101 号交响曲“时钟”》嘀嗒休止 4 小节片段（4/4，`♩=82`，右手轻巧四分音符与四分休止交替，`practice.rest` 实测静音）。
- **交互块与配置**：
  - `DEMO-B02-05` + `EX-B02-05`（`rhythm + rest`, R, `combined`, relaxed, `maxRestViolations: 0`, `remediationRef: REM-B02-05` 0.75×）
  - `DEMO-B02-P05` + `EX-B02-P05`（`rhythm + rest`, R, `combined`, relaxed, `maxMissed: 1, maxRestViolations: 1`）
- **必要步骤**：`["EX-B02-05", "EX-B02-P05"]`。

### `L06` · 跨小节延音线与反复记号（约 6 分钟）
- **单课目标**：看懂连接相同音高的延音线（只按第一个音、累加后音拍数不重弹）与反复记号无缝接回开头。
- **教学插图**：`media/tie-repeat.svg`（**复用 `piano-starter/U04`**）。
- **练习谱例**：
  - 技能短练 `S06` `scores/lake-ripples.musicxml`（**复用 `piano-starter/U04`**，原创《湖面波纹》，4/4，`♩=80`，4 小节带反复展开 8 小节，含跨小节延音线与四分休止）。
  - **末尾演奏片段 `P06` `scores/play-swanee-river-tie.musicxml`（新增·公版自编）**：福斯特《故乡的亲人（Swanee River）》含跨小节延音线 4 小节抒情片段（4/4，`♩=78`，右手平稳持续按满延音线）。
- **交互块与配置**：
  - `DEMO-B02-06` + `EX-B02-06`（`rhythm + duration + rest`, R, `combined`, relaxed, `maxShortHold: 1, maxRestViolations: 1`）
  - `DEMO-B02-P06` + `EX-B02-P06`（`rhythm + duration`, R, `combined`, relaxed, `maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75`）
  - `CHK-B02-06`（延音线不重弹与反复不断拍自查）
- **必要步骤**：`["EX-B02-06", "EX-B02-P06", "CHK-B02-06"]`。

### `L07` · 成对八分音符细分拍（`1 & 2 &`）（约 7 分钟）
- **单课目标**：掌握一拍两音均匀切分，把后半拍「&」稳稳落在两声节拍器正中间，不抢拍也不变成一长一短。
- **教学插图**：`media/eighth-notes.svg`（**复用 `piano-starter/U07`**）。
- **练习谱例**：
  - 技能短练 `S07` `scores/brisk-steps.musicxml`（**复用 `piano-starter/U07`**，原创《轻快小步》，4/4，`♩=76`，大谱表右手成对八分音符＋左手全/二分音符托底，8 小节）。
  - **末尾演奏片段 `P07` `scores/play-oh-susanna-eighth.musicxml`（新增·公版自编）**：福斯特《哦，苏珊娜（Oh! Susanna）》成对八分音符 4 小节欢快主句（4/4，`♩=84`，右手灵动一拍两音）。
- **交互块与配置**：
  - `DEMO-B02-07` + `EX-B02-07`（`wait`, R, `combined`）+ `EX-B02-08`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-B02-08` 0.75×）
  - `DEMO-B02-P07` + `EX-B02-P07`（`rhythm`, R, `combined`, relaxed, `maxMissed: 1, maxExtra: 2`）
- **必要步骤**：`["EX-B02-07", "EX-B02-08", "EX-B02-P07"]`。

### `L08` · 弱起小节（不完全小节）与 `B02` 综合收官（约 7 分钟）
- **单课目标**：读懂乐曲开头不满一整小节的“弱起拍”（由末小节补齐总拍数），听清预备拍后从第 3 或第 4 拍轻巧切入，不把弱起误弹成强拍。
- **教学插图**：`media/pickup-measure.svg`（**新增（原创）**：弱起小节＋末小节首尾相加等于完整一小节的直观配对图）。
- **练习谱例**：
  - 技能短练 `S08` `scores/light-pickup.musicxml`（**新增（原创）**《轻盈起步》，4/4，`♩=80`，第 4 拍弱起进入，4 小节，训练听预备拍准时切入）。
  - **末尾完整演奏 `P08` `scores/play-clementine-pickup.musicxml`（新增·公版自编）**：传统民谣《哦，亲爱的克莱门汀（Oh My Darling, Clementine）》3/4 拍弱起 8 小节双手完整简版（3/4，`♩=84`，含弱起与成对八分音符，`REM-B02-P08` 0.75× 补练）。
- **交互块与配置**：
  - `DEMO-B02-08` + `EX-B02-09`（`rhythm`, R, `combined`, relaxed）
  - `DEMO-B02-P08` + `EX-B02-P08`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-B02-P08`）
  - `CHK-B02-08`（弱起拍轻巧起奏、重音稳落在下一小节第 1 拍自查）
- **必要步骤**：`["EX-B02-09", "EX-B02-P08", "CHK-B02-08"]`。

### `B02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/B02/media/rest-symbols.svg` | 复用 `courses/piano-starter/units/U04/media/rest-symbols.svg` | `L05` |
| SVG | `units/B02/media/tie-repeat.svg` | 复用 `courses/piano-starter/units/U04/media/tie-repeat.svg` | `L06` |
| SVG | `units/B02/media/eighth-notes.svg` | 复用 `courses/piano-starter/units/U07/media/eighth-notes.svg` | `L07` |
| SVG | `units/B02/media/pickup-measure.svg` | **新增（原创）** | `L08` |
| MusicXML | `units/B02/scores/breath-and-rest.musicxml` | 复用 `courses/piano-starter/units/U04/scores/breath-and-rest.musicxml` | `L05`（短练） |
| MusicXML | `units/B02/scores/play-clock-symphony-rest.musicxml` | **新增（海顿《时钟》休止 4 小节）** | `L05`（末尾演奏） |
| MusicXML | `units/B02/scores/lake-ripples.musicxml` | 复用 `courses/piano-starter/units/U04/scores/lake-ripples.musicxml` | `L06`（短练） |
| MusicXML | `units/B02/scores/play-swanee-river-tie.musicxml` | **新增（公版《故乡的亲人》延音线 4 小节）** | `L06`（末尾演奏） |
| MusicXML | `units/B02/scores/brisk-steps.musicxml` | 复用 `courses/piano-starter/units/U07/scores/brisk-steps.musicxml` | `L07`（短练） |
| MusicXML | `units/B02/scores/play-oh-susanna-eighth.musicxml` | **新增（公版《哦，苏珊娜》八分音符 4 小节）** | `L07`（末尾演奏） |
| MusicXML | `units/B02/scores/light-pickup.musicxml` | **新增（原创）** | `L08`（短练） |
| MusicXML | `units/B02/scores/play-clementine-pickup.musicxml` | **新增（公版《亲爱的克莱门汀》弱起 8 小节）** | `L08`（完整演奏） |

---

## 6. `B03` 节奏 · 进阶：附点、切分与复拍子（5 课：`L09–L13`，严格一课一种复杂节奏型）

- **前置建议**：`B02`（熟练掌握休止静音、延音线、成对八分音符与弱起）。
- **核心策略**：遵照总大纲铁律，**绝不把多种复杂节奏堆在一节课**——前 4 课严格各攻克 1 种（附点四分、流行切分、三连音、6/8 复拍子），第 5 课做综合串联毕业。
- **覆盖原知识项**：`U13`、`K08`（进阶节奏全覆盖）。

### `L09` · 附点四分音符（`1 - 2 &` 摇摆推进）（约 7 分钟）
- **单课目标**：理解附点四分音符 = **1.5 拍**（常配 1 个 0.5 拍八分音符合成整 2 拍），在心里数 `1 & 2 &` 时精准在第 2 拍后半拍「`&`」落下八分音符。
- **教学插图**：`media/dotted-quarter-rhythm.svg`（**新增（原创）**：`1 & 2 &` 网格对齐图，高亮附点四分占 `1 & 2`、八分音符稳落 `&`）。
- **练习谱例**：
  - 技能短练 `S09` `scores/dotted-quarter-breath.musicxml`（**新增（原创）**《一拍半的呼吸》，4/4，`♩=76`，左手稳拍托底＋右手专练附点四分＋八分，6 小节）。
  - **末尾演奏片段 `P09` `scores/play-nutcracker-march.musicxml`（新增·公版自编）**：柴可夫斯基《胡桃夹子·进行曲》附点四分 4 小节经典主题（4/4，`♩=86`，C 调简编，明快进行曲推进感）。
- **交互块与配置**：`DEMO-B03-09` + `EX-B03-09`（`rhythm + duration`, both, `combined`, relaxed, `remediationRef: REM-B03-09` 0.75×）+ `DEMO-B03-P09` + `EX-B03-P09`（`rhythm`, both, `combined`, relaxed）。
- **必要步骤**：`["EX-B03-09", "EX-B03-P09"]`。

### `L10` · 流行音乐灵魂：常见切分节奏（跨拍延音与反拍弹性）（约 7 分钟）
- **单课目标**：掌握流行歌最核心的“弱拍起音跨过强拍（切分）”律动——左手像定海神针一样稳踩正拍，右手轻巧在反拍切入并保持跨拍时值。
- **教学插图**：`media/syncopation-grid.svg`（**新增（原创）**：正拍平直节奏 vs 切分节奏对比网格，突出左手正拍锚点与右手反拍重音）。
- **练习谱例**：
  - 技能短练 `S10` `scores/offbeat-groove.musicxml`（**新增（原创）**《反拍律动》，4/4，`♩=78`，左手稳定四分/二分锚拍＋右手切分音型，6 小节）。
  - **末尾演奏片段 `P10` `scores/play-entertainer-sync.musicxml`（新增·公版自编）**：斯科特·乔普林《演艺人（The Entertainer）》开篇切分 4 小节入门片段（4/4，`♩=80`，C 调拉格泰姆切分神曲！）。
- **交互块与配置**：`DEMO-B03-10` + `EX-B03-10`（`wait`, both, `combined`）+ `EX-B03-11`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-B03-11` 0.75×）+ `DEMO-B03-P10` + `EX-B03-P10`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-B03-P10` 0.75×）。
- **必要步骤**：`["EX-B03-11", "EX-B03-P10"]`。

### `L11` · 三连音均匀分配（一拍三音 `1-trip-let`）（约 7 分钟）
- **单课目标**：把 1 拍均匀切成三等份（心中默念「1-2-3」或「菠-萝-蜜」），避免把三连音弹成“两个快、一个慢”的不均匀节奏。
- **教学插图**：`media/triplet-subdivision.svg`（**新增（原创）**：1 拍二等分（成对八分）vs 1 拍三等分（三连音）等宽时间轴直观对比）。
- **练习谱例**：
  - 技能短练 `S11` `scores/triplet-waltz-step.musicxml`（**新增（原创）**《三步轻舞》，4/4，`♩=72`，右手成组三连音配左手稳拍全/二分低音，6 小节）。
  - **末尾演奏片段 `P11` `scores/play-moonlight-triplets.musicxml`（新增·公版自编）**：贝多芬《月光奏鸣曲》第一乐章开篇三连音 4 小节入门片段（4/4，`♩=64`，A 小调简编，深邃梦幻的持续三连音分解）。
- **交互块与配置**：`DEMO-B03-11` + `EX-B03-12`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-B03-12` 0.75×）+ `DEMO-B03-P11` + `EX-B03-P11`（`rhythm`, both, `combined`, relaxed）+ `CHK-B03-11`（三连音三颗音均匀如流水不抢不挤自查）。
- **必要步骤**：`["EX-B03-12", "EX-B03-P11", "CHK-B03-11"]`。

### `L12` · 6/8 复拍子律动（`1-2-3, 4-5-6` 船歌摇曳感）（约 7 分钟）
- **单课目标**：理解 `6/8` 拍以八分音符为一小拍、每 3 小拍合成一大拍（**强-弱-弱、次强-弱-弱**），弹出温柔荡漾的船歌／抒情摇篮律动。
- **教学插图**：`media/time-sig-68.svg`（**新增（原创）**：`6/8` 拍两大拍波形摇摆图，标注第 1 拍强、第 4 拍次强）。
- **练习谱例**：
  - 技能短练 `S12` `scores/venice-cradle-68.musicxml`（**新增（原创）**《威尼斯摇篮》，6/8，`♩.=56`，左手稳健三连感托底＋右手 6/8 拍长短音型，6 小节）。
  - **末尾演奏片段 `P12` `scores/play-barcarolle-68.musicxml`（新增·公版自编）**：奥芬巴赫《霍夫曼的故事·船歌》6/8 拍 4 小节经典主题（6/8，`♩.=56`，C 调简编，最地道的复拍子听觉范本）。
- **交互块与配置**：`DEMO-B03-12` + `EX-B03-13`（`rhythm + duration`, both, `combined`, relaxed）+ `DEMO-B03-P12` + `EX-B03-P12`（`rhythm`, both, `combined`, relaxed）。
- **必要步骤**：`["EX-B03-13", "EX-B03-P12"]`。

### `L13` · 进阶节奏综合验收：《幽默曲》与 `B03` 毕业（约 8 分钟）
- **单课目标**：在同一首完整曲目中自然串联附点四分、切分、休止与长音保持，达成整个 **`piano-rhythm` 节奏板块毕业**！
- **练习谱例**：
  - 技能短练 `S13` `scores/rhythm-bridge-mix.musicxml`（**新增（原创）**《节奏变奏桥》，4/4，`♩=80`，8 小节依次串联附点四分、切分与三连音平稳过渡）。
  - **末尾完整演奏 `P13` `scores/play-humoresque-rhythm.musicxml`（新增·公版自编）**：德沃夏克《幽默曲（Humoresque）》8 小节双手完整简版（4/4，`♩=80`，C/G 调简编，融合优雅附点、切分弹性与轻巧休止，`REM-B03-P13` 0.75× 补练）。
- **交互块与配置**：`DEMO-B03-13` + `EX-B03-14`（`rhythm`, both, `combined`, relaxed）+ `DEMO-B03-P13` + `EX-B03-P13`（`rhythm + duration + rest`, both, `combined`, relaxed, `remediationRef: REM-B03-P13`）+ `CHK-B03-13`（节奏毕业复盘：切换复杂节奏型时内心大拍依然稳健不乱）。
- **必要步骤**：`["EX-B03-14", "EX-B03-P13", "CHK-B03-13"]`。

### `B03` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/B03/media/dotted-quarter-rhythm.svg` | **新增（原创）** | `L09` |
| SVG | `units/B03/media/syncopation-grid.svg` | **新增（原创）** | `L10` |
| SVG | `units/B03/media/triplet-subdivision.svg` | **新增（原创）** | `L11` |
| SVG | `units/B03/media/time-sig-68.svg` | **新增（原创）** | `L12` |
| MusicXML | `units/B03/scores/dotted-quarter-breath.musicxml` | **新增（原创）** | `L09`（短练） |
| MusicXML | `units/B03/scores/play-nutcracker-march.musicxml` | **新增（柴可夫斯基《胡桃夹子·进行曲》4 小节）** | `L09`（末尾演奏） |
| MusicXML | `units/B03/scores/offbeat-groove.musicxml` | **新增（原创）** | `L10`（短练） |
| MusicXML | `units/B03/scores/play-entertainer-sync.musicxml` | **新增（乔普林《演艺人》切分 4 小节）** | `L10`（末尾演奏） |
| MusicXML | `units/B03/scores/triplet-waltz-step.musicxml` | **新增（原创）** | `L11`（短练） |
| MusicXML | `units/B03/scores/play-moonlight-triplets.musicxml` | **新增（贝多芬《月光》三连音 4 小节）** | `L11`（末尾演奏） |
| MusicXML | `units/B03/scores/venice-cradle-68.musicxml` | **新增（原创）** | `L12`（短练） |
| MusicXML | `units/B03/scores/play-barcarolle-68.musicxml` | **新增（奥芬巴赫《船歌》6/8 拍 4 小节）** | `L12`（末尾演奏） |
| MusicXML | `units/B03/scores/rhythm-bridge-mix.musicxml` | **新增（原创）** | `L13`（短练） |
| MusicXML | `units/B03/scores/play-humoresque-rhythm.musicxml` | **新增（德沃夏克《幽默曲》8 小节）** | `L13`（完整演奏） |

---

## 7. 全包制作与验收标准
- 覆盖 `B01 + B02 + B03` 共 **3 单元 13 课**，深度覆盖 `practice.rhythm`、`practice.duration` 与 `practice.rest`；通过 `course:validate`、`course:pack` 与 Playwright 全 13 课验收。
