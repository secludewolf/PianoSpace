# W0 合同：课程包格式、能力清单与最小样例

日期：2026-11-28｜状态：**W0 技术合同已冻结（2026-11-28，待授权后进入 W1 开发）**。

本文件依据[功能设计稿 v0.2](functional-specification.md)与[决策记录](ideas-and-decisions.md)中已确认的首版边界，定义平台与课程作者之间的正式文件契约。

---

## 1. 课程包容器与安全边界

课程源码编辑时为普通目录，交付与导入琴间时打包为标准 ZIP（`.zip`）。

| 约束 | 首版正式口径 |
|---|---|
| 格式版本 | `formatVersion: 1`（整数，未知版本拒绝安装） |
| 体积限制 | ZIP 压缩包上限 **32 MiB**；解压后总大小上限 **64 MiB**；单份曲谱上限 **2 MiB**（沿用现行曲库限制）；单张图片上限 **4 MiB**；单包文件数上限 **500** |
| 路径安全 | 全部使用相对路径（`/` 分隔），禁止绝对路径、`..` 穿越、反斜杠、控制字符、符号链接及重复路径（大小写不敏感判重） |
| 文件白名单 | 仅允许 `.json`、`.md`、`.musicxml`、`.xml`、`.mxl`、`.png`、`.jpg`、`.jpeg`、`.svg`、`.webp`；禁止 `.js`、`.html`、`.wasm` 等可执行内容 |
| SVG 安全 | 图片中的 `.svg` 仅作 `<img src>` 静态资源引用，不得内联注入 DOM 执行脚本 |
| 稳定标识规范 | `courseId`、`unitId`、`lessonId`、`stepId`、`demoId`、`exerciseId`、`checkId`、`scoreId` 均须匹配 `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$` |

推荐目录结构：

```text
<courseId>/
  course.json
  SOURCES.md               # 可选，素材来源与授权声明
  units/
    <unitId>/
      unit.json
      <lessonId>.md
      scores/
        <file>.musicxml    # 或 .xml / .mxl
      media/
        <image>.png        # 或 .jpg / .jpeg / .svg / .webp
```

---

## 2. `course.json` 字段规范

```json
{
  "formatVersion": 1,
  "courseId": "test-basic",
  "contentVersion": "1.0.0",
  "title": "琴间功能测试课程",
  "summary": "用于验证阅读、试听、等我弹、节奏跟弹、自查与进度恢复的最小测试课。",
  "isTestCourse": true,
  "requiredCapabilities": ["reading", "demo.synth", "practice.wait", "practice.rhythm", "self-check"],
  "units": ["TEST-U01"]
}
```

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `formatVersion` | integer | 是 | 固定为 `1` |
| `courseId` | string | 是 | 课程全局稳定 ID；更新同一课程时保持不变 |
| `contentVersion` | string | 是 | 非空版本串（推荐 SemVer 如 `1.0.0`），最长 32 字符；用于关联历史尝试与检测内容更新 |
| `title` | string | 是 | 课程标题，1–100 字符 |
| `summary` | string | 否 | 简介，最多 500 字符 |
| `isTestCourse` | boolean | 否 | 默认 `false`；为 `true` 时界面显著标注「功能测试课程」 |
| `requiredCapabilities` | string[] | 否 | 整门课必需的平台能力枚举（见第 5 节） |
| `units` | string[] | 是 | 非空、无重复的 `unitId` 有序数组，对应 `units/<unitId>/unit.json` |

---

## 3. `units/<unitId>/unit.json` 字段规范

