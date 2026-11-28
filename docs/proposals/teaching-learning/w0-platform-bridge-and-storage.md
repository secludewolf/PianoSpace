# W0 合同：播放器桥接、存储模型与 REST API

日期：2026-11-28｜状态：**W0 技术合同已冻结（2026-11-28，待授权后进入 W1 开发）**。

本文件对照 PianoSpace `v0.4.2` 现行代码（[server/app.mjs](../../../server/app.mjs)、[build-frontend.mjs](../../../scripts/build-frontend.mjs)、[practice-controller.js](../../../web/assets/practice-controller.js)、[practice-view.js](../../../web/assets/practice-view.js)），定义教学平台与现有系统的技术边界、数据库迁移、API 与异常态规则。

---

## 1. 前端路由与顶层导航

保持现有路由 100% 兼容，新增 `#/learn` 路由分支：

| 路由 | 页面 | 说明 |
|---|---|---|
| `#/` | **共享曲库**（默认首页不变） | 顶部导航增加「曲库 / 学习」切换 |
| `#/play/cloud/<id>`、`#/play/builtin/<key>` | 自由练琴播放器（不变） | 保持现有逐曲 `localStorage` 偏好 |
| `#/learn` | 学习首页 | 「继续学习」卡片、已安装课程列表、待巩固汇总、课程管理（导入/更新/删除/作者预览开关） |
| `#/learn/course/<courseId>` | 课程详情 | 阶段 → 单元 → 短课目录、目标、前置建议、设备提示 |
| `#/learn/lesson/<courseId>/<lessonId>` | 教材阅读页 | 左侧目录（窄屏可折叠）、Markdown 正文、内嵌示范块、练习块、自查块 |
| `#/learn/practice/<courseId>/<lessonId>/<exerciseId>` | 课内练习页 | 复用现有播放器壳与跟弹控制器，带课程上下文与「查看讲解」侧栏 |

---

## 2. 课程 ↔ 播放器桥接契约

严禁通过读取 DOM 文本或全局变量传递练习参数；通过显式 `courseSession` 对象传入播放器，并由播放器回调返回结构化结果。

### 2.1 输入契约：`CoursePracticeLaunch`

```js
{
  scope: 'default' | 'preview',       // 正式学习或作者预览隔离空间
  courseId: 'test-basic',
  contentVersion: '1.0.0',
  lessonId: 'TEST-L01',
  exerciseId: 'EX-WAIT-01',
  scoreUrl: '/api/learn/courses/test-basic/assets/units/TEST-U01/scores/c4-scale.musicxml',
  format: 'musicxml',                 // 'musicxml' | 'mxl'
  title: '练习 1：等我弹找键',
  mode: 'wait' | 'rhythm',
  hand: 'R' | 'L' | 'both',
  difficulty: 'relaxed' | 'standard', // 仅 rhythm 使用
  speed: 0.8,
  layout: 'sheet' | 'combined' | 'waterfall',
  sounds: { otherHand: true, demo: false, metronome: false },
  explanationHtml: '...',             // 已消毒的当前短课讲解片段，供练习中侧栏查阅
  returnHash: '#/learn/lesson/test-basic/TEST-L01?anchor=EX-WAIT-01'
}
```

### 2.2 行为与隔离约束

1. **偏好隔离**：当 `courseSession` 存在时，播放器不向自由练琴的 `localStorage`（布局、速度、键盘档位、A–B）写入覆盖，退出课内练习后自由练琴偏好不受污染。
2. **准备态由学习者主动开始**：进入课内练习页先展示目标、设置与 MIDI 连接状态，由学习者点击「开始练习」触发 `startWait` / `startRhythm`；在准备页直接返回不产生尝试记录。
3. **讲解侧栏联动**：打开「查看讲解」面板时调用 `controller.pause()` 冻结进度且不累计漏音；收起面板后由学习者主动继续（带预备拍）。
4. **音频互斥**：教材页内嵌示范块（`demo`）维护单一活动音频控制器；点击另一示范块或跳转进入课内练习时，先调用前者的 `stop()` 释放音频。
5. **单一时钟**：沿用现有 `PlayerTransport` 与 `practice-controller.js` 的单时钟架构，不新建第二套节拍计时器。

