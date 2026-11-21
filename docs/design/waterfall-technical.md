# 瀑布流技术方案与内部接口

本文保留 2026-10-28 开发前的调查与拟定接口，所述待实现／待验证属于当时状态。功能已自 v0.2.0 交付，现行模块与缩放边界见[架构](../architecture.md)，实际结果见[验证记录](waterfall-verification.md)。配套[计划](waterfall-development.md)和[验收矩阵](waterfall-acceptance.md)用于需求追溯。

## 当前代码证据

2026-10-28 对 `92d5e0d` 静态检查的结果；以下压缩标识只用于定位当前基线，不视为稳定公共 API。

| 位置 | 已确认事实 | 接入方向 |
|---|---|---|
| `scripts/build-frontend.mjs` | 从 upstream 生成播放器；补丁断言存在且唯一；已有 `score-hands.js` 导入和缓存哈希更新 | 新增有限适配点与独立模块，不编辑上游基线 |
| `web/assets/page-Do55fU4S.js` 的 `Se` | transport 有 position/state/currentSpeed/countdown、seek/setSpeed/setLoop，持有音频时间段 segs；循环支持空拍与逐遍提速 | 暴露只读显示快照，沿用音频时钟 |
| 同文件 `Oe` | Canvas 琴键；geom 是 midi → x/w/black，采用 CSS 像素并处理 DPR | 向瀑布流提供同一几何快照 |
| 同文件挂载与 `Vt` | `A=me(scoreForPlayback(k))`；一帧内读取位置、更新谱面和琴键；`Bt`/measureSystem/follow 定位谱面系统 | 同一帧更新新视图，并统一销毁 |
| `web/assets/table-CqKatb6L.js` 的 `W`（导出 o） | 展开反复，返回 events/visuals/instances/tempo/ticks/total/minMidi/maxMidi；合并 tie 音符 | events 驱动音符条，visuals 仅服务谱面对应，不重复合并连音 |

事件已见字段：midi、hand、start、end、finger、arpIndex、grace、velocity；实例字段：seq、measure、start、length、beats、beatType。时间轴单位为四分音符，tempo 含 beat/bpm/sec，支持拍位置与时间互换。手别使用 L/R，必须沿用跨谱表修正结果。

需在 W1 运行验证：预备拍和循环等待段的精确显示位置、两种谱面渲染器的系统包围范围、逐曲偏好读写路径及路由销毁顺序。不得将静态发现标为已完成动态验证。

## 模块与数据流

新增可读模块建议为 `web/assets/waterfall-model.js`（纯投影计算）、`waterfall-view.js`（DOM/Canvas/布局）与 `waterfall.css`。通过构建脚本接入，所有新资源加入缓存与校验清单。不引入新依赖。

数据流：解析结果 → 现有手别修正与反复展开 → 现有 transport → 每帧只读显示快照 → 纯预览模型 → 瀑布流和琴键。原谱继续交给现有五线谱/简谱渲染器。

只保留原有一个 requestAnimationFrame 循环。新视图接收 update 调用，不启动定时器、不调用音频播放、不改变 transport.pos。隐藏页恢复后读取真实 transport 位置，禁止累加帧时差追赶。

## 新增内部契约（拟实现）

这些是新适配接口，不表示现有代码已经导出同名函数。使用普通 ES module/JSDoc，不引入 TypeScript 构建。

| 数据/接口 | 约定 |
|---|---|
| Timeline | 只读使用上述 events、instances、tempo、ticks、total；事件 occurrence 由展开后索引标识，不用原谱 noteIndex 去重 |
| FrameSnapshot | phase 为 playing/paused/countIn/loopGap/ended；position 为展开时间轴四分拍位置；另含 currentSpeed、countdown、showHands、loop、等待剩余音频秒数、预览路径 |
| PreviewSpan | windowStart/windowEnd 为窗口中的连续四分拍距离；sourceStart/sourceEnd 为原展开时间轴位置；kind 为 music/gap；boundary 为 repeat/loop/null。从当前音频状态向未来推导，不限于 transport 150ms 调度窗口 |
| KeyboardGeometry | cssWidth/cssHeight、lo/hi、按 MIDI 编号索引的 x/w/black；宽度及 x 均来自现有键盘 geom，不独立均分 12 个半音 |
| createWaterfallView(host) | 返回 update(frame,timeline,geometry)、setLayout(mode)、destroy()；ResizeObserver 触发共用几何更新，destroy 断开监听并移除视图 |
| projectWindow(...) | 纯函数，输出可见音符矩形的 pitch/hand/startDistance/endDistance，以及网格和边界标签；不访问 DOM、音频或存储 |

