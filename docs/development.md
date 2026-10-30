# 开发准备与能力

## MIDI 跟弹开发交接

当前跟弹开发准备见 [M1–M6 开发计划](design/midi-practice-development.md)、[技术契约](design/midi-practice-technical.md) 与 [验收矩阵](design/midi-practice-acceptance.md)。输入基线、浏览器模拟和系统 loopMIDI 已有验证；跟弹产品代码尚未实现。下方环境与浏览器限制为初始化历史记录，当前能力以 [MIDI 验收记录](design/midi-verification.md) 为准。

## 已核验环境

2026-10-24，Windows PowerShell，工作目录 `C:\Users\18638\Desktop\Piano`：

- Node.js v24.18.0、npm 11.16.0、Git 2.54.0.windows.1 可用。
- Docker CLI 29.5.3 已安装；Linux Engine 管道不存在，服务未运行。没有为此启动或安装服务。
- 不需要 Python/Conda；不修改共享环境。
- 初始目录为空，没有现成源码、远端或项目内指导文件。

## 准备命令

| 命令 | 作用 | 边界 |
|---|---|---|
| `npm.cmd run doctor` | 检查 Node/Git 与可选 Docker | Docker 不可用不影响文档准备 |
| `npm.cmd run reference:snapshot` | 公开入口与直接 JS/CSS 快照，SHA-256 清单 | 不是全站镜像，不调用 API、不执行下载代码 |
| `npm.cmd run docs:check` | 检查必要文档与本地 Markdown 链接 | 不验证内容真实性或产品功能 |

准备脚本使用 Node 内置模块；应用的 MusicXML/MXL/MIDI 校验使用锁定版本的 `fast-xml-parser`、`fflate` 和 `midi-file`，首次运行前执行 `npm.cmd ci`。

## 能力使用约定

- 分析和规划使用现有 `plan-work` 技能，重大选择先确认。
- 真正进入开发后按任务使用现有 bug-triage / docs-sync 等技能，不为“能力准备”安装无关工具。
- 浏览器能力目前尚未验证成功；原站自动化读取曾超时。UI 验收必须解决浏览器读取或记录手工验证，不能用 curl 代替。
- 原站识谱 skill 仅发现入口，未安装；它不是部署播放器的前置条件。

## 本地数据与配置

保留目录约定：`.reference/` 为原站分析快照，`.local/` 为本机临时证据，`data/` 为未来运行数据，`backups/` 为备份。均不提交。

运行时使用 `PIANO_HOST`、`PIANO_PORT`、`PIANO_DATA_DIR` 环境变量；默认分别为 `127.0.0.1`、`4173`、`data`。当前无账号或 SMTP 配置，不需要 `.env`。

## Git

用户已指定远端 `https://github.com/secludewolf/PianoSpace.git`，主分支为 `main`。提交身份使用当前 GitHub 账号 secludewolf（显示名 Jager）及 GitHub noreply 邮箱，仅配置在本仓库。推送后必须核对本地 HEAD 与远端 main 一致，不能以本地提交成功代替推送验证。