```json
{
  "unitId": "TEST-U01",
  "stage": "基础测试",
  "title": "音高识别与节奏入门",
  "goals": ["能在正文试听示范", "完成一次等我弹与一次节奏跟弹", "完成一次动作自查"],
  "prerequisites": [],
  "scores": {
    "S01": { "file": "scores/c4-scale.musicxml", "title": "右手五音练习" }
  },
  "lessons": [
    {
      "lessonId": "TEST-L01",
      "title": "第 1 课：认音与跟拍",
      "file": "TEST-L01.md",
      "requiredSteps": ["EX-WAIT-01", "EX-RHYTHM-01", "CHK-POSTURE-01"]
    }
  ],
  "demos": {
    "DEMO-01": {
      "score": "S01",
      "title": "示范：右手上行五音",
      "speed": 0.8
    }
  },
  "exercises": {
    "EX-WAIT-01": {
      "score": "S01",
      "title": "练习 1：等我弹找键",
      "mode": "wait",
      "hand": "R",
      "speed": 0.8,
      "layout": "combined",
      "sounds": { "otherHand": true, "demo": false, "metronome": false },
      "requiredCapabilities": ["practice.wait"],
      "passRules": { "requireComplete": true, "maxSkipped": 0, "maxWrongCount": 2 },
      "remediationRef": null
    },
    "EX-RHYTHM-01": {
      "score": "S01",
      "title": "练习 2：节奏跟弹",
      "mode": "rhythm",
      "hand": "R",
      "difficulty": "relaxed",
      "speed": 0.8,
      "layout": "combined",
      "sounds": { "otherHand": true, "demo": false, "metronome": true },
      "requiredCapabilities": ["practice.rhythm"],
      "passRules": { "requireComplete": true, "minMatched": 5, "minAccurate": 4, "maxMissed": 0 },
      "remediationRef": "EX-WAIT-01"
    }
  },
  "selfChecks": {
    "CHK-POSTURE-01": {
      "title": "手型与放松自查",
      "prompt": "弹奏时手腕是否保持放松，没有耸肩或折指？"
    }
  }
}
```

关键约束：
1. **首版整谱练习**：每个 `demo` / `exercise` 引用 `scores` 中声明的谱 ID，默认覆盖该谱全部内容（不定义小节切片字段；需分段练习时由作者拆分短谱）。
2. **一谱多任务**：同一 `scoreId` 可被多个 `demos` 与 `exercises` 复用。
3. **有效引用校验**：`lessons[].requiredSteps` 中的每一项必须是本单元内真实存在的 `exerciseId` 或 `checkId`（且必须出现在该短课 Markdown 正文块中）；`remediationRef` 须为 `null` 或本单元内合法的 `exerciseId`。
4. **练习默认设置**：`mode` 为 `wait | rhythm`；`hand` 为 `R | L | both`；`difficulty`（仅 `rhythm` 生效）为 `relaxed | standard`；`speed` 范围 `0.25–1.5`（默认 `1`）；`layout` 为 `sheet | combined | waterfall`（默认 `combined`）。

---

## 4. Markdown 正文与 `pianospace` 交互块语法

短课正文使用标准 CommonMark 子集（标题、段落、强调、有序/无序列表、引用、行内代码、表格、指向 `media/` 目录的相对路径图片）；禁止原始 HTML 注入（渲染器转义或剥离原始 HTML 标签）。

在作者需要插入交互控件的位置，使用 `pianospace` 围栏代码块：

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

规则：
- `type` 仅允许 `demo`、`exercise`、`self-check` 三种枚举；
- `ref` 必须指向当前 `unit.json` 对应字典中的合法 ID；
- 同一短课内每个 `exercise` / `self-check` 的 `ref` 只能出现一次，作为该步骤的稳定定位锚点（用于保存与恢复阅读位置、从练习返回原块）。

---

## 5. 首版平台能力清单与声明式达标条件

### 5.1 平台能力枚举（`capabilities`）

| 能力 ID | 首版状态 | 说明 |
|---|---|---|
| `reading` | **已支持** | Markdown 正文、目录与静态图片渲染 |
| `demo.synth` | **已支持** | 谱例内嵌合成试听、调速与同页音频互斥 |
| `practice.wait` | **已支持** | 复用现有 `WaitPractice`（目标组完成、跳过、错音） |
| `practice.rhythm` | **已支持** | 复用现有 `RhythmPractice`（匹配、准确/偏早/偏晚、漏音、多弹） |
| `self-check` | **已支持** | 三态人工自查（`done` 已做到 / `hard` 仍有困难 / `later` 稍后再看） |
| `practice.duration` | 未支持（后置） | Note Off 持键长音时值判定 |
| `practice.rest` | 未支持（后置） | 休止期间静音判定 |
| `practice.dynamics` | 未支持（后置） | MIDI 力度强弱对比判定 |
| `media.audio` / `media.video` | 未支持（后置） | 独立录音 / 视频播放 |

