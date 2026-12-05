# `piano-play-chords` 子大纲细化规格（`PC01` 和弦 1 ＋ `PC02` 和弦 2 ＋ `PC03` 和弦 3 · 完整版）

更新：2026-12-03｜所属总大纲：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜目标课程包：`courses/piano-play-chords/`（`v1.0.0` 已交付；**已补齐 `v2.0.0` 五阶讲练穿插蓝图，对应重构批次 Batch V2-3**）

---

## 1. 板块定位与边界分析

**`PC01` 演奏 · 和弦 1** 是流行和弦伴奏与编配线的起点（多前置：`I01 结合·初级` + `F02 通识·基础` + `T02 技巧·基础`）。面向想“最快用和弦弹流行歌／给喜欢旋律配伴奏”的学习者，不强求高阶五线谱视奏，从 **流行音乐最通用的四大和弦（`C / G / Am / F`）** 与 **柱式伴奏脉冲** 切入，每课末尾均落实到完整好听的民谣或现代流行风编配曲目！

### 1.1 教学目标与职责边界

| 维度 | `PC01` 要解决的问题（做什么） | 明确留给后续章节（不做什么） |
|---|---|---|
| **和弦构成与认符** | 牢记 `C（C-E-G）`、`G（G-B-D）`、`Am（A-C-E）`、`F（F-A-C）` 四个原位三和弦的键位、和弦符号与换手落点 | 暂不讲就近转位连接与 `Dm / Em / G7`（留给 `PC02`） |
| **伴奏律动** | 掌握 `4/4` 整小节长柱式、二分推进柱式、四分流行脉冲柱式以及 `3/4` 拍华尔兹伴奏雏形 | 暂不讲抒情分解（`1-5-8`）、阿尔贝蒂低音与摇滚切分织体（留给 `PC02`） |
| **双手实用编配** | 做到“左手稳定按准和弦柱式（轻柔 30%）、右手自由唱出流行主旋律（清晰 70%）”，充分利用 `practice.wait` 和弦齐按检测 | 七和弦色彩、移调与四小节即兴问答留给 `PC03` |

### 1.2 对应原总大纲知识项与前置关系
- **多前置建议**：`piano-integration:I01` + `piano-foundations:F02`（三和弦与 `I–IV–V–vi` 功能）+ `piano-technique:T02`（原位三和弦齐落放松）。
- **下游解锁**：与 `B02`、`T03` 共同解锁本包 **`PC02` 演奏·和弦 2**（就近转位与流行分解伴奏型）。
- **覆盖原知识项**：`U11–U12`、`K21`（三和弦与和弦符号）、`K22`（和声进行）、`K33`（流行钢琴入门）。

---

## 2. 课程包工程结构（`courses/piano-play-chords/`）

```text
courses/piano-play-chords/
  course.json           # formatVersion: 1, courseId: "piano-play-chords", track: "play-chords"
  SOURCES.md
  units/
    PC01/               # 和弦 1：万能四和弦与柱式伴奏（4 课，已细化）
      unit.json
      L01.md ~ L04.md
      media/*.svg       # 2 张新增 SVG
      scores/*.musicxml # 8 份新增 MusicXML（4 份和弦短练 + 4 份末尾流行／民谣演奏曲）
    PC02/               # 和弦 2：就近转位与流行伴奏织体（5 课，已细化）
      unit.json
      L05.md ~ L09.md
      media/*.svg       # 4 张新增 SVG
      scores/*.musicxml # 10 份新增 MusicXML（5 份织体短练 + 5 份完整流行／公版编配曲）
    PC03/               # 和弦 3：七和弦色彩、移调与简易即兴（4 课，已细化）
      unit.json
      L10.md ~ L13.md
      media/*.svg       # 4 张新增 SVG
      scores/*.musicxml # 8 份新增 MusicXML（4 份技能短练 + 4 份高阶编配与毕业曲）
```

---

## 3. `PC01` 逐课细化规格（4 节微课）

### `L01` · 万能和弦第一步：`C` 与 `G` 柱式切换（约 6 分钟）

- **单课目标**：认清和弦符号 `C` 与 `G`，用左手 `5-3-1` 指稳稳按出 `C（C3-E3-G3）` 与 `G（G2-B2-D3）` 两个原位三和弦，并配合右手唱完一首完整 3/4 拍民谣。
- **教学插图**：`media/pop-chords-cgaf.svg`（**新增（原创）**：在 61 键中央低音区 `G2–C4` 高亮标注 `C / G / Am / F` 四个原位三和弦构成音、和弦符号与左手 `5-3-1` 指法）。
- **练习谱例**：
  - 技能短练 `S01` `scores/cg-chord-switch.musicxml`（**新增（原创）**《C 与 G 切换》，3/4，`♩=80`，大谱表左手 `C` 与 `G` 柱式三和弦整小节切换，4 小节，利用 `wait` 严格检查三音齐按）。
  - **末尾完整演奏 `P01` `scores/play-down-in-the-valley.musicxml`（新增·公版自编）**：美国民谣《顺流而下（Down in the Valley）》8 小节双手伴奏版（3/4，`♩=84`，全曲左手仅用 `C` 与 `G` 两个三和弦完整托起优美主旋律）。
- **交互块与配置**：
  - `DEMO-PC01-01` + `EX-PC01-01`（`wait`, L, `combined`, `maxWrongCount: 2`）
  - `DEMO-PC01-P01` + `EX-PC01-P01`（`wait`, both, `combined`）+ `EX-PC01-P01R`（`rhythm + duration`, both, `combined`, relaxed, `maxMissed: 1, maxShortHold: 1`, `remediationRef: REM-PC01-P01` 0.75×）
- **必要步骤**：`["EX-PC01-01", "EX-PC01-P01R"]`。

---

