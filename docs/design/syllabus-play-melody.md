# `piano-play-melody` 子大纲细化规格（`PM01` 旋律 1 ＋ `PM02` 旋律 2 ＋ `PM03` 旋律 3 · 完整版）

更新：2026-12-03｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-play-melody/`（`v1.0.0` 已交付；**已补齐 `v2.0.0` 五阶讲练穿插蓝图，对应重构批次 Batch V2-1**）

---

## 1. 板块定位与边界分析

**`PM01` 演奏 · 旋律 1** 是整个 Lv.1 入门层的**经典曲目成果验收站**（多前置：`I01 结合·初级` + `R01 识谱·入门`）。前面 5 个基础板块每课末尾均配置了 4–8 小节截取片段或原创小曲，而本单元集中承接 4 首完整的经典公版名曲，让学习者在每一课都能完整弹完一首“能弹给家人朋友听”的代表作，收获极强成就感。

### 1.1 曲目递进与脱拐策略

| 课次 | 经典名曲（100% 公版自编） | 核心检验点 | 推荐视图 |
|---|---|---|---|
| **`L01`** | 《玛丽有只小羊羔》 | 纯谱面单手读谱 + 同音重复轻巧回弹 | `sheet`（验收 `R01` 成果） |
| **`L02`** | 《小星星》（12 小节完整版） | 纯谱面 4/4 稳拍 + 首次右手 5 指局部微伸 `A4` | `sheet`（验收 `R01 + B01`） |
| **`L03`** | 贝多芬《欢乐颂》（双手入门版） | 双手同步落键 + 二分/全音符低音托底 | `combined`（降低首次双手名曲焦虑） |
| **`L04`** | 德沃夏克《自新大陆》Largo 主题（双手） | 慢速抒情长音歌唱性 + 双手平衡 + Lv.2 路线分叉引导 | `combined`（`PM02` 起全面切 `sheet`） |

### 1.2 对应原总大纲知识项与前置关系
- **多前置建议**：`piano-integration:I01` + `piano-reading:R01`。
- **下游去向**：通关 `PM01` 即宣告 **Lv.1 入门层毕业**，可按兴趣进入：
  - 全能／独奏线 → `F02 / R02 / B02 / T02 → I02 → PM02`；
  - 流行和弦线 → `F02 + T02 → PC01`（万能四和弦）。
- **覆盖原知识项**：`U01–U06` 阶段综合曲目应用。

---

## 2. 课程包工程结构（`courses/piano-play-melody/`）

```text
courses/piano-play-melody/
  course.json           # formatVersion: 1, courseId: "piano-play-melody", track: "play-melody"
  SOURCES.md
  units/
    PM01/               # 本细化规格覆盖范围（4 课）
      unit.json
      L01.md ~ L04.md
      scores/*.musicxml # 4 份 MusicXML（100% 复用 piano-starter 已验证谱例）
    PM02/               # 旋律 2：移位、调性与表情小品（5 课，全 sheet，已细化）
      unit.json
      L05.md ~ L09.md
      scores/*.musicxml # 5 份完整公版名曲（复用 2 份 + 新增 3 份）
    PM03/               # 旋律 3：完整风格独奏作品（5 课，全 sheet，已细化）
      unit.json
      L10.md ~ L14.md
      scores/*.musicxml # 5 份新增 16 小节跨时期完整独奏作品
```

---

## 3. `PM01` 逐课细化规格（4 节微课）

### `L01` · 经典单手旋律：《玛丽有只小羊羔》（约 5 分钟）

- **单课目标**：纯五线谱独立弹完第一首完整童谣名曲，做到同音重复（`E-E-E`、`D-D-D`）轻巧回弹、第 4 小节三度小跳（`E4→G4`）手掌不晃动。
- **练习谱例**：`S01` `scores/mary-lamb.musicxml`（**复用 `piano-starter/U01`**，4/4，`♩=84`，C4–G4，8 小节，26 音符）。
- **交互块与配置**：
  - `DEMO-PM01-01`：`demo.synth`，`score: S01`，`speed: 0.9`
  - `EX-PM01-01`：`practice.wait`，`score: S01`，`hand: "R"`，`speed: 0.9`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `EX-PM01-02`：`practice.rhythm`，`score: S01`，`hand: "R"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
  - `CHK-PM01-01`：`self-check` ——「重复音放松自查：连续重复音（`E-E-E`）时是否靠指尖回弹而非小臂上下砸键？」
- **必要步骤**：`["EX-PM01-01", "EX-PM01-02", "CHK-PM01-01"]`。

---

### `L02` · 稳拍名曲：《小星星》（首次局部扩指 `A4`）（约 6 分钟）

- **单课目标**：纯五线谱跟拍弹完 12 小节完整版《小星星》，并在第 2、10 小节第一次体验小指（5 指）向右微伸一颗键弹 `A4` 后自然收回（为 `T02` 扩缩指提前埋下伏笔）。
- **练习谱例**：`S02` `scores/twinkle-steady.musicxml`（**复用 `piano-starter/U03`**，4/4，`♩=84`，C4–A4，12 小节，42 音符）。
- **交互块与配置**：
  - `DEMO-PM01-02`：`demo.synth`，`score: S02`，`speed: 0.9`
  - `EX-PM01-03`：`practice.wait`，`score: S02`，`hand: "R"`，`speed: 0.9`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `EX-PM01-04`：`practice.rhythm`，`score: S02`，`hand: "R"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 0, minAccurate: 8, maxExtra: 2 }`
- **必要步骤**：`["EX-PM01-03", "EX-PM01-04"]`。

---

### `L03` · 双手名曲里程碑：《欢乐颂》双手入门版（约 7 分钟）

- **单课目标**：结合 `I01` 练就的双手同步落键技巧，稳健弹完贝多芬《第九交响曲》经典主题双手版，重点拿下第 3、7、8 小节的二分音符低音同步。
- **练习谱例**：`S03` `scores/ode-to-joy-both.musicxml`（**复用 `piano-starter/U06`**，4/4，`♩=84`，大谱表 C3–G3 & C4–G4，8 小节，39 音符）。
- **交互块与配置**：
  - `DEMO-PM01-03`：`demo.synth`，`score: S03`，`speed: 0.9`
  - `EX-PM01-05`：`practice.wait`，`score: S03`，`hand: "both"`，`speed: 0.85`，`layout: "combined"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 2 }`
  - `EX-PM01-06`：`practice.rhythm`，`score: S03`，`hand: "both"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`，`remediationRef: "REM-PM01-06"`
  - `REM-PM01-06`：`practice.rhythm`，`score: S03`，`hand: "both"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxExtra: 2 }`
- **必要步骤**：`["EX-PM01-05", "EX-PM01-06"]`。

---

### `L04` · Lv.1 结业音乐会：《自新大陆》Largo 主题（双手）（约 7 分钟）

- **单课目标**：在宽广舒缓的 `♩=68` 速度中完整呈现德沃夏克《自新大陆》主题，综合检验双手齐落、长音按满与右手歌唱性，并完成 Lv.1 结业复盘与 Lv.2 路线选择。
- **练习谱例**：`S04` `scores/new-world-largo.musicxml`（**复用 `piano-starter/U06`**，4/4，`♩=68`，大谱表 C3–G3 & C4–G4，8 小节，21 音符）。
- **交互块与配置**：
  - `DEMO-PM01-04`：`demo.synth`，`score: S04`，`speed: 0.9`
  - `EX-PM01-07`：`practice.rhythm` + `practice.duration`，`score: S04`，`hand: "both"`，`speed: 0.9`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`，`remediationRef: "REM-PM01-07"`
  - `REM-PM01-07`：`practice.rhythm` + `practice.duration`，`score: S04`，`hand: "both"`，`speed: 0.75`，`layout: "combined"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 1, maxShortHold: 1, minHoldRatio: 0.75 }`
  - `CHK-PM01-04`：`self-check` ——「Lv.1 结业歌唱性与平衡自查：全曲长音是否饱满连贯、右手旋律比左手温暖低音更突出，且你已准备好迈向 Lv.2（选独奏线还是流行和弦线）？」
- **必要步骤**：`["EX-PM01-07", "CHK-PM01-04"]`。

---

## 4. `PM01` 素材复用与新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| MusicXML | `units/PM01/scores/mary-lamb.musicxml` | 复用 `courses/piano-starter/units/U01/scores/mary-lamb.musicxml` | `L01` |
| MusicXML | `units/PM01/scores/twinkle-steady.musicxml` | 复用 `courses/piano-starter/units/U03/scores/twinkle-steady.musicxml` | `L02` |
| MusicXML | `units/PM01/scores/ode-to-joy-both.musicxml` | 复用 `courses/piano-starter/units/U06/scores/ode-to-joy-both.musicxml` | `L03` |
| MusicXML | `units/PM01/scores/new-world-largo.musicxml` | 复用 `courses/piano-starter/units/U06/scores/new-world-largo.musicxml` | `L04` |

> 4 份经典名曲 MusicXML **100% 复用** `piano-starter` 已通过真浏览器验证的谱例，零新增制谱成本。

---

## 5. `PM02` 演奏 · 旋律 2：移位、调性与表情小品（5 课：`L05–L09`，全 `sheet` 纯五线谱）

- **多前置建议**：`piano-integration:I02` + `piano-reading:R02` + `piano-technique:T02`。
- **核心策略**：从本单元起**全部 5 课统一采用 `layout: "sheet"`（纯五线谱验收）**，用 5 首极高知名度的公版独奏小品综合验收 Lv.2 全部识谱、调号、穿跨指、移位、八分音符与强弱表情技能。
- **覆盖原知识项**：`U07–U10` 完整曲目验收与风格启蒙。

### `L05` · 海顿《惊愕交响曲》主题双手版（约 6 分钟）
- **单课目标**：纯五线谱完整演奏 8 小节双手版，清晰弹出前 4 小节轻巧 `p` 断奏与后 4 小节饱满 `f` 连奏的幽默戏剧反差。
- **练习谱例**：`S05` `scores/surprise-symphony.musicxml`（**复用 `piano-starter/U07`**，4/4，`♩=84`，8 小节大谱表）。
- **交互块与配置**：`DEMO-PM02-05` + `EX-PM02-05`（`rhythm + dynamics`, both, `sheet`, relaxed, `maxMissed: 1, maxDynamicErrors: 2`）+ `CHK-PM02-05`（断奏手腕弹性与 `p→f` 惊喜感自查）。
- **必要步骤**：`["EX-PM02-05", "CHK-PM02-05"]`。

### `L06` · 《奇异恩典》3/4 拍双手表情版（约 7 分钟）
- **单课目标**：纯五线谱演奏 12 小节完整强弱拱形（`p → mf → f → mf → p`），综合检验 3/4 拍长音按满、局部 `A4` 扩指与温柔歌唱性。
- **练习谱例**：`S06` `scores/amazing-grace.musicxml`（**复用 `piano-starter/U08`**，3/4，`♩=72`，12 小节大谱表）。
- **交互块与配置**：`DEMO-PM02-06` + `EX-PM02-06`（`rhythm + duration + dynamics`, both, `sheet`, relaxed, `maxMissed: 1, maxShortHold: 2, minDynamicContrast: 12`, `remediationRef: REM-PM02-06` 0.75×）+ `CHK-PM02-06`（强弱拱形线条与句尾轻落自查）。
- **必要步骤**：`["EX-PM02-06", "CHK-PM02-06"]`。

### `L07` · 英格兰古谣《绿袖子（Greensleeves）》A 小调简版（约 7 分钟）
- **单课目标**：体验纯正悠远的小调旋律色彩，在纯五线谱上准确应对临时升号 `F♯4 / G♯4`、弱起进入与左手柔和分解伴奏。
- **练习谱例**：`S07` `scores/greensleeves-am.musicxml`（**新增（公版自编）**，3/4，`♩=76`，A 小调，12 小节大谱表，音域 `A2–E5`，含弱起、`F♯/G♯` 临时升号与左手二分/分解伴奏）。
- **交互块与配置**：`DEMO-PM02-07` + `EX-PM02-07`（`wait`, both, `sheet`）+ `EX-PM02-08`（`rhythm + duration`, both, `sheet`, relaxed, `maxMissed: 2, maxShortHold: 2`, `remediationRef: REM-PM02-08` 0.75×）。
- **必要步骤**：`["EX-PM02-07", "EX-PM02-08"]`。

### `L08` · 巴赫／佩措尔德《G 大调小步舞曲》原调入门版（约 8 分钟）
- **单课目标**：用**原调 G 大调（1♯ 调号 `F♯`）**完整弹完经典 16 小节 A 段，综合检验调号读谱、成对八分音符均匀跑动、穿跨指与优雅三拍舞曲律动。
- **练习谱例**：`S08` `scores/minuet-g-major.musicxml`（**新增（公版自编）**，3/4，`♩=92`，G 大调 1♯，16 小节大谱表，音域 `G2–G5`，忠实保留经典旋律线条与简化低音对位）。
- **交互块与配置**：`DEMO-PM02-08` + `EX-PM02-09`（`wait`, both, `sheet`）+ `EX-PM02-10`（`rhythm`, both, `sheet`, relaxed, `maxMissed: 2, maxExtra: 3`, `remediationRef: REM-PM02-10` 0.75×）+ `CHK-PM02-08`（G 大调 `F♯` 无遗漏与三拍轻盈感自查）。
- **必要步骤**：`["EX-PM02-09", "EX-PM02-10", "CHK-PM02-08"]`。

### `L09` · Lv.2 独奏毕业礼：贝多芬《致爱丽丝》A 段入门版（约 8 分钟）
- **单课目标**：拿下无数琴童与成人梦寐以求的经典名曲 A 段！综合检验临时升号 `D♯5 / G♯4`、左右手接力分解伴奏、踏板支线提示（无踏板亦优雅可弹）与柔和渐弱收尾。
- **练习谱例**：`S09` `scores/fur-elise-intro.musicxml`（**新增（公版自编）**，3/4 简化记谱，`♩=78`，A 小调，12 小节完整经典 A 段，音域 `A2–E5`，保留标志性 `E5–D♯5–E5–D♯5–E5–B4–D5–C5–A4` 与左右手流畅分解接力）。
- **交互块与配置**：`DEMO-PM02-09` + `EX-PM02-11`（`wait`, both, `sheet`）+ `EX-PM02-12`（`rhythm + dynamics`, both, `sheet`, relaxed, `maxMissed: 2, minDynamicContrast: 10`, `remediationRef: REM-PM02-12` 0.75×）+ `CHK-PM02-09`（Lv.2 独奏线毕业复盘：左右手分解接力均匀无断层、情感柔和连贯）。
- **必要步骤**：`["EX-PM02-11", "EX-PM02-12", "CHK-PM02-09"]`。

### `PM02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| MusicXML | `units/PM02/scores/surprise-symphony.musicxml` | 复用 `courses/piano-starter/units/U07/scores/surprise-symphony.musicxml` | `L05` |
| MusicXML | `units/PM02/scores/amazing-grace.musicxml` | 复用 `courses/piano-starter/units/U08/scores/amazing-grace.musicxml` | `L06` |
| MusicXML | `units/PM02/scores/greensleeves-am.musicxml` | **新增（公版《绿袖子》A 小调 12 小节）** | `L07` |
| MusicXML | `units/PM02/scores/minuet-g-major.musicxml` | **新增（巴赫/佩措尔德《G 大调小步舞曲》16 小节）** | `L08` |
| MusicXML | `units/PM02/scores/fur-elise-intro.musicxml` | **新增（贝多芬《致爱丽丝》A 段 12 小节）** | `L09` |

---

## 6. `PM03` 演奏 · 旋律 3：完整风格独奏作品（5 课：`L10–L14`，全 `sheet` 纯五线谱终极独奏会）

- **多前置建议**：`piano-integration:I03` + `piano-reading:R03` + `piano-technique:T03`。
- **核心策略**：本单元是整套**古典／独奏读谱线的终极毕业音乐会**——全部 5 课继续坚持 **`layout: "sheet"`（纯五线谱）**，每课交付一首 **16 小节完整结构** 的跨时期代表作品（巴洛克复调 → 浪漫风格技巧小品 → 古典奏鸣曲呈示部 → 浪漫歌唱小品 → 现代轻音乐 ABA 终极毕业独奏），音域严格控制在 61 键 `C2–C7` 内，全部配 `0.75×` 慢速补练，让学习者真正拥有 5 首随时可登台或录视频分享的保留曲目！
- **覆盖原知识项**：`U15–U17`、`K24`（曲式分析）、`K29`（风格把握）、`K32`（整曲演出准备）。

### `L10` · 巴洛克复调小品：巴赫《D 小调小步舞曲 BWV Anh.132》简编版（约 8 分钟）
- **单课目标**：用 `1♭`（D 小调）纯五线谱完整演奏 16 小节巴洛克双声部小步舞曲（区别于 `PM02` 的 G 大调小步舞曲），体会典雅略带忧郁的小调色彩与清晰独立的低音对位线条。
- **练习谱例**：`S10` `scores/bach-minuet-dm.musicxml`（**新增（公版自编）**，3/4，`♩=92`，D 小调 1♭，16 小节完整 A+B 段大谱表，音域 `D3–F5`，含清晰巴洛克二声部对位与装饰音提示）。
- **交互块与配置**：
  - `DEMO-PM03-10`：`demo.synth`，`score: S10`，`speed: 0.9`
  - `EX-PM03-10`：`practice.wait`，`score: S10`，`hand: "both"`，`speed: 0.85`，`layout: "sheet"`，`passRules: { requireComplete: true, maxSkipped: 0, maxWrongCount: 3 }`
  - `EX-PM03-11`：`practice.rhythm`，`score: S10`，`hand: "both"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`sounds: { otherHand: true, demo: false, metronome: true }`，`passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3 }`，`remediationRef: "REM-PM03-11"`（`0.75×`）
  - `CHK-PM03-10`：`self-check` ——「巴洛克清晰触键自查：是否避免浑浊糊音、左手独立旋律线和右手同样清晰有条理？」
- **必要步骤**：`["EX-PM03-10", "EX-PM03-11", "CHK-PM03-10"]`。

---

### `L11` · 浪漫技巧小品：布格缪勒 Op.100 No.2《阿拉伯风格曲》入门完整版（约 8 分钟）
- **单课目标**：攻克钢琴考级与成人自学必弹神曲！在纯五线谱上驾驭利落弹性断奏和弦柱式、灵巧流畅的右手音阶跑动，以及 `p → cresc. → f` 的鲜明戏剧对比。
- **练习谱例**：`S11` `scores/burgmuller-arabesque.musicxml`（**新增（公版自编）**，2/4，`♩=96`，A 小调，16 小节完整主题大谱表，音域 `A2–E5`，保留标志性紧凑伴奏节奏与右手灵动音型）。
- **交互块与配置**：
  - `DEMO-PM03-11`：`demo.synth`，`score: S11`，`speed: 0.9`
  - `EX-PM03-12`：`practice.wait`，`score: S11`，`hand: "both"`，`speed: 0.85`，`layout: "sheet"`
  - `EX-PM03-13`：`practice.rhythm` + `practice.dynamics`，`score: S11`，`hand: "both"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`passRules: { requireComplete: true, maxMissed: 2, minDynamicContrast: 12 }`，`remediationRef: "REM-PM03-13"`（`0.75×`）
  - `CHK-PM03-11`：`self-check` ——「灵动颗粒感自查：断奏和弦是否短促有弹性、右手快音跑动是否均匀不赶拍？」
- **必要步骤**：`["EX-PM03-12", "EX-PM03-13", "CHK-PM03-11"]`。

---

### `L12` · 古典奏鸣曲启蒙：克莱门蒂 Op.36 No.1《C 大调小奏鸣曲》第一乐章呈示部（约 8 分钟）
- **单课目标**：体验古典主义奏鸣曲式的阳光明朗结构（主部主题 → 过渡句 → 属调副部），精准控制粒粒分明的非连音与阿尔贝蒂／简洁低音配合，弹出如莫扎特般通透爽朗的古典音色。
- **练习谱例**：`S12` `scores/clementi-op36-1-expo.musicxml`（**新增（公版自编）**，4/4，`♩=96`，C 大调，16 小节第一乐章呈示部完整大谱表，音域 `C3–G5`）。
- **交互块与配置**：
  - `DEMO-PM03-12`：`demo.synth`，`score: S12`，`speed: 0.9`
  - `EX-PM03-14`：`practice.wait`，`score: S12`，`hand: "both"`，`speed: 0.85`，`layout: "sheet"`
  - `EX-PM03-15`：`practice.rhythm` + `practice.dynamics`，`score: S12`，`hand: "both"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`passRules: { requireComplete: true, maxMissed: 2, maxExtra: 3, minDynamicContrast: 10 }`，`remediationRef: "REM-PM03-15"`（`0.75×`）
  - `CHK-PM03-12`：`self-check` ——「古典曲式认知自查：你能指出主部主题与属调副部在哪里切换，并弹出清晰句读吗？」
- **必要步骤**：`["EX-PM03-14", "EX-PM03-15", "CHK-PM03-12"]`。

---

### `L13` · 浪漫派歌唱小品：柴可夫斯基《少年钢琴曲集·甜梦》C 调简编（约 8 分钟）
- **单课目标**：用温柔深沉的连奏唱出柴可夫斯基笔下如梦似幻的 3/4 拍长线条，检验右手歌唱性音量引领（70%）、左手柔和内声部托底（30%）与饱满时值保持。
- **练习谱例**：`S13` `scores/tchaikovsky-sweet-dreams.musicxml`（**新增（公版自编）**，3/4，`♩=74`，C 大调，16 小节大谱表，音域 `C3–G5`，含长连奏乐句、`p → mf → f → p` 拱形动态与可选踏板标记）。
- **交互块与配置**：
  - `DEMO-PM03-13`：`demo.synth`，`score: S13`，`speed: 0.9`
  - `EX-PM03-16`：`practice.rhythm` + `practice.duration` + `practice.dynamics`，`score: S13`，`hand: "both"`，`speed: 0.9`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`passRules: { requireComplete: true, maxMissed: 2, maxShortHold: 2, minDynamicContrast: 12 }`，`remediationRef: "REM-PM03-16"`（`0.75×`）
  - `CHK-PM03-13`：`self-check` ——「浪漫派歌唱性自查：长音是否自然延续不断气、乐句高潮是否柔美展开而非生硬砸键？」
- **必要步骤**：`["EX-PM03-16", "CHK-PM03-13"]`。

---

### `L14` · 独奏线终极毕业曲：现代抒情独奏《月光下的信笺》（ABA 三部曲式）（约 9 分钟）
- **单课目标**：综合运用全部技能树所学的 G 大调（1♯）纯谱面读谱、左手流动分解琶音、右手附点与切分歌唱以及完整 `p → mf → f → p` 强弱曲线，一气呵成献上 16 小节原创现代轻音乐抒情独奏（附可选延音踏板支线指引，无踏板亦可手连奏完美演绎），宣告 **`piano-play-melody` 独奏线终极毕业**！
- **练习谱例**：`S14` `scores/moonlight-letter-solo.musicxml`（**新增（原创完整毕业独奏曲）**，4/4，`♩=76`，G 大调 1♯，16 小节 ABA 完整曲式大谱表：A 段 4 小节静谧倾诉 → B 段 8 小节流动琶音与附点/切分推向情感高潮 → A' 段 4 小节柔和渐弱回归，音域 `G2–G5`）。
- **交互块与配置**：
  - `DEMO-PM03-14`：`demo.synth`，`score: S14`，`speed: 0.95`
  - `EX-PM03-17`：`practice.wait`，`score: S14`，`hand: "both"`，`speed: 0.85`，`layout: "sheet"`
  - `EX-PM03-18`：`practice.rhythm` + `practice.duration` + `practice.dynamics`，`score: S14`，`hand: "both"`，`speed: 0.95`，`layout: "sheet"`，`rhythmTolerance: "relaxed"`，`passRules: { requireComplete: true, maxMissed: 2, maxShortHold: 2, minDynamicContrast: 15 }`，`remediationRef: "REM-PM03-18"`（`0.75×`）
  - `CHK-PM03-14`：`self-check` ——「独奏线终极毕业礼自查：① 全曲 ABA 三段情绪层次是否分明？② 遇到小瑕疵能否稳拍不停顿顺畅收尾？（有延音踏板可自检换和弦清晰度；恭喜达成独奏线毕业，推荐录制一段属于自己的纪念视频！）」
- **必要步骤**：`["EX-PM03-17", "EX-PM03-18", "CHK-PM03-14"]`。

### `PM03` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| MusicXML | `units/PM03/scores/bach-minuet-dm.musicxml` | **新增（巴赫《D 小调小步舞曲 BWV Anh.132》16 小节）** | `L10` |
| MusicXML | `units/PM03/scores/burgmuller-arabesque.musicxml` | **新增（布格缪勒 Op.100 No.2《阿拉伯风格曲》16 小节）** | `L11` |
| MusicXML | `units/PM03/scores/clementi-op36-1-expo.musicxml` | **新增（克莱门蒂 Op.36 No.1《小奏鸣曲》呈示部 16 小节）** | `L12` |
| MusicXML | `units/PM03/scores/tchaikovsky-sweet-dreams.musicxml` | **新增（柴可夫斯基《甜梦》C 调简编 16 小节）** | `L13` |
| MusicXML | `units/PM03/scores/moonlight-letter-solo.musicxml` | **新增（原创现代抒情毕业独奏《月光下的信笺》16 小节）** | `L14` |

---

## 7. 全包制作与验收标准
- 覆盖 `PM01 + PM02 + PM03` 共 **3 单元 14 课**，14 首完整代表作（`PM01` 4 首复用 + `PM02` 2 复用/3 新增 + `PM03` 5 新增），其中 `PM02–PM03` 连续 10 课全 `sheet` 纯五线谱脱拐验收；通过 `course:validate`、`course:pack` 与 Playwright 全 14 课验收。

---

## 8. `v2.0.0` 五阶讲练穿插重构蓝图（范式 E · 曲目分段切片独奏 · 5–8 练/课 · Batch V2-1）

依据 [v2 课程设计标准（v2.0.0）](v2-course-design-standard.md)，独奏曲库不插入无关机械练习，而是按 **范式 E「曲目分段切片独奏」** 把每一首 8–16 小节名曲拆解为“**难句/A段切片热身 → 左手独立扫顺 → 右手流畅定指法 → 全曲双手慢速串联（`wait`）→ 完整音乐会演出（`rhythm` ＋ `REM`）→ 原速精演挑战（可选）**”的实战阶梯。全包 100% 保留 `v1.0.0` 既有 `S01–S14` / `EX-PM*` / `REM-PM*` / `CHK-PM*` ID 与 `PM02–PM03` 全线 `sheet` 红线。

### 8.1 课内讲练穿插节奏（单课 15–30 分钟）
1. `## 阶段 1 · 作品导赏与核心难句切片`（短讲风格定位＋本曲最难 4 小节 → `W1` 可选 4 小节难句切片谱）
2. `## 阶段 2 · 分手独立扫顺`（短讲左右手声部角色 → `D1` 左手独立 `hand:"L"` ＋ `D2` 右手独立 `hand:"R"`，直接复用整曲 `Sxx`）
3. `## 阶段 3 · 全曲慢速合手串联`（短讲曲式地图与换段衔接 → `DEMO` 全曲示范 ＋ `wait` 全曲慢速合手）
4. `## 阶段 4 · 完整音乐会演出验收`（短讲强弱拱形与呼吸 → 既有 `rhythm` 主演出 ＋ `REM` ＋ `CHK`）
5. `## 阶段 5 · 音乐会原速挑战（推荐可选）`（`C1` 原速 `1.0×` 或 `standard` 精演）

### 8.2 全 14 课 `v2.0.0` 逐课 5–8 练设计总表（`★` = `requiredSteps` 必做；`○` = 推荐可选）

| 课次 | 练习数 | ① 难句/段落切片（`○` 可选） | ② 分手 / 分段强化 | ③ 全曲慢速串联（`wait`） | ④ 音乐会完整演出（`rhythm`） | ⑤ 演出延伸（`○` 可选） |
|---|---:|---|---|---|---|---|
| **PM01-L01** 《玛丽有只小羊羔》(`sheet`) | 5 | `W1` M1–4 前半句慢认(`R`,wait) | `D1` `★` M5–8 后半句收束(`R`,wait)<br>`D2` `○` M1–4 稳拍(`R`,rhythm) | `EX-PM01-01` `★` `S01` 全曲(`R`,wait) | `EX-PM01-02` `★` `S01` 全曲(`R`,rhythm) + `CHK-PM01-01` | — |
| **PM01-L02** 《小星星》(`sheet`) | 6 | `W1` M1–2 `G4→A4` 扩指切片(`R`,wait) | `D1` `★` A段 M1–4(`R`,rhythm)<br>`D2` `★` B段 M5–8 模进(`R`,rhythm) | `EX-PM01-03` `★` `S02` 12小节(`R`,wait) | `EX-PM01-04` `★` `S02` 12小节(`R`,rhythm) | `C1` `S02` `1.0×` 晶莹原速挑战 |
| **PM01-L03** 《欢乐颂》双手 | 6 | `W1` `S03` 左手低音托底(`L`,rhythm) | `D1` `★` `S03` 右手主旋律(`R`,rhythm)<br>`D2` `★` M3–4/M7–8 换低音切片(`both`,wait) | `EX-PM01-05` `★` `S03` 全曲(`both`,wait) | `EX-PM01-06` `★` `S03` 全曲(`both`,rhythm+`REM`) | `C1` `S03` `1.0×` 庄严原速挑战 |
| **PM01-L04** 《自新大陆》Largo | 6 | `W1` `S04` 左手长音托底(`L`,rhythm+dur) | `D1` `★` `S04` 右手长弓歌唱(`R`,rhythm+dur)<br>`D2` `★` M5–8 活跃切换与收束切片(`both`,wait) | `PW` `★` `S04` 全曲慢速合手(`both`,wait) | `EX-PM01-07` `★` `S04` 结业演出(`both`,rhythm+dur+`REM`) + `CHK-PM01-04` | `C1` `S04` `minHoldRatio:0.82` 极连歌唱挑战 |
| **PM02-L05** 海顿《惊愕》(`sheet`) | 6 | `W1` `S05` 左手轻托(`L`,rhythm) | `D1` `★` `S05` 右手断连对比(`R`,rhythm+dyn)<br>`D2` `★` M3–6 `p→f` 突强切片(`both`,wait+dyn) | `PW` `★` `S05` 全曲纯谱对齐(`both`,wait) | `EX-PM02-05` `★` `S05` 完整演出(`both`,rhythm+dyn) + `CHK-PM02-05` | `C1` `S05` `1.0×` 幽默快板挑战 |
| **PM02-L06** 《奇异恩典》(`sheet`) | 6 | `W1` `S06` 左手三拍稳托(`L`,rhythm+dur) | `D1` `★` `S06` 右手拱形强弱(`R`,rhythm+dyn)<br>`D2` `★` M7–12 高潮回落切片(`both`,rhythm+dur+dyn) | `PW` `★` `S06` 全曲慢合(`both`,wait) | `EX-PM02-06` `★` `S06` 完整演出(`both`,rhythm+dur+dyn+`REM`) + `CHK-PM02-06` | `C1` `S06` `1.0×` 圣咏抒情挑战 |
| **PM02-L07** 《绿袖子》(`sheet`) | 7 | `W1` M0–4 弱起进门切片(`both`,wait) | `D1` `★` `S07` 左手三拍摇篮(`L`,rhythm+dur)<br>`D2` `★` `S07` 右手 `G♯4/F♯5` 扫顺(`R`,wait)<br>`D3` `○` B段 M9–16 切片(`both`,wait) | `EX-PM02-07` `★` `S07` 全曲(`both`,wait) | `EX-PM02-08` `★` `S07` 全曲(`both`,rhythm+dur+`REM`) | `C1` `S07` `1.0×` 古谣原速挑战 |
| **PM02-L08** 《G大调小步舞曲》(`sheet`) | 7 | `W1` M1–4 经典主题切片(`both`,wait) | `D1` `★` `S08` 左手对位声部(`L`,rhythm)<br>`D2` `★` `S08` 右手 `1♯` 八分流畅(`R`,rhythm)<br>`D3` `○` 后乐段 M9–16 切片(`both`,wait) | `EX-PM02-09` `★` `S08` 16小节(`both`,wait) | `EX-PM02-10` `★` `S08` 16小节(`both`,rhythm+`REM`) + `CHK-PM02-08` | `C1` `S08` `1.0×` 宫廷舞步原速挑战 |
| **PM02-L09** 《致爱丽丝》(`sheet`) | 7 | `W1` M0–4 招牌半音＋接力切片(`both`,wait) | `D1` `★` `S09` 左手分解琶音(`L`,rhythm)<br>`D2` `★` `S09` 右手 `E5–D♯5` 柔美(`R`,rhythm+dyn)<br>`D3` `○` M8–12 中段推进切片(`both`,rhythm+dyn) | `EX-PM02-11` `★` `S09` 全曲(`both`,wait) | `EX-PM02-12` `★` `S09` 毕业演出(`both`,rhythm+dyn+`REM`) + `CHK-PM02-09` | `C1` `S09` `1.0×` 浪漫原速挑战 |
| **PM03-L10** 巴赫《D小调小步舞曲》(`sheet`) | 7 | `W1` A段 M1–8 复调切片(`both`,wait) | `D1` `★` `S10` 左手独立复调(`L`,rhythm)<br>`D2` `★` `S10` 右手 `B♭/C♯` 线条(`R`,rhythm)<br>`D3` `○` B段 M9–16 转调切片(`both`,wait) | `EX-PM03-10` `★` `S10` 16小节(`both`,wait) | `EX-PM03-11` `★` `S10` 16小节(`both`,rhythm+`REM`) + `CHK-PM03-10` | `C1` `S10` `1.0×` 清晰复调挑战 |
| **PM03-L11** 布格缪勒《阿拉伯风格曲》(`sheet`) | 8 | `W1` M1–6 十六分奔跑切片(`R`,wait) | `D1` `★` `S11` 左手弹性柱式(`L`,rhythm)<br>`D2` `★` `S11` 右手全曲跑动(`R`,rhythm+dyn)<br>`D3` `★` B段 M7–10 `f` 戏剧切片(`both`,wait) | `EX-PM03-12` `★` `S11` 16小节(`both`,wait) | `EX-PM03-13` `★` `S11` 16小节(`both`,rhythm+dyn+`REM`) + `CHK-PM03-11` | `C1` `S11` `1.0×` 疾风快板挑战<br>`C2` `○` `standard` 颗粒精度挑战 |
| **PM03-L12** 克莱门蒂《Op.36 No.1》(`sheet`) | 8 | `W1` M1–4 主部亮丽切片(`both`,wait) | `D1` `★` `S12` 左手伴奏与分解(`L`,rhythm)<br>`D2` `★` `S12` 右手呈示部(`R`,rhythm+dyn)<br>`D3` `★` M9–12 G调副部切片(`both`,rhythm) | `EX-PM03-14` `★` `S12` 16小节(`both`,wait) | `EX-PM03-15` `★` `S12` 16小节(`both`,rhythm+dyn+`REM`) + `CHK-PM03-12` | `C1` `S12` `1.0×` 古典爽朗原速挑战<br>`C2` `○` M13–16 结束部强化切片 |
| **PM03-L13** 柴可夫斯基《甜梦》(`sheet`) | 7 | `W1` M1–8 A段歌唱切片(`both`,wait) | `D1` `★` `S13` 左手轻柔托底(`L`,rhythm+dur)<br>`D2` `★` `S13` 右手高音长线(`R`,rhythm+dur+dyn)<br>`D3` `○` M9–12 `f` 高潮切片(`both`,rhythm+dur) | `PW` `★` `S13` 16小节慢速合手(`both`,wait) | `EX-PM03-16` `★` `S13` 16小节(`both`,rhythm+dur+dyn+`REM`) + `CHK-PM03-13` | `C1` `S13` `1.0×` 音乐会抒情挑战 |
| **PM03-L14** 《月光下的信笺》(`sheet`) | 8 | `W1` A段 M1–4 静谧切片(`both`,rhythm+dur) | `D1` `★` `S14` 左手流动琶音(`L`,rhythm)<br>`D2` `★` `S14` 右手切分附点旋律(`R`,rhythm+dyn)<br>`D3` `★` B段 M5–12 高潮切片(`both`,wait) | `EX-PM03-17` `★` `S14` 16小节(`both`,wait) | `EX-PM03-18` `★` `S14` 终极独奏(`both`,rhythm+dur+dyn+`REM`) + `CHK-PM03-14` | `C1` `S14` `1.0×` 独奏会无瑕挑战<br>`C2` `○` A'段 M13–16 渐弱收尾精磨 |

- **实落资产统计（Batch V2-1 已交付）**：全包 14 课合计 **94 个正文练习**（均 6.7 练/课，另含 11 项隐藏 `0.75×` 慢速补练 `REM`；其中必做练习 58 项、推荐可选 36 项）；在完整保留 `S01–S14` 的基础上新增 **27 份** 精确截取曲式切片谱（全包共 **41 份 MusicXML**），100% 保留 `v1.0.0` 全部既有 ID 与 `PM01-L01~L02 / PM02–PM03` 全线 `sheet` 红线，并已通过 `course:verify --check-all-exercises` 全 94 项练习真浏览器验收。
