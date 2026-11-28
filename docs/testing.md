# 验证指南与故障定位

核对日期为 2026-11-21。历史证据见各功能验收文档，本次执行状态见[当前状态](project-status.md)。通过一个测试只证明其覆盖范围。

## 基础检查

```powershell
npm.cmd run frontend:build
npm.cmd test
npm.cmd run assets:check
npm.cmd run docs:check
git diff --check
```

重建后检查 git diff -- web/。在源码没有变更时，应无生成漂移。当前 85 项 Node 测试涵盖服务端、MIDI 语义、跟弹目标和节奏边界、调度屏障及瀑布流计算。计数会随测试演进变化，以实际输出为准。

docs:check 检查必要文档、非空内容和本地链接，不证明功能正确。assets:check 核对固定资源来源哈希、MIDI 源码副本和离线 BUILD，不代表声音或设备已验收。

依赖升级或新机器安装时执行 npm.cmd audit。安全公告可能导致非零退出，将公告编号、适用条件和锁版本记录到当前状态，再安排有针对性的升级验证。不要直接执行 audit fix --force 作为接手步骤。

## 按改动选择验证

| 改动 | 命令 | 前置与结果 |
|---|---|---|
| 文档 | npm.cmd run docs:check、git diff --check | 正文与源码对应，命令有变化时实际执行 |
| API／迁移 | npm.cmd test、node tools/verify-library-upgrade.mjs | 完整 Git 历史和旧标签，脚本自建旧库、备份与回退实例 |
| 曲库交互 | node tools/verify-library-ui.mjs | Chrome，390px 和桌面、多选、标签、拖放、下载、旧链接 |
| 曲库缓存 | node tools/verify-library-cache.mjs | Chrome、v0.3.2 历史资源、临时 HTTP 服务 |
| MIDI 输入 | npm.cmd run midi:verify | Chrome＋Edge，13 项输入测试和浏览器模拟，探测真实 API，无需琴 |
| 跟弹／播放器 | npm.cmd run practice:verify | Chrome＋Edge，自动隔离曲库，失败即停止 |
| 系统 MIDI | npm.cmd run midi:verify:system | loopMIDI 正在运行，PianoSpace-Test 输入／输出，会实际发送消息 |
| 跟弹虚拟热插拔 | npm.cmd run practice:verify -- --system | 会停止并重启 loopMIDI，仅测试端口场景，运行前确认无人使用其他通路 |
| 教学平台与作者工具 | npm.cmd run learn:verify | Chrome，自动隔离曲库；覆盖 CLI 校验、W2 阅读试听、W3 课内跟弹桥接与 W5 完整 TEST-01~08 场景 |

双地址补验示例，将 IP 换成当前电脑实际可用网卡地址。该脚本自启服务，不依赖已有端口。

```powershell
$env:PIANO_VERIFY_LAN='192.168.1.2'
node tools/verify-library-ui.mjs
Remove-Item Env:PIANO_VERIFY_LAN
```

同一物理电脑的两个浏览器上下文不代表第二台实体设备已测试。

## 跟弹统一回归

tools/midi/verify-practice-all.mjs 顺序执行 Node 测试、资源／文档检查，在 .local/practice-suite-<时间戳>/data 自建隔离曲库与临时端口。Chrome、Edge 分别运行 states、wait、controls、summary、range、performance、formats、cache 八组页面检查，最后检查原生音频和解析目标。

报告在同目录 report.json 和各组 JSON。单组工具也写 .local/practice-<组名>/<channel>.json，可能被后续覆盖。长期证据复制到新的带日期目录并记录版本。成功报告仍将 hardware 标为 not-tested，未带 --system 时系统通路标为 not-run。

调试单组时自行启动新数据目录服务，传实际 URL，并加 --isolated，例如在隔离服务的另一终端执行：

```powershell
node tools/midi/verify-practice-controls.mjs http://127.0.0.1:4236 --isolated
node tools/midi/verify-practice-controls.mjs http://127.0.0.1:4236 --isolated --edge
```

这些工具会上传测试谱。--isolated 只是显式声明，不能自动判定 URL 是否属于正式曲库。勿对用户曲库运行。

## 样例与人工边界

tools/midi/cases.json 用原始字节和相对毫秒覆盖 7 组输入。替身从 requestMIDIAccess／端口入口送消息，继续经过生产解析器。匹配的独立预期在 test/practice-*.test.mjs，不从待测实现生成答案。

真实系统通路在独立发送页和接收页之间通过虚拟端口传消息。延迟含计划发送、系统接收与页面回调，不等于实琴端到端延迟。

历史实琴补验已由用户完成识别、和弦、重复、错键、声音、踏板、拔插与恢复。型号和浏览器版本未提供，不能推广到所有硬件。输入／音源生命周期变更时重做这些项目并记录设备信息。

三段同屏改动同时检查五线谱／简谱、普通／矮屏／窄屏、上下标记、缩放点击定位、解释和练习反馈、布局切换。test/waterfall-player.test.mjs 的边界测试不能替代实际浏览器几何检查。

## 失败定位

| 现象 | 下一步 |
|---|---|
| 前端适配点不存在或不唯一 | 核对 upstream 和补丁基线，不删除断言绕过 |
| 资源哈希失败 | 重建，检查固定输入是否手改、清单是否漏模块、LF／CRLF 是否影响副本 |
| Chrome／Edge 找不到或启动退出 | 检查安装、用户策略、受限环境，保留 launch 日志，不改报告为通过 |
| Use isolated URL and --isolated | 单组工具缺隔离 URL 或标志，优先用统一入口 |
| performance 超时 | 查看等待状态，避免并行计时测试竞争。单组复核，保留原失败证据 |
| 旧提交不可读 | 获取完整历史和旧标签，再跑升级／缓存测试 |
| 页面仍旧 | 核对服务端口、Network 脚本和 waiting worker，关闭同源全部标签重开 |
| MIDI 不可用 | 检查安全上下文、授权、选中设备、端口状态 |

发布前或依赖／构建变化后，在新的完整克隆目录用锁文件安装、重建和基础检查，隔离启动代表谱，再停止服务验证备份恢复。主流程不依赖 work/、历史临时端口或聊天附件。
