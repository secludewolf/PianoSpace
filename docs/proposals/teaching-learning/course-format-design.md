# 课程文件与 MusicXML 边界设计

> 提案状态（2026-11-26）：继续打磨构思，未进入开发。以下均为候选设计或拆分，不是已批准实施计划。

日期：2026-11-25｜候选方案，示例不是正式接口。

## 推荐分工

Markdown 写教材；标准 MusicXML 存乐谱；少量 JSON 配置管理课程结构和练习任务；编辑时为目录，交付时打包为普通 ZIP。ZIP 是容器，不是正文格式。

不推荐把完整 MusicXML 文本塞入 Markdown：编辑困难、无法方便交给制谱软件、同谱多任务容易复制漂移。纯 Markdown 加外部链接可用于草稿，不适合完整离线交付。

## 建议结构

```text
piano-foundation/
  course.json
  units/
    U03/
      unit.json
      U03.1.md
      U03.2.md
      scores/
        U03-E01.musicxml
        U03-E02.musicxml
      media/
        counting.svg
        demonstration.mp3
  SOURCES.md
```

course.json 负责课程编号、标题、格式版本、内容版本、单元顺序。
unit.json 负责短课、前置要求、任务配置、教材和谱例引用。
media 可选；资源用包内相对路径。进度写入应用数据，不写回课程文件。
来源许可逐项可追踪。格式版本与教材内容版本分开。

## 教材内的交互块

候选写法：普通 Markdown 的 pianospace 围栏代码块，内容仅包含 type: demo 或 type: exercise，以及 ref: U03-E02。这是自定义渲染约定，不是标准 Markdown 内建功能，也不是已实现解析器。

demo 渲染为谱例及试听控件；exercise 渲染为说明、设备状态、开始入口和结果。具体参数放在 unit.json，不堆进正文。普通阅读器能读正文及编号，可补普通谱文件链接作为降级展示。

## 一份谱、多种任务

同一份谱可用于听示范、等我弹、节奏跟弹、减少提示后练习。任务编号与谱资源编号应概念分离，不要求一一对应。只有音符或编配确实变化时才生成新谱，例如伴奏简化或音域适配。

练习配置应描述：任务编号、谱引用、练习范围、模式、手别、速度、预备拍、提示、自动检查项、自查项、补练和下一步。字段名、默认值、优先级、容错窗口和 JSON Schema 均待设计，不在本稿锁定。

## MusicXML 与课程配置的责任

| 内容 | 归属 |
| --- | --- |
| 音高、时值、休止、和弦、声部、拍号、反复 | 标准 MusicXML |
| 指法、力度、奏法、踏板记号 | 标准 MusicXML；解析与演示须单独验证 |
| 教学文字、图片、自查问题 | Markdown 与课程配置 |
| 练习模式、范围、手别、提示、预备拍 | 课程配置 |
| 容错、达标、章节推进、补练 | 课程配置与应用 |
| 用户实际演奏、成绩、进度 | 应用数据 |

文件能记录、软件能演示、软件能自动判定是三层不同能力。MusicXML 记谱与发声信息也有区别，例如 tie 与 tied。

MusicXML 4.0 已有 listen、assess、wait 等交互相关元素；assess 可指定音符是否参与评估及演奏者、反复次数。并非毫无教学信息，但它们不能替代章节、课文、课程进度与完整判定规则。是否支持这些元素，以及与课程配置冲突时的优先级，需明确设计后实现。

建议不添加私有 XML 通关节点。优先扩展旁置配置和播放器，保留标准乐谱的可交换性。

## 定位与兼容

- 不以音高或上下谱表直接推断左右手；允许课程声明声部归属，跨谱表时需校验。
- 范围采用音乐位置而不是秒数，避免变速导致漂移。
- MusicXML 小节 number 不保证简单整数，弱起和显示编号需区别处理。
- note 与 measure 的可选 id 可以辅助定位，但外部重新导出不保证保留。
- 首版优先独立短谱、练整份谱；复杂片段引用需要时再增加。
- 音乐内容改变后重新验证范围和目标；课程版本与学习结果关联。
- 反复后的同一谱面位置有不同演奏实例，运行成绩按实例记录。

## 音频、视频与 MXL

基础认音与节奏可用乐谱合成示范；触键、乐句等可附人工确认的录音，动作说明可附图片或视频。录音与谱面同步若有需要应单独提供映射，不能默认与合成时间轴相同。

MXL 本身是乐谱 ZIP 容器，可以包含其他资源，但入口语义以乐谱为中心。推荐把 MXL 作为课程包里的谱资源，不把整个课程伪装成 MXL。

## 后续验证要求

检查所有引用与资源存在、编号唯一、版本可识别、任务与谱目标一致。教材、试听、练习使用同一明确谱版本。打包导入需定义文件安全、资源大小与路径限制；不在当前讨论稿指定数值或引入脚本执行能力。

## 已核对的规范来源

- [MusicXML note](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/note/)
- [MusicXML measure](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/measure-partwise/)
- [MusicXML listen](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/listen/)
- [MusicXML assess](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/assess/)
- [MusicXML compressed container](https://www.w3.org/2021/06/musicxml40/container-reference/elements/container/)

以上是规范边界，不代表当前琴间已支持所有元素。