### `L02` · 加入 `Am` 与 `F`：解锁 `C–G–Am–F` 万能流行进行（约 7 分钟）

- **单课目标**：加入充满抒情色彩的小三和弦 `Am（A2-C3-E3）` 与温暖开阔的 `F（F2-A2-C3）`，顺畅循环演奏覆盖数百首热门流行歌的 **「`C → G → Am → F`（1–5–6–4）」万能进行**！
- **练习谱例**：
  - 技能短练 `S02` `scores/four-chords-loop.musicxml`（**新增（原创）**《万能四和弦循环》，4/4，`♩=74`，左手 `C → G → Am → F` 各占 1 小节全音符柱式，重复两轮共 8 小节，重点练换手预瞄不断拍）。
  - **末尾完整演奏 `P02` `scores/play-starlight-diary.musicxml`（新增·原创流行风）**：《星空日记》（4/4，`♩=78`，8 小节现代流行抒情风双手曲，左手整小节 `C–G–Am–F` 温暖托底 + 右手极具流行记忆点的歌唱旋律）。
- **交互块与配置**：
  - `DEMO-PC01-02` + `EX-PC01-02`（`wait`, L, `combined`）+ `EX-PC01-02R`（`rhythm`, L, `combined`, relaxed, `remediationRef: REM-PC01-02` 0.75×）
  - `DEMO-PC01-P02` + `EX-PC01-P02`（`rhythm + duration`, both, `combined`, relaxed, `maxMissed: 1, maxShortHold: 1`, `remediationRef: REM-PC01-P02` 0.75×）
  - `CHK-PC01-02`（大三和弦明亮 vs 小三和弦 `Am` 淡淡忧伤听感自查）
- **必要步骤**：`["EX-PC01-02R", "EX-PC01-P02", "CHK-PC01-02"]`。

---

### `L03` · 流行柱式节奏推进（二分与四分脉冲伴奏）（约 7 分钟）

- **单课目标**：让左手不再只是每小节按一下不动，学会用**二分柱式（每 2 拍推一次）**与**四分流行脉冲（1-2-3-4 稳健踩点）**为歌曲注入动感节拍，就像流行乐队的节奏键盘手！
- **教学插图**：`media/chord-rhythm-patterns.svg`（**新增（原创）**：三种入门柱式流行节奏型对比——① 整小节铺底（抒情前奏）② 二分柱式（主歌推进）③ 四分柱式脉冲（副歌高潮））。
- **练习谱例**：
  - 技能短练 `S03` `scores/city-pulse.musicxml`（**新增（原创）**《城市心跳》，4/4，`♩=82`，左手 `C–G–Am–F` 先用二分柱式再切四分柱式脉冲，8 小节）。
  - **末尾完整演奏 `P03` `scores/play-sunny-avenue.musicxml`（新增·原创流行轻摇滚）**：《阳光大道》（4/4，`♩=86`，8 小节双手，主歌二分推进 → 副歌四分柱式踩点 + 明朗右手流行旋律）。
- **交互块与配置**：
  - `DEMO-PC01-03` + `EX-PC01-03`（`rhythm`, L, `combined`, relaxed）
  - `DEMO-PC01-P03` + `EX-PC01-P03`（`rhythm`, both, `combined`, relaxed, `maxMissed: 2, maxExtra: 2`, `remediationRef: REM-PC01-P03` 0.75×）
- **必要步骤**：`["EX-PC01-03", "EX-PC01-P03"]`。

---

### `L04` · 3/4 拍三拍伴奏雏形与 `PC01` 毕业流行编配《海风来信》（约 8 分钟）

- **单课目标**：掌握 3/4 拍流行抒情歌常用的「低音根音（第 1 拍）＋ 上方双音（第 2、3 拍）」轻柔华尔兹伴奏雏形，结合 `p → mf → f` 强弱变化完成 12 小节完整流行钢琴小品，达成 `PC01` 毕业并引向 `PC02`（就近转位与分解织体）。
- **练习谱例**：
  - 技能短练 `S04` `scores/cafe-waltz-chords.musicxml`（**新增（原创）**《午后咖啡馆》，3/4，`♩=80`，左手 `C–Am–F–G` 根音＋柱式轻柔三拍伴奏，4 小节）。
  - **末尾完整演奏 `P04` `scores/play-sea-breeze-letter.musicxml`（新增·原创流行抒情完整编配）**：《海风来信》（4/4，`♩=78`，12 小节双手完整结构：前 4 小节 `p` 长柱式铺底 → 中 4 小节 `mf` 二分推进 → 高潮 4 小节 `f→p` 饱满柱式收束，全部基于 `C / G / Am / F`）。
- **交互块与配置**：
  - `DEMO-PC01-04` + `EX-PC01-04`（`rhythm`, L, `combined`, relaxed）
  - `DEMO-PC01-P04` + `EX-PC01-P04`（`rhythm + dynamics`, both, `combined`, relaxed, `maxMissed: 2, minDynamicContrast: 12`, `remediationRef: REM-PC01-P04` 0.75×）
  - `CHK-PC01-04`（`PC01` 结业自查：左手和弦柱式比右手轻柔不喧宾夺主、换和弦前眼睛提前预瞄根音）
- **必要步骤**：`["EX-PC01-04", "EX-PC01-P04", "CHK-PC01-04"]`。

---

