# PianoSpace v0.3.0

日期：2026-10-31。状态：用户验收并授权发布，正在执行镜像发布验证。

## 功能

- MIDI“等我弹”和“节奏跟弹”，独立于三种观看布局，支持MusicXML/MXL/MIDI。
- 真实设备连接、试按反馈、左右手选择、独立音源与本次练习总结。
- MIDI菜单默认隐藏，通过顶部统一开关启用；关闭结束练习并释放连接。
- 应用确认使用页内弹窗，支持取消和Esc，跳转／循环确认不重复开始。
- 共用输入解析、自动模拟和真实loopMIDI系统通路，提供一条命令自动回归。

[使用说明](../../design/midi-practice-usage.md) · [交付审计](../../design/midi-practice-delivery.md) · [UI迭代与验证](../../design/midi-practice-progress.md)

本机83项测试、资源／文档与双浏览器完整回归通过，用户已确认实琴基础行为和本次UI。发布准备将MIDI源码复制的换行统一为LF，避免Windows与Linux重建缓存哈希不同，不改消息语义。

## 安装与升级

镜像目标：`secludewolf/pianospace:0.3.0`，Linux amd64；保留0.2.0与0.1.0，不覆盖latest。发布完成后运行：

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

访问 `http://127.0.0.1:4173/`，关闭该地址所有旧标签再重新打开以更新缓存。MIDI连接在浏览器电脑上，本机Chrome／Edge验证；浏览器安全授权仍由浏览器处理，无需Docker访问USB。

升级前备份数据，保留相同Compose项目名和pianospace-data卷，无数据库迁移。回退可将image改为`secludewolf/pianospace:0.2.0`后pull/up，禁止删除数据卷。本次不自动升级用户运行中的容器。版本不提供综合评分、成绩历史、识音或通用硬件兼容保证，资源来源与使用声明继续随镜像提供。
