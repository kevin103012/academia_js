import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { env } from '../../config/env'
import { courseCategories, type Workspace } from '../../types/workspace'
import { courseAttendanceRate } from '../../utils/attendance'
import { buildCoordinationSummary, countAxis } from './coordinationStats'
import '../../styles/coordination-summary.css'

const number = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 })
const format = (value: number) => number.format(value)
const quantity = (value: number, singular: string, plural: string) => `${format(value)} ${value === 1 ? singular : plural}`
const percent = (value: number, total: number) => total > 0 ? 100 * value / total : 0
const bands = ['0 a menos de 11', '11 a menos de 14', '14 a menos de 17', '17 a 20']
const gradeTicks = [0, 5, 10, 15, 20]
const attendanceTicks = [0, 25, 50, 75, 100]

function Panel({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return <section className="cs-panel">
    <header><h3>{title}</h3><p>{note}</p></header>
    {children}
  </section>
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="cs-empty">{children}</p>
}

type PlotRow = { id: string; label: string; value: number | null; secondary?: number; detail: string }

function Bars({ rows, ticks, unit = '', empty }: { rows: PlotRow[]; ticks: number[]; unit?: string; empty: string }) {
  const measured = rows.filter((row) => row.value !== null)
  if (!measured.length) return <Empty>{empty}</Empty>
  const total = ticks[ticks.length - 1]
  const omitted = rows.filter((row) => row.value === null)

  return <>
    <div className="cs-plot-row cs-plot-axis" aria-hidden="true">
      <span className="cs-x-ticks">{ticks.map((tick) => <span key={tick} style={{ insetInlineStart: `${percent(tick, total)}%` }}>{format(tick)}{unit}</span>)}</span>
    </div>
    <ul className="cs-bars">
      {measured.map((row) => {
        const width = percent(row.value ?? 0, total)
        const secondary = percent(row.secondary ?? 0, total)
        return <li className="cs-plot-row" key={row.id}>
          <span className="cs-bar-label">{row.label} <code>{row.id}</code></span>
          <svg className="cs-chart-svg" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
            {ticks.map((tick) => {
              const x = percent(tick, total)
              return <line key={tick} className="cs-chart-gridline" x1={x} x2={x} y1="0" y2="32" />
            })}
            {width > 0 && <rect className="cs-chart-bar" x="0" y="6" width={width} height="20" />}
            {secondary > 0 && <rect className="cs-chart-bar-secondary" x={width} y="6" width={secondary} height="20" />}
            {!width && !secondary && <line className="cs-chart-zero" x1="0" x2="0" y1="8" y2="24" />}
          </svg>
          <strong className="cs-bar-value">{row.detail}</strong>
        </li>
      })}
    </ul>
    {omitted.length > 0 && <details className="cs-chart-missing">
      <summary>{quantity(omitted.length, 'curso sin datos', 'cursos sin datos')}</summary>
      <ul>{omitted.map((row) => <li key={row.id}>{row.label} <code>{row.id}</code></li>)}</ul>
    </details>}
  </>
}

function Histogram({ counts }: { counts: number[] }) {
  const ticks = countAxis(Math.max(...counts))
  const maximum = ticks[ticks.length - 1]
  return <div className="cs-histogram">
    <div className="cs-histogram-axis" aria-hidden="true">
      {ticks.map((tick) => <span key={tick} style={{ insetBlockEnd: `${percent(tick, maximum)}%` }}>{tick}</span>)}
    </div>
    <svg className="cs-histogram-grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {ticks.map((tick) => <line key={tick} className="cs-chart-gridline" x1="0" x2="100"
        y1={100 - percent(tick, maximum)} y2={100 - percent(tick, maximum)} />)}
    </svg>
    <ul className="cs-histogram-bins">
      {bands.map((label, index) => <li key={label}>
        <div className="cs-bin-plot">
          <div className="cs-bin-value" style={{ insetBlockEnd: `${percent(counts[index], maximum)}%` }}>
            <strong>{format(counts[index])}</strong>
          </div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <rect className="cs-chart-bar" x="18" y={100 - percent(counts[index], maximum)} width="64" height={percent(counts[index], maximum)} />
          </svg>
        </div>
        <span>{label}</span>
      </li>)}
    </ul>
  </div>
}

