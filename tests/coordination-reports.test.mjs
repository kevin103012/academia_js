import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildCoordinationReport, selectReportSections } from '../src/features/management/coordinationReportData.ts'
import { courseAttendanceRate } from '../src/utils/attendance.ts'

const stats = [
  { course: { id: 'C-1', name: 'Álgebra', group: 'Ciclo III', period: '2026-II' }, enrolled: 3, certified: 1, average: 12, scoreCount: 1, pending: 2, attendance: 50, attendanceCount: 2 },
  { course: { id: 'C-2', name: 'Redes' }, enrolled: 1, certified: 0, average: 18, scoreCount: 3, pending: 0, attendance: null, attendanceCount: 0 },
  { course: { id: 'C-3', name: 'Hardware' }, enrolled: 0, certified: 0, average: null, scoreCount: 0, pending: 0, attendance: null, attendanceCount: 0 },
]
const workspace = {
  attendance: [{ courseId: 'C-1', status: 'Presente' }, { courseId: 'C-1', status: 'Ausente' }, { courseId: 'other', status: 'Presente' }],
  audit: [{ id: 'a', date: '2026-12-04T15:15:00Z', actor: 'Demo', action: 'Actualizó un curso' }],
}
const getReport = (status = 'ready') => buildCoordinationReport(workspace, stats, status, courseAttendanceRate)

test('reports show the five requested sections and weighted course comparisons by code without legacy columns', () => {
  const report = getReport()
  assert.deepEqual(report.sections.map(({ id }) => id), ['summary', 'performance', 'attendance', 'deliveries', 'audit'])
  assert.equal(report.average, 16.5)
  assert.equal(report.attendance, 50)
  assert.deepEqual(report.sections[1].rows[0], ['C-1', 'Álgebra', 3, 1, 12, -4.5, 1])
  assert.deepEqual(report.sections[1].rows[2].slice(4), ['Sin datos', 'Sin datos', 0])
  assert.doesNotMatch(JSON.stringify(report.sections), /ciclo|bloque|semestre|periodo/i)
})

test('attendance and delivery charts have the same counts as the corresponding export rows', () => {
  const report = getReport()
  assert.deepEqual(report.attendanceCounts, [1, 0, 1, 0])
  assert.deepEqual(report.sections[2].rows[0], ['C-1', 'Álgebra', 50, 2, 1, 0, 1, 0])
  assert.deepEqual(report.sections[3].rows[0], ['C-1', 'Álgebra', 3, 1, 2])
  assert.deepEqual(report.sections[4].rows[0], ['2026-12-04T15:15:00Z', 'Demo', 'Actualizó un curso'])
})

test('unavailable enrollments are not presented as zero and exports select exactly the chosen sections', () => {
  const report = getReport('error')
  assert.equal(report.sections[0].rows[1][1], 'No disponible')
  assert.deepEqual(report.sections[1].rows[0].slice(2, 4), ['No disponible', 'No disponible'])
  const filtered = selectReportSections(report.sections, ['audit', 'attendance', 'audit'])
  assert.deepEqual(filtered.map(({ id }) => id), ['attendance', 'audit'])
  assert.deepEqual(filtered[0].rows, report.sections[2].rows)
  assert.deepEqual(selectReportSections(report.sections, []), [])
})
