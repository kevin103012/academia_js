import type { Attendance, Workspace } from '../../types/workspace'

type SummaryInput = Pick<Workspace, 'courses' | 'students' | 'courseRoster' | 'activities' | 'submissions' | 'attendance' | 'progress'>

export function countAxis(maximum: number) {
  const target = Math.max(1, maximum / 4)
  const magnitude = 10 ** Math.floor(Math.log10(target))
  const step = Math.ceil(([1, 2, 2.5, 5, 10].find((value) => value * magnitude >= target) ?? 10) * magnitude)
  const intervals = Math.max(1, Math.ceil(maximum / step))
  return Array.from({ length: intervals + 1 }, (_, index) => index * step)
}

export function buildCoordinationSummary(workspace: SummaryInput, demo: boolean, attendanceRate: (records: Attendance[]) => number | null) {
  const { courses, activities, submissions, attendance, students, courseRoster, progress } = workspace
  const demoStudentId = 'student'
  const names = new Map(students.map(({ id, name }) => [id, name]))
  const courseByActivity = new Map(activities.map(({ id, courseId }) => [id, courseId]))
  const statistics = new Map(courses.map(({ id }) => [id, { scores: [] as number[], pending: 0, attendance: [] as Attendance[] }]))
  for (const submission of submissions) {
    const stat = statistics.get(courseByActivity.get(submission.activityId) ?? '')
    if (!stat) continue
    const score = submission.score
    if (typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= 20) stat.scores.push(score)
    else stat.pending++
  }
  for (const record of attendance) {
    if (record.courseId) statistics.get(record.courseId)?.attendance.push(record)
  }

  const scoreBands = [0, 0, 0, 0]
  let scoreSum = 0
  let scoreCount = 0
  const categoryTotals: Partial<Record<Workspace['courses'][number]['category'], number>> = {}
  const rows = courses.map(({ id, name, category }) => {
    const stat = statistics.get(id)!
    const enrolled = courseRoster ? (courseRoster[id] ?? []) : demo && progress[id]?.enrolled ? [demoStudentId] : []
    const roster = [...new Set(enrolled)].sort((a, b) => a.localeCompare(b, 'es')).map((studentId) => ({
      id: studentId, name: names.get(studentId) ?? null,
    }))
    categoryTotals[category] = (categoryTotals[category] ?? 0) + roster.length
    let sum = 0
    for (const score of stat.scores) {
      scoreBands[score < 11 ? 0 : score < 14 ? 1 : score < 17 ? 2 : 3]++
      sum += score
    }
    scoreSum += sum
    scoreCount += stat.scores.length
    return {
      id, name, students: roster,
      average: stat.scores.length ? sum / stat.scores.length : null,
      graded: stat.scores.length, pending: stat.pending,
      attendance: attendanceRate(stat.attendance), attendanceCount: stat.attendance.length,
    }
  })
  const ranking = rows.filter((row) => row.students.length > 0).sort((a, b) =>
    b.students.length - a.students.length || a.id.localeCompare(b.id, 'es'))
  return {
    rows, ranking, categoryTotals, scoreBands, scoreCount,
    average: scoreCount ? scoreSum / scoreCount : null,
    enrollmentCount: ranking.reduce((total, row) => total + row.students.length, 0),
    studentCount: new Set(ranking.flatMap((row) => row.students.map((student) => student.id))).size,
    pendingCount: rows.reduce((total, row) => total + row.pending, 0),
  }
}
