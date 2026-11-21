# MIDI 跟弹开发记录

> 资料定位（2026-11-21）。本文保留对应设计／实施／验收阶段的规则和证据。文中的待办与未发布表述按当时阶段理解，当前功能和复跑结果见[项目状态](../project-status.md)，开发入口见[接手指南](../handoff.md)。

## MIDI 界面调整：页内确认与统一开关

按用户截图反馈，去除练习配置和原生进度／循环入口的浏览器confirm，统一为网页内dialog，沿用播放器浅色背景、圆角与按钮风格，支持确认／取消及Esc，背景不可操作，取消保持原配置且暂停。确认改为异步后，原生范围入口先不提交，用户确认后再更新实际loop和原界面状态，避免双确认或界面与transport不同步。

顶部新增“MIDI 跟弹”统一开关，默认隐藏菜单，不影响示范播放；启用才显示。关闭活动练习前在页内确认，确认后结束本轮、停网页输入音色、关闭输入连接并隐藏菜单；重新启用不自动连接或起播，刷新／重新进入默认关闭。ChordPro仍没有入口。浏览器自身MIDI安全授权仍由浏览器处理，应用不模拟该授权。

新增异步确认回归，83项Node测试通过。浏览器工具改为通过真实开关启用并点击页内按钮，验证配置、回到开头、进度、A–B确认／取消及Esc；两浏览器验证关闭连接、菜单隐藏和重开不连接，未发生原生JS对话框。[Chrome报告](evidence/midi/practice-ui-toggle-dialog-chrome.json)、[Edge报告](evidence/midi/practice-ui-toggle-dialog-edge.json)、[页内弹窗截图](evidence/midi/practice-internal-confirm.png)、[关闭后截图](evidence/midi/practice-midi-disabled.png)。

首次完整回归因旧缓存测试要求data-mode可见而失败，属于菜单默认隐藏后的测试预期变化；改为检查控件已挂载，未强制显示以绕过要求。保留[初次报告](evidence/midi/practice-ui-suite-initial-failure.json)及[完整复验通过报告](evidence/midi/practice-ui-suite-passed.json)。统一命令完成双浏览器16组页面、格式／反复／循环／音域／缓存与原生音频、解析目标验证；资源校验通过。本次未重跑系统驱动热插拔或要求用户重复实琴，音乐逻辑未改变。

使用说明和设计基线已同步。本次仍是Git提交，不改版本或镜像；查看新UI需关闭该站所有标签页后重新打开，避免旧worker仍控制已有页面。

## M6 最终实琴确认与交付完成

用户对剩余C4/E4/G4和弦同时持键、连续C4松键重按、错键阻塞明确回复“已测，三项都正常”，见[原话与范围](evidence/midi/hardware-chord-repeat-wrong.json)。结合此前授权／识别／试按、两种音源、松键、踏板、物理断连清音及手动恢复确认，H01通过。没有浏览器版本／设备型号及原始硬件录制，不填造、不扩大为普遍兼容性或延迟结论。

最终审计依据A01–A19、统一回归、干净安装与三组实琴记录关闭M6。文档、任务和使用入口更新为Git功能已交付；以下等待记录保留历史，不再代表当前状态。本轮不修改版本、Docker标签或生产配置，发布另行安排。最终文档检查及Git同步结果以收尾提交为准。

## M6 实琴声音、踏板与断连恢复确认

测试页经HTTP核对仍可用，工作区无残留改动。用户对最后一组琴自身／网页音源、正确与错音发声、松键、延音踏板，以及物理MIDI断连清音／清键／暂停、重连不自播和手动恢复统一回复“正常”，见[原话及确认范围](evidence/midi/hardware-sound-pedal-disconnect.json)。没有原始硬件录制，浏览器／设备名未提供，不填造。

第2步和弦同时持键、连续C4松键重按、错键阻塞问题仍待回复，未由最后一组的“正常”推定通过。H01、M6及整体目标保持进行中；自动验收不需要重复运行来代替缺失的人工结果。

## M6 逐项审计与实琴第1步

补充[交付审计](midi-practice-delivery.md)，逐组关联A01–A19、统一命令、数据边界、文档及Git发布状态。核对HEAD与origin/main一致，4210测试谱仍可访问。用户对人工授权、真实设备识别、音名力度与按下／松开高亮回复“正常”，[原话与范围](evidence/midi/hardware-step1.json)单独记录；浏览器和设备名尚未提供，不推测型号或版本。

H01仅第1步通过。已准备另一份独立短谱，询问和弦同时持键、连续C4松键重按、错键阻塞，并请求补充设备名／浏览器。声音、踏板、物理拔插尚未验证，M6与整体目标保持进行中；不请求发布或修改镜像标签。35份Markdown检查通过。

## M6 使用说明与统一回归入口

