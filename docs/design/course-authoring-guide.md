# 琴间课程作者工具包与制作指南

本指南面向独立课程作者，涵盖从零创建课程包、校验打包、网页预览试练到内容迭代的完整流程，无需阅读琴间源码。

---

## 1. 快速入门（5 分钟做出第一节可练课）

1. **复制最小模板**：将仓库内 [test/fixtures/courses/test-basic/](../../test/fixtures/courses/test-basic/course.json) 复制到你的工作目录（例如 `my-course/`）。
2. **修改课程与单元配置**：编辑 `course.json`（修改 `courseId`、`contentVersion`、`title`、`isTestCourse: false`）与 `units/<unitId>/unit.json`。
3. **编写正文与乐谱**：用任意文本编辑器编写 `.md` 短课正文，用制谱软件导出标准 `.musicxml` 或 `.mxl` 放入 `units/<unitId>/scores/`。
4. **静态校验与真浏览器全课验收**：

```powershell
# 快速结构与协议校验
npm.cmd run course:validate -- my-course

# 全课质检：跨包依赖 DAG 联检 + 61 键音域/调号/裸倚音核查 + SOURCES.md 核对 + Headless Chrome 逐课渲染/试听/练习/390px 验收
npm.cmd run course:verify -- my-course
```

   （若仅做离线静态与跨包联检而不启动浏览器，可追加 `--static-only`；若要逐一启动全部练习进入播放器，可追加 `--check-all-exercises`。）

5. **打包为可分发 ZIP**：

```powershell
npm.cmd run course:pack -- my-course my-course-1.0.0.zip
```

6. **网页预览与试练**：打开琴间「学习（`#/learn`）」，勾选顶部 **「作者预览空间」**（进度独立保存，不污染正式学习记录），点击 **「导入课程包」** 选择生成的 ZIP，依次检查阅读、试听、跟弹与自查。

---

## 2. 课程包目录与安全限制

```text
my-course/
  course.json
  SOURCES.md               # 可选，素材来源与版权说明
  units/
    U01/
      unit.json
      L01.md
      scores/
        ex01.musicxml      # 或 .xml / .mxl
      media/
        hand.svg           # 或 .png / .jpg / .jpeg / .webp
```

| 限制项 | 规则 |
|---|---|
| 格式版本 | `formatVersion` 必须为 `1` |
| 体积与数量 | ZIP ≤ 32 MiB；解压总大小 ≤ 64 MiB；单谱 ≤ 2 MiB；单图 ≤ 4 MiB；总文件数 ≤ 500 |
| 允许扩展名 | `.json`、`.md`、`.musicxml`、`.xml`、`.mxl`、`.png`、`.jpg`、`.jpeg`、`.svg`、`.webp` |
| 路径安全 | 仅允许 `/` 分隔的相对路径，禁止 `..`、绝对路径、符号链接及大小写冲突重复路径 |
| 稳定标识 | 所有 ID（`courseId` / `unitId` / `lessonId` / `scoreId` / `demoId` / `exerciseId` / `checkId`）须匹配 `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$` |

---

## 3. 字段参考

### 3.1 `course.json`
- `formatVersion`（必填）：固定 `1`。
- `courseId`（必填）：课程全局稳定 ID，更新课程时保持不变。
- `contentVersion`（必填）：1–32 字符版本号（推荐 `1.0.0`），每次内容变更递增。
- `title`（必填）：1–100 字符课程标题。
- `summary`（可选）：≤ 500 字符简介。
- `isTestCourse`（可选）：默认 `false`；设为 `true` 时页面标注「功能测试课程」。
- `track`（可选）：技能树板块归属，取值为 `starter` | `foundations` | `reading` | `rhythm` | `technique` | `integration` | `play-melody` | `play-chords`。
- `order`（可选）：非负整数排序权重（默认 `999`），用于稳定呈现首页板块顺序。
- `satisfies`（可选）：跨课程单元引用数组（格式 `"<courseId>:<unitId>"`，如 `"piano-reading:R01"`）；当本门课全部完成后，自动视为满足这些单元的跨包推荐前置，而不伪造目标课程的完成记录。
- `requiredCapabilities`（可选）：整门课依赖的平台能力数组。
- `units`（必填）：非空有序 `unitId` 数组，对应 `units/<unitId>/unit.json`。