## 4. `PC01` 素材新增清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/PC01/media/pop-chords-cgaf.svg` | **新增（原创）** | `L01–L02` |
| SVG | `units/PC01/media/chord-rhythm-patterns.svg` | **新增（原创）** | `L03` |
| MusicXML | `units/PC01/scores/cg-chord-switch.musicxml` | **新增（原创）** | `L01`（短练） |
| MusicXML | `units/PC01/scores/play-down-in-the-valley.musicxml` | **新增（公版《顺流而下》8 小节双手）** | `L01`（完整演奏） |
| MusicXML | `units/PC01/scores/four-chords-loop.musicxml` | **新增（原创）** | `L02`（短练） |
| MusicXML | `units/PC01/scores/play-starlight-diary.musicxml` | **新增（原创流行抒情 8 小节）** | `L02`（完整演奏） |
| MusicXML | `units/PC01/scores/city-pulse.musicxml` | **新增（原创）** | `L03`（短练） |
| MusicXML | `units/PC01/scores/play-sunny-avenue.musicxml` | **新增（原创流行轻摇滚 8 小节）** | `L03`（完整演奏） |
| MusicXML | `units/PC01/scores/cafe-waltz-chords.musicxml` | **新增（原创）** | `L04`（短练） |
| MusicXML | `units/PC01/scores/play-sea-breeze-letter.musicxml` | **新增（原创流行编配 12 小节）** | `L04`（完整演奏） |

---

## 5. `PC02` 演奏 · 和弦 2：就近转位与流行伴奏织体（5 课：`L05–L09`）

- **多前置建议**：`PC01` + `piano-rhythm:B02`（八分音符与休止）+ `piano-technique:T03`（三和弦转位与分解手腕画弧）。
- **核心目标**：告别“左手原位大跳换和弦 + 单调咚咚咚柱式”，掌握流行钢琴最实用的四大武器——**就近转位省力连接**、**C 调 6 个核心顺阶和弦＋`G7`**、**抒情 `1-5-8` 流水分解**以及**阿尔贝蒂／流行切分织体**，每课末尾落地一首好听完整的流行或公版编配曲。
- **覆盖原知识项**：`U12`、`K16`（分解与织体）、`K21–K22`（顺阶和声扩展）、`K33`（现代流行伴奏实战）。

### `L05` · 就近转位弹 `C–G–Am–F`：告别左手大跳的丝滑声部（约 7 分钟）
- **单课目标**：用保留共同音的就近转位连接 `C(C-E-G) → G(B-D-G) → Am(A-C-E) → F(A-C-F)`，左手几乎停留在同一手区微调指位，不仅省力不出错，低音声部听感也立刻变得细腻流畅。
- **教学插图**：`media/pop-voice-leading.svg`（**新增（原创）**：原位大跳换手 vs 就近转位保留共同音的键位移动轨迹对比图）。
- **练习谱例**：
  - 技能短练 `S05` `scores/smooth-four-chords.musicxml`（**新增（原创）**《丝滑四和弦转位》，4/4，`♩=76`，大谱表左手 `C → G/B → Am → F/A` 就近转位循环 8 小节，`wait` 严检齐按）。
  - **末尾完整演奏 `P05` `scores/play-rainy-street.musicxml`（新增·原创流行抒情）**：《雨后街道》（4/4，`♩=78`，8 小节双手，左手全程就近转位温柔托底＋右手清晰现代流行旋律）。
- **交互块与配置**：`DEMO-PC02-05` + `EX-PC02-05`（`wait`, L, `combined`, `maxWrongCount: 2`）+ `DEMO-PC02-P05` + `EX-PC02-P05`（`rhythm + duration`, both, `combined`, relaxed, `remediationRef: REM-PC02-P05` 0.75×）。
- **必要步骤**：`["EX-PC02-05", "EX-PC02-P05"]`。

### `L06` · 扩展顺阶和弦：`Dm / Em / G7` 解锁丰富流行和声（约 7 分钟）
- **单课目标**：在 `C/G/Am/F` 之外补齐 C 大调剩余两个柔和副三和弦 `Dm`、`Em` 与自带“回家引力”的属七和弦 `G7`（含小手省五音 `G-B-F` 提示），驾驭完整流行卡农进行。
- **教学插图**：`media/chords-dm-em-g7.svg`（**新增（原创）**：C 调 6 个顺阶三和弦 `C Dm Em F G Am` 与 `G7` 的情感色彩标签及常用就近连接图）。
- **练习谱例**：
  - 技能短练 `S06` `scores/six-chords-walk.musicxml`（**新增（原创）**《六和弦色彩漫步》，4/4，`♩=76`，左手 `C → G/B → Am → Em → F → C → Dm → G7` 卡农色彩级进，8 小节）。
  - **末尾完整演奏 `P06` `scores/play-vintage-postcard.musicxml`（新增·原创卡农变奏流行曲）**：《旧时光明信片》（4/4，`♩=78`，8 小节双手，左手完整串联 6 个顺阶和弦并在第 8 小节用 `G7 → C` 圆满收束）。
- **交互块与配置**：`DEMO-PC02-06` + `EX-PC02-06`（`wait`, L, `combined`）+ `DEMO-PC02-P06` + `EX-PC02-P06`（`rhythm + duration`, both, `combined`, relaxed）+ `CHK-PC02-06`（听辨 `Dm/Em` 的细腻忧伤与 `G7` 回到 `C` 的满足感自查）。
- **必要步骤**：`["EX-PC02-06", "EX-PC02-P06", "CHK-PC02-06"]`。

### `L07` · 抒情分解伴奏型（`1-5-8` 流水伴奏织体）（约 7 分钟）
- **单课目标**：学会流行抒情歌出镜率最高的左手 **`1-5-8`（根音 → 五音 → 高八度根音）** 流动分解伴奏型，用手腕自然微转带动均匀八分音符如溪水般托起右手慢歌。
- **教学插图**：`media/broken-chord-158.svg`（**新增（原创）**：`C / G / Am / F` 四个和弦的左手 `5-2-1` 指 `1-5-8` 分解手腕弧线示意图）。
- **练习谱例**：
  - 技能短练 `S07` `scores/flowing-moonlight-158.musicxml`（**新增（原创）**《流动的月色》，4/4，`♩=74`，左手 `C / G / Am / F` 标准 `1-5-8` 分解练习，8 小节，`REM-PC02-07` 0.75× 补练）。
  - **末尾完整演奏 `P07` `scores/play-goodnight-town.musicxml`（新增·原创现代流行抒情独奏）**：《晚安小城》（4/4，`♩=74`，12 小节双手完整编配：前 4 小节温柔柱式铺垫 → 后 8 小节左手全面切换 `1-5-8` 流动分解伴奏，`REM-PC02-P07` 0.75× 补练）。