新增[使用与回归说明](midi-practice-usage.md)，同步README、技术契约、任务与阶段记录，移除当前状态中的过时“尚未开发”结论，同时保留早期调查的历史定位。新增 `npm.cmd run practice:verify`，自动创建独立数据目录和临时服务，串行运行82项Node测试、资源／文档、双浏览器16组页面、原生音频及实际解析检查，保存独立报告并关闭测试服务；可显式加`--system`执行已有受限loopMIDI热插拔。

首次完整统一运行通过，[汇总报告](evidence/midi/practice-suite-final-20261031.json)保留system=not-run、hardware=not-tested；此前系统通路证据仍独立有效，不把本次未执行项改成通过。实际报告与16份浏览器JSON保存在 `.local/practice-suite-2026-10-31T07-17-40-119Z`，未改变正式曲库和发布版本。文档另行复核34份通过。

用户明确选择“现在做一次实琴补验”，未接受跳过H01。已在4210独立曲库准备Hardware-acceptance谱，询问Chrome／Edge人工授权、真实设备名及C4等试按的音名／力度／高亮结果；目前等待第1步结果，不能完成M6或整体目标。后续仍需单音／和弦／重复音、松键／踏板／拔插及琴自身声音／网页音源听感。

## M5 综合变速、反复与循环页面验收

新增 `verify-practice-performance.mjs`，Chrome／Edge通过真实控件与原始MIDI替身输入验证：0.75→1.25变速保留成绩；一二房子实际顺序C5/D5/C5/E5，第二个C5须新按键，最终4/4；A=0/B=2排除B点反复C5，两遍等待模式分别2/2和1/2，节奏模式也分别2/2与1/2，完整遍与未完成遍分账。节奏测试须先回到A点，否则按设计从当前位置开始，不能将其误作全圈输入。

切回示范并退出循环后，原生AudioBuffer实际启动4个采样源完成谱面反复；重新设A–B后采样数越过首圈，原生暂停有效。结合既有实际transport排队音源／变速重排、原生离线音频边界、缓存升级、格式回归和干净安装，A12/A19自动可测范围通过。生产web搜索createMockAccess/testPort/testAccess/testMidi和requestMIDIAccess赋值均无命中，测试替身仅在工具中注入。

证据：[Chrome综合报告](evidence/midi/practice-performance-chrome.json)、[Edge综合报告](evidence/midi/practice-performance-edge.json)。命令：`node tools/midi/verify-practice-performance.mjs http://127.0.0.1:4210 --isolated`，Edge加`--edge`。M5自动验证完成，M6仍需文档与全项交付审计及H01实琴补验或用户接受明确边界；未发布，未宣称整体目标完成。

## M5 格式示范回归与全新目录部署

新增 `verify-practice-formats.mjs`，Chrome／Edge在实际播放器导入自制ChordPro、MIDI、MXL：原生播放启动非空AudioBuffer采样，暂停按钮恢复播放状态；整个示范流程未请求MIDI权限，ChordPro没有跟弹入口，MIDI/MXL保留入口且默认示范。证据：[Chrome](evidence/midi/practice-formats-chrome.json)、[Edge](evidence/midi/practice-formats-edge.json)。命令：`node tools/midi/verify-practice-formats.mjs http://127.0.0.1:4210 --isolated`，Edge加`--edge`。

4210原服务已停止监听（ECONNREFUSED），确认后重新以原隔离目录启动。另从44b189b的Git归档创建全新 `.local/midi-clean-44b189b/app`，运行npm ci、构建、82项测试、资源与文档检查全部通过，再以独立data目录和4211端口启动，通过原生播放、暂停、进度、A–B、准备及更多面板的完整Chrome路径。[干净安装报告](evidence/midi/practice-clean-44b189b.json)、[全新服务控制报告](evidence/midi/practice-clean-controls-44b189b.json)。

核对21份构建资源：除midi-input.js的CRLF/LF及由其导致的SW内容哈希差异，其余字节一致；规范换行并去除BUILD值后全部内容一致。没有把缓存标识不同误报为相同构建。此项完成A19格式与干净部署分支，A12变速／循环／反复的综合页面验证仍待完成；不据此结束M5或整体目标。

## M4 准备反馈、原生播放与平板更多面板收尾

复现并修复原生播放按钮在尚无练习模型时启动示范的问题：控件绑定提前至播放器挂载，按选定模式开始；未连接时提示连接且不播放，结束后从当前位置开启新轮，切回示范后恢复原生播放。按钮与空格共用transport入口。另复现模式下拉框按空格误切播放，快捷键现避开input/select/textarea/button，让控件自己的键盘操作生效。

准备阶段显示最近试按音名和原始力度，切换／断开设备清除；双浏览器用C4、力度73验证。1100px及以下新增更多按钮，收起难度、结束及设备／音色设置，展开先暂停；主画面保留模式、设备、手别、开始／暂停。1024×768三段同屏实际读图确认谱面、瀑布流、键盘可见，390×844无横向溢出，主要按钮44px。实际按键保持蓝色标记，错键叠加红框与×；重新跑两浏览器12种布局／音域组合验证几何。

