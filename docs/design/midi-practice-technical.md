# MIDI 跟弹技术设计与内部契约

> 资料定位（2026-11-21）。本文保留对应设计／实施／验收阶段的规则和证据。文中的待办与未发布表述按当时阶段理解，当前功能和复跑结果见[项目状态](../project-status.md)，开发入口见[接手指南](../handoff.md)。

状态：原开发准备契约，开发前基线为 `48543d5`。下面“已有能力与实际缺口”保留当时调查，不作为当前缺口清单。当前已实现模块与差异见下表，执行进度以[开发计划](midi-practice-development.md)和[验收矩阵](midi-practice-acceptance.md)为准；当前使用见[使用说明](midi-practice-usage.md)。

| 实现位置 | 当前职责 |
|---|---|
| practice-model.js／practice-wait.js／practice-rhythm.js | 目标索引、等待持键、节奏匹配分别实现，不将所有匹配放在model一个文件 |
| practice-controller.js／practice-audio.js | 单一transport时钟与gate；独立输入／伴奏采样句柄，原生音频取消；不增加服务器转发 |
| practice-controls.js | 原生按钮、进度与范围确认接入；控制器内部调用不重复弹确认 |
| practice-view.js／practice-feedback.js／practice.css | 设备、准备、练习、总结、更多面板、谱面／瀑布流／琴键反馈 |
| lib/midi-input.js | 唯一实时输入解析源码，构建复制到生产assets，校验副本一致 |
| verify-practice-all.mjs | 独立数据目录、双浏览器回归与报告，测试替身不进入生产资源 |

## 1. 已有能力与实际缺口

| 位置 | 当前事实 | 开发约束 |
|---|---|---|
| `lib/midi-input.js` | parseMessage、MidiState、MidiInput、toAudioSeconds；13 项输入测试 | 共用解析，不另写生产版解析器；当前仅在独立工具中使用 |
| `tools/midi/` | 模拟设备、原始样例、真实虚拟端口发送、浏览器报告 | 保留为开发工具，禁止将 mock 或全局诊断钩子发布到产品 |
| `scripts/build-frontend.mjs` | 唯一性断言补丁，从 upstream 重建播放器 | 不直接改 upstream 或只改生成文件 |
| 播放器 PlayerTransport | 150ms 预调度、25ms pump；pause 按调用时刻取位置并调用全局停声 | 不能等 RAF 越过目标才 pause；需增加调度层目标屏障 |
| 时间轴构建 | 使用手别修正、反复展开、连音合并后的 events；有 arpIndex | 不从谱面视觉元素重复推导目标，不重新展开反复 |
| waterfall-player.js | 只读 transport 显示快照和键盘几何 | 保持单一时间轴和原有 RAF，练习状态作为额外快照 |
| 资源构建与校验 | SW 预缓存清单及内容哈希在构建与校验脚本中各有一份 | 新生产资源两端同步，诊断页仍不进镜像 |

现有 pause 会停掉全局播放声音。网页实时输入需要与示范／伴奏分离的音符句柄；不能直接复用一个没有来源区分的“全部停声”入口。M1 必须核对现有音色模块的 attack/release/取消计划能力并记录证据。

## 2. 最小模块边界

拟增加可读 ES modules（JSDoc，不引入新框架）：

- `practice-model.js`：纯目标构建、匹配、轮次统计；可控时钟，不访问 DOM、音频或浏览器存储。
- `practice-controller.js`：连接输入与现有 transport，管理会话状态、预备拍、目标屏障和网页输入音符生命周期。
- `practice-view.js` / `practice.css`：按设计图绘制状态、控件、输入键及总结；在现有 RAF 内更新，不另建播放时钟。
- `lib/midi-input.js` 仍为唯一输入源码；构建时复制到 `web/assets/midi-input.js`。诊断工具继续直接读取源码，生产只加载复制产物；构建统一为LF换行，校验规范换行后的源码与副本相同。

