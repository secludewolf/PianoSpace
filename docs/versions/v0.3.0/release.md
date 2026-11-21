# PianoSpace v0.3.0

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

日期：2026-10-31。状态：已发布。用户验收并授权发布；应用标签v0.3.0对应提交 `2fc47ad`，功能与UI提交 `b735cec`。

## 功能

- MIDI“等我弹”和“节奏跟弹”，独立于三种观看布局，支持MusicXML/MXL/MIDI。
- 真实设备连接、试按反馈、左右手选择、独立音源与本次练习总结。
- MIDI菜单默认隐藏，通过顶部统一开关启用；关闭结束练习并释放连接。
- 应用确认使用页内弹窗，支持取消和Esc，跳转／循环确认不重复开始。
- 共用输入解析、自动模拟和真实loopMIDI系统通路，提供一条命令自动回归。

[使用说明](../../design/midi-practice-usage.md) · [交付审计](../../design/midi-practice-delivery.md) · [UI迭代与验证](../../design/midi-practice-progress.md)

本机83项测试、资源／文档与双浏览器完整回归通过，用户已确认实琴基础行为和本次UI。发布准备将MIDI源码复制的换行统一为LF，避免Windows与Linux重建缓存哈希不同，不改消息语义。

## 安装与升级

镜像：`secludewolf/pianospace:0.3.0`，Linux amd64；保留0.2.0与0.1.0，不覆盖latest。运行：

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

访问 `http://127.0.0.1:4173/`，关闭该地址所有旧标签再重新打开以更新缓存。MIDI连接在浏览器电脑上，本机Chrome／Edge验证；浏览器安全授权仍由浏览器处理，无需Docker访问USB。

升级前备份数据，保留相同Compose项目名和pianospace-data卷，无数据库迁移。回退可将image改为`secludewolf/pianospace:0.2.0`后pull/up，禁止删除数据卷。本次不自动升级用户运行中的容器。版本不提供综合评分、成绩历史、识音或通用硬件兼容保证，资源来源与使用声明继续随镜像提供。

## 发布验证结果

[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.3.0) · [成功工作流](https://github.com/secludewolf/PianoSpace/actions/runs/41182289627) · [结构化证据](publish-evidence.json)

Linux工作流通过83项测试、重建产物一致性、容器页面/API/内置谱/MIDI模块、上传后重启持久性检查，随后推送并登出匿名拉取启动通过。Docker Hub公开接口核对0.3.0摘要为 `sha256:94573505e1050f1fa60b86bd56017f90ad531c12d5fd6b07def2c1ead01072c7`，linux/amd64。0.2.0、0.1.0摘要与既有发布证据一致，未覆盖latest。本机Node直接访问Hub一度超时，改用系统HTTP通路成功核对；没有将超时当作发布失败或重新推送镜像。
