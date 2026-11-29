# `piano-starter` 零基础钢琴入门课程细化规格大纲

更新：2026-11-29｜适用平台版本：PianoSpace v0.5.0｜课程包目录：`courses/piano-starter/`

---

## 1. 定位与已确认设计基线

本规格为琴间首套正式入门课程包 **`piano-starter`（《琴间零基础钢琴入门：从找键到双手演奏》）** 的逐课制作依据，基于 [教程与交互软件调研蓝图](../proposals/teaching-learning/curriculum-research-and-syllabus-draft.md) 与 [U00–U18 课程大纲原文](../proposals/teaching-learning/source/%E9%92%A2%E7%90%B4%E5%AD%A6%E7%BB%83%E4%B8%80%E4%BD%93%E8%AF%BE%E7%A8%8B%E6%B5%81%E7%A8%8B%E5%A4%A7%E7%BA%B2.md) 细化而成。

| 决策维度 | 确认标准 |
|---|---|
| **目标受众与设备** | 完全零基础成人，以 61 键力度电子琴（`C2–C7`）为基准，兼容 76/88 键，不预设乐理基础 |
| **首期课程边界** | 阶段 0–4（`U00–U08`，9 个单元、22 节短课），完整覆盖全部 5 项 MIDI 跟弹能力；阶段 5–6 后续另拆「独奏读谱」与「流行和弦」双轨课程包 |
| **视图脱拐策略** | `U00–U06` 默认 `combined`（三段同屏），读谱巩固课与 `U07–U08` 验收课默认 `sheet`（纯谱面） |
| **曲目与版权合规** | 经典公版旋律与原创流行/抒情短曲混排，100% 原创或公版自编，全部登记至 `courses/piano-starter/SOURCES.md` |
| **达标与补练策略** | 前期采用 `relaxed` 宽松鼓励通关；双手合手、长音、休止、力度关键课配置 `0.75×` 慢速 `remediationRef` 补练 |
| **存放与交付方式** | 源码保存在本仓库 `courses/piano-starter/` 随仓管理，按需通过 `npm.cmd run course:pack` 打包 ZIP 导入（不打进 Docker 镜像或默认曲库） |

---

## 2. 课程包工程与制谱规范

### 2.1 目录与稳定 ID 约定
```text
courses/piano-starter/
  course.json           # formatVersion: 1, courseId: "piano-starter", contentVersion: "1.0.0", isTestCourse: false
  SOURCES.md            # 全部原创与公版曲目来源声明
  units/
    U00/ ... U08/
      unit.json
      L01.md ...
      scores/*.musicxml
      media/*.svg
```
- **稳定 ID**：单元 `U00`–`U08`，短课 `L01`–`L22`，谱例 `S01`–`Sxx`，示范 `DEMO-Lxx-01`，练习 `EX-Lxx-01`，慢速补练 `REM-Lxx-01`，自查 `CHK-Lxx-01`。
- **单课微循环**：每节短课控制在 5–8 分钟、只引入 1 个核心新概念，遵循 `要点速读 → 谱例试听（demo.synth）→ 等我弹找键（practice.wait）→ 稳拍/时值/休止/力度（practice.rhythm + 专项能力）→ 姿态与听觉自查（self-check）`。

### 2.2 MusicXML 制谱规范
- 所有速度标记必须包含合法 `<direction-type><metronome parentheses="no">...</metronome></direction-type><sound tempo="..."/>`，禁止裸 `<direction><sound .../></direction>`（否则 OSMD 会跳过后续音符）。
- `<note>` 内元素严格遵循 MusicXML 顺序：`<pitch>` → `<duration>` → `<voice>` → `<type>` → `[<stem>]` → `[<staff>]`。
- 双手大谱表必须声明 `<staves>2</staves>`、`clef 1 (G/2)`、`clef 2 (F/4)` 并用 `<backup>` 分离左右手声部。
- 全部音域严格落在 61 键（`C2–C7`）以内，入门阶段集中在 `C3–C5`。