- **交互块与配置**：`DEMO-PC02-07` + `EX-PC02-07`（`rhythm`, L, `combined`, relaxed, `remediationRef: REM-PC02-07`）+ `DEMO-PC02-P07` + `EX-PC02-P07`（`rhythm + duration`, both, `combined`, relaxed, `remediationRef: REM-PC02-P07`）。
- **必要步骤**：`["EX-PC02-07", "EX-PC02-P07"]`。

### `L08` · 阿尔贝蒂低音与摇滚切分柱式（轻快双面织体）（约 7 分钟）
- **单课目标**：掌握两种截然不同的轻快律动织体——轻盈流动的古典／民谣风 **阿尔贝蒂低音（`1-5-3-5`）** 与富有现代律动的 **流行摇滚切分柱式**，让欢快歌曲充满活力。
- **教学插图**：`media/alberti-vs-pop-sync.svg`（**新增（原创）**：阿尔贝蒂 `1-5-3-5` 拍点网格 vs 流行切分柱式重音拍点对照图）。
- **练习谱例**：
  - 技能短练 `S08` `scores/dual-rhythm-box.musicxml`（**新增（原创）**《双面节奏盒》，4/4，`♩=82`，左手前 4 小节阿尔贝蒂低音、后 4 小节流行切分柱式，8 小节，`REM-PC02-08` 0.75× 补练）。
  - **末尾完整演奏 `P08` `scores/play-weekend-bicycle.musicxml`（新增·原创活力轻摇滚流行）**：《周末单车》（4/4，`♩=86`，12 小节双手：主歌轻快阿尔贝蒂织体 → 副歌高潮切分柱式推进，`REM-PC02-P08` 0.75× 补练）。
- **交互块与配置**：`DEMO-PC02-08` + `EX-PC02-08`（`rhythm`, L, `combined`, relaxed, `remediationRef: REM-PC02-08`）+ `DEMO-PC02-P08` + `EX-PC02-P08`（`rhythm`, both, `combined`, relaxed, `remediationRef: REM-PC02-P08`）。
- **必要步骤**：`["EX-PC02-08", "EX-PC02-P08"]`。

### `L09` · 一曲三变奏与 `PC02` 毕业编配：《斯卡布罗集市》（现代流行版）（约 8 分钟）
- **单课目标**：体会“同一组和弦换一种织体，整首歌的情绪立刻焕然一新”，并用 12 小节完整编配的英格兰经典名曲《斯卡布罗集市》完成 **`PC02` 毕业**！
- **练习谱例**：
  - 技能短练 `S09` `scores/texture-cube-drill.musicxml`（**新增（原创）**《织体魔方》，3/4，`♩=78`，同一组 `Am – G – F – E/Am` 和声依次用长柱式 → 三拍华尔兹 → 流水分解演绎，6 小节）。
  - **末尾完整演奏 `P09` `scores/play-scarborough-fair-pop.musicxml`（新增·公版自编现代流行编配）**：《斯卡布罗集市（Scarborough Fair）》（3/4，`♩=78`，A 小调／多利亚色彩，12 小节双手：主歌空灵长柱式 → 发展段温柔三拍流动分解 → 尾声渐弱回声，`REM-PC02-P09` 0.75× 补练）。
- **交互块与配置**：`DEMO-PC02-09` + `EX-PC02-09`（`rhythm`, L, `combined`, relaxed）+ `DEMO-PC02-P09` + `EX-PC02-P09`（`rhythm + duration + dynamics`, both, `combined`, relaxed, `minDynamicContrast: 12`, `remediationRef: REM-PC02-P09`）+ `CHK-PC02-09`（`PC02` 毕业自查：左手三种织体切换自然不断拍、伴奏音量始终柔和托起主旋律）。
- **必要步骤**：`["EX-PC02-09", "EX-PC02-P09", "CHK-PC02-09"]`。

### `PC02` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/PC02/media/pop-voice-leading.svg` | **新增（原创）** | `L05` |
| SVG | `units/PC02/media/chords-dm-em-g7.svg` | **新增（原创）** | `L06` |
| SVG | `units/PC02/media/broken-chord-158.svg` | **新增（原创）** | `L07` |
| SVG | `units/PC02/media/alberti-vs-pop-sync.svg` | **新增（原创）** | `L08` |
| MusicXML | `units/PC02/scores/smooth-four-chords.musicxml` | **新增（原创）** | `L05`（短练） |
| MusicXML | `units/PC02/scores/play-rainy-street.musicxml` | **新增（原创流行抒情《雨后街道》8 小节）** | `L05`（完整演奏） |
| MusicXML | `units/PC02/scores/six-chords-walk.musicxml` | **新增（原创）** | `L06`（短练） |
| MusicXML | `units/PC02/scores/play-vintage-postcard.musicxml` | **新增（原创卡农变奏《旧时光明信片》8 小节）** | `L06`（完整演奏） |
| MusicXML | `units/PC02/scores/flowing-moonlight-158.musicxml` | **新增（原创）** | `L07`（短练） |
| MusicXML | `units/PC02/scores/play-goodnight-town.musicxml` | **新增（原创抒情独奏《晚安小城》12 小节）** | `L07`（完整演奏） |
| MusicXML | `units/PC02/scores/dual-rhythm-box.musicxml` | **新增（原创）** | `L08`（短练） |
| MusicXML | `units/PC02/scores/play-weekend-bicycle.musicxml` | **新增（原创活力流行《周末单车》12 小节）** | `L08`（完整演奏） |
| MusicXML | `units/PC02/scores/texture-cube-drill.musicxml` | **新增（原创）** | `L09`（短练） |
| MusicXML | `units/PC02/scores/play-scarborough-fair-pop.musicxml` | **新增（公版《斯卡布罗集市》现代编配 12 小节）** | `L09`（完整演奏） |

