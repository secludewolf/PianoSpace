import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { XMLValidator } from 'fast-xml-parser';
import { validateCourseScoreBytes } from '../lib/course-package.mjs';
import {
  buildMusicXml,
  KEYBOARD_61_MAX_MIDI,
  KEYBOARD_61_MIN_MIDI,
  keySignatureAlters,
  parsePitch,
} from '../tools/course/lib/musicxml-builder.mjs';
import {
  renderFlowOrTableDiagram,
  renderKeyboardDiagram,
  renderRhythmGridDiagram,
  renderStaffDiagram,
  renderTimelineCompareDiagram,
} from '../tools/course/lib/svg-kit.mjs';
import {
  auditCourseCollection,
  auditCourseDirectory,
  auditCourseMusicXml,
  KNOWN_V2_UNITS,
} from '../tools/course/verify-course.mjs';

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const STARTER_DIR = path.join(REPO_ROOT, 'courses', 'piano-starter');
const FOUNDATIONS_DIR = path.join(REPO_ROOT, 'courses', 'piano-foundations');
const READING_DIR = path.join(REPO_ROOT, 'courses', 'piano-reading');
const RHYTHM_DIR = path.join(REPO_ROOT, 'courses', 'piano-rhythm');
const TECHNIQUE_DIR = path.join(REPO_ROOT, 'courses', 'piano-technique');
const INTEGRATION_DIR = path.join(REPO_ROOT, 'courses', 'piano-integration');
const PLAY_MELODY_DIR = path.join(REPO_ROOT, 'courses', 'piano-play-melody');
const PLAY_CHORDS_DIR = path.join(REPO_ROOT, 'courses', 'piano-play-chords');

