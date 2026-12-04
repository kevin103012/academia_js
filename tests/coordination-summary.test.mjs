import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCoordinationSummary as build, countAxis } from '../src/features/management/coordinationStats.ts'
import { courseAttendanceRate } from '../src/utils/attendance.ts'

const buildCoordinationSummary = (workspace, demo = false) => build(workspace, demo, courseAttendanceRate)

const workspace = {
  courses: [
    { id: 'CS-02', name: 'Sistemas', category: 'hardware', group: 'A', period: 'old' },
    { id: 'CS-01', name: 'Álgebra', category: 'matematica', group: 'B', period: 'new' },
  ],
  students: [{ id: 'S-9', name: 'Ana', group: 'A' }, { id: 'S-1', name: 'Ana', group: 'A' }],
  courseRoster: { 'CS-02': ['S-1', 'S-1', 'missing-profile'], 'CS-01': ['S-9'] },
  activities: [{ id: 'a', courseId: 'CS-02' }, { id: 'b', courseId: 'CS-01' }],
  submissions: [
    { activityId: 'a', score: 0 }, { activityId: 'a', score: 20 },
    { activityId: 'b', score: 20 }, { activityId: 'b' }, { activityId: 'unknown', score: 20 },
  ],
  attendance: [{ courseId: 'CS-01', status: 'Presente' }, { courseId: 'CS-01', status: 'Ausente' }],
  progress: { 'CS-02': { enrolled: true } },
}

test('count plots have a zero baseline and legible whole-number ticks that cover the data', () => {
  assert.deepEqual(countAxis(0), [0, 1])
  assert.deepEqual(countAxis(3), [0, 1, 2, 3])
  assert.deepEqual(countAxis(13), [0, 5, 10, 15])
  assert.deepEqual(countAxis(84), [0, 25, 50, 75, 100])
})

test('enrollments match exact course and student IDs, not names, blocks or periods', () => {
  const result = buildCoordinationSummary(workspace)
  assert.deepEqual(result.ranking.map(({ id, students }) => [id, students]), [
    ['CS-02', [{ id: 'missing-profile', name: null }, { id: 'S-1', name: 'Ana' }]],
    ['CS-01', [{ id: 'S-9', name: 'Ana' }]],
  ])
  assert.equal(result.enrollmentCount, 3)
  assert.equal(result.studentCount, 3)
  assert.deepEqual(result.categoryTotals, { hardware: 2, matematica: 1 })
})

test('charts show a weighted average, genuine zero scores, pending work and missing attendance', () => {
  const result = buildCoordinationSummary(workspace, false, (rows) => rows.length ? 50 : null)
  assert.equal(result.average, 40 / 3)
  assert.deepEqual(result.scoreBands, [1, 0, 0, 2])
  assert.deepEqual(result.rows.map(({ id, average, graded, pending, attendance }) =>
    [id, average, graded, pending, attendance]), [['CS-02', 10, 2, 0, null], ['CS-01', 20, 1, 1, 50]])
  assert.equal(buildCoordinationSummary({ ...workspace, submissions: [] }).average, null)
})

test('demo fallback only counts the explicit enrollment of the demo account', () => {
  const input = { ...workspace, courseRoster: undefined, students: [{ id: 'student', name: 'Demo', group: 'B' }, ...workspace.students] }
  assert.deepEqual(buildCoordinationSummary(input, true).ranking.map(({ id, students }) => [id, students]),
    [['CS-02', [{ id: 'student', name: 'Demo' }]]])
  assert.equal(buildCoordinationSummary(input).enrollmentCount, 0)
  assert.equal(buildCoordinationSummary({ ...input, courseRoster: {} }, true).enrollmentCount, 0)
})