证据：[Chrome准备状态](evidence/midi/practice-preparation-final-chrome.json)、[Edge准备状态](evidence/midi/practice-preparation-final-edge.json)、[Chrome原生入口与更多](evidence/midi/practice-native-more-chrome.json)、[Edge原生入口与更多](evidence/midi/practice-native-more-edge.json)、[Chrome音域复验](evidence/midi/practice-blue-input-range-chrome.json)、[Edge音域复验](evidence/midi/practice-blue-input-range-edge.json)、[平板主画面](evidence/midi/practice-more-tablet-main.png)、[展开更多](evidence/midi/practice-more-tablet-open.png)。82项测试、构建、资源检查通过。准备状态测试句柄失效后，已核对无运行进程且两份新报告均为passed，不重复启动已完成测试。

结合已有连接／异常、单音／和弦／错键、节奏反馈、暂停／断线、总结与平板证据，A17及M4自动可测部分完成；H01仍未测，不把屏幕尺寸模拟当平板MIDI兼容性验收。M5继续A12综合变速／循环／反复与A19格式／示范回归、干净部署，M6再做交付审计与实琴边界确认。

## M4/M5 总结信息、手算样例与原生控制决策

先补失败断言，复现总结缺曲名／范围／手别／难度。补齐元信息、返回乐谱与显式再次打开，返回后不被RAF重新弹出；新练习进行中隐藏旧总结。节奏总结切到等我弹时，难度控件随模式禁用，避免保留上个模式的可操作状态。片段范围按实际演奏顺序列小节，完整范围显示全曲。

新增自制 `practice-summary.musicxml` 与 `verify-practice-summary.mjs`，完全按设计《小步练习》输入：等待模式10/11完成、1跳过、3错音；节奏13音中8准、1早、2晚、2漏、3多弹，11匹配；重新开始立即结束显示0/13匹配、13未练、0漏音、未完成。Chrome／Edge实际页面与原始MIDI替身输入都通过，预期向量手写而非由判定器生成。证据：[Chrome总结](evidence/midi/practice-summary-chrome-20261031.json)、[Edge总结](evidence/midi/practice-summary-edge-20261031.json)、[运行截图](evidence/midi/practice-summary-edge-20261031.png)。

新增 `verify-practice-controls.mjs`，复现A–B取消后按钮仍显示循环中，修复为仅在transport接受后提交按钮／偏好状态。练习控制器返回已处理标记，确认循环时内部一次定位到A点并开始新轮，原界面不再额外seek触发第二次确认。确认、取消退出循环均保持界面与底层一致；示范模式保留原范围定位行为。补1项Node回归，合计81项通过。

双浏览器通过原生暂停／恢复、暂停期间错键不计成绩、回到开头和进度拖动确认／取消、A–B建立／退出确认／取消及一次操作仅一次提示。证据：[Chrome控制路径](evidence/midi/practice-control-decisions-chrome-20261031.json)、[Edge控制路径](evidence/midi/practice-control-decisions-edge-20261031.json)。完整等待流程、真实AudioContext挂起／恢复也复验：[Chrome](evidence/midi/practice-wait-summary-recheck-chrome-20261031.json)、[Edge](evidence/midi/practice-wait-summary-recheck-edge-20261031.json)。结合实际transport中的精确计时／节奏暂停测试，A11、A14、A15通过；A12综合变速／循环／反复页面路径仍待验收。

重跑上述两新增脚本：`node tools/midi/verify-practice-summary.mjs http://127.0.0.1:4210 --isolated`、`node tools/midi/verify-practice-controls.mjs http://127.0.0.1:4210 --isolated`，Edge加`--edge`。本轮构建、81项测试、资源检查通过。M4/M5不据此整体退出：仍需准备页试按明细、平板更多面板、结束后原生播放与模式一致性检查、A12/A19及干净部署；H01未测。

## M4/M5 网页音色开关、暂停试弹与离开清理

在同一实际系统热插拔脚本中补测：恢复后关闭网页音色和另一手伴奏，F4原始消息仍推进到G4，同时原生采样源数量不增加；暂停后重新打开网页音色，错键F♯4实际创建采样源；点击播放器返回链接离开，再发送原始消息不创建新采样源，离开时仍按住的音已清音。Chrome／Edge都通过，不依靠听感推测静音成功。

新增报告保留此前热插拔快照：[Chrome音源生命周期](evidence/midi/practice-sound-lifecycle-chrome-20261031.json)、[Edge音源生命周期](evidence/midi/practice-sound-lifecycle-edge-20261031.json)。A13自动可测分支齐备；实琴与琴自身音源听感仍属于H01未验证。80项测试、资源及文档检查通过，未改产品版本。

## M5 真实 Service Worker 升级与离线示范