**能力缺失行为**：
- 任务 `requiredCapabilities` 含未支持能力时：作者校验与预览明确列出缺失能力及任务 ID；已安装课程仍可阅读正文，该任务禁止启动自动评估并展示具体限制。
- 仅当作者显式配置 `fallbackSelfCheckRef` 时，展示「改为自查」替代路径，结果标注「未自动验证」。

### 5.2 声明式达标条件（`passRules`）

`passRules` 为可选对象；省略或为空时表示“无达标条件”（完整练习后显示「已练习」）。所有声明字段取逻辑与（AND），仅在完整尝试（`status === 'completed'`）且有 MIDI 自动验证时检查：

- **等我弹（`mode: "wait"`）允许字段**：
  - `requireComplete`: boolean（默认 `true`，须完成全部目标组）
  - `minCompletedGroups`: integer >= 0
  - `maxSkipped`: integer >= 0
  - `maxWrongCount`: integer >= 0
- **节奏跟弹（`mode: "rhythm"`）允许字段**：
  - `requireComplete`: boolean（默认 `true`）
  - `minMatched`: integer >= 0（匹配音数下限）
  - `minAccurate`: integer >= 0（准确音数下限）
  - `maxMissed`: integer >= 0（漏音上限）
  - `maxExtra`: integer >= 0（多弹上限）

---

## 6. 作者校验工具（CLI）与错误定位格式

首版作者工具包提供两条基于 Node.js 24 的命令（具体脚本入口在 W1/W5 实现）：
- `node tools/course/validate.mjs <courseDirOrZip>`：执行结构、Schema、路径安全、Markdown 块引用、MusicXML/MXL 复用校验（调用与 `server/app.mjs` 相同的校验规则）与能力清单检查。
- `node tools/course/pack.mjs <courseDir> <output.zip>`：先调用 `validate`，通过后按规范打包为 ZIP 并输出 SHA-256。

每条报错必须结构化输出以下 4 个字段，便于作者独立排查：

```json
{
  "code": "MISSING_SCORE_REF",
  "file": "units/TEST-U01/unit.json",
  "pointer": "exercises.EX-WAIT-01.score",
  "message": "引用了未在 scores 中声明的谱资源：S99"
}
```

---

## 7. 最小端到端测试短课样例（`TEST-00` 文本草稿）

`units/TEST-U01/TEST-L01.md` 示例：

````markdown
# 第 1 课：认音与跟拍

本课用于验证琴间教材阅读、就地试听、等我弹、节奏跟弹、自查与返回定位的完整闭环。

## 1. 先听示范

点击下方示范块，确认声音与谱面同步，且可正常暂停与调速。

```pianospace
type: demo
ref: DEMO-01
```

## 2. 等我弹找键

点击下方练习块进入「等我弹」；按对全部 5 个音且无跳过、错音不超过 2 次即可达标。

```pianospace
type: exercise
ref: EX-WAIT-01
```

## 3. 节奏跟弹

熟悉键位后，进入「节奏跟弹」；匹配 5 音、至少 4 音在宽松窗口内准确且无漏音即可达标。

```pianospace
type: exercise
ref: EX-RHYTHM-01
```

## 4. 动作自查

```pianospace
type: self-check
ref: CHK-POSTURE-01
```
````

**独立预期表（用于 W1–W5 自动测试核对）**：
1. 导入包含上述文件的 `test-basic.zip` 成功，重启服务后仍可读，学习首页展示「功能测试课程」徽标。
2. 在正文点击 `DEMO-01` 播放时，若点另一示范或进入 `EX-WAIT-01`，前一段试听立即停止。
3. 完成 `EX-WAIT-01`（5 组全对、0 跳过、0 错音）返回后，页面自动定位回 `EX-WAIT-01` 块并显示「已达标」。
4. 完成 `EX-RHYTHM-01`（5 匹配、3 准确、2 偏晚、0 漏音）返回后，显示「建议补练」并列出「准确 3 / 要求 ≥ 4」与补练入口 `EX-WAIT-01`。
5. `CHK-POSTURE-01` 选「仍有困难」时记入待巩固，短课仍为「进行中」；改选「已做到」且两项必要练习均达标后，短课状态变为「已完成」。