describe('musicxml-builder.mjs', () => {
  it('generates valid MusicXML with explicit <alter> & minimal <accidental> under 2# and 2b key signatures', () => {
    const gSharp = buildMusicXml({
      title: 'D 大调音阶 & 还原变音测试',
      composer: 'PianoSpace <Test>',
      keyFifths: 2, // F#, C#
      time: { beats: 4, beatType: 4 },
      bpm: 84,
      measures: [
        // F#4 and C#5 are diatonic (must get <alter>1</alter>, NO <accidental>)
        // C4 is naturalized in bar 1 (must get NO <alter>, YES <accidental>natural</accidental>)
        // Second C4 in bar 1 stays natural (NO redundant <accidental>)
        { rh: 'D4:q F#4:q C#5:q C4:q' },
        // Bar 2 resets: C4 -> natural again, F#4 -> diatonic sharp (no accidental)
        { rh: 'C4:q C4:q F#4:h' },
      ],
    });

    assert.equal(XMLValidator.validate(gSharp), true);
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(gSharp, 'utf8'), 'musicxml'));
    const audit = auditCourseMusicXml(gSharp, { isExercise: true });
    assert.equal(audit.ok, true, JSON.stringify(audit.errors));
    assert.ok(gSharp.includes('D 大调音阶 &amp; 还原变音测试'));
    assert.ok(gSharp.includes('PianoSpace &lt;Test&gt;'));
    assert.ok(gSharp.includes('<fifths>2</fifths>'));
    assert.ok(gSharp.includes('<alter>1</alter>'));
    // Exactly 2 <accidental>natural</accidental>: once in bar 1, once in bar 2 (second C4 in bar 2 omits redundant accidental)
    assert.equal((gSharp.match(/<accidental>natural<\/accidental>/g) || []).length, 2);

    const bbMajor = buildMusicXml({
      title: '降B大调测试',
      keyFifths: -2, // Bb, Eb
      measures: [{ rh: 'Bb3:q C4:q D4:q Eb4:q' }],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(bbMajor, 'utf8'), 'musicxml'));
    assert.equal(auditCourseMusicXml(bbMajor, { isExercise: true }).ok, true);
    assert.equal((bbMajor.match(/<alter>-1<\/alter>/g) || []).length, 2);
    assert.equal((bbMajor.match(/<accidental>/g) || []).length, 0);
  });

  it('supports pickup measure M0, 1./2. endings + repeat, triplets, and 6/8 dotted-quarter tempo conversion', () => {
    const complex = buildMusicXml({
      title: '弱起与跳房子三连音',
      time: { beats: 4, beatType: 4 },
      bpm: 80,
      measures: [
        { pickup: true, rh: 'G4:q' },
        { repeatStart: true, rh: 'C5:q t3(B4,A4,G4):q E4:q G4:q' },
        { ending: '1', repeatEnd: true, rh: 'D5:h G4:h' },
        { ending: '2', rh: 'C5:h.' },
      ],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(complex, 'utf8'), 'musicxml'));
    assert.equal(auditCourseMusicXml(complex, { isExercise: true }).ok, true);
    assert.ok(complex.includes('<measure number="0" implicit="yes">'));
    assert.ok(complex.includes('<divisions>6</divisions>'));
    assert.ok(complex.includes('<actual-notes>3</actual-notes>'));
    assert.ok(complex.includes('<ending number="1" type="start"/>'));
    assert.ok(complex.includes('<ending number="1" type="stop"/>'));
    assert.ok(complex.includes('<repeat direction="backward"/>'));
    assert.ok(complex.includes('<ending number="2" type="start"/>'));
    assert.ok(complex.includes('<ending number="2" type="discontinue"/>'));

    const sixEight = buildMusicXml({
      title: '6/8 摇篮曲',
      time: { beats: 6, beatType: 8 },
      dottedQuarterBpm: 56, // must emit <sound tempo="84"/>
      measures: [
        { rh: 'C4:e D4:e E4:e G4:q.', lh: 'C3:q. G2:q.' },
        { rh: 'E4:q. C4:q.', lh: '[C3,E3,G3]:h.' },
      ],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(sixEight, 'utf8'), 'musicxml'));
    assert.equal(auditCourseMusicXml(sixEight, { isExercise: true }).ok, true);
    assert.ok(sixEight.includes('<beats>6</beats>'));
    assert.ok(sixEight.includes('<beat-type>8</beat-type>'));
    assert.ok(sixEight.includes('<sound tempo="84"/>'));

    // Fingered triplet DSL t3(C4(1),D4(2),E4(3)):q
    const fingeredTriplet = buildMusicXml({
      title: '三连音内嵌指法',
      measures: [{ rh: 't3(C4(1),D4(2),E4(3)):q G4:h. ' }],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(fingeredTriplet, 'utf8'), 'musicxml'));
    assert.ok(fingeredTriplet.includes('<divisions>6</divisions>'));
    assert.ok(fingeredTriplet.includes('<fingering>1</fingering>'));
    assert.ok(fingeredTriplet.includes('<fingering>3</fingering>'));
  });

  it('supports LH-only grand staff, chords, <harmony> slash chords, modulation, dynamics, pedal, slur, staccato, ties', () => {
    const lhOnly = buildMusicXml({
      title: '左手单手大谱表测试',
      lhOnly: true,
      measures: [
        { lh: 'C3:q(5) D3:q(4) E3:q(3) F3:q(2)' },
        { lh: 'G3:h(1) C3:h(5)' },
      ],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(lhOnly, 'utf8'), 'musicxml'));
    assert.equal(auditCourseMusicXml(lhOnly, { isExercise: true }).ok, true);
    assert.ok(lhOnly.includes('<staves>2</staves>'));
    assert.ok(lhOnly.includes('<rest measure="yes"/>'));
    assert.ok(lhOnly.includes('<staff>2</staff>'));

    const rich = buildMusicXml({
      title: '和弦转调与表情综合测试',
      keyFifths: 0,
      time: { beats: 4, beatType: 4 },
      bpm: 76,
      auditCapabilities: ['practice.dynamics', 'practice.duration', 'practice.rest'],
      measures: [
        {
          rh: [
            { pitch: 'E4', dur: 'q', dynamics: 'p', harmony: 'Cmaj7', slurStart: true, fingering: 3 },
            { pitch: 'G4', dur: 'q', staccato: true },
            { pitch: 'C5', dur: 'h', slurStop: true, tieStart: true },
          ],
          lh: [
            { chord: ['C3', 'E3', 'G3'], dur: 'w', pedal: 'start', arpeggiate: true },
          ],
        },
        {
          rh: [
            { pitch: 'C5', dur: 'q', tieStop: true, harmony: 'G/B', wedge: 'crescendo' },
            { pitch: 'B4', dur: 'q', dynamics: 'f' },
            { pitch: 'D5', dur: 'q' },
            { pitch: 'G4', dur: 'q', wedge: 'stop' },
          ],
          lh: [
            { chord: ['B2', 'D3', 'G3'], dur: 'h', pedal: 'change' },
            { chord: ['G2', 'D3', 'G3'], dur: 'h', pedal: 'stop' },
          ],
        },
        {
          keyFifths: 1, // mid-piece modulation C -> G
          bpm: 84,
          rh: 'F#4:q G4:q R:h',
          lh: 'D3:q G2:q R:h',
        },
      ],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(rich, 'utf8'), 'musicxml'));
    const richAudit = auditCourseMusicXml(rich, { isExercise: true });
    assert.equal(richAudit.ok, true, JSON.stringify(richAudit.errors));
    assert.ok(rich.includes('<kind text="maj7">major-seventh</kind>'));
    assert.ok(rich.includes('<bass-step>B</bass-step>'));
    assert.ok(rich.includes('<pedal type="start" line="yes"/>'));
    assert.ok(rich.includes('<arpeggiate/>'));
    assert.ok(rich.includes('<staccato/>'));
    assert.ok(rich.includes('<slur type="start"'));
    assert.ok(rich.includes('<tie type="start"/>'));
    assert.ok(rich.includes('<fifths>1</fifths>'));
    assert.ok(rich.includes('<sound tempo="84"/>'));

    // LH-only score with beat-0 harmonies emits <harmony> above staff 1 rest
    const lhHarmony = buildMusicXml({
      title: '左手和弦符号',
      lhOnly: true,
      measures: [
        { harmonies: [{ beat: 0, symbol: 'G/B' }], lh: '[B2,D3,G3]:w(5,3,1)' },
        { harmonies: [{ beat: 0, symbol: 'Cmaj7' }], lh: '[C3,E3,B3]:w(5,3,1)' },
      ],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(lhHarmony, 'utf8'), 'musicxml'));
    assert.ok(lhHarmony.includes('<bass><bass-step>B</bass-step></bass>'));
    assert.ok(lhHarmony.includes('<kind text="maj7">major-seventh</kind>'));
    assert.ok(lhHarmony.includes('<rest measure="yes"/>'));

    // Non-lhOnly 2-staff measure with empty RH/LH still emits beat-0 <harmony> and <pedal>
    const emptyStaffMeta = buildMusicXml({
      title: '空声部和弦与踏板保留',
      staves: 2,
      measures: [
        { harmonies: [{ beat: 0, symbol: 'C' }], lh: 'C3:w' },
        { pedal: [{ beat: 0, type: 'stop' }], rh: 'C4:w' },
      ],
    });
    assert.doesNotThrow(() => validateCourseScoreBytes(Buffer.from(emptyStaffMeta, 'utf8'), 'musicxml'));
    assert.ok(emptyStaffMeta.includes('<root-step>C</root-step>'));
    assert.ok(emptyStaffMeta.includes('<pedal type="stop" line="yes"/>'));
  });

  it('rejects out-of-range notes, beat mismatches, bare grace notes, and unmet capability audits', () => {
    assert.equal(parsePitch('C2').midi, KEYBOARD_61_MIN_MIDI);
    assert.equal(parsePitch('C7').midi, KEYBOARD_61_MAX_MIDI);
    assert.equal(keySignatureAlters(1).F, 1);
    assert.equal(keySignatureAlters(-1).B, -1);

    assert.throws(() => buildMusicXml({
      title: '越界低音',
      measures: [{ rh: 'B1:w' }],
    }), /超出 61 键允许范围/);

    assert.throws(() => buildMusicXml({
      title: '越界高音',
      measures: [{ rh: 'C#7:w' }],
    }), /超出 61 键允许范围/);

    assert.throws(() => buildMusicXml({
      title: '拍数不足',
      time: { beats: 4, beatType: 4 },
      measures: [{ rh: 'C4:q D4:q E4:q' }],
    }), /拍数之和为/);

    assert.throws(() => buildMusicXml({
      title: '裸倚音拦截',
      measures: [{ rh: [{ pitch: 'D4', dur: 's', grace: true }, { pitch: 'C4', dur: 'w' }] }],
    }), /裸 <grace\/>/);

    // Unmet practice.dynamics audit (no soft/loud contrast)
    assert.throws(() => buildMusicXml({
      title: '缺力度对比',
      auditCapabilities: ['practice.dynamics'],
      measures: [{ rh: 'C4:q D4:q E4:q F4:q' }],
    }), /practice\.dynamics/);

    // Unmet practice.rest audit (LH holds while RH rests -> no simultaneous rest!)
    assert.throws(() => buildMusicXml({
      title: '缺双手同步休止',
      auditCapabilities: ['practice.rest'],
      measures: [{ rh: 'C4:h R:h', lh: 'C3:w' }],
    }), /practice\.rest/);

    // Unmet practice.duration audit (all eighth notes < 1 beat)
    assert.throws(() => buildMusicXml({
      title: '缺长音保持',
      auditCapabilities: ['practice.duration'],
      measures: [{ rh: 'C4:e D4:e E4:e F4:e G4:e F4:e E4:e D4:e' }],
    }), /practice\.duration/);
  });
});

