// Skill-tree track metadata, preset learning routes, and next-step recommendation logic.
// Shared by web/assets/learn-view.js and Node unit tests (zero DOM/Node dependencies).

export const TRACK_META = {
  starter: { label: 'Lv.0 启蒙体验', shortLabel: '启蒙体验', order: 0, tone: 'amber' },
  foundations: { label: '通识基础', shortLabel: '通识', order: 10, tone: 'green' },
  reading: { label: '识谱专项', shortLabel: '识谱', order: 20, tone: 'green' },
  rhythm: { label: '节奏律动', shortLabel: '节奏', order: 30, tone: 'green' },
  technique: { label: '手指技巧', shortLabel: '技巧', order: 40, tone: 'green' },
  integration: { label: '双手结合', shortLabel: '结合', order: 50, tone: 'green' },
  'play-melody': { label: '演奏 · 旋律', shortLabel: '旋律线', order: 60, tone: 'amber' },
  'play-chords': { label: '演奏 · 和弦', shortLabel: '和弦线', order: 70, tone: 'amber' },
};

export const LEARNING_ROUTES = [
  {
    id: 'all-round',
    label: '全能主线',
    badge: '推荐',
    description: '按 Lv.1 → Lv.2 → Lv.3 系统打牢基本功，独奏与流行和弦兼修。',
    electiveTracks: [],
    electiveUnits: [],
    sequence: [
      'piano-foundations:F01',
      'piano-reading:R01',
      'piano-rhythm:B01',
      'piano-technique:T01',
      'piano-integration:I01',
      'piano-play-melody:PM01',
      'piano-foundations:F02',
      'piano-reading:R02',
      'piano-rhythm:B02',
      'piano-technique:T02',
      'piano-integration:I02',
      'piano-play-melody:PM02',
      'piano-play-chords:PC01',
      'piano-reading:R03',
      'piano-rhythm:B03',
      'piano-technique:T03',
      'piano-integration:I03',
      'piano-play-melody:PM03',
      'piano-play-chords:PC02',
      'piano-play-chords:PC03',
    ],
  },
  {
    id: 'pop-chords',
    label: '流行和弦线',
    badge: '',
    description: '最快掌握万能四和弦、分解织体、七和弦与自主配伴奏，高阶古典独奏选修。',
    electiveTracks: ['play-melody'],
    electiveUnits: [
      'piano-reading:R02',
      'piano-reading:R03',
      'piano-play-melody:PM01',
      'piano-play-melody:PM02',
      'piano-play-melody:PM03',
    ],
    sequence: [
      'piano-foundations:F01',
      'piano-reading:R01',
      'piano-rhythm:B01',
      'piano-technique:T01',
      'piano-integration:I01',
      'piano-foundations:F02',
      'piano-technique:T02',
      'piano-play-chords:PC01',
      'piano-rhythm:B02',
      'piano-technique:T03',
      'piano-play-chords:PC02',
      'piano-integration:I02',
      'piano-rhythm:B03',
      'piano-play-chords:PC03',
    ],
  },
  {
    id: 'classical-solo',
    label: '古典独奏线',
    badge: '',
    description: '专注纯五线谱视奏、手指技巧与跨时期完整独奏作品，流行和弦线选修。',
    electiveTracks: ['play-chords'],
    electiveUnits: [
      'piano-play-chords:PC01',
      'piano-play-chords:PC02',
      'piano-play-chords:PC03',
    ],
    sequence: [
      'piano-foundations:F01',
      'piano-reading:R01',
      'piano-rhythm:B01',
      'piano-technique:T01',
      'piano-integration:I01',
      'piano-play-melody:PM01',
      'piano-foundations:F02',
      'piano-reading:R02',
      'piano-rhythm:B02',
      'piano-technique:T02',
      'piano-integration:I02',
      'piano-play-melody:PM02',
      'piano-reading:R03',
      'piano-rhythm:B03',
      'piano-technique:T03',
      'piano-integration:I03',
      'piano-play-melody:PM03',
    ],
  },
  {
    id: 'free',
    label: '全部自由模式',
    badge: '',
    description: '平权展示所有已安装课程，随时切入任意板块专项练习。',
    electiveTracks: [],
    electiveUnits: [],
    sequence: [],
  },
];

export function getTrackMeta(track) {
  return track && TRACK_META[track] ? TRACK_META[track] : null;
}

export function getRouteDef(routeId) {
  return LEARNING_ROUTES.find(r => r.id === routeId) || LEARNING_ROUTES[0];
}

export function shouldShowRouteBar(courses) {
  return Array.isArray(courses) && (courses.some(c => Boolean(c.track)) || courses.length >= 2);
}