---

## 6. `PC03` 演奏 · 和弦 3：七和弦色彩、移调与简易即兴（4 课：`L10–L13`）

- **多前置建议**：`PC02` + `piano-integration:I02`（强弱分层）+ `piano-rhythm:B03`（附点与切分）。
- **核心目标**：赋予流行钢琴学习者真正的**音乐自由**——用七和弦弹出高级浪漫色彩、拿到任意一份单行旋律和弦谱（Lead Sheet）都能按三步自主配伴奏、用级数思维在 `C / G / F` 调间自由移调，并敢用五声音阶安全音池即兴弹出属于自己的旋律，完成整个 **`piano-play-chords` 和弦线终极毕业**！
- **覆盖原知识项**：`U18`、`K20`（移调逻辑）、`K25–K27`（七和弦、自主编配与五声音阶即兴）。

### `L10` · 七和弦浪漫色彩：`Cmaj7 / Am7 / Dm7 / G7` 咖啡馆爵士流行（约 7 分钟）
- **单课目标**：把普通三和弦升级为温暖高级的七和弦（含小手省五音三指弹法，61 键轻松驾驭），听见“普通儿歌伴奏瞬间变身都市咖啡馆爵士流行”的质感飞跃。
- **教学插图**：`media/jazz-pop-7th-colors.svg`（**新增（原创）**：三和弦 vs 七和弦额外七音高亮键位对照与省五音三指法图）。
- **练习谱例**：
  - 技能短练 `S10` `scores/cafe-sevenths.musicxml`（**新增（原创）**《咖啡馆七和弦》，4/4，`♩=74`，左手 `Cmaj7 → Am7 → Dm7 → G7` 就近柔和循环，4 小节，`wait` 严检齐按）。
  - **末尾完整演奏 `P10` `scores/play-tipsy-dusk.musicxml`（新增·原创轻爵士流行抒情）**：《微醺黄昏》（4/4，`♩=74`，8 小节双手，左手七和弦柔和柱式＋切分呼吸，右手带附点歌唱旋律）。
- **交互块与配置**：`DEMO-PC03-10` + `EX-PC03-10`（`wait`, L, `combined`）+ `DEMO-PC03-P10` + `EX-PC03-P10`（`rhythm + duration + dynamics`, both, `combined`, relaxed）+ `CHK-PC03-10`（感受大七和弦温暖梦幻与小七和弦柔和律动自查）。
- **必要步骤**：`["EX-PC03-10", "EX-PC03-P10", "CHK-PC03-10"]`。

### `L11` · 看和弦符号自主配伴奏：Lead Sheet 三步编配公式（约 7 分钟）
- **单课目标**：掌握拿到任何流行简谱／单行五线谱＋和弦符号后的“三步万能配伴奏流程”——① 看拍号与情绪选伴奏织体 → ② 用就近转位定左手落点 → ③ 在乐句停顿处加一两拍过门填充，真正脱离逐音喂谱。
- **教学插图**：`media/lead-sheet-arrange-steps.svg`（**新增（原创）**：从单行旋律＋和弦符号到完整双手流行编配的三步拆解流程图）。
- **练习谱例**：
  - 技能短练 `S11` `scores/three-step-arrange.musicxml`（**新增（原创）**《三步配伴奏模板》，4/4，`♩=76`，4 小节带 `<harmony>` 和弦符号，示范三步叠加效果）。
  - **末尾完整演奏 `P11` `scores/play-danny-boy-chords.musicxml`（新增·公版自编流行和声编配）**：爱尔兰经典民谣《丹尼男孩（Danny Boy）》（4/4，`♩=72`，8 小节双手，显式标注 `Cmaj7 / Fmaj7 / Am7 / G7` 和弦符号与抒情流动伴奏，`REM-PC03-P11` 0.75× 补练）。
- **交互块与配置**：`DEMO-PC03-11` + `EX-PC03-11`（`wait`, both, `combined`）+ `DEMO-PC03-P11` + `EX-PC03-P11`（`rhythm + duration + dynamics`, both, `combined`, relaxed, `remediationRef: REM-PC03-P11`）+ `CHK-PC03-11`（能对照上方和弦符号说出左手每个小节为何这样配伴奏自查）。
- **必要步骤**：`["EX-PC03-11", "EX-PC03-P11", "CHK-PC03-11"]`。

### `L12` · 级数移调实战：用 `1–5–6–4` 思维轻松从 C 调移至 G / F 调（约 7 分钟）
- **单课目标**：学会不再死记字母和弦名，而是用罗马数字／级数思维（`I–V–vi–IV`）瞬间把同一首歌移到更适合唱歌或推高副歌情绪的 G 调（`G–D–Em–C`）与 F 调（`F–C–Dm–B♭`）！
- **教学插图**：`media/transpose-c-g-f.svg`（**新增（原创）**：`I / IV / V / vi` 级数在 C 大调、G 大调、F 大调的一览对照速查表）。
- **练习谱例**：
  - 技能短练 `S12` `scores/degree-transpose-drill.musicxml`（**新增（原创）**《级数移调演练》，4/4，`♩=78`，同一 2 小节 `1–5–6–4` 动机依次在 C 调 → F 调 → G 调流畅弹奏，共 6 小节）。
  - **末尾完整演奏 `P12` `scores/play-same-sky-transpose.musicxml`（新增·原创升调高潮流行曲）**：《同一片天空》（4/4，`♩=78`，8 小节双手：前 4 小节 C 大调主歌温暖铺陈 → 第 5 小节起**移调升至 G 大调**演绎副歌燃情高潮！）。
