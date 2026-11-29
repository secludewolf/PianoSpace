import test from 'node:test';
import assert from 'node:assert/strict';
import { computeRouteView, shouldShowRouteBar } from '../web/assets/learn-routes.js';

function makeCourse(courseId, track, units) {
  const totalLessons = units.reduce((sum, u) => sum + u.totalLessons, 0);
  const completedLessons = units.reduce((sum, u) => sum + u.completedLessons, 0);
  return {
    courseId,
    title: courseId,
    track,
    totalLessons,
    completedLessons,
    units: units.map(u => ({
      unitId: u.unitId,
      title: u.title || u.unitId,
      level: u.level || 'Lv.1',
      totalLessons: u.totalLessons,
      completedLessons: u.completedLessons,
      completed: u.completedLessons >= u.totalLessons,
      firstLessonId: `${u.unitId}-L01`,
      nextLessonId: `${u.unitId}-L01`,
    })),
  };
}

test('shouldShowRouteBar activates for tracked skill-tree courses or multi-course installs', () => {
  assert.equal(shouldShowRouteBar([makeCourse('test-basic', null, [{ unitId: 'U1', totalLessons: 1, completedLessons: 0 }])]), false);
  assert.equal(shouldShowRouteBar([makeCourse('piano-starter', 'starter', [{ unitId: 'U00', totalLessons: 1, completedLessons: 0 }])]), true);
  assert.equal(shouldShowRouteBar([
    makeCourse('a', null, []),
    makeCourse('b', null, []),
  ]), true);
});

test('all-round route skips Lv.1 when satisfied by completed starter and recommends Lv.2', () => {
  const courses = [
    makeCourse('piano-starter', 'starter', [{ unitId: 'U00', level: 'Lv.0', totalLessons: 2, completedLessons: 2 }]),
    makeCourse('piano-foundations', 'foundations', [
      { unitId: 'F01', level: 'Lv.1', totalLessons: 4, completedLessons: 0 },
      { unitId: 'F02', level: 'Lv.2', totalLessons: 4, completedLessons: 0 },
    ]),
    makeCourse('piano-play-chords', 'play-chords', [
      { unitId: 'PC01', level: 'Lv.2', totalLessons: 4, completedLessons: 0 },
    ]),
  ];
  const satisfied = {
    'piano-foundations:F01': { courseId: 'piano-starter', title: '启蒙包' },
    'piano-reading:R01': { courseId: 'piano-starter', title: '启蒙包' },
    'piano-rhythm:B01': { courseId: 'piano-starter', title: '启蒙包' },
    'piano-technique:T01': { courseId: 'piano-starter', title: '启蒙包' },
    'piano-integration:I01': { courseId: 'piano-starter', title: '启蒙包' },
    'piano-play-melody:PM01': { courseId: 'piano-starter', title: '启蒙包' },
  };
  const view = computeRouteView('all-round', courses, satisfied);
  assert.equal(view.nextRecommendation.kind, 'unit');
  assert.equal(view.nextRecommendation.ref, 'piano-foundations:F02');
  assert.equal(view.nextRecommendation.skippedByStarter, true);
  assert.equal(view.courses[1].unitStates[0].satisfied, true);
});

test('pop-chords and classical-solo routes mark opposite play tracks as elective and reorder them last', () => {
  const courses = [
    makeCourse('piano-play-melody', 'play-melody', [{ unitId: 'PM01', level: 'Lv.1', totalLessons: 4, completedLessons: 0 }]),
    makeCourse('piano-play-chords', 'play-chords', [{ unitId: 'PC01', level: 'Lv.2', totalLessons: 4, completedLessons: 0 }]),
  ];

  const popView = computeRouteView('pop-chords', courses, {});
  assert.deepEqual(popView.courses.map(c => c.course.courseId), ['piano-play-chords', 'piano-play-melody']);
  assert.equal(popView.courses[0].elective, false);
  assert.equal(popView.courses[1].elective, true);
  assert.equal(popView.nextRecommendation.ref, 'piano-play-chords:PC01');

  const classicalView = computeRouteView('classical-solo', courses, {});
  assert.deepEqual(classicalView.courses.map(c => c.course.courseId), ['piano-play-melody', 'piano-play-chords']);
  assert.equal(classicalView.courses[0].elective, false);
  assert.equal(classicalView.courses[1].elective, true);
  assert.equal(classicalView.nextRecommendation.ref, 'piano-play-melody:PM01');

  const freeView = computeRouteView('free', courses, {});
  assert.equal(freeView.nextRecommendation, null);
  assert.equal(freeView.courses.every(c => !c.elective), true);
});