describe('svg-kit.mjs (5 templates)', () => {
  const sampleSvgs = () => ({
    keyboardClose: renderKeyboardDiagram({
      ariaLabel: '穿指与半音阶键位示意 & 示例',
      title: '右手 C 大调音阶：3 指后拇指穿到 F4 & 放松手腕',
      subtitle: '琥珀色 = 右手穿指落点，蓝色 = 目标八度',
      startNote: 'B3',
      endNote: 'D5',
      highlights: [
        { note: 'C4', tone: 'blue', label: 'C4', sublabel: '1指', finger: '1' },
        { note: 'E4', tone: 'rh', label: 'E4', finger: '3' },
        { note: 'F4', tone: 'lh', label: 'F4', sublabel: '穿指', finger: '1' },
        { note: 'F#4', tone: 'red', label: 'F♯' },
        { note: 'C5', tone: 'blue', soft: true, label: 'C5' },
      ],
      brackets: [{ from: 'C#4', to: 'D#4', label: '2 黑键组', tone: 'blue' }],
      arrows: [{ from: 'E4', to: 'F4', label: '1 指下穿', tone: 'rh', curve: 'down' }],
      legend: [{ tone: 'rh', label: '右手支点' }, { tone: 'lh', label: '穿指目标' }],
      footer: '提示：大指提前贴近键盘内侧准备，不要拐肘。',
    }),
    keyboard61: renderKeyboardDiagram({
      ariaLabel: '61 键电钢琴全音域分区图',
      title: '61 键电钢琴（C2–C7）五大八度分区与中央 C 坐标',
      startNote: 'C2',
      endNote: 'C7',
      highlights: [
        { note: 'C3', tone: 'lh', soft: true, label: 'C3' },
        { note: 'C4', tone: 'blue', label: 'C4' },
        { note: 'C5', tone: 'rh', soft: true, label: 'C5' },
      ],
      brackets: [
        { from: 'C2', to: 'B3', label: '左手低音区', tone: 'lh' },
        { from: 'C4', to: 'C7', label: '右手中高音区', tone: 'rh' },
      ],
      footer: '本体系全部练习谱均严格适配 C2–C7（MIDI 36–96）。',
    }),
    staffGrand: renderStaffDiagram({
      ariaLabel: 'G 大调大谱表与 Lead Sheet 和弦示例',
      title: 'G 大调调号（1♯）与 Lead Sheet 和弦标记',
      grandStaff: true,
      keyFifths: 1,
      timeSig: { beats: 4, beatType: 4 },
      highlightLines: [{ staff: 1, line: 2, tone: 'blue', label: 'G4' }],
      barlines: [{ xRatio: 0.52, type: 'single' }, { xRatio: 0.98, type: 'repeat-end' }],
      items: [
        { pitch: 'G4', staff: 1, tone: 'rh', chordSymbol: 'G', label: 'G4' },
        { pitches: ['G2', 'B2', 'D3'], staff: 2, tone: 'lh', label: 'G 三和弦' },
        { pitch: 'F#5', staff: 1, tone: 'blue', accidental: '#', label: 'F♯5' },
        { pitch: 'C4', staff: 1, tone: 'rh', hollow: true, dot: true, chordSymbol: 'Cmaj7', label: 'C4 加线' },
      ],
      brackets: [{ fromIdx: 2, toIdx: 3, label: '1. 反复结尾', tone: 'blue' }],
      footer: '高音谱表与低音谱表同受 1♯ 调号约束，所有 F 均默认升半音。',
    }),
    rhythmGrid: renderRhythmGridDiagram({
      ariaLabel: '6/8 拍两拍摇摆律动网格',
      title: '6/8 复拍子：每小节 6 个八分音符，感成 2 个大拍（强-弱-弱 次强-弱-弱）',
      timeSig: '6/8',
      slots: [
        { label: '1', sub: '强', strength: 'strong', barlineBefore: true },
        { label: '2', sub: '弱', strength: 'weak' },
        { label: '3', sub: '弱', strength: 'weak' },
        { label: '4', sub: '次强', strength: 'medium' },
        { label: '5', sub: '弱', strength: 'weak' },
        { label: '6', sub: '弱', strength: 'weak', barlineAfter: true },
      ],
      tracks: [
        {
          name: '右手旋律',
          tone: 'rh',
          events: [
            { start: 0, span: 1, label: '♪' },
            { start: 1, span: 1, label: '♪' },
            { start: 2, span: 1, label: '♪' },
            { start: 3, span: 3, label: '♩.', sublabel: '3 个八分', tieToNext: false },
          ],
        },
        {
          name: '左手伴奏',
          tone: 'lh',
          events: [
            { start: 0, span: 3, label: '低音 ♩.' },
            { start: 3, span: 2, label: '和弦' },
            { start: 5, span: 1, kind: 'rest', label: '休止' },
          ],
        },
      ],
      footer: '节拍器设 ♩.=56 时，MusicXML 四分音符等价速度为 84 BPM。',
    }),
    timelineBars: renderTimelineCompareDiagram({
      ariaLabel: '声部分层音量对比图',
      title: '右手旋律与左手伴奏的黄金音量比例（70% / 30%）',
      mode: 'bars',
      guides: [{ value: 70, label: '旋律区' }, { value: 30, label: '伴奏区' }],
      bars: [
        { label: '右手旋律', sublabel: '清晰歌唱', value: 78, valueLabel: '70–80%', tone: 'rh' },
        { label: '左手低音', sublabel: '稳重托底', value: 36, valueLabel: '30–40%', tone: 'lh' },
        { label: '内声部填充', sublabel: '柔和透明', value: 24, valueLabel: '20–30%', tone: 'blue', soft: true },
      ],
    }),
    timelineTracks: renderTimelineCompareDiagram({
      ariaLabel: '切分踏板手脚错位时间轴',
      title: '延音踏板核心口诀：先换手、后抬脚、立刻再踩下（音后踏板）',
      mode: 'tracks',
      axisLabels: ['第1拍 C和弦', '第2拍 保持', '第3拍 G和弦', '第4拍 保持'],
      lanes: [
        { name: '手键动作', tone: 'rh', segments: [{ start: 0, end: 2, label: '弹下 C 和弦' }, { start: 2, end: 4, label: '换弹 G 和弦' }] },
        { name: '右脚踏板', tone: 'lh', segments: [{ start: 0.25, end: 2.0, label: '踩下延音' }, { start: 2.0, end: 2.35, label: '快抬', tone: 'red', soft: true }, { start: 2.35, end: 4.0, label: '再踩下' }] },
      ],
      callouts: [{ at: 2.15, label: '换和弦后立刻抬踩', tone: 'red' }],
    }),
    timelineCurve: renderTimelineCompareDiagram({
      ariaLabel: '琶音手腕划弧曲线对比',
      title: '短琶音手腕运动对比：拒绝僵硬直推，借手腕画轻柔微笑弧',
      mode: 'curve',
      panels: [
        {
          title: '正确：手腕微弧借力',
          tone: 'lh',
          highlight: true,
          points: [{ x: 0.05, y: 0.7, label: '落键' }, { x: 0.35, y: 0.25, label: '下沉送力' }, { x: 0.7, y: 0.45, label: '向右划弧' }, { x: 0.95, y: 0.8, label: '自然提起' }],
          caption: '连贯流畅、虎口放松',
        },
        {
          title: '误区：僵硬水平硬够',
          tone: 'red',
          points: [{ x: 0.05, y: 0.55, label: '锁腕' }, { x: 0.5, y: 0.55, label: '抻拉虎口' }, { x: 0.95, y: 0.55, label: '音色生硬' }],
          caption: '易酸痛且跳音断层',
        },
      ],
    }),
    flowSteps: renderFlowOrTableDiagram({
      ariaLabel: '高效练琴四步闭环流程图',
      title: '每节短课的 4 步科学练琴闭环',
      mode: 'steps',
      steps: [
        { title: '先听示范', desc: '记住旋律轮廓\n与拍子律动', tone: 'blue' },
        { title: '慢速等我弹', desc: '不求快，零错音\n建立指位记忆', tone: 'rh' },
        { title: '分段跟拍', desc: '稳住节拍器\n不断点过关', tone: 'rh' },
        { title: '原速演奏', desc: '加入强弱表情\n完整收官', tone: 'lh' },
      ],
      loopLabel: '卡壳处降速 0.75× 重复',
    }),
    flowForm: renderFlowOrTableDiagram({
      ariaLabel: 'ABA 三段体曲式图',
      title: '毕业曲《月光下的信笺》ABA 三段体结构',
      mode: 'form',
      sections: [
        { badge: 'A 段', title: '主题呈现', desc: '1–4 小节\n温柔歌唱 (p)', tone: 'blue', weight: 1 },
        { badge: 'B 段', title: '情感推进', desc: '5–8 小节\n高音区渐强 (mf→f)', tone: 'rh', weight: 1.2 },
        { badge: "A' 段", title: '平静再现', desc: '9–12 小节\n回到主调收尾', tone: 'lh', weight: 1 },
      ],
    }),
    flowTable: renderFlowOrTableDiagram({
      ariaLabel: 'C G F 大调万能四和弦移调速查表',
      title: '万能四和弦（I – V – vi – IV）C / G / F 大调速查表',
      mode: 'table',
      columns: [
        { label: '调性', weight: 1.2 },
        { label: 'I 级 (主)', weight: 1 },
        { label: 'V 级 (属)', weight: 1 },
        { label: 'vi 级 (小)', weight: 1 },
        { label: 'IV 级 (下属)', weight: 1 },
      ],
      rows: [
        ['C 大调 (无升降)', { text: 'C', tone: 'blue', pill: true }, 'G', 'Am', 'F'],
        ['G 大调 (1♯: F♯)', { text: 'G', tone: 'rh', pill: true }, 'D', 'Em', 'C'],
        ['F 大调 (1♭: B♭)', { text: 'F', tone: 'lh', pill: true }, 'C', 'Dm', 'B♭'],
      ],
      footer: '记熟级数规律，同一首歌一键搬家到更适合演唱或演奏的调性。',
    }),
  });

  it('produces valid, offline-safe, accessible 760px XML for all 5 templates & submodes', () => {
    const samples = sampleSvgs();
    assert.equal(Object.keys(samples).length, 10);
    for (const [name, svg] of Object.entries(samples)) {
      const valid = XMLValidator.validate(svg);
      assert.equal(valid, true, `SVG ${name} failed XML validation: ${JSON.stringify(valid)}`);
      assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 760 \d+" width="760" height="\d+" role="img" aria-label="/);
      assert.ok(!svg.includes('http://fonts') && !svg.includes('https://fonts'), `${name} should not use external fonts`);
    }
    // Check entity escaping inside title & aria-label
    assert.ok(samples.keyboardClose.includes('穿指与半音阶键位示意 &amp; 示例'));
    assert.ok(samples.keyboardClose.includes('穿到 F4 &amp; 放松手腕'));

    // Long loopLabel widens pill dynamically beyond 148px to prevent overflow
    const wideLoop = renderFlowOrTableDiagram({
      ariaLabel: '宽回环胶囊测试',
      title: '测试长回环提示',
      mode: 'steps',
      steps: [{ title: '第一步', desc: '说明' }, { title: '第二步', desc: '说明' }],
      loopLabel: '核心心法：宁可漏掉一颗装饰音，也绝不踩刹车破坏节拍',
    });
    const pillMatch = /<rect x="[^"]+" y="[^"]+" width="(\d+(?:\.\d+)?)" height="22" rx="11"/.exec(wideLoop);
    assert.ok(pillMatch && Number(pillMatch[1]) >= 280, `Expected wide loopLabel pill >= 280px, got ${pillMatch?.[1]}`);
  });
});