---

## 3. 逐单元与逐短课规格（U00–U08，22 节短课）

### 阶段 0：开始弹琴（键盘定位与声音控制）

#### `U00` · 准备好并弹出有控制的声音（前置：无）
| 短课 | 标题与核心目标 | 插图 / 谱例（拍号·速度·音域） | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L01` | **认识键盘与找到中央 C**<br/>通过 2/3 黑键分组定位 C4，建立自然坐姿与手型 | `media/posture-hand.svg`、`media/keyboard-c4.svg`<br/>`S01` 原创《中央 C 敲门声》（4/4, ♩=72, C4, 4小节） | `DEMO-L01-01` (`demo.synth`, 0.8×)<br/>`EX-L01-01` (`practice.wait`, R)<br/>`CHK-L01-01` (`self-check` 坐姿与手腕放松) | `combined`<br/>`wait`: `maxSkipped:0, maxWrongCount:1` |
| `L02` | **手指编号 1–5 与轻重触键**<br/>认识 1–5 指，体会轻弹 `p` 与强弹 `f` 的发力差异 | `media/finger-numbers.svg`<br/>`S02` 原创《轻重问答》（4/4, ♩=72, C4–E4, `p`/`f`, 4小节） | `DEMO-L02-01` (`demo.synth`)<br/>`EX-L02-01` (`practice.wait` + `practice.dynamics`, R)<br/>`CHK-L02-01` (`self-check` 手指站立不折指) | `combined`<br/>`maxWrongCount:1, maxDynamicErrors:1, minDynamicContrast:12` |

---

### 阶段 1：弹出第一段旋律（参考音与单手读谱）

#### `U01` · 模仿并弹完单手短句（前置：`U00`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L03` | **右手五指上行与下行（C4–G4）**<br/>建立 C 手位 1–5 指与相邻音级进感 | `media/rh-c-position.svg`<br/>`S01` 原创《五指漫步》（4/4, ♩=76, C4–G4, 4小节） | `DEMO-L03-01`<br/>`EX-L03-01` (`practice.wait`, R)<br/>`EX-L03-02` (`practice.rhythm`, R, relaxed, 0.85×) | `combined`<br/>`rhythm`: `maxMissed:0, maxExtra:2` |
| `L04` | **重复音与第一首短旋律**<br/>在级进中加入同音重复，弹完耳熟旋律 | `S02` 《玛丽有只小羊羔》自编简版（4/4, ♩=84, C4–G4, 8小节） | `DEMO-L04-01`<br/>`EX-L04-01` (`practice.wait`, R)<br/>`EX-L04-02` (`practice.rhythm`, R, relaxed)<br/>`CHK-L04-01` (`self-check`) | `combined`<br/>`rhythm`: `maxMissed:1, maxExtra:2` |

#### `U02` · 看五线谱弹少量音符（前置：`U01`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L05` | **高音谱号与参考音 C4 / G4**<br/>用两条参考线锚定音高，不死背口诀 | `media/treble-landmarks.svg`<br/>`S01` 原创《参考音定位》（4/4, ♩=76, C4/E4/G4, 4小节） | `DEMO-L05-01`<br/>`EX-L05-01` (`practice.wait`, R) | `sheet`（读谱巩固）<br/>`maxSkipped:0, maxWrongCount:1` |
| `L06` | **线间交替（级进）与三度跳进**<br/>靠音符相对位置而非逐音数名读谱 | `media/steps-vs-skips.svg`<br/>`S02` 原创《台阶与小跳》（4/4, ♩=80, C4–G4, 8小节） | `DEMO-L06-01`<br/>`EX-L06-01` (`practice.wait`, R)<br/>`EX-L06-02` (`practice.rhythm`, R, relaxed) | `sheet`<br/>`rhythm`: `maxMissed:1, maxExtra:2` |
| `L07` | **阶段小结：《欢乐颂》右手版**<br/>综合五指读谱与稳拍弹完经典旋律 | `S03` 贝多芬《欢乐颂》右手简版（4/4, ♩=88, C4–G4, 8小节，公版） | `DEMO-L07-01`<br/>`EX-L07-01` (`practice.rhythm`, R, relaxed)<br/>`REM-L07-01`（0.75× 慢速补练）<br/>`CHK-L07-01` | `combined`<br/>`rhythm`: `maxMissed:0, maxExtra:2`, `remediationRef: REM-L07-01` |

