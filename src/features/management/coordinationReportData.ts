import type { Attendance, Workspace } from '../../types/workspace'
import type { courseAnalytics } from './analytics'
import type { ReportBlock } from './ReportsView'

export type EnrollmentStatus = 'loading' | 'ready' | 'error'
export type ReportSectionId = 'summary' | 'performance' | 'attendance' | 'deliveries' | 'audit'
export type CoordinationReportSection = ReportBlock & { id: ReportSectionId }
export const attendanceBreakdown = ['Presente', 'Tardanza', 'Ausente', 'Justificada'] as const

const round = (value: number) => Math.round(value * 10) / 10 || 0
const cell = (value: number | null) => value ?? 'Sin datos'

export function buildCoordinationReport(
  workspace: Pick<Workspace, 'attendance' | 'audit'>,
  stats: ReturnType<typeof courseAnalytics>,
  enrollmentStatus: EnrollmentStatus,
  calculateAttendance: (records: Attendance[]) => number | null,
) {
  const courseCounts = new Map(stats.map(({ course }) => [course.id, [0, 0, 0, 0]]))
  const attendanceCounts = [0, 0, 0, 0]
  const records = workspace.attendance.filter((record) => {
    const counts = record.courseId ? courseCounts.get(record.courseId) : undefined
    if (!counts) return false
    const index = attendanceBreakdown.indexOf(record.status)
    if (index !== -1) {
      counts[index]++
      attendanceCounts[index]++
    }
    return true
  })
  const graded = stats.reduce((sum, row) => sum + row.scoreCount, 0)
  const pending = stats.reduce((sum, row) => sum + row.pending, 0)
  const rawAverage = graded ? stats.reduce((sum, row) => sum + (row.average ?? 0) * row.scoreCount, 0) / graded : null
  const average = rawAverage === null ? null : round(rawAverage)
  const attendance = calculateAttendance(records)
  const enrollmentCell = (value: number) => enrollmentStatus === 'ready' ? value
    : enrollmentStatus === 'loading' ? 'Cargando…' : 'No disponible'

  const courses = stats.map((row) => ({
    ...row,
    average: row.average === null ? null : round(row.average),
    difference: row.average === null || rawAverage === null ? null : round(row.average - rawAverage),
  }))
  const sections: CoordinationReportSection[] = [
    { id: 'summary', title: 'Resumen académico', head: ['Indicador', 'Valor'], rows: [
      ['Cursos', courses.length],
      ['Matrículas activas', enrollmentCell(courses.reduce((sum, row) => sum + row.enrolled, 0))],
      ['Promedio general (sobre 20)', cell(average)],
      ['Asistencia registrada (%)', cell(attendance)],
      ['Entregas pendientes', pending],
    ] },
    { id: 'performance', title: 'Rendimiento por curso', head: ['Código', 'Curso', 'Matrículas activas', 'Certificados', 'Promedio sobre 20', 'Diferencia con el promedio', 'Notas registradas'],
      rows: courses.map((row) => [row.course.id, row.course.name, enrollmentCell(row.enrolled), enrollmentCell(row.certified), cell(row.average), cell(row.difference), row.scoreCount]) },
    { id: 'attendance', title: 'Asistencia por curso', head: ['Código', 'Curso', 'Asistencia (%)', 'Registros', 'Presentes', 'Tardanzas', 'Ausencias', 'Justificadas'],
      rows: courses.map((row) => [row.course.id, row.course.name, cell(row.attendance), row.attendanceCount, ...(courseCounts.get(row.course.id) ?? [])]) },
    { id: 'deliveries', title: 'Entregas por curso', head: ['Código', 'Curso', 'Entregas', 'Calificadas', 'Pendientes'],
      rows: courses.map((row) => [row.course.id, row.course.name, row.scoreCount + row.pending, row.scoreCount, row.pending]) },
    { id: 'audit', title: 'Historial de actividad', head: ['Fecha', 'Cuenta', 'Acción'],
      rows: workspace.audit.map((row) => [row.date, row.actor, row.action]) },
  ]
  return { sections, courses, average, attendance, attendanceCounts }
}

export function selectReportSections(sections: CoordinationReportSection[], selected: readonly ReportSectionId[]) {
  const ids = new Set(selected)
  return sections.filter((section) => ids.has(section.id))
}