### 2.3 输出契约：`CoursePracticeResult`

练习自然结束、用户点击「结束本轮」或中途返回时，由播放器生成并传给课程保存层：

```js
{
  attemptId: '<client-generated-uuid>', // 用于服务端 PUT 幂等防重
  scope: 'default' | 'preview',
  courseId: 'test-basic',
  contentVersion: '1.0.0',
  lessonId: 'TEST-L01',
  exerciseId: 'EX-WAIT-01',
  status: 'completed' | 'aborted',      // 准备页取消不提交
  verifiedByMidi: true,                 // 无 MIDI 自主练时为 false
  actualSettings: {
    mode: 'wait',
    hand: 'R',
    difficulty: null,
    speedMin: 0.8,
    speedMax: 0.8,
    layout: 'combined'
  },
  elapsedSeconds: 18.4,
  metrics: {
    // wait: { totalGroups, completed, skipped, wrongCount }
    // rhythm: { total, matched, accurate, early, late, missed, extra, pending }
  },
  evaluation: {
    outcome: 'passed' | 'retry' | 'practiced' | 'unverified',
    reasons: []                         // 未达标时列出具体未满足项，如 "准确 3 / 要求 ≥ 4"
  }
}
```

---

## 3. 服务端存储模型（SQLite `user_version = 2`）

### 3.1 文件目录结构

课程资源存放在 `PIANO_DATA_DIR/courses/<courseId>/<contentVersion>/`，与用户曲库的 `PIANO_DATA_DIR/scores/` 完全隔离：
- 删除个人曲库曲目绝不影响课程谱；
- 更新课程包时先解压校验到临时目录 `.<courseId>-<uuid>.tmp`，校验与数据库事务全部通过后再原子替换或切换活动版本，失败时原版本保持可用；
- 扩展 `scripts/backup.mjs` 与 `scripts/restore.mjs`：若 `courses/` 存在则一并复制并在备份后执行完整性核对（兼容不含 `courses/` 的旧库）。

### 3.2 新增数据表（事务内从 `user_version = 1` 升级至 `2`）

```sql
CREATE TABLE courses (
  id TEXT PRIMARY KEY,
  content_version TEXT NOT NULL,
  format_version INTEGER NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  is_test INTEGER NOT NULL DEFAULT 0,
  storage_dir TEXT NOT NULL,
  manifest_json TEXT NOT NULL,
  installed_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE learning_state (
  scope TEXT PRIMARY KEY,            -- 'default' | 'preview'
  course_id TEXT,
  lesson_id TEXT,
  step_id TEXT,
  updated_at INTEGER NOT NULL
);

CREATE TABLE learning_attempts (
  id TEXT PRIMARY KEY,               -- 客户端 UUID，保证重试幂等
  scope TEXT NOT NULL,               -- 'default' | 'preview'
  course_id TEXT NOT NULL,
  content_version TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  status TEXT NOT NULL,              -- 'completed' | 'aborted'
  verified INTEGER NOT NULL,         -- 0 | 1
  outcome TEXT NOT NULL,             -- 'passed' | 'retry' | 'practiced' | 'unverified'
  elapsed_seconds REAL NOT NULL,
  settings_json TEXT NOT NULL,
  metrics_json TEXT NOT NULL,
  reasons_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_attempts_lookup ON learning_attempts(scope, course_id, lesson_id, exercise_id, created_at DESC);

CREATE TABLE learning_self_checks (
  scope TEXT NOT NULL,               -- 'default' | 'preview'
  course_id TEXT NOT NULL,
  content_version TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  check_id TEXT NOT NULL,
  result TEXT NOT NULL,              -- 'done' | 'hard' | 'later'
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (scope, course_id, lesson_id, check_id)
);
```

