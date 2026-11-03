# 曲库管理 API 契约

参见[技术设计](library-management-development.md)与[界面](library-management-ui.md)。继续同源访问，现有文件上传、读取、替换与文件夹接口保留。JSON 错误沿用 {"error":"可读原因"}，新增 code 供客户端识别。

| 方法与路径 | 请求示例 | 成功响应 |
|---|---|---|
| GET /api/songs | 默认可见，管理页用 ?visibility=hidden 查隐藏 | 保留 songs/folders/usage/limits，增加 tags。Song 增加 displayName、originalTitle、aliases、source、hidden、tagIds、builtinKey，title 返回已解析显示名 |
| POST /api/songs | ?filename=Gate.musicxml&title=Gate&folder=目录ID，正文为原始字节 | 201，Song。客户端多文件逐个提交，页面拖入与上传按钮默认不带 folder，失败结果交由弹窗呈现 |
| GET /api/songs/:id/meta | 曲目 ID | 200，Song，含隐藏项 |
| PATCH /api/songs/:id | {"displayName":"命运石之门主题曲","aliases":["石头门"]}。旧 title 输入仍支持，不与 displayName 同时提交 | 200，更新后的 Song |
| GET /api/songs/:id | 原谱播放 | 200，原始字节，隐藏曲也可读取 |
| GET /api/builtin/:key | hanon-01 | 200，Song。永久删除返回 410 |
| POST /api/tags | {"name":"动漫"} | 201，{"id":"tag-id","name":"动漫"} |
| PATCH /api/tags/:id | {"name":"游戏音乐"} | 200，更新后的标签 |
| DELETE /api/tags/:id | 标签 ID | 200，{"ok":true}，解除关联 |
| POST /api/songs/batch | {"ids":["s1","s2"],"action":"move","folderId":null} | 200，{"results":[{"id":"s1","ok":true},{"id":"s2","ok":false,"code":"NOT_FOUND","error":"曲目不存在"}]} |
| GET /api/songs/:id/download | 曲目 ID | 200，原始字节与 attachment 文件名 |
| POST /api/songs/export | {"ids":["s1","s2"]} | 200，application/zip |

批量 action 为 move、addTags、removeTags、hide、restore、delete。标签操作另带 tagIds，move 的 null 表示根目录。旧 /api/songs/move 保持原契约。单首可使用批量接口传一个 ID。去重后按请求顺序处理，曲目级事务互相独立。目标目录或标签整体无效时拒绝请求，曲目级失败只重试对应 ID。永久删除由界面确认后发请求。

无效输入 400，不存在 404，内置已删除 410，标签名冲突 409，超限 413，正文类型不符 415，读写异常 500。搜索与排序由管理页对所选可见性列表本地执行。修改成功后重新读取列表及标签，保留当前筛选。

导出先验证全部 ID 和可读性，有缺失时返回 JSON 错误与失败 ID，用户可取消选择后重试。原文件名只用安全 basename，处理控制字符、路径分隔符、Windows 保留名称及尾随点和空格，保持原扩展名。Content-Disposition 发送 ASCII 回退与 UTF-8 filename*。ZIP 条目平铺，按请求顺序以大小写不敏感方式比较名称，冲突在扩展名前加 (2)、(3)，同时避开已存在的编号名称。复用现有 fflate，限制单次 ZIP 输入总量为 64 MiB，超限提示分批导出。文件内容保持字节一致。
