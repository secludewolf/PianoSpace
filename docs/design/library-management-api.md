# 曲库管理 API 契约

本文已对照 v0.4.1 的 server/app.mjs 核对。参见[数据与架构](../architecture.md)及[界面](library-management-ui.md)。同源访问，时间单位为 Unix 毫秒，大小为字节。普通错误返回 {"error":"可读原因"}，批量曲目级结果另有 code，客户端不可假设所有错误都带 code。

| 方法与路径 | 请求示例 | 成功响应 |
|---|---|---|
| GET /api/songs | 默认可见，管理页用 ?visibility=hidden 查隐藏 | 保留 songs/folders/usage/limits，增加 tags。Song 增加 displayName、originalTitle、aliases、source、hidden、tagIds、builtinKey，title 返回已解析显示名 |
| POST /api/songs | ?filename=Gate.musicxml&title=Gate&folder=目录ID，正文为原始字节 | 201，Song。客户端多文件逐个提交，页面拖入与上传按钮默认不带 folder，失败结果交由弹窗呈现 |
| GET /api/songs/:id/meta | 曲目 ID | 200，Song，含隐藏项 |
| PATCH /api/songs/:id | {"displayName":"命运石之门主题曲","aliases":["石头门"]}。旧 title 输入仍支持，不与 displayName 同时提交 | 200，更新后的 Song（附带 ok: true） |
| GET /api/songs/:id | 原谱播放 | 200，原始字节，隐藏曲也可读取 |
| GET /api/builtin/:key | hanon-01 | 200，Song。永久删除返回 410 |
| POST /api/tags | {"name":"动漫"} | 201，{"id":"tag-id","name":"动漫"} |
| PATCH /api/tags/:id | {"name":"游戏音乐"} | 200，更新后的标签 |
| DELETE /api/tags/:id | 标签 ID | 200，{"ok":true}，解除关联 |
| POST /api/songs/batch | {"ids":["s1","s2"],"action":"move","folderId":null} | 200，{"results":[{"id":"s1","ok":true},{"id":"s2","ok":false,"code":"NOT_FOUND","error":"找不到这首曲子"}]} |
| GET /api/songs/:id/download | 曲目 ID | 200，原始字节与 attachment 文件名 |
| POST /api/songs/export | {"ids":["s1","s2"]} | 200，application/zip |
| PUT /api/songs/:id/file | Content-Type: application/octet-stream，正文原始字节，按曲目现有格式校验 | 200，{"ok":true}。保留 ID／原文件名／显示名，更新文件、大小和原曲名 |
| DELETE /api/songs/:id | 曲目 ID | 200，{"ok":true}，永久删除 |
| POST /api/songs/move | {"ids":["s1"],"folderId":null} | 200，{"ok":true}，旧接口整批事务，与 batch 的逐项提交不同 |
| POST /api/folders | {"name":"练习"} | 201，{"id":"folder-id","name":"练习"} |
| PATCH /api/folders/:id | {"name":"新名称"} | 200，{"ok":true} |
| DELETE /api/folders/:id | 默认只删除目录，曲目回到根目录 | 200，{"ok":true}；?songs=delete 同时删曲目，管理页默认不使用此参数 |

批量 action 为 move、addTags、removeTags、hide、restore、delete。标签操作另带 tagIds，move 的 null 表示根目录。旧 /api/songs/move 保持原契约。单首可使用批量接口传一个 ID。去重后按请求顺序处理，曲目级事务互相独立。目标目录或标签整体无效时拒绝请求，曲目级失败只重试对应 ID。永久删除由界面确认后发请求。

addTags／removeTags 的 tagIds 必须是非空且全部有效的 ID 数组。重复关联幂等。批量 code 目前只有 NOT_FOUND 和 WRITE_FAILED。前端标签保留区按差异分别发送添加与移除，未经触碰的「部分曲目」关联保持原样；多个请求间不承诺整组原子性。标签列表随 GET /api/songs 返回，没有独立 GET /api/tags。文件夹为单层结构，API 不接受父目录。

上传 query 必须有非空 title 与 filename，文件标题上限 200 字符，文件名 255，文件夹名 50，标签名 80。PATCH displayName 可为空以触发原曲名／文件名回退，aliases 最多 50 个，每项非空且最多 200 字符。上传 MIME 必须精确为 application/octet-stream。单谱上限 2 MiB，库上限 10000 首／2 GiB，MXL 选中 XML 解压总量上限 8 MiB，隐藏和内置谱计入容量。

无效输入 400，不存在 404，内置已删除 410，标签名冲突 409，超限 413，正文类型不符 415，读写异常 500。搜索与排序由管理页对所选可见性列表本地执行。修改成功后重新读取列表及标签，保留当前筛选。

导出先验证全部 ID 和可读性，有缺失时返回 JSON 错误与失败 ID，用户可取消选择后重试。原文件名只用安全 basename，处理控制字符、路径分隔符、Windows 保留名称及尾随点和空格，保持原扩展名。Content-Disposition 发送 ASCII 回退与 UTF-8 filename*。ZIP 条目平铺，按请求顺序以大小写不敏感方式比较名称，冲突在扩展名前加 (2)、(3)，同时避开已存在的编号名称。复用现有 fflate，限制单次 ZIP 输入总量为 64 MiB，超限提示分批导出。文件内容保持字节一致。

## 隔离调用示例

先按[开发指南](../development.md)启动新的隔离曲库，下面 URL 替换为该实例的端口。示例会新增曲目和标签。

```powershell
$base='http://127.0.0.1:4236'
$song=Invoke-RestMethod -Method Post -Uri "$base/api/songs?filename=simple.musicxml&title=Example" -ContentType 'application/octet-stream' -InFile test/fixtures/simple.musicxml
$tag=Invoke-RestMethod -Method Post -Uri "$base/api/tags" -ContentType 'application/json' -Body '{"name":"Example"}'
$payload=@{ids=@($song.id);action='addTags';tagIds=@($tag.id)} | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "$base/api/songs/batch" -ContentType 'application/json' -Body $payload
Invoke-RestMethod -Uri "$base/api/songs/$($song.id)/meta"
Invoke-WebRequest -Uri "$base/api/songs/$($song.id)/download" -OutFile .local/exported-simple.musicxml
```

非 ASCII JSON 通过 PowerShell 调用时可使用 UTF-8 字节作为 Body，避免旧版 PowerShell 的默认编码差异。服务端无认证，调用者负责只连接受信任的隔离实例。