说明：
- **卸载课程（`DELETE /api/learn/courses/:courseId`）随课程一并删除关联记录**：在数据库事务内删除该课程的 `learning_attempts`、`learning_self_checks`，并将 `learning_state` 中指向该课程的定位清空；卸载确认弹窗需明确提示“将同时删除该课程的学习进度与练习记录”。
- 历史 `learning_attempts` 带 `content_version`，课程升级改变谱子或达标条件后，前端对比 `attempt.contentVersion !== course.contentVersion` 即可准确展示「内容已更新，可重新练习」，无需破坏历史记录。
- **Service Worker 缓存边界**：沿用现行 `web/sw.js` 规则，`/api/learn/*` 全部直连网络、绝不缓存（与首版进度严格在线保存一致）。

---

## 4. REST API 契约草案

同源 JSON / 二进制接口，所有写操作返回 `Cache-Control: no-store`，`scope` 查询参数默认为 `default`（作者预览传 `preview`）。

| 方法与路径 | 用途 | 关键语义 |
|---|---|---|
| `GET /api/learn/courses` | 获取已安装课程列表、最近学习位置与进度摘要 | 包含各课程已完成短课数与待巩固计数 |
| `POST /api/learn/courses/import` | 导入或更新课程包（`Content-Type: application/zip`） | 完整校验后安装；同 `courseId` + 同 `contentVersion` 返回 `409` 提示已安装；校验失败返回 `400` 含结构化 `errors[]` 且不影响旧版 |
| `DELETE /api/learn/courses/:courseId` | 卸载课程包并清理学习记录 | 先移至 `.delete-` 暂存，事务内一并删除课程与关联的尝试、自查及最近学习定位，提交后清理目录 |
| `GET /api/learn/courses/:courseId` | 获取课程结构、单元/短课详情与当前进度 | 返回每个必要步骤状态及是否因版本升级需重练 |
| `GET /api/learn/courses/:courseId/assets/*` | 读取课程包内 Markdown、MusicXML/MXL 或图片 | 路径严格限制在课程 `storage_dir` 内，防路径穿越 |
| `PUT /api/learn/state` | 保存最近阅读位置（`courseId`、`lessonId`、`stepId`） | 供学习首页「继续学习」与另一台在线设备恢复 |
| `PUT /api/learn/attempts/:attemptId` | **幂等保存**一次练习尝试 | 以客户端 UUID 为主键，`INSERT OR IGNORE` / 幂等返回 `200/201`，断网重试绝不产生重复记录 |
| `PUT /api/learn/self-checks` | 保存自查结果（`done` / `hard` / `later`） | 写入 `learning_self_checks`，同步影响短课完成与待巩固汇总 |

---

## 5. UI 异常态与降级矩阵

| 场景 | 必须呈现的行为 |
|---|---|
| **无 MIDI 设备 / 非安全上下文** | 允许阅读正文、试听示范、进入练习页自主对照谱面练习并填写自查；自动评估区明确显示「未自动验证」，不阻断浏览。 |
| **练习中 MIDI 断线** | 沿用现有跟弹暂停机制，显示断线提示；重连后点「开始练习」或空格键走 `resume()` 续练，不丢失本轮进度。 |
| **保存尝试失败（断网/5xx）** | 页面保留当前 `CoursePracticeResult` 摘要与同一 `attemptId`，显示「尚未保存」与「重试保存」按钮；重试成功后更新为已保存且仅存一条记录。 |
| **任务依赖未支持能力** | 正文仍可阅读；该练习块禁用自动跟弹入口并点明缺失能力名；仅当作者配置了 `fallbackSelfCheckRef` 时展示自查替代入口。 |
| **课程包校验失败** | 导入弹窗逐条列出 `file`、`pointer` 与原因；若为更新操作，旧版课程保持完整可用。 |
| **空课程状态** | 学习首页显示简明引导与「导入课程包（ZIP）」按钮，不出现空白页或报错。 |
| **390px 窄屏** | 左侧单元目录默认折叠为顶部抽屉按钮；返回锚点通过 `stepId`/`exerciseId` 元素 `scrollIntoView`，不依赖像素偏移。 |

---

## 6. W0 冻结状态

以上全部接口、数据结构、卸载级联清理策略与 `/api/learn/*` 直连不缓存边界已于 2026-11-28 确认冻结，可作为 **W1（课程服务端、SQLite v2 迁移与作者校验打包工具）** 的正式实施基线。
