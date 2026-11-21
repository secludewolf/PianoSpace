# PianoSpace v0.3.1

> 版本发行快照。此处保留该版本的内容和历史发布证据。后续版本、当前权限与验证状态见[项目状态](../../project-status.md)，现行升级流程见[维护指南](../../operations.md)。

日期：2026-10-31。状态：已发布。补丁功能基线 `d4cab6d`；应用标签v0.3.1对应 `994ef07`。

## 调整

- MIDI跟弹开关移入齿轮菜单“练习”分组，与已有开关样式一致，顶部不再常驻按钮。
- 曲库增加原始文件名，与格式、日期同一行显示；无需前缀，空间不足自然换行。
- 保持现有页内确认、关闭MIDI清音／断开与取消恢复行为，无数据库迁移。

菜单调整已通过Chrome／Edge控制路径和83项测试；原文件名已在1280px与390px验证，构建／资源／文档检查通过。历史证据见[阶段记录](../../stage-summary.md)。

## 升级与回退

镜像：`secludewolf/pianospace:0.3.1`，Linux amd64；保留0.3.0及更早镜像，不覆盖latest。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

升级前备份并保留原Compose项目名和pianospace-data卷。更新后关闭该地址所有标签再重开，以切换页面缓存。回退时将image改为`secludewolf/pianospace:0.3.0`后pull/up，不删除数据卷。本次发布不自动升级用户容器。

## 发布结果

[GitHub Release](https://github.com/secludewolf/PianoSpace/releases/tag/v0.3.1) · [成功工作流](https://github.com/secludewolf/PianoSpace/actions/runs/41183359623) · [结构化证据](publish-evidence.json)

Linux重建与产物一致性、83项测试、容器启动／API／上传重启持久性、MIDI资源和两项UI补丁检查均通过，镜像推送后登出匿名拉取运行通过。Docker Hub公开标签接口确认linux/amd64，摘要为`sha256:ae689f729f7fecf19ccdfc986d26ffb0851ca6bde738ef2a2c0776258985b969`。0.3.0和0.2.0摘要与原发布一致，未覆盖latest，未升级用户运行容器。
