# 琴间 v2 技能树课程包开发准备与生产指南

更新：2026-11-30｜适用平台基线：`main`（`4a3b28d`，`formatVersion: 1`＋v2 技能树跨包扩展）｜总大纲依据：[技能树课程体系总粗大纲（v2）](curriculum-master-syllabus.md)｜逐课设计规范：[v2 课程设计标准与滚动细化规范](v2-course-design-standard.md)

本文面向下一阶段 **7 门 v2 技能树正式课程包（20 单元 87 课）** 的实际制谱、绘图、编写、打包与验收，汇总课程包所需全部要素、经真浏览器与生产引擎实测验证的 MusicXML 记谱红线、47 张 SVG 母版归类、公版版权核验以及工业化制课工具链方案。

---

## 一、单个 v2 课程包的完整构成清单

每门课程包均为独立目录 `courses/<courseId>/`，通过 `npm.cmd run course:pack` 打包为独立 ZIP（按需导入，不捆绑进默认镜像或内置曲库）：

```text
courses/<courseId>/
  course.json                 # 必填：课程元数据（formatVersion: 1, track, order, satisfies, units）
  SOURCES.md                  # 必配：全部 SVG 与 MusicXML 版权／来源登记表
  units/
    <unitId>/
      unit.json               # 必填：单元元数据（level, prerequisites, nextUnits, scores, demos, exercises, selfChecks, lessons）
      L01.md ~ Lxx.md         # 必填：安全 Markdown 短课正文（嵌入 pianospace 围栏块与相对路径 SVG）
      media/*.svg             # 按需：本单元教学插图（760px 宽，复用 piano-starter 须物理拷贝入包）
      scores/*.musicxml       # 必填：本单元全部技能短练谱与末尾演奏谱（61 键 C2–C7）
```

### 1.1 硬性协议与平台边界核对（与 `lib/course-package.mjs` 一致）

| 维度 | 硬性规范 | 常见踩坑提醒 |
|---|---|---|
| **包体积与文件数** | ZIP ≤ 32 MiB；解压 ≤ 64 MiB；单谱 ≤ 2 MiB；单图 ≤ 4 MiB；总文件数 ≤ 500 | 7 门 v2 包中最大包（`piano-technique` 14 课）仅约 65 个文件，远低于 500 上限 |
| **路径与扩展名** | 仅允许 `.json / .md / .musicxml / .xml / .mxl / .png / .jpg / .jpeg / .svg / .webp`；禁 `..`、符号链接、大小写重名 | 复用 `piano-starter` 的 SVG/MusicXML 必须物理复制到目标单元目录（ZIP 不支持跨包引用文件） |
| **v2 必填推荐元数据** | `course.json` 配 `track`、`order`；`unit.json` 配 `level`、`prerequisites`（支持 `"courseId:unitId"`）、`nextUnits` | 同一 `courseId` 内所有 `lessonId` 必须全局唯一（建议直接用 `L01–L14` 连续编号或 `F01-L01` 风格） |
| **难度容错字段** | 节奏跟弹统一写 `"difficulty": "relaxed" \| "standard"` | 7 份子大纲正文中有 42 处历史写法 `rhythmTolerance`，制包生成 `unit.json` 时**统一输出为 `difficulty`** |
| **步骤与完成口径** | 每节短课 `requiredSteps` 中全部 ID 必须出现在正文 `pianospace` 块中，且同课内每个 `exercise` / `self-check` 仅出现 1 次 | 平台已将自查与整课手动完成解耦：仅点自查「已做到」不会跳过未练的 MIDI 步骤 |
| **示范与补练配置** | 示范 `speed` 范围 `0.25–1.5`（前端自动支持 `0.5/0.75/0.9/1/1.25` 并动态并入 `0.85/0.95`）；难点必配 `remediationRef`（`0.75×`） | 补练 `REM-*` 声明在 `unit.json.exercises` 中即可，**不要**作为 `pianospace` 块写进正文或 `requiredSteps` |