新增 `verify-practice-cache.mjs`，测试代理实际提供 Git 标签 v0.2.0 的前端和当前工作树前端，API及采样读取隔离4210服务。没有注入MIDI替身，没有修改产品worker生命周期。旧页面已受旧worker控制时切换服务文件，等待新worker安装；旧标签继续取得旧播放器脚本哈希。关闭旧标签后以旧壳缓存确实被activate清理为依据，再开新页，核对当前脚本SHA-256和所有新预缓存模块存在、旧壳已移除。

首次测试误用worker内registration.active的activated状态判断新版本就绪，实际可能仍指旧版本，因过早开页继续受旧壳控制而失败。改为观察真实activate清理结果，不强制skipWaiting、不清浏览器缓存、不放宽资源一致性断言。Chrome重复运行和Edge均通过。示范播放实际启动非空AudioBuffer采样；随后离线刷新仍显示哈农谱面和跟弹控件，示范播放从缓存启动采样。

证据：[Chrome缓存报告](evidence/midi/practice-cache-chrome-20261031.json)、[Edge缓存报告](evidence/midi/practice-cache-edge-20261031.json)、[Edge离线播放截图](evidence/midi/practice-cache-offline-edge-20261031.png)。命令：`node tools/midi/verify-practice-cache.mjs http://127.0.0.1:4210 --isolated`，Edge加`--edge`。本项证明A19的缓存升级、内置谱面离线与示范采样分支；ChordPro、循环／反复综合回归和干净部署仍未据此通过。

## M5 实际播放器系统热插拔

新增 `verify-practice-hotplug.mjs`，Chrome／Edge 使用真实 Web MIDI 与 Windows loopMIDI，不注入输入替身。脚本先校验 loopMIDI 仅配置 `PianoSpace-Test`，核对已有进程路径后停止并隐藏重启该进程，不改驱动、注册表或物理键盘。必须显式传 `--restart-loopmidi`；存在其它虚拟端口时拒绝执行。

两浏览器都收到同一原始序列：F♯4错键 NoteOn、CC64按下；等待F4时实际移除系统端口，页面暂停、输入高亮和踏板清空，已启动的网页采样源停止；端口恢复后手动选择仍暂停，点击开始后用F4 NoteOn/Off推进到G4。自动权限仅在临时浏览器上下文授权，不能代替H01人工授权。

音源断言最初错误地包含音频兼容层的无缓冲探测源，堆栈定位为 Gi() 的二次 start 能力检测；它没有 AudioBuffer，不能发出采样声。修正为先断言真实非空 AudioBuffer 源已启动，再检查断线后这些源的结束／停止时刻，无需修改产品清音逻辑。

证据：[Chrome系统报告](evidence/midi/practice-product-hotplug-chrome-20261031.json)、[Edge系统报告](evidence/midi/practice-product-hotplug-edge-20261031.json)、[Edge恢复后暂停画面](evidence/midi/practice-product-hotplug-edge-20261031.png)。命令：`node tools/midi/verify-practice-hotplug.mjs http://127.0.0.1:4210 --isolated --restart-loopmidi`，Edge 加 `--edge`。A18通过上述实际播放器系统范围；A13仅新增真实错音采样发声与断线清音证据，关闭音色／离开监听等完整场景继续审计。缓存升级回归仍在执行，未计为通过。

## M4 音域、真实绘制几何与快捷切换

新增 `verify-practice-range.mjs`，以 simple.musicxml 的自制极端音域变体（右手 F4→A0、G4→C8）进入实际播放器。通过 Canvas 原生绘制调用记录，按独立白键数量计算 F♯4 输入标记和 A0 目标框的横坐标／宽度，并核对三段／瀑布流中的 A0 音符条；不读取产品内部 geom 来生成预期。三种布局×auto/61/76/88共12组合在 Chrome、Edge 都通过，切换后保持暂停与当前目标。

真实点击先复现“按曲子音域显示”每帧重建，Playwright 连续报告 element detached，30秒无法点击。改为常驻提示／按钮，仅更新显隐后，通过正常 click 切回自动音域。另补节奏模式待弹组的琴键轮廓与超音域提示，采用下一未判定目标组，复用相同坐标来源；节奏模式自动音域按钮与目标轮廓也有实际页面断言。

输入 F♯4 时观察错误键标记；隐藏右手提示、切61键后仍能用原始 A0 NoteOn/Off 完成当前目标并等候 C8，证明提示与显示音域不限制判定。报告：[Chrome](evidence/midi/practice-range-chrome-20261031.json)、[Edge](evidence/midi/practice-range-edge-20261031.json)、[节奏模式待弹键截图](evidence/midi/practice-range-rhythm-20261031.png)。命令：`node tools/midi/verify-practice-range.mjs http://127.0.0.1:4210 --isolated`，Edge 加 `--edge`。报告记录了测试时未提交改动，所有 MIDI 输入为替身，不是实琴。