- **交互块与配置**：`DEMO-PC03-12` + `EX-PC03-12`（`wait`, both, `combined`）+ `DEMO-PC03-P12` + `EX-PC03-P12`（`rhythm + dynamics`, both, `combined`, relaxed, `remediationRef: REM-PC03-P12` 0.75×）。
- **必要步骤**：`["EX-PC03-12", "EX-PC03-P12"]`。

### `L13` · 五声音阶即兴问答与 `PC03` 终极毕业曲：《属于你的旋律》（约 9 分钟）
- **单课目标**：认识“几乎永不踩雷的神奇安全音池”——**C 大调五声音阶（`C–D–E–G–A`）**，在左手稳定弹奏 `C–G–Am–F` 伴奏的同时，右手先完成标准优美的示范问答，再按课内引导自由改写尾 4 小节旋律，达成 **`piano-play-chords` 和弦线终极毕业**！
- **教学插图**：`media/improv-pentatonic-map.svg`（**新增（原创）**：右手 `C–D–E–G–A` 安全音池高亮键位图 + 2 小节“上行提问”＋2 小节“回落 `C` 回答”即兴口诀图）。
- **练习谱例**：
  - 技能短练 `S13` `scores/pentatonic-qa-demo.musicxml`（**新增（原创）**《五声音阶即兴示范》，4/4，`♩=78`，左手稳定 `C–G–Am–F` 分解／柱式伴奏，右手仅用 `C-D-E-G-A` 示范一问一答，4 小节）。
  - **末尾完整演奏 `P13` `scores/play-your-own-melody.musicxml`（新增·原创和弦线终极毕业曲）**：《属于你的旋律》（4/4，`♩=78`，12 小节双手：前 8 小节精编现代流行抒情＋最后 4 小节提供标准五声音阶示范旋律供 MIDI 通关；正文同步附「自由关闭跟弹，用左手循环 `C–G–Am–F`＋右手 `C-D-E-G-A` 创作你的专属 4 小节尾声」即兴挑战）。
- **交互块与配置**：`DEMO-PC03-13` + `EX-PC03-13`（`rhythm`, both, `combined`, relaxed）+ `DEMO-PC03-P13` + `EX-PC03-P13`（`rhythm + duration + dynamics`, both, `combined`, relaxed, `minDynamicContrast: 12`, `remediationRef: REM-PC03-P13` 0.75×）+ `CHK-PC03-13`（和弦线终极毕业复盘：① 你已弹完标准版《属于你的旋律》，并尝试用 `C-D-E-G-A` 为最后 4 小节即兴改写过至少 1 遍属于自己的旋律；② 恭喜达成流行和弦线毕业，现在可以拿任何喜欢的歌单开始自由弹奏了！）。
- **必要步骤**：`["EX-PC03-13", "EX-PC03-P13", "CHK-PC03-13"]`。

### `PC03` 素材清单

| 类型 | 文件路径 | 来源 | 对应课次 |
|---|---|---|---|
| SVG | `units/PC03/media/jazz-pop-7th-colors.svg` | **新增（原创）** | `L10` |
| SVG | `units/PC03/media/lead-sheet-arrange-steps.svg` | **新增（原创）** | `L11` |
| SVG | `units/PC03/media/transpose-c-g-f.svg` | **新增（原创）** | `L12` |
| SVG | `units/PC03/media/improv-pentatonic-map.svg` | **新增（原创）** | `L13` |
| MusicXML | `units/PC03/scores/cafe-sevenths.musicxml` | **新增（原创）** | `L10`（短练） |
| MusicXML | `units/PC03/scores/play-tipsy-dusk.musicxml` | **新增（原创轻爵士流行《微醺黄昏》8 小节）** | `L10`（完整演奏） |
| MusicXML | `units/PC03/scores/three-step-arrange.musicxml` | **新增（原创）** | `L11`（短练） |
| MusicXML | `units/PC03/scores/play-danny-boy-chords.musicxml` | **新增（公版《丹尼男孩》流行编配 8 小节）** | `L11`（完整演奏） |
| MusicXML | `units/PC03/scores/degree-transpose-drill.musicxml` | **新增（原创）** | `L12`（短练） |
| MusicXML | `units/PC03/scores/play-same-sky-transpose.musicxml` | **新增（原创升调高潮《同一片天空》8 小节）** | `L12`（完整演奏） |
| MusicXML | `units/PC03/scores/pentatonic-qa-demo.musicxml` | **新增（原创）** | `L13`（短练） |
| MusicXML | `units/PC03/scores/play-your-own-melody.musicxml` | **新增（原创终极毕业曲《属于你的旋律》12 小节）** | `L13`（完整演奏＋即兴） |

---

## 7. 全包制作与验收标准
- 覆盖 `PC01 + PC02 + PC03` 共 **3 单元 13 课**，打通从零基础万能四和弦柱式、就近转位与 `1-5-8`/阿尔贝蒂/切分织体到七和弦、Lead Sheet 自主编配、级数移调与五声音阶即兴的完整流行路径；全部 10 张新增 SVG 与 26 份新增 MusicXML 均在 61 键 `C2–C7` 音域内且 100% 版权合规，通过 `course:validate`、`course:pack` 与 Playwright 全 13 课验收。

---

## 8. `v2.0.0` 五阶讲练穿插重构蓝图（范式 F · 和弦织体矩阵递增 · 6–9 练/课 · Batch V2-3）