---

## 二、7 门 v2 课程包精确物料总账与跨包拓扑配置

经脚本逐行核对全部 7 份 `docs/design/syllabus-*.md` 与 `courses/piano-starter/` 实装文件：**全部 16 次 SVG 复用与 21 份 MusicXML 复用在 `courses/piano-starter/` 中 100% 真实存在（0 缺失路径）**。

### 2.1 全 7 包静态配置与资产工作量总表

| 制作序号参考 | `courseId` | `track` | `order` | 单元列表（`level`） | 微课数 | SVG（复用/新增） | MusicXML（复用/新增） | 文件估算（含 json/md） |
|---|---|---|---|---|---:|---:|---:|---:|
| 入口包（已交付） | `piano-starter` v1.0.1 | `starter` | `0` | `U00–U08`（`Lv.0`） | 22 | 15 已有 | 23 已有 | 71（已交付） |
| **包 1** | `piano-foundations` | `foundations` | `10` | `F01`(Lv.1), `F02`(Lv.2) | 8 | 3 / **8** | 2 / **13** | ~38 |
| **包 2** | `piano-reading` | `reading` | `20` | `R01`(Lv.1), `R02`(Lv.2), `R03`(Lv.3) | 13 | 4 / **8** | 3 / **23** | ~56 |
| **包 3** | `piano-rhythm` | `rhythm` | `30` | `B01`(Lv.1), `B02`(Lv.2), `B03`(Lv.3) | 13 | 5 / **6** | 5 / **21** | ~55 |
| **包 4** | `piano-technique` | `technique` | `40` | `T01`(Lv.1), `T02`(Lv.2), `T03`(Lv.3) | 14 | 3 / **11** | 1 / **27** | ~61 |
| **包 5** | `piano-integration` | `integration` | `50` | `I01`(Lv.1), `I02`(Lv.2), `I03`(Lv.3) | 12 | 1 / **4** | 4 / **19** | ~45 |
| **包 6** | `piano-play-melody` | `play-melody` | `60` | `PM01`(Lv.1), `PM02`(Lv.2), `PM03`(Lv.3) | 14 | 0 / **0** | 6 / **8** | ~33 |
| **包 7** | `piano-play-chords` | `play-chords` | `70` | `PC01`(Lv.2), `PC02`(Lv.3), `PC03`(Lv.3) | 13 | 0 / **10** | 0 / **26** | ~54 |
| **v2 合计** | **7 门独立课程包** | 7 板块 | 10–70 | **20 个粗章节** | **87** | **16 复 / 47 新** | **21 复 / 137 新** | **~342 文件** |

### 2.2 全 20 单元跨包 `prerequisites` 与 `nextUnits` 权威对照表

制包时直接照此表写入每个 `unit.json`，确保与 `web/assets/learn-routes.js` 内置的 4 条路线及 `piano-starter` 的 `satisfies` 声明 100% 闭合：