80项测试、构建与资源校验通过。A16按上述双浏览器产品范围通过；M4/M5整体继续，下一步仍为播放器综合控制、系统热插拔、缓存升级与干净部署，不把音域检查当完整交付。

## M4 异常提示与配置决策检查点

修复已有练习模型时，错误消息被逐帧状态反馈覆盖的问题：独立的 alert 区域保留权限、连接和异步操作错误；重试操作时清理旧提示，总结中的重练失败也进入同一区域。没有改变 MIDI 判定或窗口。

新增 `tools/midi/verify-practice-states.mjs`，在隔离 4210 曲库上传自制 simple.musicxml，通过真实页面控件测试不支持 MIDI、拒绝权限、无设备后接入、设备断开后开始失败；验证手别／模式／难度的确认与取消，取消保持原配置且暂停，确认保留旧轮未完成总结。Chrome 与 Edge 均通过，并对四种状态分别检查 1280×1000、1024×768、390×844 无横向溢出。权限用替身注入，不能代替人工授权验收。

证据：[Chrome 报告](evidence/midi/practice-states-chrome-20261031.json)、[Edge 报告](evidence/midi/practice-states-edge-20261031.json)、[拒绝权限窄屏截图](evidence/midi/practice-permission-denied-20261031.png)。报告标明测试时基线提交及未提交修复，不误称为原提交已有行为。重跑命令：`node tools/midi/verify-practice-states.mjs http://127.0.0.1:4210 --isolated`，Edge 加 `--edge`；只用于独立测试曲库。

构建、80 项测试、48 项参考资源及本地产物检查通过。A14 的跳转／范围决策仍需页面补验，A17 的试按／总结依据此前证据，未以本次四个状态覆盖全部验收。M4/M5 继续；下一项为 A16 固定音域与超范围提示、系统热插拔、缓存／干净部署回归及 H01 边界确认。README 和计划中过时的“尚未开发／本轮仅文档”已改为实际开发中，不改发布版本。

## M4 谱面反馈与短屏布局检查点

新增 practice-feedback.js，沿真实renderer的noteHeads／digits标记当前待弹、已对、早晚与漏音，不改变左右手归属颜色。全音符在原渲染器缺少可用头部SVG时，按既有小节／起音几何显示带音名的标记，不伪造音高位置。瀑布流到达线显示最近判定；同音双手目标用绿／橙分色边框，输入仍为蓝色。

自动验收先发现全音符缺标记，补上几何fallback后，浏览器确认CEG三个待弹及两个正确标记；切简谱后标记重建，隐藏右手时清除，恢复后重新显示。原生设置面板打开会暂停练习。连接成功自动收起设备面板以减少占高。

1024×768人工读图发现键盘曾被挤出首屏，调整练习态短屏布局为240px谱面、100px键盘、余下瀑布流，并修正简谱高和弦的滚动留白；最终三部分同屏，保持原字号。390×844无横向溢出。证据：[布局与标记检查](evidence/midi/practice-feedback-layout.json)、[平板](evidence/midi/practice-tablet.png)、[窄屏](evidence/midi/practice-narrow.png)。Chrome完整路径复验通过，Edge亦验证切谱／隐藏提示路径；源代码构建与80项测试通过。

M4仍需完整状态、提示可读性与配置取消矩阵，M5缓存／回退／系统热插拔和H01未完成，不将本检查点当整体交付。

## M3 节奏模式退出

新增13目标独立向量，8准确＋1早＋2晚＝11匹配、2漏、3多弹独立计数；新增和弦逐音匹配与重复输入只计一次。真实transport新增节奏循环：B点目标排除、未弹音结算、下一遍从零计数，旧遍迟到消息不计入新遍。

该测试先复现旧消息被记成下一遍多弹，新增每轮实际音频开放时刻与B边界过滤后通过。测试等待完整异步开播而非仅等待两次微任务；另复现结束时待返回的play仍调度声音，现由transport捕获开播许可与控制器操作版本共同取消旧任务，避免结束后重启。

全项目80项通过。Chrome／Edge完整节奏页面路径（准确／早／晚／漏／多弹、自然结束、再练、未完成）修复后通过，新增 [Edge复验报告](evidence/midi/practice-rhythm-final-edge.json)。结合既有窗口边界、暂停恢复、变速重排、音频挂起与循环分账测试，M3退出；A11/A12综合页面矩阵继续在M5核验，不以单元测试代替全部交互验收。M4–M6继续，H01未测。

## M2 等待模式完整路径退出

新增自制 practice-wait.musicxml（CEG和弦、重复C、跳过D、提前持E）和 verify-practice-wait.mjs。Chrome／Edge均通过真实页面控件与原始MIDI替身输入，完成分次和弦、踏板不替代持键、错音阻塞与释放、重复NoteOn不推进、松键重按、暂停／预备拍恢复、跳过、提前持键不缓存及最终4/5完成＋1跳过＋1错音总结。

