# API 契约观察记录

> 历史版本资料。本文的范围、计划、测试数字与部署地址对应当时版本；当前开发请先读[接手指南](../../handoff.md)，现行数据与接口见[架构](../../architecture.md)和[曲库 API](../../design/library-management-api.md)。

范围更新：用户已选择个人模式。本文中的 auth/me/shared/share/events 是参考站观察记录，不是本地实现要求。本地仅保留 songs/folders 及曲谱读取能力，首页已切换为直接读取共享曲库；账号、分享和统计调用在可达 UI 中移除。以下响应字段兼容性仍适用于共享曲库。

证据：2026-10-24 公开 `index-CP54DnDJ.js`。这里只记录调用方可见事实，尚不是完整 OpenAPI；未对原站发出写请求。

## 通用约定

- 前缀 `/api/`，相对同源 URL。
- 请求含 `X-Visitor`。ArrayBuffer 使用 `application/octet-stream`；其他非空请求体使用 JSON。
- 客户端读取错误 JSON 的 `error` 和可选 `wait`；处理 401 与 413。
- 普通包装函数对成功响应调用 `.json()`，因此不能擅自将全部修改接口做成 204。
- 文件读取返回 ArrayBuffer。会话认证方式、Cookie 设置、CSRF 策略尚未证实。

## 已观察路由

| 方法 | 路径 | 已观察请求/消费字段 |
|---|---|---|
| GET | `/me` | 响应读取 `.user`，账号页读取 `email`、`nickname` |
| POST | `/auth/register/code` | `{email}` |
| POST | `/auth/register` | `{email,code,password}`；响应读取 `.user` |
| POST | `/auth/login` | `{email,password}`；响应读取 `.user` |
| POST | `/auth/reset/code` | `{email}` |
| POST | `/auth/reset` | `{email,code,password}`；响应读取 `.user` |
| POST | `/auth/logout` | 无请求体 |
| PATCH | `/me` | `{nickname}`；响应读取 `.user` |
| POST | `/me/password` | `{old,new}` |
| POST | `/me/delete` | `{password}` |
| GET | `/songs` | `{songs,folders,usage:{songs,bytes},limits:{songs,bytes}}` |
| POST | `/songs?...` | 查询 `filename`、`title`、`from`，可选 `folder`；二进制请求体 |
| GET | `/songs/{id}` | 曲谱二进制 |
| PATCH | `/songs/{id}` | `{title}` |
| PUT | `/songs/{id}/file` | 替换曲谱二进制 |
| DELETE | `/songs/{id}` | 删除曲目 |
| POST | `/songs/move` | `{ids,folderId}` |
| POST | `/folders` | `{name}` |
| PATCH | `/folders/{id}` | `{name}` |
| DELETE | `/folders/{id}` | `?songs=delete` 表示同时删除曲谱，否则保留曲谱 |
| POST | `/songs/{id}/share` | 响应读取 `.shareToken` |
| DELETE | `/songs/{id}/share` | 撤销分享 |
| GET | `/shared/{token}` | 消费 `filename`、`format`、`title`、`mine`、`owner` |
| GET | `/shared/{token}/file` | 分享曲谱二进制 |
| POST | `/shared/{token}/save` | 保存到当前账号 |
| POST | `/events` | 原站 `{name,detail}`；本地个人版移除调用，不实现统计 |

## 冻结前必须补齐

WP2 逐个追踪 songs/folders 消费字段、状态码、空值、ID 类型和错误场景，建立本地 fixtures。账号范围已确认排除，其余参考路由按本文开头的范围说明移除入口与调用；不能用统一返回成功掩盖未实现功能。

## 深入追踪补充

以下来自已存快照的静态调用链，不是服务端响应样本：

- 曲库首页直接读取 `usage.songs/bytes` 与 `limits.songs/bytes`，不能仅返回 songs 数组。容量按字节除以 `1024 * 1024` 显示，实际限额尚未确定。
- 曲目行消费 `id/title/filename/format/addedAt/folderId/shareToken`。`addedAt` 传入 `new Date(...)`；本机实现使用毫秒时间戳，云端字段类型仍待核验。
- 文件夹消费 `id/name`；创建文件夹与上传曲谱返回值均直接读取 `.id`，不是从 `.folder.id` 或 `.song.id` 读取。
- 普通上传使用 `from=file`，本机迁移使用 `from=local`。服务端对该字段的其他语义未知。
- 分享的 `mine` 决定保存按钮是否显示，不能替代服务端权限校验。

## 本机迁移的数据保护要求

客户端逐首上传本机曲谱，按文件夹名称复用或创建云端文件夹，使用返回 ID 迁移逐曲偏好，随后删除对应 IndexedDB 记录；全部处理后清除本机文件夹。失败时可能出现部分迁移状态。

因此，后端必须在曲谱文件和元数据可靠落盘后返回成功。验收覆盖中途失败、重新进入页面和剩余曲谱恢复；不能用仅返回随机 ID 的占位 API 接真实用户数据。

## 本地实现说明

`server/app.mjs` 使用 Node.js 24 `node:sqlite` 保存 songs/folders，文件独立存储于 `data/scores/`。上传/替换时先写新文件再改数据库，失败不删除旧曲谱。`/api/songs` 返回前端消费的四个字段；每个单文件最多 2 MiB，曲库最多 10000 首、总计 2 GiB。修改接口返回 JSON `{ok:true}`，读取曲谱返回二进制。账号、分享和统计路由不实现，访问返回 404。
