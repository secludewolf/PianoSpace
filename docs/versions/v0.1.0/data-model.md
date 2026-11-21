# 本地数据模型

> 历史版本资料。本文的范围、计划、测试数字与部署地址对应当时版本；当前开发请先读[接手指南](../../handoff.md)，现行数据与接口见[架构](../../architecture.md)和[曲库 API](../../design/library-management-api.md)。

这是本项目设计，不代表原站数据库。共享曲库不设用户/所有者/分享 token。

| 实体 | 字段 | 约束 |
|---|---|---|
| Folder | id, name, createdAt | 服务端生成字符串 ID；名称非空；时间为 Unix 毫秒 |
| Song | id, title, filename, format, addedAt, folderId, size, storageKey | 服务端 ID；format 为 musicxml/midi/chordpro；folderId 可空；size 为字节 |

Song/Folder 的 API 字段兼容前端消费；`storageKey` 只供服务器使用，不能接受客户端指定磁盘路径。原始 filename 仅展示，文件按生成的键存放在 `data/scores/`。数据库位于 `data/`，保存 schema 版本。

`GET /api/songs` 返回 songs/folders/usage/limits；usage 从持久化数据计算，limits 使用服务端配置，不能只限制界面。单文件先沿用参考站 2MB 上限，精确字节定义在 WP2 接口测试中固定。

上传先写临时文件并校验，再提交元数据和正式文件；失败要清理本次未提交内容，不触碰既有曲谱。重命名不改变 storageKey；删除文件夹默认移出曲谱，显式选择同时删除时才删除曲谱。服务端需处理无效 ID 与中断恢复。

备份包含数据库、曲谱和必要非敏感配置；第一版使用停止写入/停止服务后的完整备份，避免引入在线快照复杂度。恢复到独立目录验证可读后再切换，不覆盖唯一副本。

偏好继续使用浏览器逐曲存储。旧 IndexedDB 曲谱保留原状，不自动搬迁后删除；用户可重新上传原始文件到共享曲库。首版不新增复杂去重与跨设备偏好同步。