脚本在测试浏览器捕获原生AudioContext实例并真实调用suspend/resume，确认音频挂起使练习暂停、恢复后需手动继续，当前目标不丢失。生产音源仅暴露contextState，控制器检测非running状态后暂停与清音，不在挂起时判定。另补旧长音在谱面end之前可保持、到期后不再豁免多余按键的模型测试。全项目76项测试。

报告：[Chrome等待全路径](evidence/midi/practice-wait-chrome.json)、[Edge等待全路径](evidence/midi/practice-wait-edge.json)。结合真实transport的循环分账／变速／预备拍测试，M2自动化范围退出条件通过；M3–M6继续，系统热拔插及实琴H01不据此标通过。

## M1 调度与目标基础退出

播放器、瀑布流和练习目标共用 waterfall-model 的 arpeggioOffset，消除三份琶音公式漂移。跟弹音源增加可取消的triangle节拍器，普通拍点与预备拍均传入有效结束边界，不再用不可单独取消的示范节拍器跨过gate。

实际生成 transport 新测试验证钢琴与拍点接收同一个 .11秒截止时刻；Chrome／Edge 原生离线渲染验证10ms节拍器在 .11秒之后峰值为0，同时真实C4采样在 .2秒之后为0。结果见 [钢琴与节拍器边界报告](evidence/midi/practice-gate-final.json)。与此前真实解析、跨谱表／同音／连音／反复、变速重排及预备拍测试共同满足M1退出条件。全项目74项测试通过。

M1完成只表示调度与目标基础，不表示M2–M6已通过。完整产品循环、UI、缓存、系统与实琴验收仍按矩阵继续。另修复结束后重新扫描设备不应把已结束轮次改成断线状态。

## 完整节奏演奏与总结复验

真实产品页面新增 --rhythm 自动路径：右手四音自制谱，以准确、提前250ms、延后250ms各输入一次，另多弹一个音并漏掉末音；Chrome／Edge完整演奏后，页面总结均为3/4匹配、1准确、1早、1晚、1漏、1多弹。最后Chrome复验还通过“再练一次→中途结束”，标为未完成。报告见 [完整节奏页面结果](evidence/midi/practice-rhythm-full.json)。

修复两项生命周期问题：结束后打开设备面板不将旧轮改为暂停；结束后的调速不改变已结算速度区间。计时在自然曲终按实际曲终音频时刻截断，不把判定窗口尾部算作演奏时间。新增再练一次／切到等我弹，重开使用原范围；持键阻止重开时保存新轮意图，松键后不会误恢复旧轮。总结内容缓存避免每帧重建导致按钮无法稳定点击。

已有模型与真实解析、纯窗口判定证据按范围更新验收矩阵；产品全矩阵与H01仍待完成，不宣布整体开发完成。

## 声音设置、节奏文案与真实系统产品路径

新增另一手伴奏／练习手示范声独立控制，变更会取消并重排已排队伴奏，退出练习恢复原示范声音配置；输入音色仍独立。踏板显示按下／松开，节奏反馈显示最近音名、准确／早晚／多弹及偏差。目标超出固定显示音域时，通过原键盘设置切回auto并保存逐曲偏好，不直接重设一套几何。

真实产品页面系统验证脚本支持 --system 与 --edge，不注入 mock，只选择 PianoSpace-Test 端口输出。首次失败时页面扫描为空，Windows winmm 的 midiInGetNumDevs 也为0；核对专用loopMIDI进程和唯一测试端口配置后重启它，系统输入数恢复为1。之后两浏览器均通过真实WebMIDI经虚拟端口进入产品首音推进、暂停、手动关闭连接及390px布局验证。

结果：[Chrome系统产品路径](evidence/midi/practice-system-chrome.json)、[Edge系统产品路径](evidence/midi/practice-system-edge.json)。这里的断开是页面手动关闭连接，不是物理拔插或热拔插。临时浏览器授权注入不代表人工权限弹窗通过。73项项目测试继续通过；实琴H01及完整矩阵审计仍未完成。

## 练习轮次与原生控件检查点

控制器现记录有效用时、速度区间、循环遍数、当前归档与最近完整一遍。等待计时，主动暂停和预备拍排除；B点结算并重建目标，支持循环空拍与逐遍提速，持键进入新遍不预存成绩。未完成当前遍不会覆盖最近完整一遍。摘要显示轮次、用时、速度和未完成状态。

新增 practice-controls.js 统一原生 toggle、seek、setLoop 与控制器：原生播放按钮走同一暂停／恢复，定位或改范围先暂停确认，取消不定位；内部循环回绕用受控代理避免弹确认。退出循环暂停展示结果。销毁时恢复原方法。

真实 transport 循环测试、控件确认／内部绕过单元测试通过，全项目73项；真实产品页面 mock 输入、等待、推进、暂停、断线及390px布局复验通过。隔离服务4210在前次句柄结束后重新启动，曲库目录仍为 .local/midi-practice-development。