---

### 阶段 2：让旋律有节奏（时值、长音与休止）

#### `U03` · 在稳定拍点上弹奏（前置：`U02`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L08` | **4/4 拍与四分音符稳拍**<br/>跟随节拍器保持匀速，不越弹越快 | `media/time-sig-44.svg`<br/>`S01` 《小星星》稳拍简版（4/4, ♩=84, C4–A4 局部扩指或 C4–G4, 8小节，公版） | `DEMO-L08-01`<br/>`EX-L08-01` (`practice.rhythm`, R, relaxed, metronome: true) | `combined`<br/>`maxMissed:0, minAccurate:8, maxExtra:2` |
| `L09` | **二分音符与全音符：长音按满**<br/>克服“戳完就抬手”，体验 `practice.duration` | `media/note-values.svg`<br/>`S02` 原创《钟声回响》（4/4, ♩=76, C4–G4, 含二分与全音符, 8小节） | `DEMO-L09-01`<br/>`EX-L09-01` (`practice.rhythm` + `practice.duration`, R, relaxed)<br/>`REM-L09-01`（0.75× 慢速补练） | `combined`<br/>`maxMissed:0, maxShortHold:1, minHoldRatio:0.75`, `remediationRef: REM-L09-01` |
| `L10` | **3/4 拍与附点二分音符**<br/>感受“强-弱-弱”三拍律动与三拍长音 | `S03` 原创《三拍小圆舞曲》（3/4, ♩=84, C4–G4, 8小节） | `DEMO-L10-01`<br/>`EX-L10-01` (`practice.rhythm` + `practice.duration`, R, relaxed)<br/>`CHK-L10-01`（口头数 1-2-3 律动自查） | `combined`<br/>`maxMissed:0, maxShortHold:1, minHoldRatio:0.75` |

#### `U04` · 弹出停顿和连接（前置：`U03`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L11` | **四分休止与二分休止：及时抬手**<br/>休止处果断松键静音，内心继续数拍 | `media/rest-symbols.svg`<br/>`S01` 原创《呼吸与停顿》（4/4, ♩=76, C4–G4, 含 4 处清晰休止, 8小节） | `DEMO-L11-01`<br/>`EX-L11-01` (`practice.rhythm` + `practice.rest`, R, relaxed)<br/>`REM-L11-01`（0.75× 慢速补练） | `combined`<br/>`maxMissed:0, maxRestViolations:0`, `remediationRef: REM-L11-01` |
| `L12` | **延音线与反复记号**<br/>跨小节延音线不重弹，完整走完反复 | `media/tie-repeat.svg`<br/>`S02` 原创《湖面波纹》（4/4, ♩=80, C4–G4, 含延音线+休止+反复, 8小节） | `DEMO-L12-01`<br/>`EX-L12-01` (`practice.rhythm` + `practice.duration` + `practice.rest`, R, relaxed)<br/>`CHK-L12-01` | `combined`<br/>`maxMissed:0, maxShortHold:1, maxRestViolations:1` |

---

### 阶段 3：双手开始合作（低音谱号与合手阶梯）

