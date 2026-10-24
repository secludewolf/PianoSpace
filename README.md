# 琴间 PianoSpace

你的私人练琴空间。项目仓库：[secludewolf/PianoSpace](https://github.com/secludewolf/PianoSpace)。

以 [此瞬练琴](https://piano.cishoon.top/#/) 为参考，先实现可在本地部署的功能复刻，再进行独立调整与迭代。

当前阶段：项目初始化与开发准备。**尚无可运行的本地应用，不应将参考资源快照当作部署成品。**

首版范围已确认：Windows 本机＋局域网，个人共享曲库和完整播放器；暂不做账号与分享。初始化准备已完成，产品实现尚未开始。

## 快速检查

在 Windows PowerShell 的项目根目录执行（Node.js 24.x、Git）：

```powershell
npm.cmd run doctor
npm.cmd run reference:snapshot
npm.cmd run docs:check
```

准备工具使用 Node.js 内置模块，无需安装依赖。快照命令读取公开静态资源并保存到被 Git 忽略的 `.reference/`；不调用业务 API，不执行下载的代码。当前没有 `start` 或部署命令。

## 文档入口

- [协作与变更规则](AGENTS.md)
- [参考站分析与证据边界](docs/reference-analysis.md)
- [第三方代码与素材台账](docs/third-party.md)
- [首版需求](docs/versions/v0.1.0/requirements.md)
- [技术设计与待定决策](docs/versions/v0.1.0/technical-design.md)
- [实施计划](docs/versions/v0.1.0/implementation-plan.md)
- [数据模型](docs/versions/v0.1.0/data-model.md)
- [部署与维护准备](docs/versions/v0.1.0/deployment.md)
- [已观察的 API 契约](docs/versions/v0.1.0/api-contract.md)
- [测试与验收](docs/versions/v0.1.0/acceptance.md)
- [任务清单](docs/versions/v0.1.0/task-list.md)
- [开发准备与能力](docs/development.md)
- [阶段记录](docs/stage-summary.md)

用户已允许分析与复用参考网页前端。项目不据此声称拥有原站代码和素材的再分发许可，详见第三方台账。