尚需：节奏循环专门端到端、设置音源开关、早晚／漏音谱面反馈、系统loopMIDI及缓存／回退审计、人工H01。整体目标保持未完成。

## 首个产品 UI 接入检查点

practice-view.js/practice.css 已通过构建脚本挂载到实际 MusicXML/MIDI 播放器，包含模式、手别、难度、设备扫描／选择、网页音色、开始／暂停／跳过／结束、即时等待反馈与初步总结；琴键叠加使用原 keyboard.geom。ChordPro 不挂载此入口。生产 MIDI 模块由共用源码复制，资源校验新增字节一致性，新模块均进SW与哈希清单。

`node tools/midi/verify-practice-ui.mjs http://127.0.0.1:4210 --isolated` 在隔离曲库上传自制短谱，通过真实页面控件完成引导、选择等我弹、连接模拟设备、开始等待F4、发送F4推进、暂停、断线和390px无溢出，页面无异常。模拟仅由测试浏览器注入，生产不含mock。截图与报告见 [页面验证](evidence/midi/practice-ui-initial.json)。

这仍是开发检查点：总结计时／分账、原生播放控件与新轮确认、节奏反馈标记、完整设置面板、平板布局及真实系统通路仍需继续完善，不能据此宣布M4/M5已完成。

## 节奏模型与控制器检查点

新增 practice-rhythm.js：两档准确／匹配窗、同pitch中点分区、一条输入一次匹配、重复多弹、漏音及迟到回调修正。21 项独立向量通过，覆盖标准 ±100/101/300/301ms、宽松 ±180/181/450/451ms、同音中点恰好100ms归后目标、NoteOff不评分及重映射保留已匹配结果。

控制器新增 startRhythm，基于实际 transport 段和原始 MIDI 接收时刻判定，暂停不结算漏音，恢复重新锚定未完成目标。实际生成 transport 联动测试验证：560ms的输入即使700ms才处理仍准确，暂停至10秒不增加漏音，恢复后第二目标按新时间匹配。全项目71项测试通过。

仍未挂载产品 UI，循环各遍分账、完整轮次计时、配置变更确认、系统端到端与实琴听感尚未完成；本检查点不能代表M3全部退出或整体交付。下一步优先产品入口和布局反馈，再完成轮次与交互边界验证。

## 等待模式控制器联动检查点

新增 practice-controller.js，依赖注入共用 MidiInput、真实 transport、独立输入／伴奏 bank，管理输入设备、开练、暂停、松键恢复、跳过、结束与销毁；复用原 RAF 驱动 update，不新增播放 timer。输入音色依 MidiState 的实际按住／延音快照释放，伴奏取消不影响输入通道。

新测试通过设备替身的原始 MIDI 字节进入真实解析器和实际生成 PlayerTransport，验证首目标完成设置下个 gate、连续同音须松开、设备断开暂停并清键。还检查迟到回调的原始时间戳：系统收到时间早于目标开放时，即便处理时已到 gate 也不能记通过。音频／performance 时钟由控制器回调现场锚定。

全项目49项测试通过。控制器未挂载产品UI；节奏模式、统计计时／循环分账、M1共享琶音及节拍器审计仍需完成。此检查点不代表A04–A18端到端通过，整体开发保持进行中。

## M1 补验与等待模式模型检查点

Chrome／Edge 原生离线渲染真实 C4.mp3，0.1–0.2 秒有声，0.2 秒后峰值严格为0；报告见 [钢琴采样停声](evidence/midi/practice-piano-gate.json)。预备拍中变速保持 deadline、首个 gate 和恢复后速度的实际 transport 测试通过。真实 parser 的 C5 连音目标明确为 [7,9]、[22,24]，在8/23拍无重复起音，结果见 [连音专项](evidence/midi/practice-ties.json)。

等待模式纯模型 practice-wait.js 已建立，4 项测试覆盖和弦按齐、错键释放、通道持键、踏板不代替按键、提前持键不缓存、重复NoteOn不推进、跳过与清键。它尚未连到 UI 或 MIDI 控制器，不能据此标 A04–A07 产品路径完成。

当前全项目48项测试；M1仍待共享琶音计算接入和完整播放器音频／节拍器端到端审计，等待模型作为下一阶段基础保存，M2尚未达到退出条件。下一步继续控制器与持键模型的实际 transport 联动，不缩减原M1–M6目标。

## M1 第五检查点：琶音屏障与真实解析链路

新增失败用例复现名义起音在 gate 前、琶音实际起音在 gate 后时传出负 duration；修复调度只发有效时长，并在释放时按原起音偏移恢复。真实 transport 测试通过，项目共43项。