#### `U05` · 双手轮流完成旋律（前置：`U04`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L13` | **低音谱号与左手五指（C3–G3）**<br/>以低音 F3 与 C3 为参考音建立左手读谱 | `media/bass-landmarks.svg`<br/>`S01` 原创《低音漫步》（4/4, ♩=76, C3–G3, 8小节） | `DEMO-L13-01`<br/>`EX-L13-01` (`practice.wait`, L)<br/>`EX-L13-02` (`practice.rhythm`, L, relaxed) | `combined` → `sheet`<br/>`rhythm`: `maxMissed:1, maxExtra:2` |
| `L14` | **大谱表与左右手交替接力**<br/>不重合交接，换手时保持拍点不断 | `media/grand-staff.svg`<br/>`S02` 原创《左右对话》（4/4, ♩=80, C3–G3 & C4–G4 交替, 8小节） | `DEMO-L14-01`<br/>`EX-L14-01` (`practice.wait`, both)<br/>`EX-L14-02` (`practice.rhythm`, both, relaxed)<br/>`REM-L14-01`（0.75× 慢速补练） | `combined`<br/>`rhythm`: `maxMissed:1, maxExtra:2`, `remediationRef: REM-L14-01` |

#### `U06` · 旋律配简单低音（前置：`U05`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L15` | **左手长音托底 + 右手旋律**<br/>最易上手的双手合奏形态，按切片分段合手 | `S01` 原创《星光伴奏》（4/4, ♩=76, LH 全音符 C3/G3 + RH 旋律, 8小节） | `DEMO-L15-01`<br/>`EX-L15-01` (`practice.wait`, both)<br/>`EX-L15-02` (`practice.rhythm` + `practice.duration`, both, relaxed)<br/>`REM-L15-01`（0.75× 慢速补练） | `combined`<br/>`maxMissed:1, maxShortHold:1`, `remediationRef: REM-L15-01` |
| `L16` | **双手同步落键：《欢乐颂》双手版**<br/>左手二分/全音符和声托底，双手整齐落键 | `S02` 贝多芬《欢乐颂》双手入门版（4/4, ♩=84, C3–G3 & C4–G4, 8小节，公版） | `DEMO-L16-01`<br/>`EX-L16-01` (`practice.wait`, both)<br/>`EX-L16-02` (`practice.rhythm`, both, relaxed)<br/>`REM-L16-01`（0.75× 慢速补练） | `combined`<br/>`maxMissed:1, maxExtra:2`, `remediationRef: REM-L16-01` |
| `L17` | **阶段综合：《新世界交响曲》主题**<br/>慢速抒情双手合奏，体会长音歌唱性 | `S03` 德沃夏克《自新大陆》Largo 主题双手简版（4/4, ♩=68, 8小节，公版） | `DEMO-L17-01`<br/>`EX-L17-01` (`practice.rhythm` + `practice.duration`, both, relaxed)<br/>`CHK-L17-01`（双手平衡与呼吸自查） | `combined`<br/>`maxMissed:1, maxShortHold:1` |

---

### 阶段 4：弹得连贯、有表情（奏法、八分音符与强弱）

#### `U07` · 让旋律连起来或轻巧断开（前置：`U06`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L18` | **连奏（Legato）与断奏（Staccato）**<br/>听辨并弹出连贯歌唱与轻巧跳跃的对比 | `media/legato-staccato.svg`<br/>`S01` 海顿《惊愕交响曲》主题简版（4/4, ♩=84, 含断奏与强弱惊喜, 8小节，公版） | `DEMO-L18-01`<br/>`EX-L18-01` (`practice.rhythm` + `practice.dynamics`, both, relaxed)<br/>`CHK-L18-01`（连奏/断奏听觉与手腕弹性自查） | `sheet`<br/>`maxMissed:1, maxDynamicErrors:2` |
| `L19` | **八分音符细分拍（1 & 2 &）**<br/>掌握一拍两音均匀细分，不抢后半拍 | `media/eighth-notes.svg`<br/>`S02` 原创《轻快小步》（4/4, ♩=76, 含成对八分音符, 8小节） | `DEMO-L19-01`<br/>`EX-L19-01` (`practice.wait`, R)<br/>`EX-L19-02` (`practice.rhythm`, both, relaxed)<br/>`REM-L19-01`（0.75× 慢速补练） | `combined` → `sheet`<br/>`maxMissed:1, maxExtra:2`, `remediationRef: REM-L19-01` |

