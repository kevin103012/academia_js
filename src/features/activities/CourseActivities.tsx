import { ArrowLeft, BookOpen, CalendarDays, ChevronRight, ClipboardList, Download, FileText, Pencil, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { env } from '../../config/env'
import type { DemoUser } from '../../types/auth'
import type { Activity, Commit, Course, Workspace } from '../../types/workspace'
import { teachesCourse } from '../../utils/campusAccess'
import { formatSize, isSafeAttachment } from '../../utils/attachments'
import { dateKey, formatDate } from '../../utils/date'
import { createId } from '../../utils/id'
import { courseRoster } from '../../utils/roster'
import { ActivityForm, type ActivityDraft } from './ActivityForm'
import { activityDeadline, isGuideDocument } from './activityDetails'
import { StudentDelivery, submissionStatus } from './StudentDelivery'
import { SubmissionRoster } from './SubmissionRoster'
import { coordinationCourseRoster } from '../learning/courseDetailAccess'

interface CourseActivitiesProps {
  user: DemoUser
  course: Course
  workspace: Workspace
  commit: Commit
  onBack: () => void
}

export function CourseActivities({ user, course, workspace, commit, onBack }: CourseActivitiesProps) {
  const [activeId, setActiveId] = useState<string>()
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const student = user.role === 'student'
  const coordinator = user.role === 'coordinator'
  // Administración y coordinación gestionan cursos y actividades; docente los propios y califica.
  const canManage = user.role === 'admin' || user.role === 'coordinator' || teachesCourse(user, course)
  const canGrade = user.role === 'admin' || teachesCourse(user, course)
  const activities = workspace.activities
    .filter((activity) => activity.courseId === course.id)
    .sort((a, b) => a.due.localeCompare(b.due))
  const active = activities.find((activity) => activity.id === activeId)
  const guide = isSafeAttachment(active?.guide) && isGuideDocument(active.guide.name, active.guide.mime) ? active.guide : undefined
  const roster = coordinator ? coordinationCourseRoster(workspace, course.id, env.useMocks) : courseRoster(workspace, course)

  function select(id?: string) {
    setActiveId(id)
    setAdding(false)
    setEditing(false)
  }

  function createActivity(draft: ActivityDraft) {
    if (!canManage) return
    const activity: Activity = { ...draft, id: createId(), courseId: course.id }
    commit(`Publicó la actividad «${draft.title}»`, (current) => ({
      ...current,
      activities: [...current.activities, activity],
    }))
    select(activity.id)
  }

  function editActivity(activity: Activity, draft: ActivityDraft) {
    if (!canManage) return
    commit(`Editó la actividad «${draft.title}» de «${course.name}»`, (current) => ({
      ...current,
      activities: current.activities.map((item) => (item.id === activity.id ? { ...item, ...draft } : item)),
    }))
    setEditing(false)
  }

  return (
    <section className={coordinator ? 'act-coordination act-course' : undefined} aria-labelledby="course-activities-title">
      <header className="p-section-heading">
        <div>
          <h1 id="course-activities-title">{course.name}</h1>
          <p>
            {coordinator ? <><code className="act-code">{course.id}</code> · </> : `${course.group} · `}{course.teacher}
          </p>
        </div>
        <div className="p-heading-actions">
          <button type="button" className="p-button p-button-short" onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" /> Volver a cursos
          </button>
          {canManage && (
            <button
              type="button"
              className="p-button p-button-primary"
              onClick={() => {
                setAdding(!adding)
                setActiveId(undefined)
                setEditing(false)
              }}
            >
              <span>{adding ? 'Cancelar' : 'Nueva actividad'}</span>
              {adding ? <X size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            </button>
          )}
        </div>
      </header>

      <div className="p-activity-layout">
        <div className="p-card p-list">
          {activities.map((activity) => {
            const own = workspace.submissions.find(
              (item) => item.activityId === activity.id && item.studentId === user.id,
            )
            const delivered = roster.filter((person) =>
              workspace.submissions.some((item) => item.activityId === activity.id && item.studentId === person.id),
            ).length
            return (
              <button
                type="button"
                key={activity.id}
                className="p-list-action"
                aria-pressed={activity.id === activeId}
                onClick={() => select(activity.id)}
              >
                <span className={`p-kind-icon p-${course.color}`}>
                  <ClipboardList size={20} />
                </span>
                <span className="p-list-copy">
                  <strong>{activity.title}</strong>
                  <small>Entrega: {formatDate(activity.due)}{activity.closesOn && ` · Cierre: ${formatDate(activity.closesOn)}`}</small>
                </span>
                <span className={`p-badge${student && own?.score !== undefined ? ' tone-soft-accent' : ''}`}>
                  {student ? submissionStatus(activity, own) : `Entregas: ${delivered} de ${roster.length}`}
                </span>
                {coordinator && <span className="act-arrow"><ChevronRight size={16} aria-hidden="true" /></span>}
              </button>
            )
          })}
          {!activities.length && (
            <div className="p-empty">
              <ClipboardList size={26} />
              <p>Este curso aún no tiene actividades.</p>
            </div>
          )}
        </div>

        {adding && canManage && (
          <article className="p-card p-activity-detail" aria-label="Nueva actividad">
            <ActivityForm
              heading="Publicar actividad"
              submitLabel="Publicar actividad"
              extended={env.useMocks}
              onSave={createActivity}
              onCancel={() => setAdding(false)}
            />
          </article>
        )}

        {active && !adding && (
          <article className="p-card p-activity-detail" aria-label="Detalle de actividad" key={active.id}>
            {editing && canManage ? (
              <ActivityForm
                heading="Editar actividad"
                submitLabel="Guardar cambios"
                initial={active}
                extended={env.useMocks}
                onSave={(draft) => editActivity(active, draft)}
                onCancel={() => setEditing(false)}
              />
            ) : (
              <>
                <div className="p-card-head">
                  <h2>{active.title}</h2>
                  <button type="button" aria-label="Cerrar detalle" className="p-icon-button" onClick={() => select()}>
                    <X size={19} />
                  </button>
                </div>
                <div className="act-deadlines">
                  <p className="p-meta"><CalendarDays size={15} aria-hidden="true" /> Entrega: {formatDate(active.due, { day: 'numeric', month: 'long' })}</p>
                  {active.closesOn && <p className="p-meta">Finalización: {formatDate(active.closesOn, { day: 'numeric', month: 'long' })}</p>}
                  {activityDeadline(active, dateKey()) === 'closed' && <span className="p-badge">Actividad cerrada</span>}
                </div>
                <p className="p-long-text">{active.instructions}</p>
                {guide && <div className="act-guide-download">
                  <FileText size={20} aria-hidden="true" />
                  <div><strong>Documento guía</strong><small>{guide.name} · {formatSize(guide.size)}</small></div>
                  <a className="p-button p-button-short" href={guide.dataUrl} download={guide.name}><Download size={15} aria-hidden="true" /> Descargar guía</a>
                </div>}
                {canManage && (
                  <button type="button" className="p-button p-button-short p-activity-edit" onClick={() => setEditing(true)}>
                    {coordinator && <Pencil size={15} aria-hidden="true" />} Editar actividad
                  </button>
                )}
                {student ? (
                  <StudentDelivery user={user} activity={active} workspace={workspace} commit={commit} />
                ) : (
                  <SubmissionRoster
                    activity={active}
                    roster={roster}
                    workspace={workspace}
                    commit={commit}
                    canGrade={canGrade}
                    showStudentCode={coordinator}
                  />
                )}
              </>
            )}
          </article>
        )}

        {!active && !adding && activities.length > 0 && (
          <div className="p-card p-empty p-activity-placeholder">
            <BookOpen size={30} />
            <p>Selecciona una actividad para ver los detalles.</p>
          </div>
        )}
      </div>
    </section>
  )
}
