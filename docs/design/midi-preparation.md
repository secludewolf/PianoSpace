# MIDI 跟弹前置验证

> 资料定位（2026-11-21）。本文保留对应设计／实施／验收阶段的规则和证据。文中的待办与未发布表述按当时阶段理解，当前功能和复跑结果见[项目状态](../project-status.md)，开发入口见[接手指南](../handoff.md)。

本阶段提供输入基础与验证工具，为“弹对再继续”和“按节奏连续跟弹”准备。没有实现跟弹判定、评分、发声、正式播放器输入提示或 MIDI 输出到实体琴。正式 v0.2.0 产品、数据库、曲库和镜像保持不变。

## 快速使用

Windows 本机安装 Node.js 24、Chrome 和 Edge 后，在仓库根目录执行：

```powershell
npm.cmd ci
npm.cmd run midi:verify
```

这条命令先运行 13 项输入逻辑测试，再在两个浏览器执行相同的 7 组模拟场景、无设备、拒绝授权、断开／重连、切换设备、导出与窄屏检查，并探测真实 API。测试使用独立浏览器配置，不修改日常浏览器权限或账户。缺少浏览器、断言失败会返回非零退出码，不静默跳过。Node 层也随 `npm.cmd test` 执行；当前 CI 的 Node 检查不代表 Windows 浏览器检查。

启动可交互诊断页：

```powershell
npm.cmd run midi:diagnose
```

