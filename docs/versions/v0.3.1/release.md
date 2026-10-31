# PianoSpace v0.3.1

日期：2026-10-31。状态：用户要求整理发布补丁，正在发布验证。补丁功能基线 `d4cab6d`。

## 调整

- MIDI跟弹开关移入齿轮菜单“练习”分组，与已有开关样式一致，顶部不再常驻按钮。
- 曲库增加原始文件名，与格式、日期同一行显示；无需前缀，空间不足自然换行。
- 保持现有页内确认、关闭MIDI清音／断开与取消恢复行为，无数据库迁移。

菜单调整已通过Chrome／Edge控制路径和83项测试；原文件名已在1280px与390px验证，构建／资源／文档检查通过。历史证据见[阶段记录](../../stage-summary.md)。

## 升级与回退

镜像目标：`secludewolf/pianospace:0.3.1`，Linux amd64；保留0.3.0及更早镜像，不覆盖latest。

```powershell
docker compose -f compose.release.yaml pull
docker compose -f compose.release.yaml up -d
```

升级前备份并保留原Compose项目名和pianospace-data卷。更新后关闭该地址所有标签再重开，以切换页面缓存。回退时将image改为`secludewolf/pianospace:0.3.0`后pull/up，不删除数据卷。本次发布不自动升级用户容器。