describe('verify-course.mjs static & cross-course auditors', () => {
  it('audits complete 8-course skill-tree collection (starter + all 7 v2 courses = 29 units / 109 lessons) with 0 errors', () => {
    assert.equal(KNOWN_V2_UNITS.size, 29);
    const res = auditCourseCollection([
      STARTER_DIR,
      FOUNDATIONS_DIR,
      READING_DIR,
      RHYTHM_DIR,
      TECHNIQUE_DIR,
      INTEGRATION_DIR,
      PLAY_MELODY_DIR,
      PLAY_CHORDS_DIR,
    ]);
    assert.equal(res.ok, true, JSON.stringify(res.errors, null, 2));
    assert.equal(res.warnings.length, 0, JSON.stringify(res.warnings, null, 2));
    assert.equal(res.courses[0].courseId, 'piano-starter');
    assert.equal(res.courses[0].stats.units, 9);
    assert.equal(res.courses[0].stats.lessons, 22);
    assert.equal(res.courses[0].stats.svgs, 15);
    assert.equal(res.courses[0].stats.scores, 23);
    assert.equal(res.courses[1].courseId, 'piano-foundations');
    assert.equal(res.courses[1].stats.units, 2);
    assert.equal(res.courses[1].stats.lessons, 8);
    assert.equal(res.courses[1].stats.svgs, 11);
    assert.equal(res.courses[1].stats.scores, 34);
    assert.equal(res.courses[2].courseId, 'piano-reading');
    assert.equal(res.courses[2].stats.units, 3);
    assert.equal(res.courses[2].stats.lessons, 13);
    assert.equal(res.courses[2].stats.svgs, 12);
    assert.equal(res.courses[2].stats.scores, 67);
    assert.equal(res.courses[3].courseId, 'piano-rhythm');
    assert.equal(res.courses[3].stats.units, 3);
    assert.equal(res.courses[3].stats.lessons, 13);
    assert.equal(res.courses[3].stats.svgs, 11);
    assert.equal(res.courses[3].stats.scores, 56);
    assert.equal(res.courses[4].courseId, 'piano-technique');
    assert.equal(res.courses[4].stats.units, 3);
    assert.equal(res.courses[4].stats.lessons, 14);
    assert.equal(res.courses[4].stats.svgs, 14);
    assert.equal(res.courses[4].stats.scores, 66);
    assert.equal(res.courses[5].courseId, 'piano-integration');
    assert.equal(res.courses[5].stats.units, 3);
    assert.equal(res.courses[5].stats.lessons, 12);
    assert.equal(res.courses[5].stats.svgs, 5);
    assert.equal(res.courses[5].stats.scores, 30);
    assert.equal(res.courses[6].courseId, 'piano-play-melody');
    assert.equal(res.courses[6].stats.units, 3);
    assert.equal(res.courses[6].stats.lessons, 14);
    assert.equal(res.courses[6].stats.svgs, 0);
    assert.equal(res.courses[6].stats.scores, 41);
    assert.equal(res.courses[7].courseId, 'piano-play-chords');
    assert.equal(res.courses[7].stats.units, 3);
    assert.equal(res.courses[7].stats.lessons, 13);
    assert.equal(res.courses[7].stats.svgs, 10);
    assert.equal(res.courses[7].stats.scores, 53);

    // Verify ALL 7 v2 skill-tree courses (Batch V2-1..V2-4) are v2.0.0 with tiered requiredSteps (3-5 core exercises per lesson)
    for (const v2Dir of [FOUNDATIONS_DIR, READING_DIR, RHYTHM_DIR, TECHNIQUE_DIR, INTEGRATION_DIR, PLAY_MELODY_DIR, PLAY_CHORDS_DIR]) {
      const v = auditCourseDirectory(v2Dir);
      assert.equal(v.ok, true, JSON.stringify(v.errors));
      assert.equal(v.manifest.contentVersion, '2.0.0');
      for (const unit of v.manifest.units) {
        if (v2Dir === READING_DIR) {
          for (const [exId, ex] of Object.entries(unit.exercises || {})) {
            assert.equal(ex.layout, 'sheet', `piano-reading/${unit.unitId}/${exId} must keep layout="sheet"`);
          }
        }
        for (const lesson of unit.lessons) {
          const reqEx = lesson.requiredSteps.filter(id => Boolean(unit.exercises[id]));
          assert.ok(reqEx.length >= 3 && reqEx.length <= 5, `${v.manifest.courseId}/${unit.unitId}/${lesson.lessonId}: required exercises=${reqEx.length}`);
        }
      }
    }
  });

  it('detects out-of-range pitch, bare <grace/>, and missing key-sig <alter>', () => {
    const badRangeXml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1">
    <attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
    <note><pitch><step>A</step><octave>1</octave></pitch><duration>4</duration><type>whole</type></note>
  </measure></part>
</score-partwise>`;
    const r1 = auditCourseMusicXml(badRangeXml, { isExercise: true });
    assert.equal(r1.ok, false);
    assert.ok(r1.errors.some(e => e.code === 'OUT_OF_61_KEY_RANGE'));

    const bareGraceXml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1">
    <attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
    <note><grace/><pitch><step>D</step><octave>4</octave></pitch><type>16th</type></note>
    <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note>
  </measure></part>
</score-partwise>`;
    const r2 = auditCourseMusicXml(bareGraceXml, { isExercise: true });
    assert.equal(r2.ok, false);
    assert.ok(r2.errors.some(e => e.code === 'BARE_GRACE_IN_EXERCISE'));

    // Key signature is G major (1#: F#), but note F4 omits <alter>1</alter> AND omits <accidental>natural</accidental>
    const missingAlterXml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1">
    <attributes><divisions>1</divisions><key><fifths>1</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
    <note><pitch><step>F</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note>
  </measure></part>
</score-partwise>`;
    const r3 = auditCourseMusicXml(missingAlterXml, { isExercise: true });
    assert.equal(r3.ok, false);
    assert.ok(r3.errors.some(e => e.code === 'MISSING_KEY_SIG_ALTER'));

    // Single-hand chord exceeding 12 semitones (G2 + B3 = 16 semitones)
    const wideChordXml = buildMusicXml({
      title: '超八度和弦拦截',
      measures: [{ rh: 'D5:w', lh: '[G2,B3]:w' }],
    });
    const r4 = auditCourseMusicXml(wideChordXml, { isExercise: true });
    assert.equal(r4.ok, false);
    assert.ok(r4.errors.some(e => e.code === 'CHORD_SPAN_EXCEEDS_OCTAVE'));

    // Unclosed 1. ending bracket
    const unclosedEndingXml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="3.1">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1">
    <barline location="left"><ending number="1" type="start"/></barline>
    <attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
    <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note>
  </measure></part>
</score-partwise>`;
    const r5 = auditCourseMusicXml(unclosedEndingXml, { isExercise: true });
    assert.equal(r5.ok, false);
    assert.ok(r5.errors.some(e => e.code === 'UNCLOSED_ENDING_BRACKET'));
  });

  it('catches legacy rhythmTolerance, missing SOURCES.md entries, typos, broken refs, and prerequisite cycles', () => {
    const tmp = mkdtempSync(path.join(tmpdir(), 'pianospace-course-audit-test-'));
    try {
      const validXml = buildMusicXml({ title: '测试谱', measures: [{ rh: 'C4:w' }] });

      function makeCourse(dirName, courseJson, unitJson, { includeSources = true, sourcesText = null } = {}) {
        const root = path.join(tmp, dirName);
        const unitDir = path.join(root, 'units', unitJson.unitId);
        mkdirSync(path.join(unitDir, 'scores'), { recursive: true });
        writeFileSync(path.join(root, 'course.json'), JSON.stringify(courseJson, null, 2));
        writeFileSync(path.join(unitDir, 'unit.json'), JSON.stringify(unitJson, null, 2));
        writeFileSync(path.join(unitDir, 'scores', 's.musicxml'), validXml);
        writeFileSync(path.join(unitDir, 'L01.md'), '# 测试课\n\n```pianospace\ntype: exercise\nref: EX-01\n```\n');
        if (includeSources) {
          writeFileSync(path.join(root, 'SOURCES.md'), sourcesText ?? `- \`units/${unitJson.unitId}/scores/s.musicxml\`：原创\n`);
        }
        return root;
      }

      // Case 1: legacy rhythmTolerance + missing SOURCES.md asset
      const badUnit = {
        unitId: 'F01',
        level: 'Lv.1',
        title: '测试单元',
        prerequisites: [],
        nextUnits: ['piano-reading:R99'], // typo not in whitelist!
        scores: { S01: { file: 'scores/s.musicxml', title: '测试' } },
        exercises: {
          'EX-01': {
            score: 'S01',
            title: '跟拍',
            mode: 'rhythm',
            hand: 'R',
            rhythmTolerance: 'relaxed',
            passRules: { requireComplete: true },
          },
        },
        lessons: [{ lessonId: 'F01-L01', title: '第 1 课', file: 'L01.md', requiredSteps: ['EX-01'] }],
      };
      const c1 = makeCourse(
        'bad-course',
        { formatVersion: 1, courseId: 'piano-foundations', contentVersion: '1.0.0', title: '通识', track: 'foundations', order: 10, units: ['F01'] },
        badUnit,
        { sourcesText: '# 空来源\n' },
      );

      const dirAudit = auditCourseDirectory(c1);
      assert.equal(dirAudit.ok, false);
      assert.ok(dirAudit.errors.some(e => e.code === 'LEGACY_RHYTHM_TOLERANCE'));
      assert.ok(dirAudit.errors.some(e => e.code === 'UNDECLARED_SOURCE_ASSET'));

      const colAudit1 = auditCourseCollection([c1]);
      assert.ok(colAudit1.errors.some(e => e.code === 'UNKNOWN_EXTERNAL_UNIT_REF'));

      // Case 2: Cross-course prerequisite cycle (A:U1 -> B:U2 -> A:U1)
      const cA = makeCourse(
        'cycle-a',
        { formatVersion: 1, courseId: 'course-a', contentVersion: '1.0.0', title: 'A', units: ['U1'] },
        {
          unitId: 'U1',
          level: 'Lv.1',
          title: 'A1',
          prerequisites: ['course-b:U2'],
          scores: { S01: { file: 'scores/s.musicxml', title: '测试' } },
          exercises: { 'EX-01': { score: 'S01', title: '练', mode: 'wait', hand: 'R', passRules: { requireComplete: true } } },
          lessons: [{ lessonId: 'A-L01', title: '课', file: 'L01.md', requiredSteps: ['EX-01'] }],
        },
      );
      const cB = makeCourse(
        'cycle-b',
        { formatVersion: 1, courseId: 'course-b', contentVersion: '1.0.0', title: 'B', units: ['U2'] },
        {
          unitId: 'U2',
          level: 'Lv.1',
          title: 'B2',
          prerequisites: ['course-a:U1'],
          scores: { S01: { file: 'scores/s.musicxml', title: '测试' } },
          exercises: { 'EX-01': { score: 'S01', title: '练', mode: 'wait', hand: 'R', passRules: { requireComplete: true } } },
          lessons: [{ lessonId: 'B-L01', title: '课', file: 'L01.md', requiredSteps: ['EX-01'] }],
        },
      );
      const cycleAudit = auditCourseCollection([cA, cB]);
      assert.equal(cycleAudit.ok, false);
      assert.ok(cycleAudit.errors.some(e => e.code === 'PREREQUISITE_CYCLE'));
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