export function CoordinationSummary({ workspace }: { workspace: Workspace }) {
  const summary = useMemo(() => buildCoordinationSummary(workspace, env.useMocks, courseAttendanceRate), [workspace])
  const [selected, setSelected] = useState('')
  const { rows, ranking, scoreBands, categoryTotals, enrollmentCount } = summary
  const course = rows.find((row) => row.id === selected) ?? ranking[0] ?? rows[0]
  const deliveryTicks = countAxis(Math.max(0, ...rows.map(({ graded, pending }) => graded + pending)))
  let offset = 0
  const categories = courseCategories.map((category, index) => {
    const count = categoryTotals[category.id] ?? 0
    const size = percent(count, enrollmentCount)
    const result = { ...category, index, count, size, offset }
    offset += size
    return result
  }).filter(({ count }) => count > 0)

  return <section className="cs-summary" aria-labelledby="cs-heading">
    <header className="p-section-heading">
      <div><h2 id="cs-heading">Estadísticas académicas</h2><p>Rendimiento, matrículas y seguimiento de cursos.</p></div>
      <a className="p-button p-button-short tone-soft-accent cs-chart-jump" href="#coordination-charts">
        Ver gráficos <ArrowDown size={15} aria-hidden="true" />
      </a>
    </header>

    <div className="cs-grid" id="coordination-charts" tabIndex={-1} role="group" aria-label="Gráficos académicos">
      <Panel title="Promedio de notas por curso" note={<>Promedio general <strong>{summary.average === null ? 'Sin datos' : `${format(summary.average)} / 20`}</strong> · {quantity(summary.scoreCount, 'nota registrada', 'notas registradas')}</>}>
        <Bars ticks={gradeTicks} empty="Todavía no hay notas registradas." rows={rows.map((row) => ({
          id: row.id, label: row.name, value: row.average,
          detail: row.average === null ? 'Sin datos' : `${format(row.average)} / 20 · ${quantity(row.graded, 'nota', 'notas')}`,
        }))} />
      </Panel>
      <Panel title="Distribución de notas" note="Cantidad de notas registradas por rango.">
        {summary.scoreCount ? <Histogram counts={scoreBands} /> : <Empty>Todavía no hay notas registradas.</Empty>}
      </Panel>
      <Panel title="Cursos con más matrículas" note="Estudiantes con matrícula activa, de mayor a menor.">
        <Bars ticks={countAxis(ranking[0]?.students.length ?? 0)} empty="Todavía no hay matrículas activas." rows={ranking.map((row) => ({
          id: row.id, label: row.name, value: row.students.length, detail: format(row.students.length),
        }))} />
      </Panel>
      <Panel title="Matrículas por categoría" note={`${quantity(summary.studentCount, 'estudiante', 'estudiantes')} con matrícula activa en ${quantity(ranking.length, 'curso', 'cursos')}.`}>
        {categories.length > 0 ? <div className="cs-donut-layout">
          <svg className="cs-donut" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="45" className="cs-donut-track" />
            {categories.map(({ id, index, size, offset }) => <circle key={id} cx="60" cy="60" r="45" pathLength="100"
              className={`cs-donut-segment cs-color-${index}`} transform="rotate(-90 60 60)"
              strokeDasharray={`${size} ${100 - size}`} strokeDashoffset={-offset} />)}
            <text x="60" y="56" dominantBaseline="middle" textAnchor="middle">{format(enrollmentCount)}</text>
            <text className="cs-donut-caption" x="60" y="73" dominantBaseline="middle" textAnchor="middle">matrículas</text>
          </svg>
          <ul className="cs-legend">{categories.map(({ id, index, shortLabel, count, size }) => <li key={id}>
            <i className={`cs-color-${index}`} aria-hidden="true" /> <span>{shortLabel}</span><strong>{format(count)} · {format(size)} %</strong>
          </li>)}</ul>
        </div> : <Empty>Todavía no hay matrículas activas.</Empty>}
      </Panel>
      <Panel title="Asistencia por curso" note="Porcentaje y cantidad de registros de asistencia.">
        <Bars ticks={attendanceTicks} unit="%" empty="Todavía no se registró asistencia." rows={rows.map((row) => ({
          id: row.id, label: row.name, value: row.attendance,
          detail: row.attendance === null ? 'Sin datos' : `${format(row.attendance)} % · ${format(row.attendanceCount)} ${row.attendanceCount === 1 ? 'registro' : 'registros'}`,
        }))} />
      </Panel>
      <Panel title="Estado de las entregas" note="Entregas calificadas y pendientes en cada curso.">
        {!summary.scoreCount && !summary.pendingCount ? <Empty>Todavía no hay entregas.</Empty> : <>
          <p className="cs-stack-key"><span>Calificadas</span><span>Pendientes</span></p>
          <Bars ticks={deliveryTicks} empty="Todavía no hay entregas." rows={rows.filter(({ graded, pending }) => graded || pending).map((row) => ({
            id: row.id, label: row.name, value: row.graded, secondary: row.pending,
            detail: `${quantity(row.graded, 'calificada', 'calificadas')} · ${quantity(row.pending, 'pendiente', 'pendientes')}`,
          }))} />
        </>}
      </Panel>
    </div>

    <Panel title="Estudiantes inscritos por curso" note="El padrón usa el código del curso y el ID de cada estudiante. El nombre se muestra cuando está disponible.">
      {course ? <>
        <label className="cs-course-picker">Curso
          <select value={course.id} onChange={(event) => setSelected(event.target.value)}>
            {rows.map((row) => <option key={row.id} value={row.id}>{row.name} ({row.id})</option>)}
          </select>
        </label>
        {course.students.length ? <table className="cs-roster">
          <caption>{format(course.students.length)} {course.students.length === 1 ? 'matrícula activa' : 'matrículas activas'} · <code>{course.id}</code></caption>
          <thead><tr><th scope="col">Código / ID del estudiante</th><th scope="col">Estudiante</th></tr></thead>
          <tbody>{course.students.map((student) => <tr key={student.id}>
            <th scope="row"><code>{student.id}</code></th><td>{student.name ?? 'Nombre no disponible'}</td>
          </tr>)}</tbody>
        </table> : <Empty>Este curso no tiene matrículas activas.</Empty>}
      </> : <Empty>No hay cursos disponibles.</Empty>}
    </Panel>
  </section>
}