| 单元全称 | `level` | `prerequisites`（写入 `unit.json`） | `nextUnits`（单元末课推荐去向） |
|---|---|---|---|
| `piano-foundations:F01` | `Lv.1` | `[]` | `["piano-reading:R01", "piano-rhythm:B01", "piano-technique:T01"]` |
| `piano-reading:R01` | `Lv.1` | `["piano-foundations:F01"]` | `["piano-integration:I01", "piano-rhythm:B01", "piano-foundations:F02"]` |
| `piano-rhythm:B01` | `Lv.1` | `["piano-foundations:F01"]` | `["piano-integration:I01", "piano-technique:T01", "B02"]` |
| `piano-technique:T01` | `Lv.1` | `["piano-foundations:F01"]` | `["piano-integration:I01", "T02"]` |
| `piano-integration:I01` | `Lv.1` | `["piano-reading:R01", "piano-rhythm:B01", "piano-technique:T01"]` | `["piano-play-melody:PM01", "piano-foundations:F02"]` |
| `piano-play-melody:PM01` | `Lv.1` | `["piano-integration:I01", "piano-reading:R01"]` | `["piano-foundations:F02", "piano-play-chords:PC01", "PM02"]` |
| `piano-foundations:F02` | `Lv.2` | `["F01", "piano-reading:R01"]` | `["piano-reading:R02", "piano-technique:T02", "piano-play-chords:PC01"]` |
| `piano-reading:R02` | `Lv.2` | `["R01", "piano-foundations:F02"]` | `["piano-play-melody:PM02", "R03"]` |
| `piano-rhythm:B02` | `Lv.2` | `["B01", "piano-reading:R01"]` | `["piano-integration:I02", "B03", "piano-play-chords:PC02"]` |
| `piano-technique:T02` | `Lv.2` | `["T01", "piano-reading:R01"]` | `["piano-integration:I02", "piano-play-chords:PC01", "T03"]` |
| `piano-integration:I02` | `Lv.2` | `["I01", "piano-rhythm:B02", "piano-technique:T02"]` | `["piano-play-melody:PM02", "I03", "piano-play-chords:PC03"]` |
| `piano-play-melody:PM02` | `Lv.2` | `["piano-integration:I02", "piano-reading:R02", "piano-technique:T02"]` | `["piano-reading:R03", "piano-technique:T03", "PM03"]` |
| `piano-play-chords:PC01` | `Lv.2` | `["piano-integration:I01", "piano-foundations:F02", "piano-technique:T02"]` | `["PC02", "piano-rhythm:B02", "piano-technique:T03"]` |
| `piano-reading:R03` | `Lv.3` | `["R02", "piano-rhythm:B02"]` | `["piano-play-melody:PM03"]` |
| `piano-rhythm:B03` | `Lv.3` | `["B02"]` | `["piano-integration:I03", "piano-play-chords:PC03"]` |
| `piano-technique:T03` | `Lv.3` | `["T02", "piano-foundations:F02"]` | `["piano-integration:I03", "piano-play-chords:PC02", "piano-play-melody:PM03"]` |
| `piano-integration:I03` | `Lv.3` | `["I02", "piano-rhythm:B03", "piano-technique:T03"]` | `["piano-play-melody:PM03"]` |
| `piano-play-melody:PM03` | `Lv.3` | `["piano-integration:I03", "piano-reading:R03", "piano-technique:T03"]` | `["piano-play-chords:PC01"]` |
| `piano-play-chords:PC02` | `Lv.3` | `["PC01", "piano-rhythm:B02", "piano-technique:T03"]` | `["PC03"]` |
| `piano-play-chords:PC03` | `Lv.3` | `["PC02", "piano-integration:I02", "piano-rhythm:B03"]` | `["piano-play-melody:PM02"]` |

---

## 三、MusicXML 进阶记谱特性真实引擎实测矩阵与制谱红线

2026-11-30 在隔离服务端与真实 Headless Chrome 中，直接调用生产模块（`validateCourseScoreBytes`、`parseScore`、`buildTimeline`、`scoreForPlayback`、`buildPracticeTargets` 与 `StaffRenderer`）对 Lv.2/Lv.3 将新引入的 **11 类进阶 MusicXML 特性**逐项实测，结论如下：