### 3.2 `units/<unitId>/unit.json`
- `unitId`（必填）：须与目录名一致。
- `stage`（可选）、`level`（可选，`Lv.0` | `Lv.1` | `Lv.2` | `Lv.3`）、`title`（必填）、`goals`（可选字符串数组）。
- `prerequisites`（可选）：前置单元数组，既支持同包 ID（`"U01"`），也支持跨课程单元引用（`"piano-reading:R01"`）；页面展示可点击状态徽章但不阻断跳课。
- `nextUnits`（可选）：学完本单元后推荐前往的同包或跨包单元数组（格式同 `prerequisites`），在单元最后一课底部呈现跳转引导。
- `scores`：谱资源字典 `{ "<scoreId>": { "file": "scores/xxx.musicxml", "title": "谱名" } }`。同一份谱可被多个示范与练习复用。
- `demos`：示范字典 `{ "<demoId>": { "score": "<scoreId>", "title": "示范名", "speed": 0.9 } }`（`speed` 范围 `0.25–1.5`）。
- `exercises`：练习字典：
  - `score`（必填）、`title`（可选）、`mode`（`wait` | `rhythm`）、`hand`（`R` | `L` | `both`）；
  - `difficulty`（仅 `rhythm`，`relaxed` | `standard`，默认 `relaxed`；校验器亦向后兼容历史别名 `rhythmTolerance`，但作者新制谱请统一使用 `difficulty`）；
  - `speed`（`0.25–1.5`，默认 `1`）、`layout`（`sheet` | `combined` | `waterfall`，默认 `combined`）；
  - `sounds`（可选 `{ otherHand, demo, metronome }`）；
  - `requiredCapabilities`（可选能力数组）、`passRules`（可选达标条件对象）、`remediationRef`（可选同单元补练 `exerciseId`）、`fallbackSelfCheckRef`（可选能力缺失时的替代 `checkId`）。
- `selfChecks`：自查字典 `{ "<checkId>": { "title": "标题", "prompt": "自查引导问题" } }`。
- `lessons`：短课数组 `[{ "lessonId", "title", "file", "requiredSteps": ["EX-01", "CHK-01"] }]`。`requiredSteps` 中的每项必须在正文 `pianospace` 块中出现；未列入 `requiredSteps` 的正文练习卡片会自动展示「推荐可选」徽章，适合放置热身微练与延伸挑战。

---

## 4. Markdown 写作与交互块

支持标准标题（`#`–`####`）、段落、加粗/斜体/行内代码（支持粗体/斜体内嵌行内代码）、列表、引用、表格及指向 `media/` 的相对路径图片。原始 HTML 标签会被当作纯文本转义，不会执行脚本。当短课包含 ≥ 2 个 `## ` 二级标题时，课页顶部会自动生成「本课阶段导航条」便于长课快速跳转；内嵌 `demo` 乐谱采用视口懒渲染（距视口 `240px` 内或点击试听时自动加载），支撑 5–10 练长课秒开。

在正文需要嵌入示范、练习或自查的位置使用 `pianospace` 围栏块（同一短课内每个 `exercise` / `self-check` 的 `ref` 只能出现一次，用作返回定位锚点）：

````markdown
```pianospace
type: demo
ref: DEMO-01
```
````

````markdown
```pianospace
type: exercise
ref: EX-WAIT-01
```
````

````markdown
```pianospace
type: self-check
ref: CHK-POSTURE-01
```
````

---

## 5. 首版平台能力清单与达标规则

### 5.1 平台能力枚举
- **当前已支持**：`reading`、`demo.synth`、`practice.wait`、`practice.rhythm`、`practice.duration`（节奏跟弹长音保持判定，默认检验 ≥ 1 拍长音，宽松 ≥ 70% / 标准 ≥ 80%，按物理离键结算）、`practice.dynamics`（等我弹与节奏跟弹强弱力度判定，按 `soft / medium / loud` 三档区间与强弱对比差判定）、`practice.rest`（节奏跟弹休止静音判定，检验 ≥ 1 拍休止核心静默窗口内是否存在延音侵入或误触）、`self-check`。
- **已知后置（暂不支持自动判定）**：`media.audio`、`media.video`。
- 若任务声明了未支持能力，平台将禁用自动评估并展示具体限制；若同时配置了 `fallbackSelfCheckRef`，页面会提供「改为自查（未自动验证）」入口。