#### `U08` · 弹出乐句和强弱变化（前置：`U07`）
| 短课 | 标题与核心目标 | 插图 / 谱例 | 交互块与能力配置 | 布局 / `passRules` / 补练 |
|---|---|---|---|---|
| `L20` | **强弱层次对比（`p / mf / f`）**<br/>主动控制触键速度，弹出清晰的强弱对比 | `media/dynamics-scale.svg`<br/>`S01` 原创《山谷回声》（4/4, ♩=76, `f` 句与 `p` 回声交替, 8小节） | `DEMO-L20-01`<br/>`EX-L20-01` (`practice.wait` + `practice.dynamics`, both)<br/>`EX-L20-02` (`practice.rhythm` + `practice.dynamics`, both, relaxed)<br/>`REM-L20-01`（0.75× 慢速补练） | `sheet`<br/>`maxDynamicErrors:1, minDynamicContrast:15`, `remediationRef: REM-L20-01` |
| `L21` | **渐强渐弱与乐句呼吸**<br/>结合渐强记号与休止符，让旋律有起伏 | `S02` 原创《微风渐起》（3/4, ♩=76, 含渐强/渐弱与句尾休止, 8小节） | `DEMO-L21-01`<br/>`EX-L21-01` (`practice.rhythm` + `practice.dynamics` + `practice.rest`, both, relaxed)<br/>`CHK-L21-01`（乐句收尾轻落自查） | `sheet`<br/>`maxMissed:1, maxRestViolations:1, minDynamicContrast:12` |
| `L22` | **结业汇报：《奇异恩典》双手表情版**<br/>综合读谱、双手、长音、休止与强弱控制 | `S03` 《奇异恩典》3/4 拍双手表情简版（3/4, ♩=72, 12小节，公版）<br/>`S04` 选练：巴赫/佩措尔德《G大调小步舞曲》C调双手简版（公版） | `DEMO-L22-01`<br/>`EX-L22-01` (`practice.rhythm` + `practice.duration` + `practice.dynamics`, both, relaxed)<br/>`REM-L22-01`（0.75× 慢速补练）<br/>`EX-L22-02`（选练，无硬门槛）<br/>`CHK-L22-01`（结业自我复盘） | `sheet`<br/>`maxMissed:1, maxShortHold:2, minDynamicContrast:12`, `remediationRef: REM-L22-01` |

---

## 4. 分批制谱与验收计划

| 批次 | 覆盖范围 | 产出内容 | 验收标准 |
|---|---|---|---|
| **Batch 1** | `U00–U02`（7 课） | `course.json`、`SOURCES.md`、6 张 SVG、7 份 MusicXML、7 篇 Markdown | `course:validate` + `course:pack` + 浏览器验证 SVG 与 OSMD 音符渲染 |
| **Batch 2** | `U03–U04`（5 课） | 4 张 SVG、5 份 MusicXML、5 篇 Markdown（含 `practice.duration` / `practice.rest`） | 同上 + 长音/休止专项试练 |
| **Batch 3** | `U05–U06`（5 课） | 2 张 SVG、5 份双手大谱表 MusicXML、5 篇 Markdown | 同上 + 双手大谱表 OSMD/瀑布流检查 |
| **Batch 4** | `U07–U08`（5 课） | 3 张 SVG、6 份 MusicXML、5 篇 Markdown + 定版 `1.0.0` | 全课程 22 课打包导入、全示范试听与实琴抽验 |