| # | 进阶记谱特性（涉及课次） | 实测结果 | 引擎实际行为与制谱规则 |
|---|---|---|---|
| 1 | **1–2 升降调号与临时还原**（`R02/R03`, `T02`, `PM02/PM03`） | **原生支持（有红线）** | **红线**：`parseScore` 仅按 `<pitch><alter>` 计算 MIDI 音高，**不会**自动根据 `<key><fifths>` 补升/降！调号内每个升降音必须显式写 `<alter>1</alter>` 或 `<alter>-1</alter>`，仅临时还原或调外变音才加 `<accidental>` |
| 2 | **弱起小节**（`B02-L08`, `PM02-L07`） | **原生完美支持** | 首小节写 `<measure number="0" implicit="yes">`，拍数与末小节互补；实测节拍器弱起 `acc: false`，真正第 1 小节重拍自动 `acc: true` |
| 3 | **1./2. 跳房子与反复**（`R02-L09`） | **原生完美支持** | `<ending number="1" type="start/stop"/>` + `<repeat direction="backward"/>` + `<ending number="2" type="start/discontinue"/>` 实测精准展开 `1→2→1→3` 顺序，OSMD 正确绘制 `1`、`2` 括号 |
| 4 | **三连音**（`B03-L11`） | **原生完美支持** | 推荐 `<divisions>6</divisions>`（或 `12` 兼顾十六分音符），每音 `duration=2` + `<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>` + `<tuplet>`；实测起音精准 `0, 0.3333, 0.6667` 拍 |
| 5 | **6/8 复拍子**（`B03-L12`） | **原生支持（有红线）** | **红线**：时间轴以四分音符=1 拍计（每小节 `timelineTotalBeats = 3`，节拍器每八分音符 1 响），**`<sound tempo>` 必须按四分音符换算**（如谱面标 `♩.=56` 时 `<sound tempo="84"/>`）；附点四分 `writtenBeats = 1.5 ≥ 1`，可正常参与 `practice.duration` 判定 |
| 6 | **3–4 音和弦柱式与 `<arpeggiate/>`**（`T02/T03`, `PC01–PC03`） | **原生支持（注意区分）** | 普通 `<chord/>` 合并为单个齐按目标组（完美契合 `wait` 和弦齐按）；带 `<arpeggiate/>` 会按约 30ms 拆成顺序目标组。教学 `1-5-8` 分解伴奏请写成显式八分音符序列，不要滥用 `<arpeggiate/>` |
| 7 | **Lead Sheet 和弦符号 `<harmony>`**（`R03-L11`, `PC01–PC03`） | **原生完美支持** | `<harmony>` 支持 `Cmaj7 / Am7 / Dm7 / G7` 与转位斜杠和弦（`<bass>` → `G/B`），实测 `StaffRenderer` 在大谱表上方清晰渲染 `"Cmaj7"`、`"G/B"` 文本，0 报错 |
| 8 | **短倚音 `<grace/>` 与波音 `<mordent/>`**（`T03-L13`, `PM03-L10`） | **🔴 高危红线（禁止直用于跟弹谱）** | 实测 `<grace/>` 与主音被合并进**同一齐按目标组**（`beat: 0, count: 2`），导致 `wait` 模式强迫同时按下小二度；且 `<inverted-mordent/>` 仅产出 1 个主音事件不自动展开。**规避方案**：正文用 SVG 展示装饰音标准记号，**跟弹用 MusicXML 一律写成显式十六分音符展开节奏**（如 `divisions=4`，十六分倚音＋附点八分／四分主音），确保听感与跟弹手感 100% 准确 |
| 9 | **曲中转调（C → G）**（`PC03-L12`） | **原生完美支持** | 在目标小节插入 `<attributes><key><fifths>1</fifths></key></attributes>` 并配合显式 `<alter>1</alter>`，实测 `F4 → F♯4` 音高与渲染均准确 |
| 10 | **踏板、指法、连断奏与渐强渐弱**（`T03-L14`, `I02/I03`, `PM03`） | **原生完美支持** | `<pedal type="start/stop" line="yes"/>`、`<fingering>`、`<staccato/>`、`<slur>`、`<dynamics>`、`<wedge>` 全部零报错渲染；`<p/> → crescendo → <f/>` 实测产出 `0.42(soft) → 0.62(medium) → 0.82(loud)` 力度分层；且写在 `staff=1` 的 `<dynamics>` 会同时作用于同拍 `staff=2` |
| 11 | **XML 特殊字符与双手休止／左手独奏**（全 7 包） | **三条必备纪律** | ① `<work-title>` / `<creator>` 中的 `& < >` 必须 XML 转义（如 `&amp;`），否则校验直接报 `INVALID_SCORE_CONTENT`；② 左手单手谱（`hand: "L"`）必须使用 `<staves>2</staves>` 大谱表＋`staff=1` `<rest measure="yes"/>`＋`<backup>`＋`staff=2` 音符；③ 双手 `practice.rest` 练习须保证静音窗内**左右手同时休止 ≥ 1 拍**（若一手仍在延音则不形成静默窗口） |