`node tools/midi/verify-practice-targets.mjs` 通过真实本机应用（默认4210）导入实际 parser、手别修正、时间轴构建及目标模型，检查跨谱表R5/L2、同音双手合并、普通反复8个实例、一二房子0/1/0/2。报告见 [解析链路结果](evidence/midi/practice-parser-targets.json)。此命令需先用隔离曲库启动应用，不写曲库。复杂节奏样例实际生成R32/L12目标，但数量仅记录，不单凭数量声称连音所有写法正确。

尚未完成真实采样渲染的 gate 精度、预备拍变速及连音专门断言；不能提前标记 M1 完成。后续匹配器与 UI 仍需按原计划完整实施。

## M1 第四检查点：产品采样与变速重排

构建脚本现导出 createPracticeAudioBank，等待现有音色加载和音频解锁，复用 Tl 中原生钢琴 AudioBuffer 创建独立 bank。Chrome 实际本机应用入口动态导入此工厂，创建、短音调度和销毁无异常；这不等于听音验收。practice-audio 加入生产 SW／构建哈希及资源校验。

真实 PlayerTransport 可设置 practiceAudio。伴奏与屏障续音走其独立 schedule，暂停、定位及销毁取消本 bank 声音；示范不设置它，保留原路径。跟弹 bank 激活后的播放中变速取消旧计划，重新锚定相同拍位置，恢复剩余持续音并重排未来音。新增真实 transport 测试先复现未取消，再修复通过。项目现共42项测试。

仍待：琶音跨屏障／tempo及变速边界、预备拍变速、真实解析矩阵、实际采样停声精度；M1 尚未全部完成。用户界面和输入控制器未接入。

## M1 第三检查点：独立声音句柄与原生音频验证

新增 practice-audio.js，使用独立 Web Audio BufferSource／Gain bank 管理 MIDI 实时输入与伴奏；支持定时短音、实时按下／释放、指定时刻取消未来声音和独立销毁。当前尚未连接产品钢琴采样与控制器，示范仍沿用原音源。

两项单元测试及 `node tools/midi/verify-audio.mjs` 通过。后者在 Chrome／Edge 的原生 OfflineAudioContext 中渲染固定波形，按采样值检查10ms短音结束、未来声音取消、伴奏停声不影响输入通道。首次渲染发现再次 stop 会覆盖原 stop 时间并延长短音；修正为最早停声优先并加回归断言。定时取消后的句柄保留至 onended，保证提前销毁仍能进一步缩短停声。

报告见 [原生音频结果](evidence/midi/practice-audio-native.json)。这证明的是原生音频控制，不是钢琴采样听感或完整跟弹。M1 仍需完成采样接入、变速重排与真实解析测试，后续 M2–M6 未完成。

## M1 第二检查点：真实 transport 屏障

构建脚本新增 setPracticeGate/releasePracticeGate 以及 practiceWaiting；gate 同时截断调度上限、伴奏时值和显示位置。未启用 gate 时保留示范行为。测试先复现缺方法失败，再验证实际生成 transport 在 150ms lookahead、延迟 pump、入口目标、跨界长音续接与节拍器边界下的调度调用。新增两项测试，项目共 39 项。

此时只证明传给音源的计划时刻与时长正确；采样器最短 .05 秒和 release 尾音还未消除，不能据调度测试宣布实际音频无泄漏。设置 gate 晚于已排队边界会明确抛错，后续控制器必须在开播前安装首个 gate，并在释放时同时传入下一 gate。

下一步仍为真实音源独立句柄／取消与短时值验证、变速后的计划重排、真实解析目标矩阵。M1 不标完成，M2–M6 继续待开始。

## M1 当前检查点

目标构建模型已加入 `web/assets/practice-model.js`，尚未挂载产品 UI 或接入 transport。5 项目标／时钟映射测试通过：右／双手筛选、同起同音合并、范围边界、不重复展开反复／连音、琶音跨 tempo 点、音频段锚定。当前采用已有播放公式的 .03 秒琶音间隔，后续调度接入时需共用起音函数，避免常数漂移。

源码核查：音源入口为生成 index 的 Pl（采样器 triggerAttackRelease，最短 .05 秒），Bl（音量渐降、重建采样器、延迟释放旧实例）；音频时钟 Ml 返回 rawContext.currentTime，Nl 为输出延迟。解释试听已有独立音色实例，但没有为实时输入提供按键级句柄接口。它们是压缩构建当前定位，不视为稳定公共 API。

原有 32 项测试、资源与文档基线通过；新增模型测试先记录缺模块失败，再实现通过。尚未证明 A01/A02 的真实解析完整矩阵，更未完成 A03 的 gate／音源续接，因此 M1 保持进行中。

下一步：在构建补丁中为实时输入与伴奏建立独立 attack/release/取消句柄，给真实 transport 加入调度屏障；用现有 transport harness 测预调度、跨屏障长音与变速，之后才进入 M2。当前没有新增 MIDI 入口、跟弹声音或产品功能宣传。