数据流：修正并展开的 Timeline → 目标索引 → 模型；Web MIDI → 共用解析与物理按键状态 → 控制器时间映射 → 模型 → 只读练习快照 → UI。伴奏仍由原 transport 调度，用户试弹使用独立输入音色通道。

不新增 HTTP API、SQLite 表、账号或成绩持久化。既有曲谱文件格式与库数据不变。练习模式、手别、声音、难度只在当前播放器会话保留；刷新回到示范／未连接。既有布局与音域的逐曲记忆继续沿用，避免借此阶段新增偏好存储体系。

## 3. 内部数据与操作契约

| 对象／接口 | 最小字段或行为 |
|---|---|
| PracticeConfig | mode: wait/rhythm；hand: L/R/both；difficulty: relaxed/standard；inputSound、otherHandSound、practiceDemoSound；范围 [A,B) |
| Target | id、groupId、occurrenceIndex、midi、hands、startBeat、endBeat、arpIndex；同起同音合并 hands，保留来源索引 |
| TargetGroup | id、onset、targetIds；只包含本轮选定手的新起音 |
| Round | id、loopIteration、范围、config 快照、状态、目标总数、判定结果、速度区间、累计有效时长 |
| InputEvent | 复用 deviceId/channel/type/note/velocity/controller/value/timeMs/raw，不改解析器的 1–16 通道定义 |
| PracticeFrame | phase、roundId、当前位置、当前组、待弹／已按对／错键 pitch 集合、最近反馈、计数、设备状态、踏板、是否有音域外目标 |
| model.accept(event, timing) | 消费已规范化输入；返回结果变化与 releaseGate 等意图，不自行控制音频 |
| model.advance(timing) | 根据时间结算过期目标；显式传时钟，不能内部调用 Date.now |
| controller.start/pause/resume/end | 建立本轮、冻结、预备拍恢复、结算；每个动作有唯一状态转换 |
| controller.changeConfig/seek/setRange | 先暂停，交由 UI 确认新轮；取消保留原设置并保持暂停 |
| controller.dispose | 解除设备监听、RAF 集成回调、输入音色句柄和 UI 监听；不保留路由外连接 |

目标 ID 必须包含展开 occurrence 和本轮 id；同谱小节反复或 A–B 下一圈不能复用旧判定。排序按有效起音、MIDI、原事件索引稳定排列。目标比较使用原始音高，不受键盘显示档位或提示隐藏影响。

普通和弦按同 startBeat 分组。显式琶音按已有播放事件的实际偏移形成依次起音目标，不把琶音误判成必须同时按齐；装饰音沿用实际发声事件。对每次变速重新计算未结算事件的有效起音，保留旧段供已收到消息查时。当前 arpeggio 偏移由调度器 arpIndex 及速度决定，必须共用该计算，禁止复制另一套近似常数。

## 4. 状态机与声音所有权

主状态：unavailable → disconnected → ready → countIn → running；wait 模式可 running ↔ waitingForInput；主动暂停进入 paused，断线进入 disconnectedPaused；结算进入 ended。

等待是演奏时间冻结而练习用时继续；主动暂停、设备断线、设置面板及预备拍均不计练习用时。输入到达先维护物理键状态，再按 phase 决定是否参与判定。ready/paused 可试弹，不记成绩。断线清理输入音色与提示，实际电钢琴本地声不受网页控制。

继续需先检测所有实际按键已松开，再预备拍；预备拍中的输入不预存成绩，结束时仍有按键则继续松键提示，不在按住旧音时直接启用匹配。切换设备等同断线后重新选择，禁止自动连接列表第一项。

输入音色按 device/channel/pitch 维护句柄，Note Off 与 CC64 控制释放，CC120 清音、CC123 按踏板规则释放；断线、结束、路由销毁时无残留声。伴奏开关与输入音色开关分离；“等我弹”屏障冻结时保留用户当前按住的实时音色，不能误用全局停声将用户输入切断。

## 5. 等我弹的调度屏障