---

## 四、SVG 教学插图视觉规范与 5 类母版体系（47 张新增图）

为使全部 47 张新增 SVG 与复用的 16 张 `piano-starter` 插图视觉无缝衔接，并兼容桌面与 `390px` 移动端阅读，统一以下标准：

### 4.1 统一画幅、字体与色板
- **画幅**：标准宽 `viewBox="0 0 760 H"`（常规高 `240–300`，流程图／大谱表可至 `320`），根节点必带 `role="img" aria-label="..."`。
- **字体**：纯系统无衬线字体 `"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif`（零外部网络字体依赖，离线可渲染）。
- **卡片底板**：`<rect width="760" height="H" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>`（与现有 15 张 `piano-starter` 插图 100% 统一）。
- **语义色彩约定**（与播放器瀑布流、键盘提示及 UI v2 令牌对齐）：
  - **右手 / 旋律 / 重点强调**：琥珀橙 `#f59e0b` / `#b45309`（柔和底 `#fef3c7`）
  - **左手 / 低音 / 伴奏**：青绿 `#10b981` / `#047857`（柔和底 `#d1fae5`，主色 `#285646`）
  - **参考音 / 调号 / 主概念**：清晰蓝 `#2563eb` / `#1d4ed8`（柔和底 `#dbeafe`）
  - **警戒 / 避坑 / 切分重音**：暖红 `#dc2626`（柔和底 `#fee2e2`）
  - **正文与辅助线**：深灰 `#0f172a`、次文 `#475569`、谱线 `#64748b`、黑键 `#1e293b`

### 4.2 全部 47 张新增 SVG 的 5 类可复用母版归类

| 母版类别 | 数量 | 涵盖全部新增 SVG 文件 | 共享底层组件 |
|---|---:|---|---|
| **1. 键盘键位／手位／和弦图** | **16 张** | `keyboard-61-overview`, `white-keys-c-to-b`, `half-whole-steps`, `lh-c-position`, `finger-extension`, `hand-shift-preview`, `thumb-under-cross`, `scales-c-g-f`, `triad-inversions`, `seventh-chords-fingering`, `pop-chords-cgaf`, `pop-voice-leading`, `chords-dm-em-g7`, `broken-chord-158`, `jazz-pop-7th-colors`, `improv-pentatonic-map` | 参数化局部／61 键键盘绘制器（指定起止音域、高亮键、指法圆标、弧线与共同音标记） |
| **2. 五线谱／音程／调号／记号图** | **10 张** | `ledger-lines-guide`, `intervals-4th-5th-8ve`, `accidentals-rules`, `key-sigs-g-f`, `roadmap-endings`, `key-sigs-2-sharps-flats`, `lead-sheet-decode`, `ornaments-grace-mordent`, `polyphony-dialogue`, `major-minor-keys` | 20px 间距五线谱／大谱表基线组件＋标准符头、加线、升降号与和弦标注 |
| **3. 节奏拍点网格／波形图** | **8 张** | `time-sig-34`, `pickup-measure`, `dotted-quarter-rhythm`, `syncopation-grid`, `triplet-subdivision`, `time-sig-68`, `chord-rhythm-patterns`, `alberti-vs-pop-sync` | 强／次强／弱拍块、等宽细分网格（`1 & 2 &`／三等分）、左右手双轨拍点对齐组件 |
| **4. 触键力学／踏板／声部分层图** | **6 张** | `touch-velocity`, `triad-drop-relax`, `arpeggio-wrist-arc`, `sustain-pedal-sync`, `voicing-balance`, `chunking-hands` | 力度柱状对比、手腕圆弧轨迹曲线、手键-脚踏错位时间轴、70%/30% 音量分层条 |
| **5. 学习流程／曲式结构／速查表** | **7 张** | `practice-loop-4step`, `chord-functions-map`, `musical-form-aba`, `sight-reading-4steps`, `performance-recovery`, `lead-sheet-arrange-steps`, `transpose-c-g-f` | 编号步骤流卡片、ABA 曲式拱形块、C/G/F 级数移调速查矩阵 |

