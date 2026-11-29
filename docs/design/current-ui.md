# PianoSpace v0.5.0 当前 UI 设计图册

2026-11-29 · 源码基线 192881b · 共 47 张实装图

图册来自 Chrome 158.0.8127.88 渲染的当前界面。桌面视口为 1440 × 960，窄屏视口为 390 × 844。短课正文和进阶练习页保留整页长图。示例使用独立临时曲库、仓库测试课程和模拟 MIDI，窄屏使用桌面浏览器调整视口。

## 页面关系与视觉规则

- 曲库与学习中心共用浅色通栏、暖米白背景和深色主按钮。曲库用搜索、快捷标签和树形列表组织内容，单曲操作在行内菜单，批量操作随勾选出现。
- 播放器在谱面、三段同屏和瀑布流间切换，谱面支持五线谱和简谱。设置从右侧展开，开启 MIDI 后显示跟弹控制。和弦谱另有歌词编辑与播放内容。
- 从学习中心进入课程路线和短课正文。章节提供目录、内联谱例试听、自查、手动完成和课内练习入口。课内练习沿用播放器，增加任务栏、讲解侧栏和结果区，返回时定位原练习块。

```mermaid
flowchart LR
    Library[曲库] <--> Learn[学习中心]
    Library --> Player[播放器]
    Library --> Chord[和弦谱编辑器]
    Library --> Reference[符号表与使用帮助]
    Learn --> Course[课程详情]
    Course --> Lesson[短课阅读]
    Lesson --> Practice[课内练习]
    Practice --> Result[练习结果]
    Result --> Lesson
```

点图名可打开原尺寸 PNG。曲库、播放器、学习中心和短课各附一张窄屏图。

## 曲库与和弦谱编辑

曲库入口为 `#/`。

![曲库首页与文件夹展开](current-ui/01-library.png)

| 编号 | 界面／状态 | 视口 |
|---|---|---|
| 01 | [曲库首页与文件夹展开](current-ui/01-library.png) | 桌面 |
| 02 | [曲库搜索](current-ui/02-library-search.png) | 桌面 |
| 03 | [曲库组合筛选](current-ui/03-library-filter.png) | 桌面 |
| 04 | [曲目操作菜单](current-ui/04-library-menu.png) | 桌面 |
| 05 | [编辑曲目信息](current-ui/05-library-edit.png) | 桌面 |
| 06 | [新建文件夹](current-ui/06-library-folder.png) | 桌面 |
| 07 | [管理标签](current-ui/07-library-tags.png) | 桌面 |
| 08 | [多选操作与导出入口](current-ui/08-library-batch.png) | 桌面 |
| 09 | [批量移动](current-ui/09-library-move.png) | 桌面 |
| 10 | [批量编辑标签](current-ui/10-library-batch-tags.png) | 桌面 |
| 11 | [已隐藏视图](current-ui/11-library-hidden.png) | 桌面 |
| 12 | [永久删除确认](current-ui/12-library-delete.png) | 桌面 |
| 13 | [上传失败与重试](current-ui/13-library-upload-error.png) | 桌面 |
| 14 | [曲库窄屏](current-ui/14-library-mobile.png) | 窄屏 |
| 15 | [新建和弦谱](current-ui/15-chord-editor.png) | 桌面 |
| 45 | [编辑和弦谱](current-ui/45-chord-edit.png) | 桌面 |

## 播放器与 MIDI 跟弹

从曲目标题进入 `#/play/cloud/<曲目 ID>`。

![播放器 · 三段同屏](current-ui/19-player-combined.png)

| 编号 | 界面／状态 | 视口 |
|---|---|---|
| 18 | [播放器 · 五线谱](current-ui/18-player-sheet.png) | 桌面 |
| 19 | [播放器 · 三段同屏](current-ui/19-player-combined.png) | 桌面 |
| 20 | [播放器 · 瀑布流](current-ui/20-player-waterfall.png) | 桌面 |
| 21 | [播放器设置](current-ui/21-player-settings.png) | 桌面 |
| 22 | [播放器 · 简谱](current-ui/22-player-numbered.png) | 桌面 |
| 23 | [MIDI 设备连接](current-ui/23-midi-device.png) | 桌面 |
| 24 | [等我弹进行中](current-ui/24-midi-wait.png) | 桌面 |
| 25 | [自由跟弹总结](current-ui/25-midi-summary.png) | 桌面 |
| 26 | [和弦谱播放器](current-ui/26-chord-player.png) | 桌面 |
| 47 | [三段同屏窄屏](current-ui/47-player-mobile.png) | 窄屏 |

## 学习中心与课程管理

学习中心入口为 `#/learn`，从课程卡片进入课程详情。

![学习中心 · 已安装课程](current-ui/29-learn-home.png)

| 编号 | 界面／状态 | 视口 |
|---|---|---|
| 27 | [学习中心 · 空状态](current-ui/27-learn-empty.png) | 桌面 |
| 28 | [课程包校验失败](current-ui/28-learn-import-error.png) | 桌面 |
| 29 | [学习中心 · 已安装课程](current-ui/29-learn-home.png) | 桌面 |
| 30 | [作者预览空间](current-ui/30-learn-preview.png) | 桌面 |
| 31 | [卸载课程确认](current-ui/31-learn-uninstall.png) | 桌面 |
| 32 | [课程详情与学习路线](current-ui/32-learn-course.png) | 桌面 |
| 43 | [学习中心窄屏](current-ui/43-learn-mobile.png) | 窄屏 |

## 短课阅读与课内练习

从课程路线打开短课，再经练习入口进入播放器。

![课内练习准备](current-ui/38-learn-practice-ready.png)

| 编号 | 界面／状态 | 视口 |
|---|---|---|
| 33 | [短课正文、示范谱与自查](current-ui/33-learn-reading.png) | 桌面长图 |
| 34 | [课内谱例试听](current-ui/34-learn-demo.png) | 桌面 |
| 35 | [进阶练习、能力降级与自查](current-ui/35-learn-capability.png) | 桌面长图 |
| 36 | [跳课前置建议](current-ui/36-learn-prerequisite.png) | 桌面 |
| 37 | [短课手动完成](current-ui/37-learn-complete.png) | 桌面 |
| 38 | [课内练习准备](current-ui/38-learn-practice-ready.png) | 桌面 |
| 39 | [课内练习讲解侧栏](current-ui/39-learn-explanation.png) | 桌面 |
| 40 | [课内跟弹进行中](current-ui/40-learn-practice-active.png) | 桌面 |
| 41 | [课内达标结果与保存状态](current-ui/41-learn-result.png) | 桌面 |
| 42 | [返回教材并定位原练习](current-ui/42-learn-return.png) | 桌面 |
| 46 | [课内节奏跟弹](current-ui/46-learn-rhythm.png) | 桌面 |
| 44 | [短课阅读窄屏](current-ui/44-lesson-mobile.png) | 窄屏 |

## 帮助与符号参考

符号表从曲库顶部进入，使用帮助位于曲库底部及播放器设置中。

| 编号 | 界面／状态 | 视口 |
|---|---|---|
| 16 | [符号表](current-ui/16-symbols.png) | 桌面 |
| 17 | [使用帮助](current-ui/17-help.png) | 桌面 |

## 维护入口

曲库、教学和播放器源码入口见[开发接手指南](../handoff.md)。历史设计和阶段验收资料见[文档目录](../README.md)。
