# `piano-technique` 子大纲细化规格（`T01` 入门 ＋ `T02` 基础 ＋ `T03` 进阶 · 完整版）

更新：2026-12-03｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-technique/`（`v1.0.0` 已交付；**已补齐 `v2.0.0` 五阶讲练穿插蓝图，对应重构批次 Batch V2-2**）

---

## 1. 板块定位与边界分析

**`T01` 技巧 · 入门** 专注解决“手如何独立、放松、有表情地控制琴键”。全单元采用**单手专项练习（右手或左手分开打磨）**，彻底排除双手并发带来的脑力干扰，让手指机能与触键意识先练到位，再进入 `I01` 双手合奏。

### 1.1 教学目标与职责边界

| 维度 | `T01` 要解决的问题（做什么） | 明确留给其他板块（不做什么） |
|---|---|---|
| **五指独立** | 建立右手与左手各自的 C 手位（`C4–G4` 与 `C3–G3`）五指独立性、小指立指支撑与同音轻巧回弹 | 不做双手同步合奏（留给 `I01`）；不做扩缩指移位与穿跨指音阶（留给 `T02`） |
| **力度梯度** | 在 `F01` 粗略 `p→f` 基础上，单手精准控制 `p / mf / f` 三档触键速度阶梯 | 不练双手旋律亮/伴奏柔的声部分层（留给 `I02`） |
| **基本奏法** | 单手听辨并弹出连奏（Legato，手指平滑交接）与断奏（Staccato，手腕轻巧回弹）的清晰反差 | 海顿《惊愕》双手版留给 `PM02` 验收，避免曲目重复 |

### 1.2 对应原总大纲知识项与前置关系
- **前置建议**：`piano-foundations:F01`（认识 1–5 指与圆拱手型）。
- **下游解锁**：与 `R01`、`B01` 共同作为 **`I01` 结合·初级** 的多前置；与 `R01` 共同解锁本包 **`T02` 技巧·基础**。
- **覆盖原知识项**：`U00–U01`、`U07`、`K11`（触键与发声控制）、`K12`（五指练习）、`K13`（顺指原则）。

---

## 2. 课程包工程结构（`courses/piano-technique/`）

```text
courses/piano-technique/
  course.json           # formatVersion: 1, courseId: "piano-technique", track: "technique"
  SOURCES.md
  units/
    T01/                # 本细化规格覆盖范围（4 课）
      unit.json
      L01.md ~ L04.md
      media/*.svg       # 4 张 SVG（复用 3 张 + 新增 1 张）
      scores/*.musicxml # 8 份 MusicXML（复用 1 份 + 新增 7 份：含 4 课末尾单手演奏片段）
    T02/                # 技巧·基础（5 课，已细化）
      unit.json
      L05.md ~ L09.md
      media/*.svg       # 5 张新增 SVG
      scores/*.musicxml # 10 份新增 MusicXML（5 份短练 + 5 份公版名曲末尾演奏片段）
    T03/                # 技巧·进阶（5 课，含延音踏板设备支线，已细化）
      unit.json
      L10.md ~ L14.md
      media/*.svg       # 5 张新增 SVG
      scores/*.musicxml # 10 份新增 MusicXML（5 份短练 + 5 份公版名曲末尾演奏曲）
```

---

## 3. `T01` 逐课细化规格（4 节微课）

### `L01` · 右手五指独立与同音回弹（`C4–G4`）（约 5 分钟）

- **单课目标**：建立右手 C 手位五指顺畅上下行与 4/5 指独立发力，避免小指塌倒与同音重复时整臂砸键。
- **教学插图**：`media/rh-c-position.svg`（**复用 `piano-starter/U01`**）。
- **练习谱例**：
  - 技能短练 `S01` `scores/five-finger-walk.musicxml`（**复用 `piano-starter/U01`**，原创《五指漫步》，4/4，`♩=76`，C4–G4，4 小节，11 音符）。
  - **末尾演奏片段 `P01` `scores/play-jingle-bells-rh.musicxml`（新增·公版自编）**：《铃儿响叮当》副歌右手 4 小节完整旋律（4/4，`♩=88`，`E4-E4-E4(h) | E4-E4-E4(h) | E4-G4-C4-D4 | E4(w)`，集中验收右手 3 指同音回弹与 1–5 指独立）。
- **交互块与配置**：
  - `DEMO-T01-01`：`demo.synth`，`score: S01`，`speed: 0.85`
  - `EX-T01-01`：`practice.wait`，`score: S01`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-T01-P01`：`demo.synth`，`score: P01`，`speed: 0.9`
  - `EX-T01-P01`（末尾演奏练习）：`practice.rhythm`，`score: P01`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-T01-01`：`self-check` ——「右手小指与手腕自查：弹到 5 指（G4）时小指是否自然站立、手掌没有向右歪倒，且相邻手指切换时其他手指保持放松贴键？」
- **必要步骤**：`["EX-T01-01", "EX-T01-P01", "CHK-T01-01"]`。

---

### `L02` · 左手五指站立与小指支撑（`C3–G3`）（约 6 分钟）

- **单课目标**：专门训练惯用右手学习者的“弱势左手”，摆正左手 C 手位（5 指→C3 至 1 指→G3），解决左手 4/5 指僵硬、音量不均问题。
- **教学插图**：`media/lh-c-position.svg`（**新增（原创）**：左手 C 手位键位图，镜像标出左手 `5=C3`、`4=D3`、`3=E3`、`2=F3`、`1=G3` 及对应唱名）。
- **练习谱例**：
  - 技能短练 `S02` `scores/lh-five-finger.musicxml`（**新增（原创）**《左手稳步走》，标准 2 行大谱表高音全休止确保 `hand: "L"`，4/4，`♩=76`，左手 `C3–G3`，6 小节，19 音符，覆盖 5→1 上行、1→5 下行与 5/4/3 指回弹）：
    - M1：`C3(q) D3(q) E3(q) F3(q)`｜M2：`G3(h) G3(h)`
    - M3：`G3(q) F3(q) E3(q) D3(q)`｜M4：`C3(q) C3(q) D3(h)`
    - M5：`E3(q) D3(q) C3(q) D3(q)`｜M6：`C3(w)`
  - **末尾演奏片段 `P02` `scores/play-ode-lh-excerpt.musicxml`（新增·公版自编）**：贝多芬《欢乐颂》左手低音版 4 小节片段（4/4，`♩=80`，大谱表高音全休止、低音左手 `C3–G3` 独立演奏主题，重点锻炼左手 4/5 指均匀发声）。
- **交互块与配置**：
  - `DEMO-T01-02`：`demo.synth`，`score: S02`，`speed: 0.85`
  - `EX-T01-03`：`practice.wait`，`score: S02`，`hand: "L"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-T01-P02`：`demo.synth`，`score: P02`，`speed: 0.85`
  - `EX-T01-P02`（末尾左手演奏）：`practice.rhythm`，`score: P02`，`hand: "L"`，`speed: 0.85`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-T01-02`：`self-check` ——「左手 4/5 指支撑自查：左手小指与无名指落键时，掌关节是否稳稳撑住圆拱、没有向左塌陷？」
- **必要步骤**：`["EX-T01-03", "EX-T01-P02", "CHK-T01-02"]`。

---

### `L03` · 三档力度控制：`p / mf / f` 触键速度梯度（约 6 分钟）

- **单课目标**：把触键力度从“只有轻和重”升级为可控的**三档阶梯（`p` 轻柔 / `mf` 自然中强 / `f` 饱满有力）**，用 `practice.dynamics` 实测区间准确度与强弱对比差。
- **教学插图**：`media/dynamics-scale.svg`（**复用 `piano-starter/U08`**）。
- **练习谱例**：
  - 技能短练 `S03` `scores/dynamics-stairs-rh.musicxml`（**新增（原创）**《力度阶梯》，4/4，`♩=76`，右手 `C4–G4`，8 小节，20 音符，明确标注 4 段力度层次）：
    - M1–M2（`<p/>`）：`C4(q) D4(q) E4(h)`｜`E4(q) D4(q) C4(h)`
    - M3–M4（`<mf/>`）：`D4(q) E4(q) F4(h)`｜`F4(q) E4(q) D4(h)`
    - M5–M6（`<f/>`）：`E4(q) F4(q) G4(h)`｜`G4(q) F4(q) E4(h)`
    - M7–M8（`<p/>`）：`E4(q) D4(q) C4(h)`｜`C4(w)`
  - **末尾演奏片段 `P03` `scores/play-brahms-lullaby-dyn.musicxml`（新增·公版自编）**：勃拉姆斯《摇篮曲》右手强弱 4 小节片段（3/4，`♩=76`，C 调简编，呈现温柔的 `p → mf → p` 乐句力度呼吸）。
- **交互块与配置**：
  - `DEMO-T01-03`：`demo.synth`，`score: S03`，`speed: 0.85`
  - `EX-T01-05`：`practice.wait` + `practice.dynamics`，`score: S03`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxWrongCount: 2, maxDynamicErrors: 2, minDynamicContrast: 15 }`
  - `DEMO-T01-P03`：`demo.synth`，`score: P03`，`speed: 0.9`
  - `EX-T01-P03`（末尾演奏练习）：`practice.rhythm` + `practice.dynamics`，`score: P03`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxDynamicErrors: 2, minDynamicContrast: 12 }`，`remediationRef: "REM-T01-P03"`
  - `REM-T01-P03`：`practice.rhythm` + `practice.dynamics`，`score: P03`，`hand: "R"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxDynamicErrors: 2, minDynamicContrast: 10 }`
- **必要步骤**：`["EX-T01-05", "EX-T01-P03"]`。

---

### `L04` · 连奏（Legato）与断奏（Staccato）单手奏法对比（约 6 分钟）

- **单课目标**：用右手同一段旋律分别弹出如水流般的连奏（手指交接不断音）与如皮球般的断奏（手腕轻弹即离键），切身体会奏法带来的音乐性格变化。
- **教学插图**：`media/legato-staccato.svg`（**复用 `piano-starter/U07`**）。
- **练习谱例**：
  - 技能短练 `S04` `scores/legato-staccato-rh.musicxml`（**新增（原创）**《水流与雨滴》，4/4，`♩=80`，右手 `C4–G4`，8 小节，24 音符）：
    - M1–M4（连线 `<slur>` 连奏）：`C4(q) D4(q) E4(q) F4(q)`｜`G4(h) E4(h)`｜`F4(q) E4(q) D4(q) E4(q)`｜`D4(h) C4(h)`
    - M5–M8（跳音 `<staccato/>` 断奏）：重复相同音高与节奏但全带断奏跳音点，形成鲜明听觉与手感对比。
  - **末尾演奏片段 `P04` `scores/play-lightly-row-articulation.musicxml`（新增·公版自编）**：德国传统民谣《划小船（Lightly Row）》连断奏对比 4 小节片段（4/4，`♩=84`，右手 `C4–G4`，前两小节轻巧跳音断奏、后两小节歌唱连奏收束）。
- **交互块与配置**：
  - `DEMO-T01-04`：`demo.synth`，`score: S04`，`speed: 0.9`
  - `EX-T01-07`：`practice.rhythm`，`score: S04`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `DEMO-T01-P04`：`demo.synth`，`score: P04`，`speed: 0.9`
  - `EX-T01-P04`（末尾演奏练习）：`practice.rhythm`，`score: P04`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-T01-04`：`self-check` ——「连奏与断奏对比自查：连奏句是否做到“后指落下、前指才抬”无缝衔接？断奏句是否轻巧弹起且拍速没有变快？」
- **必要步骤**：`["EX-T01-07", "EX-T01-P04", "CHK-T01-04"]`。

---

## 4. `T01` 素材复用与新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/T01/media/rh-c-position.svg` | 复用 `courses/piano-starter/units/U01/media/rh-c-position.svg` | `L01` |
| SVG | `units/T01/media/lh-c-position.svg` | **新增（原创）** | `L02` |
| SVG | `units/T01/media/dynamics-scale.svg` | 复用 `courses/piano-starter/units/U08/media/dynamics-scale.svg` | `L03` |
| SVG | `units/T01/media/legato-staccato.svg` | 复用 `courses/piano-starter/units/U07/media/legato-staccato.svg` | `L04` |
| MusicXML | `units/T01/scores/five-finger-walk.musicxml` | 复用 `courses/piano-starter/units/U01/scores/five-finger-walk.musicxml` | `L01`（短练） |
| MusicXML | `units/T01/scores/play-jingle-bells-rh.musicxml` | **新增（公版《铃儿响叮当》副歌 4 小节）** | `L01`（末尾演奏） |
| MusicXML | `units/T01/scores/lh-five-finger.musicxml` | **新增（原创）** | `L02`（短练） |
| MusicXML | `units/T01/scores/play-ode-lh-excerpt.musicxml` | **新增（贝多芬《欢乐颂》左手低音 4 小节）** | `L02`（末尾演奏） |
| MusicXML | `units/T01/scores/dynamics-stairs-rh.musicxml` | **新增（原创）** | `L03`（短练） |
| MusicXML | `units/T01/scores/play-brahms-lullaby-dyn.musicxml` | **新增（勃拉姆斯《摇篮曲》强弱 4 小节）** | `L03`（末尾演奏） |
| MusicXML | `units/T01/scores/legato-staccato-rh.musicxml` | **新增（原创）** | `L04`（短练） |
| MusicXML | `units/T01/scores/play-lightly-row-articulation.musicxml` | **新增（公版《划小船》连断奏 4 小节）** | `L04`（末尾演奏） |

---

## 5. `T02` 技巧 · 基础：移位、音阶与和弦齐落（5 课：`L05–L09`）

- **多前置建议**：`T01` + `piano-reading:R01`。
- **核心目标**：攻克成人自学的“离位迷路断崖”——通过扩缩指、落点预瞄移位、穿跨指、C/G/F 大调音阶与三和弦齐落放松，为 `I02`、`PM02` 与 `PC01` 四和弦线扫清全部手指技术障碍。
- **覆盖原知识项**：`U09–U11`、`K13`（扩缩穿跨指法）、`K14`（音阶）、`K15`（双音与三和弦齐落）、`K17`（移位与跳跃）。

### `L05` · 扩指与缩指：走出五指舒适区（约 6 分钟）
- **单课目标**：学会借手掌自然展开（1–2 指扩六度或 2–3 指适度打开）覆盖超过 5 颗键的音域，不强行死扯虎口。
- **教学插图**：`media/finger-extension.svg`（**新增（原创）**：扩指 `C4–A4` 与缩指回收手型对比，标注放松关键点）。
- **练习谱例**：
  - 技能短练 `S05` `scores/wing-stretch.musicxml`（**新增（原创）**《舒展的翅膀》，4/4，`♩=76`，右手在 `C4–A4` 之间柔和扩指与缩指回位，6 小节）。
  - **末尾演奏片段 `P05` `scores/play-spring-song-ext.musicxml`（新增·公版自编）**：门德尔松《春之歌》入门 4 小节扩指片段（4/4，`♩=78`，C 调右手柔和六度展开）。
- **交互块与配置**：`DEMO-T02-05` + `EX-T02-05`（`wait`, R, `combined`）+ `DEMO-T02-P05` + `EX-T02-P05`（`rhythm`, R, `combined`, relaxed）+ `CHK-T02-05`（扩指后立即回松虎口无紧绷自查）。
- **必要步骤**：`["EX-T02-05", "EX-T02-P05", "CHK-T02-05"]`。

### `L06` · 手位平稳移位（C → G / F 手位与落点预瞄）（约 7 分钟）
- **单课目标**：掌握“眼睛先瞄目标键 → 手臂水平轻移 → 放松落键”三步移位法，攻克换位瞬间节奏断档。
- **教学插图**：`media/hand-shift-preview.svg`（**新增（原创）**：C 手位平移到 G 手位／F 手位的手臂带动轨迹与“提前看目标键”示意图）。
- **练习谱例**：
  - 技能短练 `S06` `scores/air-shift.musicxml`（**新增（原创）**《空中换位》，4/4，`♩=76`，无节奏 `wait` 专项练 C→G→F→C 换位前后 3 音 → `0.75×` 慢速连接，6 小节）。
  - **末尾演奏片段 `P06` `scores/play-swan-lake-shift.musicxml`（新增·公版自编）**：柴可夫斯基《天鹅湖》主题入门移位 4 小节片段（4/4，`♩=76`，A 小调／C 调简编，右手优雅移位跨越）。
- **交互块与配置**：`DEMO-T02-06` + `EX-T02-06`（`wait`, R, `combined`）+ `DEMO-T02-P06` + `EX-T02-P06`（`rhythm`, R, `combined`, relaxed, `remediationRef: REM-T02-P06` 0.75×）。
- **必要步骤**：`["EX-T02-06", "EX-T02-P06"]`。

### `L07` · 穿指（1 指下穿）与跨指（3 指上跨）（约 7 分钟）
- **单课目标**：在 3 指弹 `E4` 时大拇指提前轻藏至掌心下方向 `F4` 滑移（不抬肘甩腕），下行时 3 指自然跨过 1 指落到 `E4`，连贯走完一个完整八度。
- **教学插图**：`media/thumb-under-cross.svg`（**新增（原创）**：上行 `1-2-3 → 1(穿)-2-3-4-5` 与下行 `5-4-3-2-1 → 3(跨)-2-1` 动作分解图）。
- **练习谱例**：
  - 技能短练 `S07` `scores/thumb-thread.musicxml`（**新增（原创）**《穿针引线》，4/4，`♩=76`，右手 `C4–C5` 完整上下行与局部 `E4–F4–G4` 穿跨循环，6 小节）。
  - **末尾演奏片段 `P07` `scores/play-joy-to-the-world-scale.musicxml`（新增·公版自编）**：亨德尔《普世欢腾（Joy to the World）》经典下行音阶 4 小节主句（4/4，`♩=82`，天然 `C5→C4` 完整穿跨下行音阶！）。
- **交互块与配置**：`DEMO-T02-07` + `EX-T02-07`（`wait`, R, `combined`）+ `DEMO-T02-P07` + `EX-T02-P07`（`rhythm`, R, `combined`, relaxed, `remediationRef: REM-T02-P07` 0.75×）+ `CHK-T02-07`（穿跨指时手腕平稳不甩肘自查）。
- **必要步骤**：`["EX-T02-07", "EX-T02-P07", "CHK-T02-07"]`。

### `L08` · C / G / F 大调音阶实战（单手 → 慢速双手同向）（约 7 分钟）
- **单课目标**：熟记 C / G 大调标准 `123-12345` 与 F 大调 `1234-1234`（避开大拇指落黑键 `B♭`）规律，把音阶弹得颗粒均匀。
- **教学插图**：`media/scales-c-g-f.svg`（**新增（原创）**：C / G / F 三个常用大调一个八度键位、黑键与左右手指法对照表）。
- **练习谱例**：
  - 技能短练 `S08` `scores/three-scales-tour.musicxml`（**新增（原创）**《三调漫游》，4/4，`♩=76`，C、G、F 大调各一个八度上行下行，6 小节）。
  - **末尾演奏片段 `P08` `scores/play-mozart-k545-excerpt.musicxml`（新增·公版自编）**：莫扎特《C 大调钢琴奏鸣曲 K.545》开篇 4 小节慢速入门片段（4/4，`♩=80`，右手优雅 C 大调音阶流动＋左手简易托底）。
- **交互块与配置**：`DEMO-T02-08` + `EX-T02-08`（`wait`, R, `combined`）+ `DEMO-T02-P08` + `EX-T02-P08`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-T02-P08` 0.75×）。
- **必要步骤**：`["EX-T02-08", "EX-T02-P08"]`。

### `L09` · 双音（三度/五度）与三和弦齐落放松（约 7 分钟）
- **单课目标**：用 `1-3-5` 指同时整齐按下 `C / F / G / Am` 原位三和弦，做到三音发声整齐不拖泥带水，落键瞬间手腕自然卸力放松（直接解锁 `PC01` 流行和弦线！）。
- **教学插图**：`media/triad-drop-relax.svg`（**新增（原创）**：三和弦 `1-3-5` 站立架子与“落键即卸力”手腕微沉弹性图）。
- **练习谱例**：
  - 技能短练 `S09` `scores/steady-triads.musicxml`（**新增（原创）**《稳健和声柱》，4/4，`♩=74`，大谱表分别练左手与右手 `C / F / G / Am` 原位三和弦整齐齐落，8 小节，充分发挥 `wait` 和弦齐按检测）。
  - **末尾演奏片段 `P09` `scores/play-happy-farmer-chords.musicxml`（新增·公版自编）**：舒曼《快乐的农夫》和弦齐落 4 小节入门片段（4/4，`♩=82`，左手稳健旋律＋右手轻快三和弦柱式齐落）。
- **交互块与配置**：`DEMO-T02-09` + `EX-T02-09`（`wait`, both, `combined`, `maxWrongCount: 2`）+ `DEMO-T02-P09` + `EX-T02-P09`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-T02-P09` 0.75×）+ `CHK-T02-09`（三和弦齐落无先后错位、按完手腕不僵硬自查）。
- **必要步骤**：`["EX-T02-09", "EX-T02-P09", "CHK-T02-09"]`。

### `T02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/T02/media/finger-extension.svg` | **新增（原创）** | `L05` |
| SVG | `units/T02/media/hand-shift-preview.svg` | **新增（原创）** | `L06` |
| SVG | `units/T02/media/thumb-under-cross.svg` | **新增（原创）** | `L07` |
| SVG | `units/T02/media/scales-c-g-f.svg` | **新增（原创）** | `L08` |
| SVG | `units/T02/media/triad-drop-relax.svg` | **新增（原创）** | `L09` |
| MusicXML | `units/T02/scores/wing-stretch.musicxml` | **新增（原创）** | `L05`（短练） |
| MusicXML | `units/T02/scores/play-spring-song-ext.musicxml` | **新增（门德尔松《春之歌》4 小节）** | `L05`（末尾演奏） |
| MusicXML | `units/T02/scores/air-shift.musicxml` | **新增（原创）** | `L06`（短练） |
| MusicXML | `units/T02/scores/play-swan-lake-shift.musicxml` | **新增（柴可夫斯基《天鹅湖》4 小节）** | `L06`（末尾演奏） |
| MusicXML | `units/T02/scores/thumb-thread.musicxml` | **新增（原创）** | `L07`（短练） |
| MusicXML | `units/T02/scores/play-joy-to-the-world-scale.musicxml` | **新增（亨德尔《普世欢腾》下行音阶 4 小节）** | `L07`（末尾演奏） |
| MusicXML | `units/T02/scores/three-scales-tour.musicxml` | **新增（原创）** | `L08`（短练） |
| MusicXML | `units/T02/scores/play-mozart-k545-excerpt.musicxml` | **新增（莫扎特《K.545》开篇 4 小节）** | `L08`（末尾演奏） |
| MusicXML | `units/T02/scores/steady-triads.musicxml` | **新增（原创）** | `L09`（短练） |
| MusicXML | `units/T02/scores/play-happy-farmer-chords.musicxml` | **新增（舒曼《快乐的农夫》和弦齐落 4 小节）** | `L09`（末尾演奏） |

---

## 6. `T03` 技巧 · 进阶：转位、琶音、装饰音与踏板支线（5 课：`L10–L14`）

- **多前置建议**：`T02` + `piano-foundations:F02`（已能弹原位三和弦与 C/G/F 音阶）。
- **核心目标**：掌握省力换和弦的**三和弦转位**、如流水般手臂画弧的**短琶音**、适合小手的**七和弦指法**、**古典装饰音**以及**可选延音踏板设备支线**（无踏板亦不阻断通关）。
- **覆盖原知识项**：`U11`、`U14`、`U16`、`K14–K19`（转位、分解琶音、踏板设备支线）。

### `L10` · 三和弦原位、一转与二转（省力指法与就近连接）（约 7 分钟）
- **单课目标**：认识同一和弦把最低音搬到上方形成的第一转位与第二转位，体验“保留共同音、手掌原地不动只移 1–2 根手指”的丝滑连接。
- **教学插图**：`media/triad-inversions.svg`（**新增（原创）**：C 大三和弦原位 `C-E-G`、一转 `E-G-C`、二转 `G-C-E` 键位与左右手标准指法对照）。
- **练习谱例**：
  - 技能短练 `S10` `scores/close-inversions.musicxml`（**新增（原创）**《就近换和弦》，4/4，`♩=74`，左手 `C(原位) → F(二转 C-F-A) → G(一转 B-D-G) → C(原位)` 平滑连接，4 小节，`wait` 严检齐按）。
  - **末尾演奏片段 `P10` `scores/play-bach-bwv846-block.musicxml`（新增·公版自编）**：巴赫《C 大调前奏曲 BWV 846》柱式和声骨架 4 小节片段（4/4，`♩=74`，感受教科书级就近转位声部进行）。
- **交互块与配置**：`DEMO-T03-10` + `EX-T03-10`（`wait`, L, `combined`）+ `DEMO-T03-P10` + `EX-T03-P10`（`rhythm + duration`, both, `combined`, relaxed）。
- **必要步骤**：`["EX-T03-10", "EX-T03-P10"]`。

### `L11` · 分解和弦与跨八度短琶音（手臂画弧放松法）（约 7 分钟）
- **单课目标**：学会用前臂与手腕画一道柔和圆弧带动 `1-3-5-8` 短琶音流动，杜绝手指硬撑拉扯。
- **教学插图**：`media/arpeggio-wrist-arc.svg`（**新增（原创）**：短琶音“手腕画小圆弧”手臂重心转移轨迹图）。
- **练习谱例**：
  - 技能短练 `S11` `scores/flowing-arpeggio.musicxml`（**新增（原创）**《流水琶音》，4/4，`♩=76`，C / Am / F / G 四个和弦上下行短琶音，6 小节，`REM-T03-11` 0.75× 补练）。
  - **末尾演奏片段 `P11` `scores/play-bach-bwv846-arp.musicxml`（新增·公版自编）**：巴赫《C 大调前奏曲 BWV 846》原味分解琶音织体 4 小节入门片段（4/4，`♩=76`，双手流畅接力）。
- **交互块与配置**：`DEMO-T03-11` + `EX-T03-11`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-T03-11`）+ `DEMO-T03-P11` + `EX-T03-P11`（`rhythm`, both, `combined`, relaxed）+ `CHK-T03-11`（弹琶音时手腕随音高自然画弧不僵硬自查）。
- **必要步骤**：`["EX-T03-11", "EX-T03-P11", "CHK-T03-11"]`。

### `L12` · 常用七和弦（`G7 / Cmaj7 / Am7 / Dm7`）与小手省五音指法（约 7 分钟）
- **单课目标**：掌握流行与轻爵士最常用的四个七和弦指法；同步教授**小手友好“省五音三指弹法”**（如 `G7` 弹 `G-B-F`），61 键轻松无痛驾驭。
- **教学插图**：`media/seventh-chords-fingering.svg`（**新增（原创）**：四音完整指法 vs 省五音三指法对照键位图）。
- **练习谱例**：
  - 技能短练 `S12` `scores/velvet-sevenths.musicxml`（**新增（原创）**《柔和爵士色》，4/4，`♩=74`，`Dm7 → G7 → Cmaj7 → Am7` 循环过渡，4 小节）。
  - **末尾演奏片段 `P12` `scores/play-gymnopedie-7th.musicxml`（新增·公版自编）**：萨蒂《吉诺佩蒂第 1 号（Gymnopédie No.1）》C 调大七和弦氛围 4 小节片段（3/4，`♩=72`，空灵梦幻）。
- **交互块与配置**：`DEMO-T03-12` + `EX-T03-12`（`wait`, both, `combined`）+ `DEMO-T03-P12` + `EX-T03-P12`（`rhythm + duration`, both, `combined`, relaxed）。
- **必要步骤**：`["EX-T03-12", "EX-T03-P12"]`。

### `L13` · 古典装饰音入门（短倚音与波音）（约 6 分钟）
- **单课目标**：认识乐谱上的小音符（短倚音）与小波浪线（上波音），用放松的指尖轻掠装饰主音，不破坏大拍稳定。
- **教学插图**：`media/ornaments-grace-mordent.svg`（**新增（原创）**：短倚音与上波音记号写法及实际时值拆解示意）。
- **练习谱例**：
  - 技能短练 `S13` `scores/pearl-ornaments.musicxml`（**新增（原创）**《琴键上的珍珠》，4/4，`♩=78`，右手轻巧短倚音与波音短句，4 小节）。
  - **末尾演奏片段 `P13` `scores/play-boccherini-minuet.musicxml`（新增·公版自编）**：博凯里尼《小步舞曲》带典雅装饰音 4 小节入门片段（3/4，`♩=82`，C 调简编）。
- **交互块与配置**：`DEMO-T03-13` + `EX-T03-13`（`rhythm`, R, `combined`, relaxed）+ `DEMO-T03-P13` + `EX-T03-P13`（`rhythm`, both, `combined`, relaxed）。
- **必要步骤**：`["EX-T03-13", "EX-T03-P13"]`。

### `L14` · 延音踏板入门（设备支线：直踏板 → 音后切分换踏板）（约 7 分钟）
- **单课目标**：有延音踏板时掌握最核心的**“音后切分踏板（手落 → 脚立刻抬放洗净旧和声 → 瞬间踩下接住新和声）”**；**无踏板设备可用手连奏 + `practice.duration` 正常完成，不阻断 `T03` 毕业**！
- **教学插图**：`media/sustain-pedal-sync.svg`（**新增（原创）**：手键动作 vs 右脚踩放的错位时间轴图示，标明“先听后换、声音不混浊”）。
- **练习谱例**：
  - 技能短练 `S14` `scores/cloud-resonance.musicxml`（**新增（原创）**《云端回响》，4/4，`♩=68`，`C – Am – F – G` 慢速长和声，每小节清晰换一次踏板／手连奏，4 小节）。
  - **末尾完整演奏 `P14` `scores/play-chopin-nocturne-op9-2.musicxml`（新增·公版自编）**：肖邦《夜曲 Op.9 No.2》C 调极简入门 8 小节抒情片段（3/4，`♩=68`，大谱表，有踏板练清晰音后换踏板，无踏板练双手柔和长音歌唱）。
- **交互块与配置**：`DEMO-T03-14` + `EX-T03-14`（`rhythm + duration`, both, `combined`, relaxed）+ `DEMO-T03-P14` + `EX-T03-P14`（`rhythm + duration + dynamics`, both, `combined`, relaxed, `remediationRef: REM-T03-P14` 0.75×）+ `CHK-T03-14`（设备支线自查：有踏板时换和弦处是否听起来干净不浑浊？无踏板时手连奏是否饱满连贯？）。
- **必要步骤**：`["EX-T03-14", "EX-T03-P14", "CHK-T03-14"]`。

### `T03` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/T03/media/triad-inversions.svg` | **新增（原创）** | `L10` |
| SVG | `units/T03/media/arpeggio-wrist-arc.svg` | **新增（原创）** | `L11` |
| SVG | `units/T03/media/seventh-chords-fingering.svg` | **新增（原创）** | `L12` |
| SVG | `units/T03/media/ornaments-grace-mordent.svg` | **新增（原创）** | `L13` |
| SVG | `units/T03/media/sustain-pedal-sync.svg` | **新增（原创）** | `L14` |
| MusicXML | `units/T03/scores/close-inversions.musicxml` | **新增（原创）** | `L10`（短练） |
| MusicXML | `units/T03/scores/play-bach-bwv846-block.musicxml` | **新增（巴赫《BWV 846》柱式骨架 4 小节）** | `L10`（末尾演奏） |
| MusicXML | `units/T03/scores/flowing-arpeggio.musicxml` | **新增（原创）** | `L11`（短练） |
| MusicXML | `units/T03/scores/play-bach-bwv846-arp.musicxml` | **新增（巴赫《BWV 846》分解织体 4 小节）** | `L11`（末尾演奏） |
| MusicXML | `units/T03/scores/velvet-sevenths.musicxml` | **新增（原创）** | `L12`（短练） |
| MusicXML | `units/T03/scores/play-gymnopedie-7th.musicxml` | **新增（萨蒂《吉诺佩蒂 No.1》4 小节）** | `L12`（末尾演奏） |
| MusicXML | `units/T03/scores/pearl-ornaments.musicxml` | **新增（原创）** | `L13`（短练） |
| MusicXML | `units/T03/scores/play-boccherini-minuet.musicxml` | **新增（博凯里尼《小步舞曲》装饰音 4 小节）** | `L13`（末尾演奏） |
| MusicXML | `units/T03/scores/cloud-resonance.musicxml` | **新增（原创）** | `L14`（短练） |
| MusicXML | `units/T03/scores/play-chopin-nocturne-op9-2.musicxml` | **新增（肖邦《夜曲 Op.9 No.2》简编 8 小节）** | `L14`（完整演奏） |

---

## 7. 全包制作与验收标准
- 覆盖 `T01 + T02 + T03` 共 **3 单元 14 课**，涵盖单手五指、力度、连断奏、移位、音阶、转位、琶音、七和弦、装饰音与踏板支线；通过 `course:validate`、`course:pack` 与 Playwright 全 14 课验收。

---

## 8. `v2.0.0` 五阶讲练穿插重构蓝图（范式 A · 原子机能三阶渐进＋双轨穿插 · 6–9 练/课 · Batch V2-2）

依据 [v2 课程设计标准（v2.0.0）](v2-course-design-standard.md)，本包是最典型的“**物理手指动作 → 音乐小练习曲 → 名曲应用**”课程，采用 **范式 A「Faber 三阶渐进式」**，并对双动作课（`T01-L04` 连奏/断奏、`T02-L05` 扩指/缩指、`T02-L07` 穿指/跨指、`T03-L13` 短倚音/波音）使用**螺旋双轨穿插**（`讲A → 练A → 讲B → 练B → 融合`）。全包 100% 保留 `v1.0.0` 既有 `S01–S14` / `P01–P14` / `EX-T*` / `REM-T*` / `CHK-T*` ID。

### 8.1 课内讲练穿插节奏（单课 15–30 分钟）
1. `## 阶段 1 · 原子动作热身（2–4 小节）`（短讲物理发力与手腕放松＋SVG → `W1/W2` 原子机能微练，推荐可选）
2. `## 阶段 2 · 反向 / 变式 / 分手强化`（短讲另一方向或另一只手的衔接细节 → `D1/D2` 4 小节强化练习）
3. `## 阶段 3 · 技巧融合小练习曲`（短讲把动作放进乐句呼吸 → `DEMO` ＋ 既有 `Sxx` 小练习曲 `wait → rhythm`）
4. `## 阶段 4 · 课末经典名曲落地`（短讲名曲中的技巧落点 → `DEMO` ＋ 分手/慢速 `PW` ＋ 既有 `Pxx` 名曲验收 ＋ `REM` ＋ `CHK`）
5. `## 阶段 5 · 流畅提速挑战（推荐可选）`（`C1` `1.0×` 原速或强弱/颗粒精细挑战）

### 8.2 全 14 课 `v2.0.0` 逐课 6–9 练设计总表（`★` = `requiredSteps` 必做；`○` = 推荐可选）

| 课次 | 练习数 | ① 原子动作热身（`○` 可选） | ② 变式 / 双轨强化 | ③ 融合练习曲（保留 `Sxx`） | ④ 课末名曲（保留 `Pxx`） | ⑤ 挑战（`○` 可选） |
|---|---:|---|---|---|---|---|
| **T01-L01** 右手五指独立 | 6 | `W1` 4小节1-2-3-4-5顺指上行(`R`,wait)<br>`W2` 4小节4/5指独立轻提(`R`,wait) | `D1` `★` 4小节同音轻巧回弹(`R`,rhythm) | `EX-T01-01` `★` `S01` 《五指漫步》(`R`,wait)<br>`S2` `★` `S01` 匀速跟拍(`R`,rhythm) | `EX-T01-P01` `★` 《铃儿响叮当》(`R`,rhythm) + `CHK-T01-01` | — |
| **T01-L02** 左手五指站立 | 6 | `W1` 4小节左手5-4-3-2-1顺指(`L`,wait)<br>`W2` 4小节左手4/5指立指支撑(`L`,wait) | `D1` `★` 4小节左手1指收敛防闷重(`L`,rhythm) | `EX-T01-03` `★` `S02` 《左手稳步走》(`L`,wait)<br>`S2` `★` `S02` 左手稳拍(`L`,rhythm) | `EX-T01-P02` `★` 《欢乐颂》左手(`L`,rhythm) + `CHK-T01-02` | — |
| **T01-L03** p / mf / f 力度 | 7 | `W1` 4小节单音`p`轻抚落键(`R`,wait)<br>`W2` 4小节`p→f`两档反差对比(`R`,wait+dyn) | `D1` `★` 4小节三档阶梯跟拍(`R`,rhythm+dyn) | `EX-T01-05` `★` `S03` 《力度阶梯》(`R`,wait+dyn)<br>`S2` `★` `S03` 稳拍阶梯(`R`,rhythm+dyn) | `PW` `★` `P03` 摇篮曲慢速(`R`,wait+dyn)<br>`EX-T01-P03` `★` 勃拉姆斯《摇篮曲》8小节(`R`,rhythm+dyn+`REM`) | — |
| **T01-L04** 连奏 vs 断奏（双轨） | 7 | `W1` 4小节纯连奏重心交接(`R`,rhythm) | `D1` `★` 4小节纯断奏手腕轻弹(`R`,rhythm)<br>`D2` `★` 4小节同音型连断切换(`R`,rhythm) | `S1` `★` `S04` 慢速分辨(`R`,wait)<br>`EX-T01-07` `★` `S04` 《水流与雨滴》(`R`,rhythm) | `EX-T01-P04` `★` 《划小船》(`R`,rhythm) + `CHK-T01-04` | `C1` `P04` `1.0×` 俏皮原速挑战 |
| **T02-L05** 扩指与缩指（双轨） | 7 | `W1` 4小节1–2指扩指微练(`R`,wait)<br>`W2` 4小节5指外伸六度缩回(`R`,wait) | `D1` `★` 4小节缩指换位微练(`R`,wait)<br>`D2` `★` 4小节扩缩交替稳拍(`R`,rhythm) | `EX-T02-05` `★` `S05` 《展翅延伸》(`R`,wait) | `PW` `★` `P05` 《春之歌》慢速(`R`,wait)<br>`EX-T02-P05` `★` 门德尔松《春之歌》(`R`,rhythm) + `CHK-T02-05` | — |
| **T02-L06** 手位平稳移位 | 7 | `W1` 4小节C→G手位落点预瞄(`R`,wait)<br>`W2` 4小节G→F→C三手位空降(`R`,wait) | `D1` `★` 4小节移位前后3音稳拍(`R`,rhythm) | `EX-T02-06` `★` `S06` 《空中换位》(`R`,wait)<br>`S2` `★` `S06` 匀速移位(`R`,rhythm) | `PW` `★` `P06` 《天鹅湖》慢速(`R`,wait)<br>`EX-T02-P06` `★` 柴可夫斯基《天鹅湖》(`R`,rhythm+`REM`) | — |
| **T02-L07** 穿指与跨指（双轨） | 8 | `W1` 4小节`E4(3)→F4(1)`反复下穿(`R`,wait)<br>`W2` 4小节`F4(1)→E4(3)`反复上跨(`R`,wait) | `D1` `★` 4小节C大调上行穿指(`R`,rhythm)<br>`D2` `★` 4小节C大调下行跨指(`R`,rhythm) | `EX-T02-07` `★` `S07` 《穿针引线》(`R`,wait)<br>`S2` `★` `S07` 匀速流动(`R`,rhythm) | `EX-T02-P07` `★` 亨德尔《普世欢腾》(`R`,rhythm+`REM`) + `CHK-T02-07` | `C1` `P07` `1.0×` 明亮流畅挑战 |
| **T02-L08** C/G/F 大调音阶 | 8 | `W1` 4小节G大调`123-12345`(`R`,wait)<br>`W2` 4小节F大调`1234-1234`(`R`,wait) | `D1` `★` 4小节左手C大调音阶(`L`,wait)<br>`D2` `★` `P08` 左手低音伴奏稳拍(`L`,rhythm) | `EX-T02-08` `★` `S08` 《三调巡游》(`R`,wait) | `PW` `★` `P08` 莫扎特慢合(`both`,wait)<br>`EX-T02-P08` `★` 莫扎特《K.545》(`both`,rhythm+`REM`) | `C1` `S08` 三调连弹 `rhythm` 提速挑战 |
| **T02-L09** 双音与三和弦齐落 | 7 | `W1` 4小节三度双音齐落(`R`,wait)<br>`W2` 4小节左手C/F/G三和弦齐按(`L`,wait) | `D1` `★` 4小节双手柱式和弦稳拍(`both`,rhythm) | `EX-T02-09` `★` `S09` 《稳健柱式》(`both`,wait) | `PW` `★` `P09` 《快乐的农夫》左手(`L`,rhythm)<br>`EX-T02-P09` `★` 舒曼《快乐的农夫》(`both`,rhythm+`REM`) + `CHK-T02-09` | `C1` `P09` `1.0×` 欢快齐落挑战 |
| **T03-L10** 三和弦转位 | 7 | `W1` 4小节C原位↔一转↔二转(`L`,wait)<br>`W2` 4小节C→F/C保留共同音(`L`,wait) | `EX-T03-10` `★` `S10` 《就近换和弦》(`L`,wait)<br>`D1` `★` `S10` 左手稳拍转位(`L`,rhythm) | `D2` `★` `P10` 右手柱式转位(`R`,wait)<br>`PW` `★` `P10` 巴赫慢合(`both`,wait) | `EX-T03-P10` `★` 巴赫《BWV 846》柱式(`both`,rhythm+dur) | — |
| **T03-L11** 分解与跨八度短琶音 | 8 | `W1` 4小节C和弦`1-2-3-5`画弧(`R`,wait)<br>`W2` 4小节左手`C3-G3-C4`画弧(`L`,wait) | `D1` `★` `S11` 右手短琶音(`R`,rhythm)<br>`D2` `★` `P11` 双手接力慢速(`both`,wait) | `S1` `★` `S11` 双手慢速(`both`,wait)<br>`EX-T03-11` `★` `S11` 《流水琶音》(`both`,rhythm+`REM`) | `EX-T03-P11` `★` 巴赫《BWV 846》原味分解(`both`,rhythm) + `CHK-T03-11` | `C1` `P11` `1.0×` 晶莹流水挑战 |
| **T03-L12** 常用七和弦 | 7 | `W1` 4小节`Cmaj7/Am7`省五音(`L`,wait)<br>`W2` 4小节`Dm7/G7`省五音(`L`,wait) | `D1` `★` `S12` 左手七和弦稳拍(`L`,rhythm)<br>`D2` `★` `P12` 左手钟摆预热(`L`,rhythm+dur) | `EX-T03-12` `★` `S12` 《柔和爵士色》(`both`,wait) | `PW` `★` `P12` 萨蒂慢合(`both`,wait)<br>`EX-T03-P12` `★` 萨蒂《吉诺佩蒂 No.1》(`both`,rhythm+dur) | — |
| **T03-L13** 古典装饰音（双轨） | 7 | `W1` 4小节短倚音轻掠落主音(`R`,wait)<br>`W2` 4小节上波音三音回弹(`R`,wait) | `D1` `★` `S13` 慢速展开定位(`R`,wait)<br>`D2` `★` `P13` 左手舞曲伴奏(`L`,rhythm) | `EX-T03-13` `★` `S13` 《琴键上的珍珠》(`R`,rhythm) | `PW` `★` `P13` 博凯里尼慢合(`both`,wait)<br>`EX-T03-P13` `★` 博凯里尼《小步舞曲》(`both`,rhythm) | — |
| **T03-L14** 延音踏板与毕业 | 8 | `W1` 4小节单和弦切分抬踩(`both`,rhythm+dur) | `D1` `○` `S14` 左手和声连接(`L`,rhythm+dur)<br>`D2` `★` `P14` 肖邦左手夜曲伴奏(`L`,rhythm)<br>`D3` `★` `P14` 肖邦右手抒情旋律(`R`,rhythm+dur+dyn) | `EX-T03-14` `★` `S14` 《云端回响》(`both`,rhythm+dur) | `PW` `★` `P14` 肖邦慢合(`both`,wait)<br>`EX-T03-P14` `★` 肖邦《夜曲 Op.9 No.2》(`both`,rhythm+dur+dyn+`REM`) + `CHK-T03-14` | `C1` `P14` `1.0×` 夜曲毕业精演挑战 |

- **已交付实测资产（Batch V2-2 · `v2.0.0`）**：全包 3 单元 14 课合计 **100 个正文练习**（均 7.1 练/课：67 项必做 ＋ 33 项推荐可选）＋ **7 项隐藏 `0.75×` 补练 `REM`**，14 张 SVG、**66 份 MusicXML**（保留全部 28 份 `S01–S14 / P01–P14` ＋ 新增 38 份 4 小节原子动作微练谱），100% 保留 `v1.0.0` 既有 ID。
