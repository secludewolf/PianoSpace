# MIDI 跟弹开发记录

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