### 5.2 声明式 `passRules`（全部字段取 AND）
- **等我弹（`wait`）**：`requireComplete`（boolean，默认 `true`）、`minCompletedGroups`、`maxSkipped`、`maxWrongCount`、`maxDynamicErrors`、`minDynamicContrast`（`0–100`）。
- **节奏跟弹（`rhythm`）**：`requireComplete`（boolean，默认 `true`）、`minMatched`、`minAccurate`、`maxMissed`、`maxExtra`、`maxShortHold`（最多允许早放次数，配合 `practice.duration`）、`minHoldRatio`（`0.5–0.95`，可选覆盖默认保持比例）、`maxRestViolations`（最多允许休止未静音次数，配合 `practice.rest`）、`maxDynamicErrors`、`minDynamicContrast`（`0–100`）。
- 省略 `passRules` 时，完整练习后记录为「已练习」；无 MIDI 自主练习记录为「未自动验证」。
- **自查与短课完成**：必要自查仅选「已做到」计入该步骤完成，「仍有困难」归入待巩固，「稍后再看」保持未完成；短课全部 `requiredSteps` 完成后即自动标记「已完成」，若无 MIDI 琴想直接完成整课可使用短课顶部的「手动标记已完成」按钮（与自查解耦）。

---

## 6. 谱例规范与常见校验错误码

- **谱例建议**：首版采用**整谱练习**（需要分段练习时请拆为独立短谱）；导出标准 `score-partwise` MusicXML 或 MXL，确保每份谱至少包含 1 个带音高的音符，并明确标记左右手声部/谱表。批量编写官方 v2 课程包时，可直接复用仓库内置的零依赖制课工具库：
  - `tools/course/lib/musicxml-builder.mjs`：按逐小节 DSL 生成合法 MusicXML 3.1，自动补齐调号 `<alter>`、校验拍数和与 `C2–C7` 音域、生成左手大谱表、换算 `6/8` 拍 `<sound tempo>` 并拦截跟弹谱裸 `<grace/>`。
  - `tools/course/lib/svg-kit.mjs`：提供 5 类统一 760px 画幅与琴间色板的离线 SVG 教学图模板（键盘、五线谱、节奏网格、力学/踏板时间轴、流程/曲式/速查表）。
  - `tools/course/verify-course.mjs`（`npm.cmd run course:verify`）：自动化执行跨包 `prerequisites / nextUnits / satisfies` 拓扑联检与 Playwright 逐课真浏览器验收。
- **常见报错定位**：CLI 与网页导入均返回结构化 `{ code, file, pointer, message }`：
  - `MISSING_COURSE_JSON` / `MISSING_UNIT_JSON`：根目录缺少 `course.json` 或 `units/<unitId>/unit.json`。
  - `INVALID_PATH` / `DISALLOWED_EXTENSION` / `DUPLICATE_PATH`：路径含 `..`、存在非法扩展名或大小写重名文件。
  - `MISSING_SCORE_REF` / `MISSING_ASSET`：引用的谱 ID 或相对文件路径不存在。
  - `INVALID_SCORE_CONTENT`：MusicXML/MXL 语法无效或无音符。
  - `DUPLICATE_STEP_ANCHOR` / `UNREFERENCED_REQUIRED_STEP`：短课内重复引用同一练习/自查块，或 `requiredSteps` 未写入正文。
  - `UNKNOWN_CAPABILITY`：填写了不在平台能力表中的标识。

---

## 7. 版本更新与教学审核清单

- **内容更新**：保持 `courseId` 不变并递增 `contentVersion` 重新打包导入。同版本重复导入返回 `409`；校验失败不会破坏已安装的旧版；升级后历史尝试保留原 `contentVersion`，已变更步骤会提示「内容已更新，可重新练习」。
- **发布前人工审核清单**：
  1. 确认 `SOURCES.md` 已注明曲谱与图片权利归属；
  2. 在「作者预览空间」完整走查每节短课：文字无错别字、图片清晰、双示范试听无重叠、谱面与示范音高一致；
  3. 用真琴或模拟 MIDI 验证每个练习任务的手别、速度与达标阈值合理，必要时补充 `remediationRef` 补练路径。