依据 [v2 课程设计标准（v2.0.0）](v2-course-design-standard.md)，流行和弦线采用 **范式 F「和弦织体矩阵递增式」**：把“新和弦手型抓握 → 左手四和弦自动驾驶 → 右手主旋律独立 → 双手简化初合 → 完整流行编配 → 换织体/移调/即兴延伸”拆成 6–9 个紧密穿插的实战台阶。全包 100% 保留 `v1.0.0` 既有 `S01–S13` / `P01–P13` / `EX-PC*` / `REM-PC*` / `CHK-PC*` ID。

### 8.1 课内讲练穿插节奏（单课 15–30 分钟）
1. `## 阶段 1 · 新和弦 / 新织体单手抓握热身`（短讲根音锚点与指法＋SVG → `W1/W2` 2–4 小节左手两和弦微切换，推荐可选）
2. `## 阶段 2 · 左手伴奏循环自动驾驶`（短讲换和弦不卡顿口诀 → `DEMO` ＋ 既有 `Sxx` 左手 `wait → rhythm` 自动驾驶）
3. `## 阶段 3 · 主旋律核对与双手初合`（短讲 70%/30% 声部平衡 → `D1` `Pxx` 右手主旋律 `hand:"R"` ＋ `PW` `Pxx` 双手慢速对齐 `wait`）
4. `## 阶段 4 · 课末完整流行编配演出`（短讲副歌推进与强弱层次 → `DEMO` ＋ 既有 `Pxx` 完整流行编配 `rhythm` ＋ `REM` ＋ `CHK`）
5. `## 阶段 5 · 织体变奏 / 移调 / 即兴延伸（推荐可选）`（`C1` 换伴奏织体、移调或五声音阶自由改写挑战）

### 8.2 全 13 课 `v2.0.0` 逐课 6–9 练设计总表（`★` = `requiredSteps` 必做；`○` = 推荐可选）

