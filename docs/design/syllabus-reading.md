# `piano-reading` 子大纲细化规格（`R01` 入门 ＋ `R02` 基础 ＋ `R03` 进阶 · 完整版）

更新：2026-12-03｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-reading/`（`v1.0.0` 已交付；**已补齐 `v2.0.0` 五阶讲练穿插蓝图，对应重构批次 Batch V2-4**）

---

## 1. 板块定位与边界分析

**`R01` 识谱 · 入门** 是零基础摆脱“背口诀数线”与“瀑布流依赖”的核心识谱启蒙单元，采用 Faber Adult 推崇的 **「参考音（Landmark Notes）＋ 相对音程形状（级进/三度跳进）」** 双锚点读谱法。

### 1.1 教学目标与职责边界

| 维度 | `R01` 要解决的问题（做什么） | 明确留给其他板块（不做什么） |
|---|---|---|
| **高音谱表** | 记住下加一线 `C4` 与高音谱号第二线 `G4` 两个黄金参考音；分清线间交替（级进）与线→线／间→间（三度跳进），流畅直读 `C4–G4` | 不占用经典完整名曲（《欢乐颂》等留给 `PM01`） |
| **低音谱表** | 记住低音谱号两点夹住的第 4 线 `F3` 与第 2 间 `C3`，建立左手 `C3–G3` 直读能力 | 不练左手五指技术与力度控制（留给 `T01`） |
| **大谱表视觉** | 认识左侧大括号连接的上下两行谱表，做到眼睛在高低音两行快速扫视定位对称参考音 | 不练连续节奏换手接力与双手同时合奏（留给 `I01`） |
| **视图脱拐** | **全单元核心练习强制默认 `layout: "sheet"`（纯五线谱）**，确保读谱能力真实落地 | 音域加线与调号升降号留给 `R02`；视奏预读留给 `R03` |

### 1.2 对应原总大纲知识项与前置关系
- **前置建议**：`piano-foundations:F01`（认识 7 个白键与 1–5 指编号）。
- **下游解锁**：与 `B01`、`T01` 共同作为 **`I01` 结合·初级** 的多前置，并与 `I01` 共同作为 **`PM01` 旋律 1** 的前置；与 `F01` 共同解锁 **`F02` 通识·基础**。
- **覆盖原知识项**：`U02`、`U05`、`K05`（五线谱入门）、`K06`（音高与记谱基础）。

---

## 2. 课程包工程结构（`courses/piano-reading/`）

```text
courses/piano-reading/
  course.json           # formatVersion: 1, courseId: "piano-reading", track: "reading"
  SOURCES.md
  units/
    R01/                # 本细化规格覆盖范围（4 课）
      unit.json
      L01.md ~ L04.md
      media/*.svg       # 4 张 SVG（全部复用 piano-starter）
      scores/*.musicxml # 8 份 MusicXML（复用 3 份 + 新增 5 份：含 4 首末尾纯谱面演奏片段）
    R02/                # 识谱·基础（5 课，全 sheet，已细化）
      unit.json
      L05.md ~ L09.md
      media/*.svg       # 5 张新增 SVG
      scores/*.musicxml # 10 份新增 MusicXML（5 份短练 + 5 份末尾纯谱面演奏片段）
    R03/                # 识谱·进阶（4 课，全 sheet，已细化）
      unit.json
      L10.md ~ L13.md
      media/*.svg       # 3 张新增 SVG
      scores/*.musicxml # 8 份新增 MusicXML（4 份短练 + 4 份末尾视奏演奏曲）
```

---

## 3. `R01` 逐课细化规格（4 节微课）

### `L01` · 高音谱号与参考音 `C4 / E4 / G4`（约 5 分钟）

- **单课目标**：用下加一线 `C4` 与高音谱号螺旋圈住的第 2 线 `G4` 两个参考音，夹出第 1 线 `E4`，不靠背口诀直接看纯五线谱弹出三音定位。
- **教学插图**：`media/treble-landmarks.svg`（**复用 `piano-starter/U02`**）。
- **练习谱例**：
  - 技能短练 `S01` `scores/treble-landmarks.musicxml`（**复用 `piano-starter/U02`**，原创《参考音定位》，4/4，`♩=76`，C4/E4/G4，4 小节，11 音符）。
  - **末尾演奏片段 `P01` `scores/play-bugle-call.musicxml`（新增·公版三音号角改编）**：《号角晨曲》4 小节经典三音片段（4/4，`♩=82`，严格只用 `C4 / E4 / G4` 三个参考音，让纯看五线谱第 1 课就弹出昂扬乐句）。
- **交互块与配置**：
  - `DEMO-R01-01`：`demo.synth`，`score: S01`，`speed: 0.85`
  - `EX-R01-01`：`practice.wait`，`score: S01`，`hand: "R"`，`speed: 0.85`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 1 }`
  - `DEMO-R01-P01`：`demo.synth`，`score: P01`，`speed: 0.85`
  - `EX-R01-P01`（末尾纯谱面演奏）：`practice.rhythm`，`score: P01`，`hand: "R"`，`speed: 0.85`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-R01-01`：`self-check` ——「参考音直觉自查：看到下加一线、第 1 线、第 2 线时，是否能一眼定位 `C4/E4/G4`，而没有逐线默背口诀？」
- **必要步骤**：`["EX-R01-01", "EX-R01-P01", "CHK-R01-01"]`。

---

### `L02` · 线间交替（级进）与三度跳进（`C4–G4`）（约 6 分钟）

- **单课目标**：不把每个音符单独翻译成字母，而是看相邻音符的“线→间（相邻白键）”与“线→线／间→间（跨一颗白键）”相对位置，流畅直读 `C4–G4` 五音。
- **教学插图**：`media/steps-vs-skips.svg`（**复用 `piano-starter/U02`**）。
- **练习谱例**：
  - 技能短练 `S02` `scores/steps-skips.musicxml`（**复用 `piano-starter/U02`**，原创《台阶与小跳》，4/4，`♩=80`，C4–G4，8 小节，24 音符）。
  - **末尾演奏片段 `P02` `scores/play-ode-rh-excerpt.musicxml`（新增·公版截取）**：贝多芬《欢乐颂》右手主句 4 小节截取版（4/4，`♩=84`，纯 `C4–G4` 级进读谱实战，既带来瞬间认出名曲的惊喜，又不抢 `PM01` 完整 8 小节双手版的风头）。
- **交互块与配置**：
  - `DEMO-R01-02`：`demo.synth`，`score: S02`，`speed: 0.85`
  - `EX-R01-02`：`practice.wait`，`score: S02`，`hand: "R"`，`speed: 0.85`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-R01-P02`：`demo.synth`，`score: P02`，`speed: 0.9`
  - `EX-R01-P02`（末尾纯谱面演奏）：`practice.rhythm`，`score: P02`，`hand: "R"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
- **必要步骤**：`["EX-R01-02", "EX-R01-P02"]`。

---

### `L03` · 低音谱号与参考音 `F3 / C3`（左手 `C3–G3`）（约 6 分钟）

- **单课目标**：打破对低音谱号的畏惧——用低音谱号两点夹住的第 4 线 `F3` 与第 2 间 `C3` 锚定左手 C 手位，纯五线谱完成左手 `C3–G3` 读谱。
- **教学插图**：`media/bass-landmarks.svg`（**复用 `piano-starter/U05`**）。
- **练习谱例**：
  - 技能短练 `S03` `scores/bass-walk.musicxml`（**复用 `piano-starter/U05`**，原创《低音漫步》，标准 2 行大谱表高音全休止确保 `hand: "L"`，4/4，`♩=76`，C3–G3，8 小节）。
  - **末尾演奏片段 `P03` `scores/play-aura-lee-lh.musicxml`（新增·公版自编）**：传统民谣《温柔的爱（Aura Lee）》左手低音旋律 4 小节片段（4/4，`♩=76`，大谱表高音全休止、低音左手 `C3–G3` 温暖大提琴般旋律）。
- **交互块与配置**：
  - `DEMO-R01-03`：`demo.synth`，`score: S03`，`speed: 0.85`
  - `EX-R01-04`：`practice.wait`，`score: S03`，`hand: "L"`，`speed: 0.85`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-R01-P03`：`demo.synth`，`score: P03`，`speed: 0.85`
  - `EX-R01-P03`（末尾纯谱面演奏）：`practice.rhythm`，`score: P03`，`hand: "L"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
- **必要步骤**：`["EX-R01-04", "EX-R01-P03"]`。

---

### `L04` · 大谱表结构与跨行参考音定位（约 6 分钟）

- **单课目标**：建立钢琴大谱表“上行右手、下行左手、中央 C 居中桥梁”的全局视觉，训练眼睛在上下两行之间快速扫描定位参考音与级进短句（为 `I01` 双手合奏扫清看谱障碍）。
- **教学插图**：`media/grand-staff.svg`（**复用 `piano-starter/U05`**）。
- **练习谱例**：
  - 技能短练 `S04` `scores/grand-staff-sight.musicxml`（**新增（原创）**《大谱表对称锚点》，4/4，`♩=76`，标准 2 行大谱表，8 小节，交替出现单手短锚点）：
    - M1（LH）：`C3(h) G3(h)`｜M2（RH）：`C4(h) G4(h)`
    - M3（LH）：`F3(h) C3(h)`｜M4（RH）：`E4(h) C4(h)`
    - M5（LH）：`C3(q) D3(q) E3(h)`｜M6（RH）：`C4(q) D4(q) E4(h)`
    - M7（LH）：`G3(q) F3(q) E3(q) D3(q)`｜M8（RH）：`E4(h) C4(h)`
  - **末尾演奏片段 `P04` `scores/play-volga-excerpt.musicxml`（新增·公版自编）**：俄国民谣《伏尔加船夫曲》大谱表交替 4 小节片段（4/4，`♩=76`，C 调简编，左手低沉问句与右手明亮应答交替，纯谱面扫行验收）。
- **交互块与配置**：
  - `DEMO-R01-04`：`demo.synth`，`score: S04`，`speed: 0.85`
  - `EX-R01-06`：`practice.wait`，`score: S04`，`hand: "both"`，`speed: 0.85`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-R01-P04`：`demo.synth`，`score: P04`，`speed: 0.85`
  - `EX-R01-P04`（末尾纯谱面演奏）：`practice.rhythm`，`score: P04`，`hand: "both"`，`speed: 0.85`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`，`remediationRef: "REM-R01-P04"`
  - `REM-R01-P04`：`practice.rhythm`，`score: P04`，`hand: "both"`，`speed: 0.75`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-R01-04`：`self-check` ——「视线提前预读自查：上一小节快结束时，眼睛是否提前半拍看向另一行谱表的第一个音？」
- **必要步骤**：`["EX-R01-06", "EX-R01-P04", "CHK-R01-04"]`。

---

## 4. `R01` 素材复用与新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/R01/media/treble-landmarks.svg` | 复用 `courses/piano-starter/units/U02/media/treble-landmarks.svg` | `L01` |
| SVG | `units/R01/media/steps-vs-skips.svg` | 复用 `courses/piano-starter/units/U02/media/steps-vs-skips.svg` | `L02` |
| SVG | `units/R01/media/bass-landmarks.svg` | 复用 `courses/piano-starter/units/U05/media/bass-landmarks.svg` | `L03` |
| SVG | `units/R01/media/grand-staff.svg` | 复用 `courses/piano-starter/units/U05/media/grand-staff.svg` | `L04` |
| MusicXML | `units/R01/scores/treble-landmarks.musicxml` | 复用 `courses/piano-starter/units/U02/scores/treble-landmarks.musicxml` | `L01`（短练） |
| MusicXML | `units/R01/scores/play-bugle-call.musicxml` | **新增（公版三音号角 4 小节）** | `L01`（末尾演奏） |
| MusicXML | `units/R01/scores/steps-skips.musicxml` | 复用 `courses/piano-starter/units/U02/scores/steps-skips.musicxml` | `L02`（短练） |
| MusicXML | `units/R01/scores/play-ode-rh-excerpt.musicxml` | **新增（贝多芬《欢乐颂》右手 4 小节截取）** | `L02`（末尾演奏） |
| MusicXML | `units/R01/scores/bass-walk.musicxml` | 复用 `courses/piano-starter/units/U05/scores/bass-walk.musicxml` | `L03`（短练） |
| MusicXML | `units/R01/scores/play-aura-lee-lh.musicxml` | **新增（公版《温柔的爱》左手 4 小节）** | `L03`（末尾演奏） |
| MusicXML | `units/R01/scores/grand-staff-sight.musicxml` | **新增（原创）** | `L04`（短练） |
| MusicXML | `units/R01/scores/play-volga-excerpt.musicxml` | **新增（公版《伏尔加船夫曲》交替 4 小节）** | `L04`（末尾演奏） |

> 4 张 SVG 全部复用；8 份 MusicXML 中复用 3 份、新增 5 份（含 4 课纯五线谱名曲／民谣片段收尾）。

---

## 5. `R02` 识谱 · 基础：音域扩展、音程与调号（5 课：`L05–L09`，全 `sheet` 纯五线谱）

- **多前置建议**：`R01` + `piano-foundations:F02`（理解全半音与大调调号逻辑）。
- **核心策略**：**全单元练习坚持 `layout: "sheet"`（纯五线谱脱拐）**，让眼睛学会读加线、认四五八度形状、自动遵守临时升降号与 G/F 调号，以及读懂跳房子路线图。
- **覆盖原知识项**：`U09–U10`、`K05–K06`（加线与升降调号）、`K09`（反复跳房子与表情术语）。

### `L05` · 高音与低音加线扩展（`G2–C6`）（约 6 分钟）
- **单课目标**：用对称参考音法记住高音第 3 间 `C5`、上加二线 `C6` 及低音第 1 线 `G2`，无需逐条数加线即可在宽音域定位。
- **教学插图**：`media/ledger-lines-guide.svg`（**新增（原创）**：大谱表对称参考音 `G2 / C3 / F3 / C4 / G4 / C5 / C6` 全景锚点图）。
- **练习谱例**：
  - 技能短练 `S05` `scores/ledger-cruise.musicxml`（**新增（原创）**《高低巡航》，4/4，`♩=76`，大谱表 `G2–C6` 参考音单音交替扫描，6 小节）。
  - **末尾演奏片段 `P05` `scores/play-bluebells-scotland.musicxml`（新增·公版自编）**：苏格兰民谣《苏格兰的蓝铃花》高音扩展 4 小节片段（4/4，`♩=82`，右手延伸至 `C5`，纯 `sheet`）。
- **交互块与配置**：`DEMO-R02-05` + `EX-R02-05`（`wait`, both, `sheet`）+ `DEMO-R02-P05` + `EX-R02-P05`（`rhythm`, R, `sheet`, relaxed）。
- **必要步骤**：`["EX-R02-05", "EX-R02-P05"]`。

### `L06` · 四度、五度与八度音程形状直觉（约 6 分钟）
- **单课目标**：掌握“奇数音程（三/五度）同在线或同在间，偶数音程（二/四/八度）一线一间”的几何形状法则，大幅提升扫谱速度。
- **教学插图**：`media/intervals-4th-5th-8ve.svg`（**新增（原创）**：二/三/四/五/八度在五线谱上的视觉跨度与键盘指距对照图）。
- **练习谱例**：
  - 技能短练 `S06` `scores/wide-leaps-sight.musicxml`（**新增（原创）**《宽步跳跃》，4/4，`♩=78`，右手练清纯四度 `C4–F4`、纯五度 `C4–G4` 与高八度 `C4–C5` 认形，6 小节）。
  - **末尾演奏片段 `P06` `scores/play-bridal-chorus-4th.musicxml`（新增·公版自编）**：瓦格纳《婚礼进行曲》开篇纯四度 4 小节主句（4/4，`♩=80`，C 调右手，经典 `G4→C5` 纯四度开场，`sheet`）。
- **交互块与配置**：`DEMO-R02-06` + `EX-R02-06`（`wait`, R, `sheet`）+ `DEMO-R02-P06` + `EX-R02-P06`（`rhythm`, R, `sheet`, relaxed）+ `CHK-R02-06`（看形状而非逐音数名自查）。
- **必要步骤**：`["EX-R02-06", "EX-R02-P06", "CHK-R02-06"]`。

### `L07` · 临时升降还原号（`♯ / ♭ / ♮`）与小节内生效规则（约 6 分钟）
- **单课目标**：读懂临时记号“写在音符左侧、同一小节同音高持续有效、跨过小节线自动失效、还原号 `♮` 立即取消”四大规则。
- **教学插图**：`media/accidentals-rules.svg`（**新增（原创）**：临时 `♯ / ♭ / ♮` 生效范围与小节线截断示意图）。
- **练习谱例**：
  - 技能短练 `S07` `scores/accidental-glint.musicxml`（**新增（原创）**《黑键微光》，4/4，`♩=76`，含 `F♯4` 同小节延续与 `F♮4` 还原对比，6 小节）。
  - **末尾演奏片段 `P07` `scores/play-turkish-march-intro.musicxml`（新增·公版自编）**：莫扎特《土耳其进行曲》A 小调开篇 4 小节慢速简版（4/4，`♩=80`，右手含标志性 `G♯4` 临时升号，`sheet` + `REM-R02-P07` 0.75× 补练）。
- **交互块与配置**：`DEMO-R02-07` + `EX-R02-07`（`wait`, R, `sheet`）+ `DEMO-R02-P07` + `EX-R02-P07`（`rhythm`, R, `sheet`, relaxed, `remediationRef: REM-R02-P07`）。
- **必要步骤**：`["EX-R02-07", "EX-R02-P07"]`。

### `L08` · 常见调号实战：G 大调（1♯）与 F 大调（1♭）（约 7 分钟）
- **单课目标**：建立“开弹前先扫一眼谱号旁调号”的反射——看到 G 大调（`F♯`）全曲遇 F 自动升半音，看到 F 大调（`B♭`）全曲遇 B 自动降半音。
- **教学插图**：`media/key-sigs-g-f.svg`（**新增（原创）**：G 大调 `F♯` 与 F 大调 `B♭` 调号在高低音谱表上的标准位置及对应黑键）。
- **练习谱例**：
  - 技能短练 `S08` `scores/key-sig-switch.musicxml`（**新增（原创）**《一升一降切换》，4/4，`♩=78`，G 大调 4 小节体验 `F♯4` + 换谱 F 大调 4 小节体验 `B♭4`）。
  - **末尾演奏片段 `P08` `scores/play-red-river-valley-f.musicxml`（新增·公版自编）**：北美传统民谣《红河谷（Red River Valley）》F 大调（`1♭`）4 小节双手简版（4/4，`♩=80`，清晰检验调号内 `B♭4` 反应，`sheet` + `REM-R02-P08` 0.75× 补练）。
- **交互块与配置**：`DEMO-R02-08` + `EX-R02-08`（`wait`, R, `sheet`）+ `DEMO-R02-P08` + `EX-R02-P08`（`rhythm`, both, `sheet`, relaxed, `remediationRef: REM-R02-P08`）。
- **必要步骤**：`["EX-R02-08", "EX-R02-P08"]`。

### `L09` · 反复跳房子（1./2.）与常用表情术语读谱（约 6 分钟）
- **单课目标**：看懂乐谱“交通标志”——第一房子 `1.`、第二房子 `2.`、从头反复 `D.C. al Fine` 与渐慢 `rit.`，开弹前能先用手指划出完整行进路线。
- **教学插图**：`media/roadmap-endings.svg`（**新增（原创）**：`1. / 2.` 跳房子与 `D.C. al Fine` 行进路径箭头图）。
- **练习谱例**：
  - 技能短练 `S09` `scores/ending-roadmap.musicxml`（**新增（原创）**《路线闯关》，4/4，`♩=82`，6 小节含标准 `1.` 与 `2.` 跳房子反复）。
  - **末尾演奏片段 `P09` `scores/play-cancan-endings.musicxml`（新增·公版自编）**：奥芬巴赫《康康舞曲（Can-Can）》含 `1./2.` 跳房子 8 小节欢快简版（4/4，`♩=92`，`sheet` 验收 `R02` 毕业）。
- **交互块与配置**：`DEMO-R02-09` + `EX-R02-09`（`wait`, R, `sheet`）+ `DEMO-R02-P09` + `EX-R02-P09`（`rhythm`, both, `sheet`, relaxed）+ `CHK-R02-09`（开弹前先口述跳房子与调号路线自查）。
- **必要步骤**：`["EX-R02-09", "EX-R02-P09", "CHK-R02-09"]`。

### `R02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/R02/media/ledger-lines-guide.svg` | **新增（原创）** | `L05` |
| SVG | `units/R02/media/intervals-4th-5th-8ve.svg` | **新增（原创）** | `L06` |
| SVG | `units/R02/media/accidentals-rules.svg` | **新增（原创）** | `L07` |
| SVG | `units/R02/media/key-sigs-g-f.svg` | **新增（原创）** | `L08` |
| SVG | `units/R02/media/roadmap-endings.svg` | **新增（原创）** | `L09` |
| MusicXML | `units/R02/scores/ledger-cruise.musicxml` | **新增（原创）** | `L05`（短练） |
| MusicXML | `units/R02/scores/play-bluebells-scotland.musicxml` | **新增（公版《苏格兰蓝铃花》4 小节）** | `L05`（末尾演奏） |
| MusicXML | `units/R02/scores/wide-leaps-sight.musicxml` | **新增（原创）** | `L06`（短练） |
| MusicXML | `units/R02/scores/play-bridal-chorus-4th.musicxml` | **新增（瓦格纳《婚礼进行曲》4 小节）** | `L06`（末尾演奏） |
| MusicXML | `units/R02/scores/accidental-glint.musicxml` | **新增（原创）** | `L07`（短练） |
| MusicXML | `units/R02/scores/play-turkish-march-intro.musicxml` | **新增（莫扎特《土耳其进行曲》4 小节）** | `L07`（末尾演奏） |
| MusicXML | `units/R02/scores/key-sig-switch.musicxml` | **新增（原创）** | `L08`（短练） |
| MusicXML | `units/R02/scores/play-red-river-valley-f.musicxml` | **新增（公版《红河谷》F 调 4 小节）** | `L08`（末尾演奏） |
| MusicXML | `units/R02/scores/ending-roadmap.musicxml` | **新增（原创）** | `L09`（短练） |
| MusicXML | `units/R02/scores/play-cancan-endings.musicxml` | **新增（奥芬巴赫《康康舞曲》8 小节）** | `L09`（末尾演奏） |

---

## 6. `R03` 识谱 · 进阶：多调性视奏与和弦谱对照（4 课：`L10–L13`，全 `sheet` 纯五线谱）

- **多前置建议**：`R02` + `piano-rhythm:B02`（已能熟练读 G/F 调号、休止与八分音符）。
- **核心目标**：完成从“能识谱”到“能独立预读并视奏陌生曲谱 + 看懂流行和弦谱（Lead Sheet）”的终极识谱跨越，全单元维持 **`layout: "sheet"`**。
- **覆盖原知识项**：`U17`、`K09`（完整乐谱术语）、`K10`（视奏方法与和弦谱对照）。

### `L10` · 多调号进阶：D 大调（2♯）与 B♭ 大调（2♭）及关系小调（约 7 分钟）
- **单课目标**：记住 2 升（`F♯ / C♯`）与 2 降（`B♭ / E♭`）调号视觉锚点，并识别常见关系小调（B 小调／G 小调）终止主音特征。
- **教学插图**：`media/key-sigs-2-sharps-flats.svg`（**新增（原创）**：D 大调 / B 小调与 B♭ 大调 / G 小调调号及黑键位置对照表）。
- **练习谱例**：
  - 技能短练 `S10` `scores/two-accidental-cruise.musicxml`（**新增（原创）**《双升双降巡航》，4/4，`♩=78`，前 4 小节 D 大调、后 4 小节 B♭ 大调纯谱面定位）。
  - **末尾演奏片段 `P10` `scores/play-jesu-joy-d.musicxml`（新增·公版自编）**：巴赫《耶稣，世人仰望的喜悦》D 大调（2♯）4 小节 3/4 拍简化主句（3/4，`♩=80`，双手，`sheet` + `REM-R03-P10` 0.75× 补练）。
- **交互块与配置**：`DEMO-R03-10` + `EX-R03-10`（`wait`, both, `sheet`）+ `DEMO-R03-P10` + `EX-R03-P10`（`rhythm`, both, `sheet`, relaxed, `remediationRef: REM-R03-P10`）。
- **必要步骤**：`["EX-R03-10", "EX-R03-P10"]`。

### `L11` · 读懂和弦谱符号与五线谱对照（Lead Sheet 解码）（约 6 分钟）
- **单课目标**：看懂单行主旋律上方标注的流行和弦符号（`C / Am7 / F / G7`）与大谱表伴奏的等价关系，打通独奏线与和弦线的读谱壁垒。
- **教学插图**：`media/lead-sheet-decode.svg`（**新增（原创）**：同一 4 小节片段的「和弦谱单行旋律＋符号」vs「大谱表双手实音」上下对照解构图）。
- **练习谱例**：
  - 技能短练 `S11` `scores/lead-sheet-drill.musicxml`（**新增（原创）**《和弦符号解码》，4/4，`♩=80`，4 小节带显式 `<harmony>` 和弦标记的大谱表识读）。
  - **末尾演奏片段 `P11` `scores/play-shenandoah-lead.musicxml`（新增·公版自编）**：美国民谣《谢南多厄（Shenandoah）》和弦标注版 4 小节双手片段（4/4，`♩=74`，宽广抒情，`sheet`）。
- **交互块与配置**：`DEMO-R03-11` + `EX-R03-11`（`wait`, both, `sheet`）+ `DEMO-R03-P11` + `EX-R03-P11`（`rhythm + duration`, both, `sheet`, relaxed）+ `CHK-R03-11`（看到上方和弦符号即联想到左手根音与构成音自查）。
- **必要步骤**：`["EX-R03-11", "EX-R03-P11", "CHK-R03-11"]`。

### `L12` · 四步视奏预读法（STARS 15 秒扫谱术）（约 7 分钟）
- **单课目标**：建立陌生新谱开弹前 15 秒“四步预读习惯”——① 扫调号与拍号 → ② 定起止手位 → ③ 找最高/最低音与难点节奏 → ④ 默唱首句起速，做到眼睛始终领先手指半小节。
- **教学插图**：`media/sight-reading-4steps.svg`（**新增（原创）**：视奏前 15 秒四步扫谱检查清单与“眼先于手”视线焦点示意图）。
- **练习谱例**：
  - 技能短练 `S12` `scores/sight-15sec-challenge.musicxml`（**新增（原创）**《15 秒预读挑战》，4/4，`♩=76`，G 大调 8 小节双手陌生视奏，重点练“偶有错音不卡壳继续往前走”）。
  - **末尾演奏片段 `P12` `scores/play-eine-kleine-sight.musicxml`（新增·公版自编）**：莫扎特《G 大调弦乐小夜曲 K.525》主题 4 小节慢速视奏版（4/4，`♩=82`，明快清晰，`sheet` + `REM-R03-P12` 0.75× 补练）。
- **交互块与配置**：`DEMO-R03-12` + `EX-R03-12`（`rhythm`, both, `sheet`, relaxed）+ `DEMO-R03-P12` + `EX-R03-P12`（`rhythm`, both, `sheet`, relaxed, `remediationRef: REM-R03-P12`）。
- **必要步骤**：`["EX-R03-12", "EX-R03-P12"]`。

### `L13` · 不中断视奏实战与 `R03` 识谱毕业（约 7 分钟）
- **单课目标**：在无事先试听（鼓励先自己看谱再听示范对照）的情况下，稳拍完成 8 小节陌生双手民谣视奏，达成整个 **`piano-reading` 识谱板块毕业**！
- **练习谱例**：
  - 技能短练 `S13` `scores/three-key-sight.musicxml`（**新增（原创）**《三调串联初见》，4/4，`♩=76`，8 小节双手陌生读谱连贯考验）。
  - **末尾完整演奏 `P13` `scores/play-loch-lomond-sight.musicxml`（新增·公版自编）**：苏格兰民谣《洛蒙德湖（Loch Lomond）》F 大调 8 小节完整视奏验收版（4/4，`♩=78`，优雅歌唱，`sheet` + `REM-R03-P13` 0.75× 补练）。
- **交互块与配置**：`DEMO-R03-13` + `EX-R03-13`（`rhythm`, both, `sheet`, relaxed）+ `DEMO-R03-P13` + `EX-R03-P13`（`rhythm + duration`, both, `sheet`, relaxed, `remediationRef: REM-R03-P13`）+ `CHK-R03-13`（识谱毕业复盘：新谱先做 15 秒预读、演奏全程基本不低头盯手）。
- **必要步骤**：`["EX-R03-13", "EX-R03-P13", "CHK-R03-13"]`。

### `R03` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/R03/media/key-sigs-2-sharps-flats.svg` | **新增（原创）** | `L10` |
| SVG | `units/R03/media/lead-sheet-decode.svg` | **新增（原创）** | `L11` |
| SVG | `units/R03/media/sight-reading-4steps.svg` | **新增（原创）** | `L12` |
| MusicXML | `units/R03/scores/two-accidental-cruise.musicxml` | **新增（原创）** | `L10`（短练） |
| MusicXML | `units/R03/scores/play-jesu-joy-d.musicxml` | **新增（巴赫《耶稣，世人仰望的喜悦》D 调 4 小节）** | `L10`（末尾演奏） |
| MusicXML | `units/R03/scores/lead-sheet-drill.musicxml` | **新增（原创）** | `L11`（短练） |
| MusicXML | `units/R03/scores/play-shenandoah-lead.musicxml` | **新增（公版《谢南多厄》和弦标注 4 小节）** | `L11`（末尾演奏） |
| MusicXML | `units/R03/scores/sight-15sec-challenge.musicxml` | **新增（原创）** | `L12`（短练） |
| MusicXML | `units/R03/scores/play-eine-kleine-sight.musicxml` | **新增（莫扎特《K.525》主题 4 小节）** | `L12`（末尾演奏） |
| MusicXML | `units/R03/scores/three-key-sight.musicxml` | **新增（原创）** | `L13`（短练） |
| MusicXML | `units/R03/scores/play-loch-lomond-sight.musicxml` | **新增（公版《洛蒙德湖》F 调 8 小节）** | `L13`（完整演奏） |

---

## 7. 全包制作与验收标准
- 覆盖 `R01 + R02 + R03` 共 **3 单元 13 课**，全包练习统一采用 `sheet` 纯五线谱视图；通过 `course:validate`、`course:pack` 与 Playwright 全 13 课 SVG/OSMD 验收。

---

## 8. `v2.0.0` 五阶讲练穿插重构蓝图（范式 D · 先弹后核对＋双调号穿插 · 全 `sheet` · 6–8 练/课 · Batch V2-4）

依据 [v2 课程设计标准（v2.0.0）](v2-course-design-standard.md)，识谱线坚持 **100% 纯五线谱（`layout: "sheet"`）** 与 **“先看谱实弹、再听 `DEMO` 核对”** 反背谱原则，并采用 **范式 D**：① 2–4 小节锚点/音程闪卡快认 → ② 单行/分调号过渡句（`R02-L08` 1♯/1♭ 与 `R03-L10` 2♯/2♭ 彻底拆成双调号真穿插！）→ ③ 技能视奏短练 `Sxx` → ④ 陌生经典曲目不中断视奏 `Pxx` → ⑤ 陌生 4–8 小节盲测彩蛋（可选）。全包 100% 保留 `v1.0.0` 既有 `S01–S13` / `P01–P13` / `EX-R*` / `REM-R*` / `CHK-R*` ID。

### 8.1 课内讲练穿插节奏（单课 15–25 分钟，全 `sheet`）
1. `## 阶段 1 · 视觉锚点闪卡快认`（短讲 50 字参考音/形状规律＋SVG → `W1/W2` 2–4 小节极简闪卡 `wait`，推荐可选）
2. `## 阶段 2 · 预读清单与分轨视奏`（短讲 15 秒扫谱 4 步；双调号课分两小节先升号后降号 → `D1/D2` 4 小节视奏过渡句）
3. `## 阶段 3 · 技能视奏短练（先弹后核对）`（既有 `Sxx` 视奏练 → `DEMO` 听觉自查）
4. `## 阶段 4 · 课末经典视奏实战`（短讲曲目预读提示 → 慢速预扫 `PW` ＋ 既有 `Pxx` 不中断视奏 `rhythm` → `DEMO` 核对 ＋ `REM` ＋ `CHK`）
5. `## 阶段 5 · 陌生盲测视奏彩蛋（推荐可选）`（`C1` 4–8 小节全新陌生谱直接视奏，不附前置示范）

### 8.2 全 13 课 `v2.0.0` 逐课 6–8 练设计总表（全 `sheet`｜`★` = `requiredSteps` 必做；`○` = 推荐可选）

| 课次 | 练习数 | ① 锚点闪卡热身（`○` 可选） | ② 分行 / 分调号视奏 | ③ 视奏短练（保留 `Sxx`） | ④ 课末视奏实战（保留 `Pxx`） | ⑤ 盲测彩蛋（`○` 可选） |
|---|---:|---|---|---|---|---|
| **R01-L01** 高音参考音 C4/E4/G4 | 6 | `W1` 4小节纯C4/G4两音秒认(`R`,wait)<br>`W2` 4小节加入E4三音闪卡(`R`,wait) | `D1` `★` 4小节三音稳拍直读(`R`,rhythm) | `EX-R01-01` `★` `S01` 《高音地标》(`R`,wait) | `EX-R01-P01` `★` 《号角晨曲》(`R`,rhythm) + `CHK-R01-01` | `C1` 4小节陌生三音盲测(`R`,rhythm) |
| **R01-L02** 级进与三度跳进 | 6 | `W1` 4小节纯线间交替级进(`R`,wait)<br>`W2` 4小节纯线→线/间→间三度跳(`R`,wait) | `D1` `★` 4小节级进+三度混认(`R`,wait) | `EX-R01-02` `★` `S02` 《漫步与跳跃》(`R`,wait) | `EX-R01-P02` `★` 《欢乐颂》右手(`R`,rhythm) | `C1` 4小节陌生级进跳进盲测(`R`,rhythm) |
| **R01-L03** 低音参考音 F3/C3 | 6 | `W1` 4小节低音F3/C3两地标(`L`,wait)<br>`W2` 4小节低音C3–G3线间级进(`L`,wait) | `D1` `★` 4小节低音三度跳进(`L`,wait) | `EX-R01-04` `★` `S03` 《低音漫步》(`L`,wait) | `EX-R01-P03` `★` 《温柔的爱》左手(`L`,rhythm) | `C1` 4小节低音陌生盲测(`L`,rhythm) |
| **R01-L04** 大谱表跨行定位 | 6 | `W1` 4小节高/低音C4对称定位(`both`,wait) | `D1` `★` `S04` 右手高音句(`R`,wait)<br>`D2` `★` `S04` 左手低音句(`L`,wait) | `EX-R01-06` `★` `S04` 《大谱表巡礼》(`both`,wait) | `EX-R01-P04` `★` 《伏尔加船夫曲》(`both`,rhythm+`REM`) + `CHK-R01-04` | `C1` 4小节跨行交替盲测(`both`,rhythm) |
| **R02-L05** 加线扩展 G2–C6 | 6 | `W1` 4小节高音上加线`A5/C6`闪卡(`R`,wait)<br>`W2` 4小节低音下加线`G2/C3`闪卡(`L`,wait) | `D1` `★` 4小节双行加线定位(`both`,wait) | `EX-R02-05` `★` `S05` 《高低巡航》(`both`,wait) | `EX-R02-P05` `★` 《苏格兰蓝铃花》(`R`,rhythm) | `C1` 4小节加线快速盲测(`R`,rhythm) |
| **R02-L06** 四/五/八度音程形状 | 6 | `W1` 4小节四度 vs 五度几何辨认(`R`,wait)<br>`W2` 4小节八度框跨距直觉(`R`,wait) | `D1` `★` 4小节混合宽音程直读(`R`,wait) | `EX-R02-06` `★` `S06` 《宽距视奏》(`R`,wait) | `EX-R02-P06` `★` 《婚礼进行曲》(`R`,rhythm) + `CHK-R02-06` | `C1` 4小节音程盲测(`R`,rhythm) |
| **R02-L07** 临时升降还原号 | 6 | `W1` 4小节小节内临时`♯/♭`生效(`R`,wait)<br>`W2` 4小节过小节线自动失效与`♮`(`R`,wait) | `D1` `★` 4小节综合变音陷阱(`R`,wait) | `EX-R02-07` `★` `S07` 《闪光变音》(`R`,wait) | `EX-R02-P07` `★` 《土耳其进行曲》(`R`,rhythm+`REM`) | `C1` 4小节临时变音盲测(`R`,rhythm) |
| **R02-L08** G 大调(1♯) 与 F 大调(1♭)（双轨） | 7 | `W1` 4小节纯G调`F♯`单调微练(`R`,wait) | `D1` `★` 4小节G调视奏短句(`R`,rhythm)<br>`D2` `★` 4小节纯F调`B♭`单调微练(`R`,wait)<br>`D3` `★` `P08` 左手F调扫谱(`L`,rhythm) | `EX-R02-08` `★` `S08` 双调切换(`R`,wait) | `EX-R02-P08` `★` 《红河谷》F调(`both`,rhythm+`REM`) | `C1` 4小节G调双手盲测(`both`,rhythm) |
| **R02-L09** 1./2. 跳房子与术语 | 6 | `W1` 4小节极简反复记号回头练(`R`,rhythm) | `D1` `★` `S09` 跳房子稳拍(`R`,rhythm)<br>`D2` `★` `P09` 左手扫谱(`L`,rhythm) | `EX-R02-09` `★` `S09` 《路线闯关》(`R`,wait) | `EX-R02-P09` `★` 《康康舞曲》(`both`,rhythm) + `CHK-R02-09` | `C1` `P09` `1.0×` 欢快不停顿挑战 |
| **R03-L10** D 大调(2♯) 与 B♭ 大调(2♭)（双轨） | 8 | `W1` 4小节纯D调`F♯/C♯`微练(`R`,wait) | `D1` `★` 4小节D调双行扫谱(`both`,wait)<br>`D2` `★` 4小节纯B♭调`B♭/E♭`微练(`R`,wait)<br>`D3` `○` `P10` 巴赫左手D调(`L`,rhythm) | `EX-R03-10` `★` `S10` 双升降巡航(`both`,wait) | `PW` `★` `P10` 巴赫慢速(`both`,wait)<br>`EX-R03-P10` `★` 巴赫《耶稣喜悦》D调(`both`,rhythm+`REM`) | `C1` 4小节B♭调双手盲测(`both`,rhythm) |
| **R03-L11** Lead Sheet 和弦谱对照 | 6 | `W1` 4小节单看和弦符号认低音根音(`L`,wait) | `D1` `★` `S11` 右手主旋律直读(`R`,rhythm)<br>`D2` `★` `P11` 左手和弦骨架(`L`,rhythm+dur) | `EX-R03-11` `★` `S11` 和弦对照(`both`,wait) | `EX-R03-P11` `★` 《谢南多厄》(`both`,rhythm+dur) + `CHK-R03-11` | `C1` 4小节陌生Lead Sheet盲测(`both`,rhythm) |
| **R03-L12** STARS 15 秒预读法 | 6 | `W1` 4小节C调15秒扫谱小盲测(`both`,rhythm) | `D1` `★` `S12` 慢速校对(`both`,wait)<br>`D2` `★` `P12` 左手扫谱(`L`,rhythm) | `EX-R03-12` `★` `S12` 15秒挑战(`both`,rhythm) | `EX-R03-P12` `★` 莫扎特《K.525》(`both`,rhythm+`REM`) | `C1` 4小节G调陌生视奏盲测(`both`,rhythm) |
| **R03-L13** 不中断视奏与毕业 | 7 | `W1` 4小节F调不回头稳拍热身(`both`,rhythm) | `D1` `★` `S13` 慢速三调预读(`both`,wait)<br>`D2` `★` `P13` 左手扫谱(`L`,rhythm+dur) | `EX-R03-13` `★` `S13` 三调视奏(`both`,rhythm) | `PW` `★` `P13` 慢速贯通(`both`,wait)<br>`EX-R03-P13` `★` 《洛蒙德湖》(`both`,rhythm+dur+`REM`) + `CHK-R03-13` | `C1` 8小节全新三调综合毕业盲测(`both`,rhythm) |

- **已交付实测资产（Batch V2-4 · 2026-12-04）**：全包 3 单元 13 课合计 **82 个正文练习**（49 必做 ＋ 33 推荐可选，均 6.3 练/课）＋ **6 项隐藏 `0.75×` 补练 `REM`**，全部 88/88 练习严格保持 `layout: "sheet"`，26/26 示范全部遵循“先弹后听核对”顺序且 12 份陌生盲测彩蛋零前置示范；保留 12 张 SVG 与 26 份既有曲谱并新增 **41 份**闪卡／单调微练／陌生盲测谱（合计 **67 份 MusicXML、1,090 音符**）；100% 保留 `v1.0.0` 既有 ID，已通过 `course:verify --check-all-exercises`（82/82 真浏览器启动通过）及生产引擎全 88 项配置审计。