---

## 五、版权与素材来源合规核查清单

全部 137 份新增 MusicXML 中，**69 份为 100% 原创教学短练与流行原创小品**，**68 份为公版经典名曲／传统民谣自主简编**。所有公版作曲家逝世均已超 70 年（截至 2026 年，中国 50 年与欧美日 70 年保护期均已届满），但编配时必须遵守以下合规细则：

### 5.1 已核验公版作曲家列表（全部逝世 ≤ 1925 年）
- **巴洛克／古典**：Pachelbel (d.1706)、Petzold (d.1733)、J. S. Bach (d.1750)、Handel (d.1759)、Mozart (d.1791)、Boccherini (d.1805)、Haydn (d.1809)、Beethoven (d.1827)、Schubert (d.1828)、Clementi (d.1832)
- **浪漫／民族乐派与早期爵士**：Mendelssohn (d.1847)、Chopin (d.1849)、Schumann (d.1856)、S. Foster (d.1864)、Burgmüller (d.1874)、Bizet (d.1875)、Offenbach (d.1880)、Wagner (d.1883)、Liszt (d.1886)、Tchaikovsky (d.1893)、Brahms (d.1897)、J. Strauss II (d.1899)、Dvořák (d.1904)、Rimsky-Korsakov (d.1908)、S. Joplin (d.1917)、E. Satie (d.1925)

### 5.2 传统民谣特别合规红线
- **`PC02-L09`《斯卡布罗集市（Scarborough Fair）》**：**仅基于 17 世纪英格兰传统多利亚民谣主旋律自主编配**，严禁照搬 Simon & Garfunkel 1966 年受版权保护的《Canticle》对位副旋律或特定商业编曲。
- **`PC03-L11`《丹尼男孩（Danny Boy）》**：采用 1855 年采集的爱尔兰传统器乐曲调《伦敦德里小调（Londonderry Air）》自主编配（纯器乐无歌词，完全公版）。
- **禁止搬运任何现代商业教材版面**：不得直接扫描、照抄拜厄／汤普森／菲伯尔／巴斯蒂安／流行钢琴改编集的专有编配和声与指法文案，所有谱例均须由 PianoSpace 自主编配并在 `<identification><creator>` 与每包根目录 `SOURCES.md` 中清晰署名。

---

## 六、下一阶段工业化工具链与分批生产排期

手工逐行手写 137 份 MusicXML 与 47 张 SVG 既低效又易引入小节拍数错、漏写 `<alter>` 等人为 Bug。建议在开工制作第 1 门 v2 课程包前，**先投入 1 个短迭代搭建 3 个轻量作者脚本**（放在 `tools/course/`，复用现有 Node.js 24，不新增 npm 依赖）：

### 6.1 推荐优先建设的 3 个轻量制课工具