| 课次 | 练习数 | ① 左手和弦微热身（`○` 可选） | ② 左手自动驾驶（保留 `Sxx`） | ③ 右手与双手初合 | ④ 完整流行编配（保留 `Pxx`） | ⑤ 延伸变奏（`○` 可选） |
|---|---:|---|---|---|---|---|
| **PC01-L01** C 与 G 柱式切换 | 6 | `W1` 4小节左手C三和弦稳落(`L`,wait)<br>`W2` 4小节C↔G慢切换(`L`,rhythm) | `EX-PC01-01` `★` `S01` 左手C/G(`L`,wait) | `D1` `★` `P01` 右手主旋律(`R`,rhythm)<br>`EX-PC01-P01` `★` `P01` 双手wait | `EX-PC01-P01R` `★` 《顺流而下》(`both`,rhythm+`REM`) | — |
| **PC01-L02** 加入 Am 与 F | 7 | `W1` 4小节新和弦`Am↔F`微切(`L`,wait)<br>`W2` 4小节`G→Am→F`三和弦桥(`L`,wait) | `EX-PC01-02` `★` `S02` 四和弦(`L`,wait)<br>`EX-PC01-02R` `★` `S02` 四和弦(`L`,rhythm+`REM`) | `D1` `★` `P02` 右手旋律(`R`,rhythm)<br>`PW` `★` `P02` 双手对齐(`both`,wait) | `EX-PC01-P02` `★` 《星空日记》(`both`,rhythm+`REM`) + `CHK-PC01-02` | — |
| **PC01-L03** 二分与四分脉冲 | 7 | `W1` 4小节左手二分稳脉冲(`L`,rhythm)<br>`W2` 4小节左手四分流行推进(`L`,rhythm) | `S1` `★` `S03` 慢速对齐(`L`,wait)<br>`EX-PC01-03` `★` `S03` 《城市脉冲》(`L`,rhythm) | `D1` `★` `P03` 右手旋律(`R`,rhythm)<br>`PW` `★` `P03` 双手wait | `EX-PC01-P03` `★` 《阳光大道》(`both`,rhythm+`REM`) | — |
| **PC01-L04** 3/4 伴奏与毕业曲 | 7 | `W1` 4小节左手“低音+柱式”三拍(`L`,rhythm) | `S1` `★` `S04` 慢速三拍(`L`,wait)<br>`EX-PC01-04` `★` `S04` 《咖啡馆圆舞》(`L`,rhythm) | `D1` `★` `P04` 右手旋律(`R`,rhythm+dur)<br>`PW` `★` `P04` 12小节慢合(`both`,wait) | `EX-PC01-P04` `★` 《海风来信》(`both`,rhythm+dur+dyn+`REM`) + `CHK-PC01-04` | `C1` `P04` `1.0×` 浪漫原速编配挑战 |
| **PC02-L05** 就近转位四和弦 | 7 | `W1` 4小节`C→G/B`单指下滑(`L`,wait)<br>`W2` 4小节`Am→F/A`双共同音保留(`L`,wait) | `EX-PC02-05` `★` `S05` 丝滑四和弦(`L`,wait)<br>`S2` `★` `S05` 丝滑循环(`L`,rhythm) | `D1` `★` `P05` 右手旋律(`R`,rhythm)<br>`PW` `★` `P05` 双手wait | `EX-PC02-P05` `★` 《雨后街道》(`both`,rhythm+dur+`REM`) | — |
| **PC02-L06** 扩展 Dm / Em / G7 | 7 | `W1` 4小节`Dm/Em`顺阶副三(`L`,wait)<br>`W2` 4小节`G7`省五音`G2-B2-F3`(`L`,wait) | `EX-PC02-06` `★` `S06` 六和弦漫步(`L`,wait)<br>`S2` `★` `S06` 稳拍走动(`L`,rhythm) | `D1` `★` `P06` 右手卡农旋律(`R`,rhythm)<br>`PW` `★` `P06` 双手wait | `EX-PC02-P06` `★` 《旧时光明信片》(`both`,rhythm+dur) + `CHK-PC02-06` | — |
| **PC02-L07** 1-5-8 流水伴奏 | 7 | `W1` 4小节C/G单和弦`1-5-8`画弧(`L`,wait)<br>`W2` 4小节Am/F单和弦`1-5-8`(`L`,wait) | `S1` `★` `S07` 慢速分解(`L`,wait)<br>`EX-PC02-07` `★` `S07` 流水伴奏(`L`,rhythm+`REM`) | `D1` `★` `P07` 右手抒情旋律(`R`,rhythm+dur)<br>`PW` `★` `P07` 双手wait | `EX-PC02-P07` `★` 《晚安小城》(`both`,rhythm+dur+`REM`) | — |
| **PC02-L08** 阿尔贝蒂与摇滚切分 | 8 | `W1` 4小节纯阿尔贝蒂`1-5-3-5`(`L`,rhythm)<br>`W2` 4小节纯摇滚切分柱式(`L`,rhythm) | `S1` `★` `S08` 双面节奏慢对(`L`,wait)<br>`EX-PC02-08` `★` `S08` 双面节奏盒(`L`,rhythm+`REM`) | `D1` `★` `P08` 右手轻快旋律(`R`,rhythm)<br>`PW` `★` `P08` 双手wait | `EX-PC02-P08` `★` 《周末单车》(`both`,rhythm+`REM`) | `C1` `P08` `1.0×` 活力原速挑战 |
| **PC02-L09** 一曲三变奏《斯卡布罗》 | 8 | `W1` 4小节柱式→分解织体切换(`L`,rhythm) | `EX-PC02-09` `★` `S09` 三织体魔方(`L`,rhythm) | `D1` `★` `P09` 左手三段变奏(`L`,rhythm)<br>`D2` `★` `P09` 右手民谣旋律(`R`,rhythm+dyn)<br>`PW` `★` `P09` 12小节慢合(`both`,wait) | `EX-PC02-P09` `★` 《斯卡布罗集市》(`both`,rhythm+dur+dyn+`REM`) + `CHK-PC02-09` | `C1` `P09` `1.0×` 完整流行编配挑战<br>`C2` `C09` M5–8 高潮分解精磨切片 |
| **PC03-L10** 咖啡馆七和弦 | 7 | `W1` 4小节`Cmaj7→Am7`省五音(`L`,wait)<br>`W2` 4小节`Dm7→G7`爵士终止(`L`,wait) | `EX-PC03-10` `★` `S10` 咖啡馆七和弦(`L`,wait)<br>`S2` `★` `S10` 慵懒满拍(`L`,rhythm+dur) | `D1` `★` `P10` 右手爵士感旋律(`R`,rhythm+dyn)<br>`PW` `★` `P10` 双手wait | `EX-PC03-P10` `★` 《微醺黄昏》(`both`,rhythm+dur+dyn) + `CHK-PC03-10` | — |
| **PC03-L11** Lead Sheet 三步编配 | 7 | `W1` 4小节看和弦符号单手抓根音(`L`,wait) | `D1` `★` `S11` 左手转位配伴奏(`L`,rhythm)<br>`EX-PC03-11` `★` `S11` 三步公式(`both`,wait) | `D2` `★` `P11` 左手完整编配(`L`,rhythm)<br>`PW` `★` `P11` 双手wait | `EX-PC03-P11` `★` 《丹尼男孩》(`both`,rhythm+dur+dyn+`REM`) + `CHK-PC03-11` | `C1` `C11` 换二分柱式变奏微挑战(`both`,rhythm) |
| **PC03-L12** 级数移调 C→G/F | 8 | `W1` 4小节G调`G-D-Em-C`左手(`L`,wait)<br>`W2` 4小节F调`F-C-Dm-Bb`左手(`L`,wait) | `D1` `★` `S12` 左手三调移调循环(`L`,rhythm)<br>`EX-PC03-12` `★` `S12` 级数移调(`both`,wait) | `D2` `★` `P12` 左手升调过渡(`L`,rhythm)<br>`PW` `★` `P12` 双手wait | `EX-PC03-P12` `★` 《同一片天空》(`both`,rhythm+dur+dyn+`REM`) | `C1` `C12` 同旋律移至 F 调(1♭) 拓展版(`both`,rhythm) |
| **PC03-L13** 五声即兴与终极毕业 | 8 | `W1` 4小节C大调五声音阶安全音池(`R`,wait)<br>`W2` 4小节2+2问句/答句节奏型(`R`,rhythm) | `D1` `★` `S13` 左手和弦伴奏底(`L`,rhythm)<br>`EX-PC03-13` `★` `S13` 问答范例(`both`,rhythm) | `D2` `★` `P13` 左手12小节伴奏(`L`,rhythm)<br>`PW` `★` `P13` 毕业曲慢合(`both`,wait) | `EX-PC03-P13` `★` 《属于你的旋律》(`both`,rhythm+dur+dyn+`REM`) + `CHK-PC03-13` | `C1` `C13` 尾4小节替代即兴变奏版(`both`,rhythm) |

- **已交付实测资产（Batch V2-3 · `v2.0.0`）**：全包 3 单元 13 课合计 **94 个正文练习**（均 7.2 练/课：64 项必做 ＋ 30 项推荐可选）＋ **14 项隐藏 `0.75×` 补练 `REM`**，10 张 SVG、**53 份 MusicXML**（保留全部 26 份 `S01–S13 / P01–P13` ＋ 新增 27 份和弦微练／切片／变奏／移调／即兴谱），100% 保留 `v1.0.0` 既有 ID。
