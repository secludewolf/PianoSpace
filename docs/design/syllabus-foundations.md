# `piano-foundations` 子大纲细化规格（`F01` 入门 ＋ `F02` 基础 · 完整版）

更新：2026-12-03｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-foundations/`（`v1.0.0` 已交付；**已补齐 `v2.0.0` 五阶讲练穿插蓝图，对应重构批次 Batch V2-4**）

---

## 1. 板块定位与边界分析

**`F01` 通识 · 入门** 是整个 6 板块技能树中**唯一零前置的共同入口章节**，面向第一次坐到 61 键力度电子琴（兼容 76/88 键）前的成人初学者。

### 1.1 教学目标与职责边界

| 维度 | `F01` 要解决的问题（做什么） | 明确留给下游板块（不做什么） |
|---|---|---|
| **设备与键盘** | 看清 61 键 `C2–C7` 五个八度全景与左低右高方向；利用 2/3 黑键分组 1 秒定位中央 C（`C4`）及全部 7 个白键 `C D E F G A B`（含唱名对照）；区分总音量旋钮与触键力度响应 | 暂不系统教黑键升降号命名（留给 `F02` 与 `R02`） |
| **体态与手型** | 建立安全无痛的坐姿（对准中央 C、坐前半凳、前臂平齐、双肩放松）与自然圆拱手型（轻握小球、指尖第一关节站立、疼痛即停红线） | 暂不练五指独立跑动、连断奏与跨指移位（留给 `T01` / `T02`） |
| **发声与指法** | 统一左右手镜像 `1–5` 指编号；体会“下键速度决定轻（`p`）与强（`f`）”的发声原理 | 暂不练精细渐强渐弱与双手音量分层（留给 `T01` / `I02`） |
| **练琴方法** | 亲身走完「听示范 → 等我弹找键 → 慢速跟拍 → 原速稳拍 → 体态复盘」的标准练琴闭环，带着第一首完整小曲走出入门门坎 | 暂不教五线谱认音规则与复杂时值换算（留给 `R01` / `B01`，本单元默认 `combined` 视图提前混脸熟） |

### 1.2 为什么拆为 4 节微课（而非 3 节）？
原粗大纲预估 3 课，但细化拆解后发现：如果把“61 键全景 + 坐姿手型 + 找中央 C + 全部 7 个白键音名循环”塞进第 1 课，单课将超过 10 分钟且认知过载。拆成 **4 节 5–7 分钟微课**后，每课严格只引入 1 个核心新概念，且每课末尾都有可听、可上琴跟弹的音乐闭环：

1. **`L01` 认识 61 键琴、坐姿与中央 C**：先坐稳、设好钢琴音色、找准原点 `C4`。
2. **`L02` 用黑键分组秒认 7 个白键（`C–B`）**：攻克新手“只会找 C、其他白键都要从 C 一个个往上数”的最大痛点。
3. **`L03` 手指编号 1–5 与轻重触键原理**：统一指法语言，彻底分清“调大音量”和“下键速度控制强弱”。
4. **`L04` 科学练琴四步法与《启程之歌》**：把抽象的“慢练、分段、复盘”变成亲手走一遍的实操体验，并交付第一首有完整起承转合的右手小曲。

### 1.3 对应原总大纲知识项覆盖
完整落位原大纲 `U00` 及 `K01`（认识钢琴与设备）、`K02`（坐姿与身体协调）、`K03`（第一次有控制发声）、`K04`（建立可持续练琴习惯）。

---

## 2. 课程包工程元数据设计（`courses/piano-foundations/`）

```text
courses/piano-foundations/
  course.json           # formatVersion: 1, courseId: "piano-foundations", track: "foundations" (待平台扩展)
  SOURCES.md            # 全部原创与复用素材来源声明
  units/
    F01/                # 本细化规格覆盖范围（4 课）
      unit.json
      L01.md ~ L04.md
      media/*.svg       # 7 张 SVG（复用 3 张 + 新增 4 张）
      scores/*.musicxml # 7 份 MusicXML（复用 2 份 + 新增 5 份：含每课末尾演奏片段）
    F02/                # 通识·基础（4 课，已细化）
      unit.json
      L05.md ~ L08.md
      media/*.svg       # 4 张新增 SVG
      scores/*.musicxml # 8 份新增 MusicXML（4 份短练 + 4 份末尾演奏片段）
```

- **稳定 ID 约定**：单元 `F01`；短课 `F01-L01`～`F01-L04`（或包内唯一 `L01`～`L04`，推荐使用 `L01`～`L04` 保持简洁、交互块使用 `DEMO-F01-01` / `EX-F01-01` / `REM-F01-04` / `CHK-F01-01` 避免后续新增 `F02` 冲突）。
- **前置关系**：`F01` 无前置（`prerequisites: []`）。完成 `F01` 后并行解锁 `R01（识谱·入门）`、`B01（节奏·入门）`、`T01（技巧·入门）`。

---

## 3. `F01` 逐课细化规格（4 节微课）

### `L01` · 认识你的 61 键琴、正确坐姿与找到中央 C（约 6 分钟）

- **单课目标**：完成电钢琴／电子琴开机准备，建立自然放松的坐姿与圆拱手型，通过「2 黑键组」在 61 键上 1 秒找到中央 C（`C4`）。
- **正文讲解要点（3 步）**：
  1. **开机 3 步准备**：选择标准原声钢琴音色（Grand/Acoustic Piano）、关闭自动伴奏与夸张混响、把总音量调到“轻弹能听清、强弹不刺耳”的中等位置。
  2. **坐姿与手型红线**：正对键盘中央、只坐琴凳前半部分、前臂与白键基本平齐、双肩下沉；手型如轻握柔软小球，第一关节自然站立；**任何时候感到手腕酸痛立刻停下休息**。
  3. **61 键方向与中央 C**：记住**左低右高**；黑键按「2 颗一组、3 颗一组」循环排列；61 键从左数第 3 组「2 黑键」紧挨左侧的白键就是**中央 C（`C4`）**。
- **教学插图（3 张）**：
  - `media/keyboard-61-overview.svg`（**新增**）：61 键 `C2–C7` 五个八度全景示意，标出「← 低音区 / 高音区 →」及 `C2 / C3 / C4(中央C) / C5 / C6 / C7` 锚点。
  - `media/posture-hand.svg`（**复用 `piano-starter/U00`**）：正确坐姿与自然圆拱手型对比图。
  - `media/keyboard-c4.svg`（**复用 `piano-starter/U00`**）：中央区域 `2/3` 黑键分组与 `C4` 高亮局部放大图。
- **练习谱例**：
  - 技能短练 `S01` `scores/c4-knock.musicxml`（**复用 `piano-starter/U00`**）：原创《中央 C 敲门声》（`4/4`，`♩=72`，仅 `C4`，4 小节，11 音符）。
  - **末尾演奏片段 `P01` `scores/play-jingle-c4.musicxml`（新增·公版改编）**：《铃儿响叮当》单音节奏片段（`4/4`，`♩=84`，全曲仅用中央 `C4` 弹出经典“叮-叮-叮— / 叮-叮-叮—”节奏律动，4 小节），让零基础第 1 课 5 分钟内就体验“在弹一首耳熟的歌”。
- **交互块与配置**：
  - `DEMO-F01-01`：`demo.synth`，`score: S01`，`speed: 0.8`（建立中央 C 音色与稳健拍感预期）
  - `EX-F01-01`：`practice.wait`，`score: S01`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 1 }`
  - `DEMO-F01-P01`：`demo.synth`，`score: P01`，`speed: 0.9`（本课演奏片段示范）
  - `EX-F01-P01`（末尾演奏练习）：`practice.rhythm`，`score: P01`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-F01-01`：`self-check` ——「开机音色与坐姿放松自查：已切换标准钢琴音色，身体对准中央 C，双肩下沉、手腕与前臂基本平齐且无紧绷感？」
- **必要步骤**：`["EX-F01-01", "EX-F01-P01", "CHK-F01-01"]`。

---

### `L02` · 看黑键分组秒认 7 个白键（`C D E F G A B`）（约 6 分钟）

- **单课目标**：不再从 C 一颗一颗往右数，而是直接用「2 黑键三剑客 + 3 黑键四兄弟」的视觉锚点，在键盘任意位置快速找到 `C–B` 全部 7 个白键，并建立音名与唱名（`Do–Si`）对应。
- **正文讲解要点（2 步）**：
  1. **拆成两组更好记（不死背）**：
     - **2 黑键区（3 颗白键 `C-D-E`）**：左 `C`（Do）、正中 `D`（Re，夹在两颗黑键中间像小狗屋）、右 `E`（Mi）。
     - **3 黑键区（4 颗白键 `F-G-A-B`）**：左 `F`（Fa）、中间两颗 `G`（Sol）与 `A`（La）、右 `B`（Si）。
  2. **七音循环规律**：`C D E F G A B` 不断向左右重复，每往右走完一轮（8 颗白键）升高一个**八度**（例如 `C4 → C5` 音色更明亮但听感谐和一致）。
- **教学插图（1 张）**：
  - `media/white-keys-c-to-b.svg`（**新增**）：一个完整八度 `C4–C5` 双色视觉分组图（蓝色框标「2 黑键区 `C/D/E`」、青色框标「3 黑键区 `F/G/A/B`」），同步标注音名与唱名 `Do Re Mi Fa Sol La Si`。
- **练习谱例**：
  - 技能短练 `S02` `scores/white-key-treasure.musicxml`（**新增**）：原创《白键寻宝图》（`4/4`，`♩=72`，右手 `C4–C5`，6 小节，全为二分音符方便从容认键，共 12 音符）：
    - M1：`C4(h) D4(h)`（2 黑键左、中）
    - M2：`E4(h) C4(h)`（2 黑键右、回原点）
    - M3：`F4(h) B4(h)`（3 黑键最左与最右锚点）
    - M4：`G4(h) A4(h)`（3 黑键内部两颗）
    - M5：`D4(h) F4(h)`（跨组直觉找键）
    - M6：`G4(h) C5(h)`（跨组定位并抵达高八度 `C5`）
  - **末尾演奏片段 `P02` `scores/play-london-bridge.musicxml`（新增·公版自编）**：《伦敦桥（London Bridge）》4 小节旋律片段（`4/4`，`♩=80`，右手 `D4–A4`，横跨 2 黑键组 `D/E` 与 3 黑键组 `F/G/A`，纯四分＋二分音符，在熟悉儿歌里验收跨组白键定位）。
- **交互块与配置**：
  - `DEMO-F01-02`：`demo.synth`，`score: S02`，`speed: 0.8`
  - `EX-F01-02`：`practice.wait`，`score: S02`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `DEMO-F01-P02`：`demo.synth`，`score: P02`，`speed: 0.85`
  - `EX-F01-P02`（末尾演奏练习）：`practice.wait`，`score: P02`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `CHK-F01-02`：`self-check` ——「脱离数键自查：看到 `D`、`F`、`B` 时，是否能直接用黑键位置一眼找到，而不需要从 `C` 开始一颗颗向右数？」
- **必要步骤**：`["EX-F01-02", "EX-F01-P02", "CHK-F01-02"]`。

---

### `L03` · 左右手 1–5 指编号与触键力度控制（音量 vs 力度）（约 6 分钟）

- **单课目标**：记住左右手镜像对称的 `1–5` 指编号；理解电子琴“总音量”与“触键力度”的本质区别；通过改变下键速度弹出清晰的 `p`（轻）与 `f`（强）对比。
- **正文讲解要点（2 步）**：
  1. **左右手镜像 1–5 指**：大拇指永远是 `1` 指，向外依次 `2`（食）、`3`（中）、`4`（无名）、`5`（小指）。谱面上的数字表示指法而非音名。
  2. **音量旋钮 ≠ 触键力度**：
     - 音量旋钮决定“琴的整体上限”，弹曲过程中不靠拧旋钮做强弱。
     - 真正控制强弱的是**下键速度**：指尖贴键缓慢按下得到柔和的 `p`，借手臂自然重量果断加速下键得到饱满的 `f`——切忌高举手腕硬砸琴键。
- **教学插图（2 张）**：
  - `media/finger-numbers.svg`（**复用 `piano-starter/U00`**）：左右手 1–5 指镜像编号图。
  - `media/touch-velocity.svg`（**新增**）：触键速度与声音强弱示意（左：缓慢下键 → 轻柔 `p`；右：果断加速下键 → 饱满 `f`；底部提醒“第一关节站立不折指、手腕松软不砸琴”）。
- **练习谱例**：
  - 技能短练 `S03` `scores/soft-loud-qa.musicxml`（**复用 `piano-starter/U00`**）：原创《轻重问答》（`4/4`，`♩=72`，右手 `C4–E4`，显式 `p` 与 `f` 力度标记，4 小节，12 音符）。
  - **末尾演奏片段 `P03` `scores/play-frere-jacques-dyn.musicxml`（新增·公版自编）**：《两只老虎（Frère Jacques）》轻重回声 4 小节片段（`4/4`，`♩=80`，右手 `C4–G4` 五指，M1–M2 标 `f`、M3–M4 标 `p` 营造山谷回声对比）。
- **交互块与配置**：
  - `DEMO-F01-03`：`demo.synth`，`score: S03`，`speed: 0.85`
  - `EX-F01-03`：`practice.wait` + `practice.dynamics`，`score: S03`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxWrongCount: 1, maxDynamicErrors: 1, minDynamicContrast: 12 }`
  - `DEMO-F01-P03`：`demo.synth`，`score: P03`，`speed: 0.85`
  - `EX-F01-P03`（末尾演奏练习）：`practice.wait` + `practice.dynamics`，`score: P03`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxWrongCount: 2, maxDynamicErrors: 2, minDynamicContrast: 12 }`
  - `CHK-F01-03`：`self-check` ——「发力与折指自查：弹出 `f` 时是否靠下键速度而非耸肩硬砸？轻弹与强弹时手指第一关节是否保持站立不塌陷？」
- **必要步骤**：`["EX-F01-03", "EX-F01-P03", "CHK-F01-03"]`。

---

### `L04` · 科学练琴四步法与启程小曲《晨光漫步》（约 7 分钟）

- **单课目标**：亲身实践一套可复用终身的高效练琴微循环（听示范 → 等我弹找键 → 慢速跟拍 → 原速稳拍与复盘），在 `C4–G4` 五指范围内跟拍弹完第一首完整小曲，完成 `F01` 结业并看懂下一步分流方向。
- **正文讲解要点（3 步）**：
  1. **为什么大部分成人自学容易卡壳？** 常见问题是一上来就开原速从头冲到尾，一错就重来，结果手越来越僵。
  2. **高效练琴 4 步循环（每次 10 分钟就能出效果）**：
     - **① 先听示范**：脑中先有旋律预期，再动手。
     - **② 等我弹找键**：关掉时间压力，确保每个音和指法（1–5 指对应 `C4–G4`）都对。
     - **③ 放慢跟拍（`0.75×`）**：宁慢勿断，先在慢速里把拍子站稳；有难句就只切 2–4 小节循环。
     - **④ 原速演奏 + 10 秒复盘**：弹完停下来检查“哪里卡顿、手腕松不松”，把困难点留给明天优先练。
  3. **下一步技能树导航**：完成本课后，你可以在学习中心并行开启 **`R01 识谱·入门`**、**`B01 节奏·入门`** 与 **`T01 技巧·入门`**。
- **教学插图（1 张）**：
  - `media/practice-loop-4step.svg`（**新增**）：四步科学练琴循环图（① 听示范建预期 → ② 等我弹准音位 → ③ 0.75× 慢速稳拍 → ④ 原速演奏与 10 秒体态复盘）。
- **练习谱例**：
  - `S04` `scores/morning-stroll.musicxml`（**新增**）：原创《晨光漫步》（`4/4`，`♩=80`，右手 `C4–G4` 五指手位，8 小节，纯四分＋二分＋全音符，24 音符，明朗温暖的起承转合）：
    - M1：`C4(q) D4(q) E4(h)`
    - M2：`D4(q) E4(q) F4(h)`
    - M3：`G4(q) F4(q) E4(q) D4(q)`
    - M4：`E4(h) D4(h)`（半终止提问）
    - M5：`C4(q) D4(q) E4(h)`
    - M6：`F4(q) E4(q) D4(h)`
    - M7：`E4(q) D4(q) C4(q) D4(q)`
    - M8：`C4(w)`（温暖收束）
- **交互块与配置**：
  - `DEMO-F01-04`：`demo.synth`，`score: S04`，`speed: 0.9`
  - `EX-F01-04`（第一步找键）：`practice.wait`，`score: S04`，`hand: "R"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `EX-F01-05`（第二步稳拍演奏）：`practice.rhythm`，`score: S04`，`hand: "R"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`，`remediationRef: "REM-F01-05"`
  - `REM-F01-05`（慢速补练）：`practice.rhythm`，`score: S04`，`hand: "R"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-F01-04`：`self-check` ——「练琴循环与结业复盘：本课是否体验了『先等我弹准音、再慢速/原速跟拍』的节奏？弹完 8 小节后手腕和肩膀依然放松吗？」
- **必要步骤**：`["EX-F01-04", "EX-F01-05", "CHK-F01-04"]`。

---

## 4. `F01` 素材复用与新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/F01/media/keyboard-61-overview.svg` | **新增（原创）** | `L01` |
| SVG | `units/F01/media/posture-hand.svg` | 复用 `courses/piano-starter/units/U00/media/posture-hand.svg` | `L01` |
| SVG | `units/F01/media/keyboard-c4.svg` | 复用 `courses/piano-starter/units/U00/media/keyboard-c4.svg` | `L01` |
| SVG | `units/F01/media/white-keys-c-to-b.svg` | **新增（原创）** | `L02` |
| SVG | `units/F01/media/finger-numbers.svg` | 复用 `courses/piano-starter/units/U00/media/finger-numbers.svg` | `L03` |
| SVG | `units/F01/media/touch-velocity.svg` | **新增（原创）** | `L03` |
| SVG | `units/F01/media/practice-loop-4step.svg` | **新增（原创）** | `L04` |
| MusicXML | `units/F01/scores/c4-knock.musicxml` | 复用 `courses/piano-starter/units/U00/scores/c4-knock.musicxml` | `L01`（短练） |
| MusicXML | `units/F01/scores/play-jingle-c4.musicxml` | **新增（公版单音节奏改编）** | `L01`（末尾演奏） |
| MusicXML | `units/F01/scores/white-key-treasure.musicxml` | **新增（原创）** | `L02`（短练） |
| MusicXML | `units/F01/scores/play-london-bridge.musicxml` | **新增（公版自编 4 小节）** | `L02`（末尾演奏） |
| MusicXML | `units/F01/scores/soft-loud-qa.musicxml` | 复用 `courses/piano-starter/units/U00/scores/soft-loud-qa.musicxml` | `L03`（短练） |
| MusicXML | `units/F01/scores/play-frere-jacques-dyn.musicxml` | **新增（公版自编 4 小节）** | `L03`（末尾演奏） |
| MusicXML | `units/F01/scores/morning-stroll.musicxml` | **新增（原创 8 小节完整小曲）** | `L04`（完整演奏） |

> `F01` 4 课均具备末尾完整演奏／耳熟片段闭环：共需 **7 张 SVG**（复用 3 张 + 新增 4 张）与 **7 份 MusicXML**（复用 2 份 + 新增 5 份）。

---

## 5. `F02` 通识 · 基础：实用乐理与和声地图（4 课：`L05–L08`）

- **多前置建议**：`F01` + `piano-reading:R01`（认识基础白键与五线谱高低音参考音）。
- **下游解锁**：为 `R02`（升降号与调号）、`T03`（三和弦转位）与 `PC01`（万能四和弦）打牢“听得懂、弹得通”的实用乐理底座。
- **覆盖原知识项**：`U09–U12`、`U17`、`K20–K25`（音程调性、和弦功能、曲式）、`K31`（选曲拆解）。

### `L05` · 全音、半音与黑键的秘密（约 6 分钟）
- **单课目标**：用键盘物理距离直观理解**半音（紧邻两键）**与**全音（隔开一颗键）**，认识升号（`♯` 往右半音）与降号（`♭` 往左半音），知道为什么 `E–F`、`B–C` 之间没有黑键。
- **教学插图**：`media/half-whole-steps.svg`（**新增（原创）**：在键盘上标注相邻半音 `C→C♯`、`E→F` 与隔键全音 `C→D`、`E→F♯`）。
- **练习谱例**：
  - 技能短练 `S05` `scores/chromatic-steps.musicxml`（**新增（原创）**《黑白阶梯》，4/4，`♩=76`，右手体验 `C4–C♯4–D4–E4–F4–F♯4–G4` 半音与全音阶梯，4 小节）。
  - **末尾演奏片段 `P05` `scores/play-bumblebee-motif.musicxml`（新增·公版改编）**：里姆斯基-科萨科夫《野蜂飞舞》极简半音下行 4 小节慢速动机（4/4，`♩=76`，右手 `E4–D♯4–D4–C♯4–C4` 趣味黑键体验）。
- **交互块与配置**：
  - `DEMO-F02-05` + `EX-F02-05`（`wait`, R, `combined`, `maxWrongCount: 2`）
  - `DEMO-F02-P05` + `EX-F02-P05`（`rhythm`, R, `combined`, relaxed, `maxMissed: 1, maxExtra: 2`）
  - `CHK-F02-05`（辨识键盘上两处天然白键半音 `E–F` 与 `B–C` 自查）
- **必要步骤**：`["EX-F02-05", "EX-F02-P05", "CHK-F02-05"]`。

### `L06` · 大调与小调的色彩及调号逻辑（约 6 分钟）
- **单课目标**：听辨大调（明亮开朗）与小调（柔和忧伤）的色彩差异，看懂大调“全-全-半-全-全-全-半”如何自然推导出 G 大调的 `1♯（F♯）` 与 F 大调的 `1♭（B♭）`，不再死记硬背调号。
- **教学插图**：`media/major-minor-keys.svg`（**新增（原创）**：C 大调 / G 大调 / F 大调音阶全半音步距对比 + C 大调 vs A 小调情绪对比）。
- **练习谱例**：
  - 技能短练 `S06` `scores/sunny-cloudy.musicxml`（**新增（原创）**《晴天与阴天》，4/4，`♩=78`，前 4 小节 C 大调 `C4–G4`，后 4 小节移至 A 小调 `A3–E4` 对比听感）。
  - **末尾演奏片段 `P06` `scores/play-schubert-lullaby-g.musicxml`（新增·公版自编）**：舒伯特《摇篮曲》G 大调（含 `F♯`）4 小节温柔片段（4/4，`♩=76`，大谱表，亲身体会调号让旋律移到温暖新高度）。
- **交互块与配置**：
  - `DEMO-F02-06` + `EX-F02-06`（`wait`, R, `combined`, `maxWrongCount: 2`）
  - `DEMO-F02-P06` + `EX-F02-P06`（`rhythm`, both, `combined`, relaxed, `maxMissed: 1, maxExtra: 2`, 含 `REM-F02-P06` 0.75× 补练）
  - `CHK-F02-06`（听辨大调明亮 vs 小调柔和色彩自查）
- **必要步骤**：`["EX-F02-06", "EX-F02-P06", "CHK-F02-06"]`。

### `L07` · 听懂三和弦与 `I–IV–V–vi` 和声进行（约 7 分钟）
- **单课目标**：理解“隔一键叠三音”构成三和弦，在双手弹奏中听出主和弦 `I（C）` 的回家感、下属 `IV（F）` 的舒展感、属和弦 `V（G）` 的期待感与 `vi（Am）` 的抒情色彩，直接为 `PC01` 万能四和弦铺路。
- **教学插图**：`media/chord-functions-map.svg`（**新增（原创）**：`I(C) → V(G) → vi(Am) → IV(F) → I(C)` 和声功能循环图与根音位置）。
- **练习谱例**：
  - 技能短练 `S07` `scores/chord-home-road.musicxml`（**新增（原创）**《回家的路》，4/4，`♩=76`，左手单音根音 `C3–F3–G3–C3` 配右手三和弦分解听感，4 小节）。
  - **末尾演奏片段 `P07` `scores/play-canon-chords.musicxml`（新增·公版自编）**：帕赫贝尔《D 大调卡农》C 调经典和声进行 8 小节入门版（4/4，`♩=72`，双手感受 `C–G–Am–Em–F–C–F–G` 千古和声套路）。
- **交互块与配置**：
  - `DEMO-F02-07` + `EX-F02-07`（`wait`, both, `combined`, `maxWrongCount: 2`）
  - `DEMO-F02-P07` + `EX-F02-P07`（`rhythm` + `duration`, both, `combined`, relaxed, `maxMissed: 1, maxShortHold: 1`, 含 `REM-F02-P07` 0.75× 补练）
  - `CHK-F02-07`（听辨 `V(G)` 的悬停期待感与回到 `I(C)` 的落地感自查）
- **必要步骤**：`["EX-F02-07", "EX-F02-P07", "CHK-F02-07"]`。

### `L08` · 看懂曲式分段（AB / ABA）与自主拆曲规划（约 7 分钟）
- **单课目标**：学会拿到一首新曲先看“哪些段落完全重复、哪些只有结尾变化”，用 `A–B–A'` 结构把练曲工作量直接减半，建立面对陌生曲谱的自主拆解能力。
- **教学插图**：`media/musical-form-aba.svg`（**新增（原创）**：三部曲式 `A（主题）– B（对比）– A'（再现）` 结构色块与省力练琴规划图）。
- **练习谱例**：
  - 技能短练 `S08` `scores/three-part-poem.musicxml`（**新增（原创）**《三段小诗》，4/4，`♩=80`，6 小节清晰展示 A–B–A 重复结构）。
  - **末尾演奏片段 `P08` `scores/play-mozart-aba.musicxml`（新增·公版自编）**：莫扎特风格简易 ABA 三段式 8 小节完整小曲（4/4，`♩=84`，双手，先识别 A 段再现再完整演奏验收）。
- **交互块与配置**：
  - `DEMO-F02-08` + `EX-F02-08`（`wait`, both, `combined`, `maxWrongCount: 2`）
  - `DEMO-F02-P08` + `EX-F02-P08`（`rhythm`, both, `combined`, relaxed, `maxMissed: 1, maxExtra: 2`）
  - `CHK-F02-08`（新曲预读先标出重复乐段、只重点攻坚 B 段难点自查）
- **必要步骤**：`["EX-F02-08", "EX-F02-P08", "CHK-F02-08"]`。

### `F02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/F02/media/half-whole-steps.svg` | **新增（原创）** | `L05` |
| SVG | `units/F02/media/major-minor-keys.svg` | **新增（原创）** | `L06` |
| SVG | `units/F02/media/chord-functions-map.svg` | **新增（原创）** | `L07` |
| SVG | `units/F02/media/musical-form-aba.svg` | **新增（原创）** | `L08` |
| MusicXML | `units/F02/scores/chromatic-steps.musicxml` | **新增（原创）** | `L05`（短练） |
| MusicXML | `units/F02/scores/play-bumblebee-motif.musicxml` | **新增（公版《野蜂飞舞》极简半音 4 小节）** | `L05`（末尾演奏） |
| MusicXML | `units/F02/scores/sunny-cloudy.musicxml` | **新增（原创）** | `L06`（短练） |
| MusicXML | `units/F02/scores/play-schubert-lullaby-g.musicxml` | **新增（舒伯特《摇篮曲》G 调 4 小节）** | `L06`（末尾演奏） |
| MusicXML | `units/F02/scores/chord-home-road.musicxml` | **新增（原创）** | `L07`（短练） |
| MusicXML | `units/F02/scores/play-canon-chords.musicxml` | **新增（帕赫贝尔《卡农》C 调和声 8 小节）** | `L07`（末尾演奏） |
| MusicXML | `units/F02/scores/three-part-poem.musicxml` | **新增（原创）** | `L08`（短练） |
| MusicXML | `units/F02/scores/play-mozart-aba.musicxml` | **新增（莫扎特风格 ABA 8 小节完整曲）** | `L08`（末尾演奏） |

---

## 6. 制作与验收标准

- 课程包校验：`npm.cmd run course:validate -- courses/piano-foundations` 通过（2 单元 8 课，`unsupportedCapabilities: []`）。
- 打包与浏览器验收：`npm.cmd run course:pack` 打包后在独立数据目录导入，Playwright 验证 `F01 + F02` 全部 11 张 SVG 与 15 份 MusicXML 示范谱／练习页加载与渲染无报错。
- 全量回归：`npm.cmd run docs:check` 与 `npm.cmd test` 保持全通过。

---

## 7. `v2.0.0` 五阶讲练穿插重构蓝图（范式 G · 声音先行体验式＋双轨穿插 · 5–6 练/课 · Batch V2-4）

依据 [v2 课程设计标准（v2.0.0）](v2-course-design-standard.md)，通识课最忌“干讲 300 字乐理再练琴”。`v2.0.0` 将 **`F01` 改为极简双轨穿插**（讲一个物理动作马上 2–4 小节上手），将 **`F02` 全面改为「声音先行发现式」**（先听/先弹大调 vs 小调、半音 vs 全音对比微练感受声音情绪，再揭晓乐理规律，最后用经典名曲印证）。全包 100% 保留 `v1.0.0` 既有 `S01–S08` / `P01–P08` / `EX-F*` / `REM-F*` / `CHK-F*` ID。

### 7.1 课内讲练穿插节奏（单课 12–20 分钟）
1. `## 阶段 1 · 直觉体验 / 键位初探`（短讲 40–60 字或先听弹对比 → `W1/W2` 2–4 小节零压力直觉微练，推荐可选）
2. `## 阶段 2 · 规律揭晓与巩固强化`（短讲 60 字＋SVG图解 → `D1` 4 小节规律验证短练）
3. `## 阶段 3 · 音乐化过渡小句`（短讲 50 字 → `DEMO` ＋ 既有 `Sxx` 过渡练）
4. `## 阶段 4 · 课末完整启蒙/经典小曲`（短讲 50 字 → `DEMO` ＋ 慢速/主演奏 `Pxx` ＋ `REM` ＋ `CHK`）

### 7.2 全 8 课 `v2.0.0` 逐课 5–6 练设计总表（`★` = `requiredSteps` 必做；`○` = 推荐可选）

| 课次 | 练习数 | ① 直觉探索 / 热身（`○` 可选） | ② 规律巩固强化 | ③ 融合短练（保留 `Sxx`） | ④ 课末完整小曲（保留 `Pxx`） | ⑤ 挑战（`○` 可选） |
|---|---:|---|---|---|---|---|
| **F01-L01** 61 键、坐姿与中央 C | 5 | `W1` 4小节从低到高找全部`C3/C4/C5`大谱表交替(`both`,wait) | `D1` `★` 4小节中央C慢稳拍敲击(`R`,rhythm) | `EX-F01-01` `★` `S01` 《中央C敲门声》(`R`,wait) | `PW` `★` `P01` 慢速找拍(`R`,wait)<br>`EX-F01-P01` `★` 《铃儿响叮当》C4(`R`,rhythm) + `CHK-F01-01` | — |
| **F01-L02** 黑键分组秒认 7 白键 | 5 | `W1` 4小节2黑键组定位`C/D/E`(`R`,wait)<br>`W2` 4小节3黑键组定位`F/G/A/B`(`R`,wait) | `D1` `★` 4小节随机跨组秒认白键(`R`,wait) | `EX-F01-02` `★` `S02` 《白键寻宝图》(`R`,wait) | `EX-F01-P02` `★` 《伦敦桥》(`R`,wait) + `CHK-F01-02` | — |
| **F01-L03** 1–5 指与触键力度（双轨） | 6 | `W1` 4小节右手1–5指编号找键(`R`,wait)<br>`W2` 4小节左手5–1指镜像找键(`L`,wait) | `D1` `★` 4小节单音轻重速度对比(`R`,wait+dyn) | `EX-F01-03` `★` `S03` 《轻重问答》(`R`,wait+dyn) | `EX-F01-P03` `★` 《两只老虎》回声(`R`,wait+dyn) + `CHK-F01-03` | `C1` `P03` 跟拍回声演出(`R`,rhythm+dyn) |
| **F01-L04** 科学练琴四步与启程曲 | 5 | `W1` `S04` M1–4 前半段切片(`R`,wait) | `D1` `★` `S04` M5–8 后半段切片(`R`,wait) | `EX-F01-04` `★` `S04` 8小节找键(`R`,wait) | `EX-F01-05` `★` 《晨光漫步》完整(`R`,rhythm+`REM`) + `CHK-F01-04` | `C1` `S04` `1.0×` 轻快毕业挑战 |
| **F02-L05** 全音、半音与黑键 | 6 | `W1` 4小节天然半音`E-F/B-C`听感(`R`,wait)<br>`W2` 4小节白黑键半音爬行(`R`,wait) | `D1` `★` 4小节全音 vs 半音耳朵对比(`R`,wait) | `EX-F02-05` `★` `S05` 《黑键探秘》(`R`,wait) | `PW` `★` `P05` 《野蜂》慢速(`R`,wait)<br>`EX-F02-P05` `★` 《野蜂》极简半音(`R`,rhythm) + `CHK-F02-05` | — |
| **F02-L06** 大小调色彩与调号 | 6 | `W1` 4小节C大调明亮vsA小调忧伤对比(`R`,wait) | `D1` `★` 4小节G大调`F♯`音阶体验(`R`,wait)<br>`D2` `★` `P06` 左手G调摇篮托底(`L`,rhythm) | `EX-F02-06` `★` `S06` 《晴天与阴天》(`R`,wait) | `PW` `★` `P06` 舒伯特慢合(`both`,wait)<br>`EX-F02-P06` `★` 舒伯特《摇篮曲》G调(`both`,rhythm+`REM`) + `CHK-F02-06` | — |
| **F02-L07** 三和弦与 I–IV–V–vi | 6 | `W1` 4小节听辨大三C vs 小三Am(`L`,wait) | `D1` `★` 4小节左手`C→G→Am→F`抓握(`L`,wait)<br>`D2` `★` `P07` 左手卡农低音线(`L`,rhythm+dur) | `EX-F02-07` `★` `S07` 《和弦回家路》(`both`,wait) | `PW` `★` `P07` 《卡农》慢合(`both`,wait)<br>`EX-F02-P07` `★` 帕赫贝尔《卡农》(`both`,rhythm+dur+`REM`) + `CHK-F02-07` | — |
| **F02-L08** 曲式分段 AB / ABA | 6 | `W1` `P08` A/A'段 M1–2+M7–8 对照切片(`both`,wait) | `D1` `★` `P08` B段 M3–6 对比展开切片(`both`,wait)<br>`D2` `★` `P08` 左手伴奏骨架(`L`,rhythm) | `EX-F02-08` `★` `S08` 《三段小诗》(`both`,wait) | `EX-F02-P08` `★` 莫扎特风格ABA(`both`,rhythm+`REM`) + `CHK-F02-08` | `C1` `P08` `1.0×` 曲式完整毕业挑战 |

- **已交付实测资产（Batch V2-4 · 2026-12-04）**：全包 2 单元 8 课合计 **45 个正文练习**（31 必做 ＋ 14 推荐可选，均 5.6 练/课）＋ **4 项隐藏 `0.75×` 补练 `REM`**，保留 11 张 SVG 与 15 份既有曲谱并新增 **19 份** 4 小节听感对比／键位探索／曲式切片谱（合计 **34 份 MusicXML、529 音符**）；100% 保留 `v1.0.0` 既有 ID，已通过 `course:verify --check-all-exercises`（45/45 真浏览器启动通过）及生产引擎全 49 项配置审计。