- [模拟诊断](http://127.0.0.1:4201/?mode=mock)：授权并扫描 → 添加模拟设备 → 连接所选设备 → 选择样例 → 回放。
- [真实输入](http://127.0.0.1:4201/)：授权并扫描 → 明确选择输入设备 → 连接。按键与踏板状态实时显示，关闭输入清理状态。
- [系统发送页](http://127.0.0.1:4201/sender)：只列出名称包含 `PianoSpace-Test` 的输出。不要给实体琴使用这个测试名称。
- “清空记录”只清空日志，不松开正在按住的键；“关闭输入”清空该连接的全部状态。导出 JSON 保留原始消息和时刻。

独立工具服务仅监听 127.0.0.1，仅提供明确列出的静态文件，无曲库接口，也不注册 Service Worker。测试模块放在 `tools/midi/`，共享输入模块在 `lib/midi-input.js`；两者均不在 `web/`，当前 Dockerfile 不包含它们。模拟入口不会出现在正式产品。

## Windows 系统通路

用户已批准安装 loopMIDI 1.0.16.27，已建立 `PianoSpace-Test` 虚拟端口。需保持 loopMIDI 运行，重启 Windows 后若端口不存在，先打开 loopMIDI。未修改开机启动设置。

```powershell
npm.cmd run midi:verify:system
```

执行模拟基线后，通过真实 Web MIDI 输出 → Windows 虚拟端口 → 真实 Web MIDI 输入运行同一批数据。发送端不会回传输入，不向实体琴输出；同一时刻的和弦消息合并提交，以保持消息顺序。系统检查没有虚拟端口时会失败。

断开／重连补验命令：

```powershell
node tools/midi/verify.mjs --system --hotplug
```

每个浏览器打印 `HOTPLUG_READY` 后，在 60 秒内退出并重新打开 loopMIDI，保留 `PianoSpace-Test` 端口。此操作会中断该程序的全部虚拟端口，其他软件正在使用时不要进行。脚本确认断开时清除按住的音符，再连接端口并重新收发。日常命令不自动重启驱动程序。

自动化临时浏览器需同时授予 Playwright 的 `midi` 与 `midi-sysex` 权限才能在当前 Chromium 版本打开接口；页面请求始终为 `sysex:false`，不发送 SysEx，也不修改正常浏览器配置。这个权限注入不等于已经验收人工授权弹窗。

## 接口与语义

`MidiInput` 注入 `requestAccess`，暴露 `connect/select/close/dispose`，通过 `onDevices/onEvent/onState` 订阅；真实与模拟端口共用它。一次只选择一个输入，断开后不自动改连其他设备，重连后明确选择。

事件保留 `deviceId/channel/type/timeMs/raw`；音符另含 `note/velocity`，控制消息另含 `controller/value`。通道为 1–16，音高与力度为 MIDI 原始数值，Note On 力度 0 归为 Note Off。无关合法消息为 `ignored`，异常为 `invalid` 并记录原因；解析失败不修改按键状态。

按键状态区分 `held` 与 `sustained`，同音不同通道相互独立；重复 Note On 更新当前力度，原始事件仍全部保留，后续跟弹可判断每次重击。CC64 以 64 为阈值。CC123 松开全部按键但遵守踏板，CC120 立即清音；关闭／断开输入清除按键与踏板。不从音高或 MIDI 通道猜测左右手。

`toAudioSeconds(timeMs, {performanceMs,audioSeconds})` 只转换时钟坐标；锚点需同时采样 performance 与音频时钟，音频挂起／恢复后重新采样。诊断页没有启动音频，因此导出 `audioSeconds:null`，不伪造音频同步结果。

## 样例与测量边界

7 组样例在 `tools/midi/cases.json`：基础音符、和弦／琶音、重复按键、踏板／多通道、等待式练习输入、连续节奏输入、播放器衔接输入。每条含相对毫秒、原始字节和预期事件类型；测试对消息顺序和最终状态断言。

`scoreTargets` 是自制参考目标，`transportMarkers` 是供后续对接的预备拍／暂停／跳转／变速／循环／反复标记。本阶段只准备并验证输入记录，不驱动真实播放器执行这些标记，不宣称跟弹同步或判定已通过。当前播放器自身的时间轴回归仍单独运行。

报告写到新的 `.local/midi/<时间>/`，包括 JSON 和截图，不覆盖旧证据。模拟记录可包含 `scheduledMs`；真实通路报告将两页时间用各自 `performance.timeOrigin` 对齐，计算接收时间减计划发送时间的 `scheduleOffsetMs`，报告最小值、中位数、P95 和最大值。它含浏览器调度、时间戳量化误差，可能略为负数，不是硬件端到端延迟。`handledMs` 为回调处理时刻，`renderedMs` 为按键 DOM 更新时刻，不是显示器实际呈现时刻。

将实琴导出记录制作成回归样例时，保留 `raw`，以首条 `timeMs` 为零点生成 `at`；人工核对独立预期类型、参考目标及结束松键，不能用待测解析器自动生成预期答案。

## 实际验收与下一阶段

本机结果与限制见 [验收证据](midi-verification.md)。实体 `Digital Keyboard` 已被浏览器枚举，但未选为测试输出，未进行按键、踏板、拔插或听感验收。未来实琴补验集中做一次设备识别、单音／和弦、松键、踏板和拔插；更换设备／驱动后重新补验。

下一阶段先冻结两种跟弹模式的和弦匹配、错音处理、时机容差、暂停／循环规则及输入音色策略，再将本阶段统一事件接入播放器。不要把本阶段样例中的时间差直接当成产品评分阈值。暂不覆盖蓝牙、MIDI 2.0、局域网 HTTPS、手机浏览器或多设备合奏。

后续准备已补齐：[功能与 UI 设计](midi-practice-design.md)、[技术方案](midi-practice-technical.md)、[开发计划](midi-practice-development.md) 与 [验收矩阵](midi-practice-acceptance.md)。开发阶段仍待开始，既有模拟结果仅作为输入层基线。

参考：[Web MIDI 规范](https://www.w3.org/TR/webmidi/)、[Web MIDI 使用条件](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/requestMIDIAccess)、[loopMIDI 官网](https://www.tobias-erichsen.de/software/loopmidi.html)。loopMIDI 为第三方本机工具，不随仓库或镜像分发。安装包由 WinGet 核验，来源 `https://www.tobias-erichsen.de/wp-content/uploads/2020/01/loopMIDISetup_1_0_16_27.zip`，SHA-256 `975399eb76e2c5a1d553ecd8975ab361261ccab8fd9412b8060b19877cb4e0d5`。
