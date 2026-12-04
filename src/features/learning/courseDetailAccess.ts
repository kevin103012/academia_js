import type { DemoRole } from '../../types/auth'
import type { Workspace } from '../../types/workspace'

export function courseDetailCapabilities(role: DemoRole | undefined, teaches: boolean, demo: boolean) {
  const teachingStaff = role === 'admin' || (role === 'teacher' && teaches)
  const coordinator = role === 'coordinator'
  return {
    evaluation: teachingStaff || coordinator,
    lessons: teachingStaff || (coordinator && demo),
    attendance: teachingStaff || (coordinator && demo),
  }
}

export function coordinationCourseRoster(workspace: Pick<Workspace, 'students' | 'courseRoster' | 'progress'>, courseId: string, demo: boolean) {
  const ids = new Set(workspace.courseRoster
    ? (workspace.courseRoster[courseId] ?? [])
    : demo && workspace.progress[courseId]?.enrolled ? ['student'] : [])
  return workspace.students.filter((student) => ids.has(student.id))
}