| 工具 | 职责与内置质检 | 收益 |
|---|---|---|
| `tools/course/lib/musicxml-builder.mjs` | 声明式写谱器：接收小节数组与紧凑音符 DSL（如 `"C4:q"`, `"[C3,E3,G3]:h"`, `"R:q"`），**自动按调号补 `<alter>`、校验每小节拍数和、校验 `C2–C7` 61 键音域、自动转义 XML 实体、自动生成左手大谱表与换算 `6/8` 拍 `<sound tempo>`** | 彻底消灭人工 XML 语法/调号/拍数错误，137 份谱制谱速度提升 5–10× |
| `tools/course/lib/svg-kit.mjs` | 封装第 4.2 节的 5 类基础 SVG 绘制原语（键盘、五线谱、节奏网格、力学时间轴、流程卡），统一 760px 画幅、色板与 `aria-label` | 保证 47 张新图视觉高度一致且代码可维护 |
| `tools/course/verify-course.mjs` | **通用课程包浏览器质检器 + 跨包引用联检**：① 检查 `courses/` 下所有课程的 `prerequisites / nextUnits / satisfies` 无拼写错、无环；② 自动打包导入目标课程，用 Playwright 逐课验证全部 SVG 加载成功、全部示范谱 OSMD 渲染出音符且可试听、全部练习可进入播放器、`390px` 零横向溢出 | 每做完一门包一条命令完成全课真机级验收 |

### 6.2 推荐 6 批制谱与交付排期

| 批次 | 制作目标 | 工作量 | 核心交付里程碑 |
|---|---|---|---|
| **Batch 0（工装准备）** | `musicxml-builder.mjs` + `svg-kit.mjs` + `verify-course.mjs` | 3 个工具脚本＋单测 | 建立零人为错误制谱与全课自动验收流水线 |
| **Batch 1（骨架闭环）** | **`piano-foundations`**（8 课）＋ **`piano-reading`**（13 课） | 21 课｜16 新 SVG｜36 新谱 | 与 `piano-starter` v1.0.1 联调「启蒙包直通 `F02/R02`」真实多包体验 |
| **Batch 2（流行线抢先落地）** | **`piano-play-chords`**（13 课：`PC01–PC03`） | 13 课｜10 新 SVG｜26 新谱 | 完整交付最受欢迎的流行和弦伴奏与即兴路线，可供零基础用户提前爽弹 |
| **Batch 3（基本功双柱）** | **`piano-rhythm`**（13 课）＋ **`piano-technique`**（14 课） | 27 课｜17 新 SVG｜48 新谱 | 打通休止/附点/切分/三连音/6/8 拍、穿跨指音阶、转位、琶音与踏板支线 |
| **Batch 4（双手枢纽）** | **`piano-integration`**（12 课：`I01–I03`） | 12 课｜4 新 SVG｜19 新谱 | 贯通全技能树 Lv.1–Lv.3 全部前置节点，无任何未安装前置断链 |
| **Batch 5（独奏终极收官）** | **`piano-play-melody`**（14 课：`PM01–PM03`） | 14 课｜0 新 SVG｜8 新谱 | 完成 7 包 20 单元 87 课 100% 交付＋全 8 包联合批量导入端到端验收 |

### 6.3 每门课程包交付前的 6 项硬验收门禁
1. `npm.cmd run course:validate -- courses/<id>` 返回 `ok: true` 且 `unsupportedCapabilities: []`；
2. 跨包联检通过：全部 `prerequisites / nextUnits / satisfies` 引用的目标 ID 与第 2.2 节总表 100% 匹配；
3. 音域与音乐性核查：全部谱例音高在 `C2–C7`（MIDI `36–96`）内，无裸 `<grace/>` 跟弹陷阱，调号 `<alter>` 100% 完整，每节短课均含末尾演奏练习；
4. 通用 Playwright 全课验收通过：每张 SVG `naturalWidth > 0`、每份示范谱 OSMD 渲染无报错且试听正常、每项练习可加载播放器、`390px` 移动端零溢出；
5. `SOURCES.md` 逐项列明全部 SVG 与 MusicXML 的原创／公版权利归属；
6. `npm.cmd run course:pack` 生成 ZIP 后在隔离实例真实导入并完成至少 1 节代表课试练。