export function computeRouteView(routeId, courses = [], satisfiedUnits = {}) {
  const route = getRouteDef(routeId);
  const unitMap = new Map();
  for (const course of courses) {
    for (const unit of course.units || []) {
      unitMap.set(`${course.courseId}:${unit.unitId}`, { course, unit });
    }
  }

  const electiveTrackSet = new Set(route.electiveTracks || []);
  const electiveUnitSet = new Set(route.electiveUnits || []);
  const roleWeight = { starter: 0, core: 1, other: 2, elective: 3 };

  const decoratedCourses = courses.map((course, index) => {
    let routeRole = 'other';
    if (route.id === 'free') {
      routeRole = course.track === 'starter' ? 'starter' : course.track ? 'core' : 'other';
    } else if (course.track === 'starter') {
      routeRole = 'starter';
    } else if (course.track && electiveTrackSet.has(course.track)) {
      routeRole = 'elective';
    } else if (course.track && TRACK_META[course.track]) {
      routeRole = 'core';
    }
    return {
      course,
      routeRole,
      elective: routeRole === 'elective',
      trackMeta: getTrackMeta(course.track),
      unitStates: (course.units || []).map(unit => {
        const key = `${course.courseId}:${unit.unitId}`;
        const satisfiedBy = satisfiedUnits?.[key] || null;
        return {
          ...unit,
          satisfied: !unit.completed && Boolean(satisfiedBy),
          satisfiedBy,
          elective: route.id !== 'free' && (routeRole === 'elective' || electiveUnitSet.has(key)),
        };
      }),
      _index: index,
    };
  });

  if (route.id !== 'free') {
    decoratedCourses.sort((a, b) =>
      (roleWeight[a.routeRole] ?? 9) - (roleWeight[b.routeRole] ?? 9)
      || a._index - b._index,
    );
  }

  let nextRecommendation = null;
  if (route.id !== 'free' && route.sequence.length) {
    let firstMissingRef = null;
    let hasAnyInstalledInSequence = false;
    let allInstalledInSequenceDone = true;

    for (const ref of route.sequence) {
      const entry = unitMap.get(ref);
      const isSatisfied = Boolean(satisfiedUnits?.[ref]);
      if (!entry) {
        if (!isSatisfied && !firstMissingRef) firstMissingRef = ref;
        continue;
      }
      hasAnyInstalledInSequence = true;
      if (entry.unit.completed || isSatisfied) continue;
      allInstalledInSequenceDone = false;
      const lessonId = entry.unit.nextLessonId || entry.unit.firstLessonId;
      nextRecommendation = {
        kind: 'unit',
        ref,
        courseId: entry.course.courseId,
        courseTitle: entry.course.title,
        unitId: entry.unit.unitId,
        unitTitle: entry.unit.title,
        level: entry.unit.level || '',
        targetHash: lessonId
          ? `#/learn/lesson/${encodeURIComponent(entry.course.courseId)}/${encodeURIComponent(lessonId)}`
          : `#/learn/course/${encodeURIComponent(entry.course.courseId)}`,
        skippedByStarter: Object.keys(satisfiedUnits || {}).length > 0 && entry.unit.level !== 'Lv.1',
      };
      break;
    }

    if (!nextRecommendation) {
      const starter = courses.find(c => c.track === 'starter');
      if (starter && starter.totalLessons > 0 && starter.completedLessons < starter.totalLessons) {
        const nextUnit = (starter.units || []).find(u => !u.completed) || starter.units?.[0];
        const lessonId = nextUnit?.nextLessonId || nextUnit?.firstLessonId;
        nextRecommendation = {
          kind: 'starter',
          ref: nextUnit ? `${starter.courseId}:${nextUnit.unitId}` : starter.courseId,
          courseId: starter.courseId,
          courseTitle: starter.title,
          unitId: nextUnit?.unitId || '',
          unitTitle: nextUnit?.title || starter.title,
          level: nextUnit?.level || 'Lv.0',
          targetHash: lessonId
            ? `#/learn/lesson/${encodeURIComponent(starter.courseId)}/${encodeURIComponent(lessonId)}`
            : `#/learn/course/${encodeURIComponent(starter.courseId)}`,
          skippedByStarter: false,
        };
      } else if (hasAnyInstalledInSequence && allInstalledInSequenceDone && !firstMissingRef) {
        nextRecommendation = { kind: 'completed', routeLabel: route.label };
      } else if (firstMissingRef && (hasAnyInstalledInSequence || Object.keys(satisfiedUnits || {}).length > 0)) {
        const [courseId, unitId] = firstMissingRef.split(':');
        nextRecommendation = {
          kind: 'missing_package',
          ref: firstMissingRef,
          courseId,
          unitId,
          routeLabel: route.label,
        };
      }
    }
  }

  return {
    route,
    courses: decoratedCourses.map(({ _index, ...rest }) => rest),
    nextRecommendation,
  };
}