不新增 HTTP API、SQLite 表、曲谱字段或服务端偏好同步。新增浏览器键 `pianospace.waterfall.view.v1:<source>/<songId>`，值仅 sheet/combined/waterfall；无值、未知值、存储不可用均默认 sheet。切换仅保存此项，不覆盖现有偏好。ChordPro 忽略该项并隐藏新布局入口。

## 时间、循环与绘制规则

4 拍视窗统一使用四分音符单位；music span 按现有 tempo 映射前进，速度仅改变每秒推进的拍数。以发声线 Y=H 为零距离，对于未来距离 d，Y=H−H×d/4。音符矩形上边由 endDistance 决定，下边由 startDistance 决定，裁剪到画布；已经开始的持续音允许 startDistance 为负。区间采用 start ≤ position < end，不人为提前结束高亮。

演奏反复已由 instances/events 展开，不再次复制反复。由相邻实例回到较早原谱小节识别反复边界，显示边界标签。A–B 则在 B 截断事件，在路径中接回 A；不足 4 拍的短循环重复拼接到窗口满。每次 occurrence 保持独立；跨 B 长音在 B 截断。循环回到 A 是否重触发之前开始的长音，必须与现有调度一致（当前调度从 A 起筛选起音，不补发早于 A 的音）。

预备拍和循环空拍使用 transport 的等待剩余时间，按对应入口 tempo/有效速度换算空白拍距离；首音随等待结束接触发声线。逐遍提速按照现有循环速度规则推导未来段，不创建第二套提速配置。变速、跳转、循环修改时重新投影，保留同一 transport。

琶音已有 arpIndex 的实际起音偏移，按现有调度公式与该段速度换算后进入显示位置，避免标为同一时刻发声；装饰音沿用已有事件时值。不得单独把 visuals 当作发声事件。

2026-10-30 音域设置扩展：所有布局由同一个 keyboardRange(timeline, mode) 决定琴键范围。auto 取全曲 events 的 min/max MIDI，两端各扩 2 个半音并继续扩到白键边界，限制在 MIDI 0–127；极窄音域至少扩到一个八度，向两侧均衡补足。固定档位为 61：[36,96]、76：[28,103]、full（兼容已有 88 键值）：[21,108]，未知值按 auto。复用原逐曲 j.keyboard 偏好与保存流程；Xe 应用范围，布局切换重用 Xe，瀑布流读取同一 keyboard.geom，不再每帧强制自动范围。原谱面 auto 也统一采用此全曲算法，去掉原最小 48 键的单独扩展。双手同音沿用同键双色表达，超出固定档位仅隐藏画面，不改音频事件。

暂停时仍按当前位置投影音符条和琴键提示，不发声；曲终清空发声高亮。原帧循环已有按音长提前灭键和暂停起音过滤，新布局分支必须移除这两个显示条件，原谱面模式保持现状。

## 布局与交互适配

工具栏统一置于谱面上方，新布局中瀑布流直接接琴键。内容高度约 30/50/20；桌面和横屏平板采用全高容器，琴键最低 100 CSS px，谱面最低 140 CSS px，剩余优先分给瀑布流。可用高度不足时允许页面纵向滚动，不压缩文字。触控主要操作有效区域至少 44px。

combined 保留原谱面渲染实例，只显示当前系统及其完整高低音谱表，利用 measureSystem 与系统包围范围定位；保持点击坐标转换和解释模式有效。设置谱面宽度使一行通常为 2–4 小节，密集小节优先完整可读，不强行切开小节。窗口变化后重新排版并重新取得系统范围，不能使用固定像素猜测行高。

waterfall 隐藏谱面容器但不销毁解析、transport 或偏好；sheet 恢复既有布局。新布局始终显示键盘，暂时覆盖旧 showKeyboard 的显示效果但不写回旧设置。解释入口仅在谱面可见时显示。左右手隐藏只改变提示与现有谱面弱化效果，不删除谱面元素；静音不改变几何或音符可见性。

小于 768px 时将低频设置收入“更多”，保留播放、进度、布局与变速入口；显示可关闭的横屏提示，不强制旋转。布局切换使用有标签的原生按钮并标注选中状态；倒数、循环与结束提供简短状态文本，不逐帧朗读音符。

## 集成风险与约束

压缩模块接入点可能漂移：每处替换都断言唯一，失败即停止构建，不能静默继续。新样式限定播放器新布局 class，避免影响曲库与原谱面。缓存版本必须包含新模块和样式内容。用当前字体、音色和库，不新增第三方素材。

当前最大不确定性是两种谱面渲染器的系统范围和等待段映射；W1 应先验证，不以扩大架构代替核实。无需凭空增加大规模兼容层或新播放器。