在原 transport 中新增目标边界能力，拟命名 setPracticeGate(onset) 与 releasePracticeGate()。不以第二个 timer 驱动曲子，也不从 UI 逐帧 seek 回去。

1. 当前组尚未完成时，预调度上限止于它的有效起音。该时刻及之后的伴奏、节拍器、练习手示范事件不预先发出；跨屏障的既有伴奏声部在屏障时截断。
2. 显示位置最多到屏障，音频时钟到达后进入 waitingForInput。即使主线程迟到，音频不得先穿过边界。
3. 完成目标或跳过后，用当前音频时间重新锚定屏障位置，释放该位置的伴奏、节拍器事件一次，之后安装下一屏障；不重复预备拍、不跳过目标时值。
4. 跨屏障被截断且仍有效的伴奏持续音，从恢复点补剩余时长；不重复计为用户起音目标。需要由调度器单独标识续音，实测听感必须记录。
5. 没有下一目标时，运行到区间尾再结算。谱面休止无需等待。

此项是主要开发风险，M1 先以真实 transport 和可控音频句柄证明屏障可行，未通过不得以界面“看起来停住”代替完成。

等我弹的有效按键需发生在目标开放之后。同 pitch 多通道按住计一个实体键，直到所有对应通道释放才算松开；原始按键次数仍逐条保留。连续同音要求一个实际松开→按下周期，重复 Note On 不可绕过。允许保持的旧长音按谱面 endBeat 判断，不把踏板延音当按住。

## 6. 节奏时间映射与结算

MIDI timeMs 属 performance 时钟域。使用同时采样的 performance/audio 锚点转换为音频时刻；音频 suspend/resume 后重采。匹配使用消息系统接收时间，不用 RAF 到达时间。不得把谱面秒数直接当音频秒数，也不得用当前 BPM 回推所有历史音符。

当前未结算目标保留其所属 transport 段与起音音频时刻；变速前已进入调度承诺区的声音与目标一起保留，之后的目标随新段更新。M1/M3 必须测量现有 setSpeed 对已排队声音的实际影响；若需取消并重排，则音源与目标同批更新，不只改判定窗口。

首版以调度时间为参考，不声称已校正 USB、设备、扬声器与人的延迟。准确窗口按产品文档；先找同 pitch 时间分区，再判窗口，再检查目标是否已被消费。Note Off 不产生新匹配。同音中点归后一目标；窗口上界若等于中点则前一目标使用开区间。到期结算在该轮消息处理后进行，避免边界同时间输入先被误记漏音。

迟到回调按原消息时间查本轮仍保留的目标；已经结束／跳转的新轮不接纳旧轮消息。不要在目标 deadline 刚过时丢掉原始结果；本轮结束前可将对应漏音修正为按时接收到的有效输入，统计随之更新。结束操作只对结束时已收到的消息负责，跨会话输入不回改历史总结。

循环和反复使用实际 transport 段、loopIteration 和 occurrence。范围外不匹配；曲末等待最后判定窗口关闭；暂停保留当前未结算目标相对位置，继续后重新锚定其剩余时间，不补计暂停期间的漏音。

## 7. UI 集成、构建与回退

从现有播放器挂载点接入 controller/view，并注册原销毁队列。复用 keyboard.geom 绘制输入底边与目标轮廓，不新建不同音域键盘。显示手开关只影响显示，不改变练习手；声音开关只影响音源，不隐式改目标。开启新模式时保存示范声音设置，回到示范后恢复。

新模块、样式和共享输入复制产物加入 SW 预缓存、构建 shellFiles 与 verify-assets 清单，内容变化更新缓存哈希。正式页面没有工具页路径与 mock 引用。验收关闭旧标签后重开更新路径，避免旧 SW 混装；不清用户曲库。

回退到原示范模式时释放 gate、停止实时输入音色、清理练习 UI，恢复旧播放器控件。数据层无迁移；版本发布另行进行，开发准备不改镜像标签。M1 首次源码定位记录新增补丁锚点及唯一性，不在准备文档硬编码未核实的音源方法名。
