import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Printer } from 'lucide-react'
import { env } from '../../config/env'
import type { Workspace } from '../../types/workspace'
import { attendanceRate, courseAnalytics, loadEnrollmentTotals, type EnrollmentTotal } from './analytics'
import { buildCoordinationReport, selectReportSections, type CoordinationReportSection, type EnrollmentStatus, type ReportSectionId } from './coordinationReportData'
import { countAxis } from './coordinationStats'
import { exportReport, type ReportFormat } from './ReportsView'
import '../../styles/coordination-reports.css'

type ExportFormat = ReportFormat | 'pdf'
type PlotRow = { id: string; label: string; value: number; secondary?: number; detail: string }
const number = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 })
const display = (value: string | number) => typeof value === 'number' ? number.format(value) : value
const signed = (value: number) => `${value > 0 ? '+' : ''}${display(value)}`
const asPercent = (value: number, max: number) => 100 * value / max
const attendanceLabels = ['Presentes', 'Tardanzas', 'Ausencias', 'Justificadas']
const chartLimit = 8

function ReportTable({ section, print = false }: { section: CoordinationReportSection; print?: boolean }) {
  if (!section.rows.length) return <p className="cr-empty">{section.id === 'audit' ? 'No hay actividad registrada.' : 'No hay datos para este reporte.'}</p>
  return <div className="cr-table-wrap" role={print ? undefined : 'region'} aria-label={print ? undefined : `Tabla: ${section.title}`} tabIndex={print ? undefined : 0}>
    <table className="cr-table" aria-label={section.title}>
      <thead><tr>{section.head.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
      <tbody>{section.rows.map((row, index) => <tr key={index}>
        {row.map((value, column) => column === 0
          ? <th scope="row" key={column}>{display(value)}</th>
          : <td key={column}>{display(value)}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

function ReportBars({ rows, ticks, unit = '', reference }: { rows: PlotRow[]; ticks: number[]; unit?: string; reference?: number | null }) {
  if (!rows.length) return <p className="cr-empty">Todavía no hay registros para graficar.</p>
  const max = ticks[ticks.length - 1]
  return <figure className="cr-bars">
    <div className="cr-plot-row cr-plot-axis" aria-hidden="true"><span>
      {ticks.map((tick) => <span key={tick} style={{ insetInlineStart: `${asPercent(tick, max)}%` }}>{display(tick)}{unit}</span>)}
    </span></div>
    <ul>{rows.slice(0, chartLimit).map((row) => <li className="cr-plot-row" key={row.id}>
      <span className="cr-course-label">{row.label} <code>{row.id}</code></span>
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
        {ticks.map((tick) => <line key={tick} className="cr-gridline" x1={asPercent(tick, max)} x2={asPercent(tick, max)} y1="0" y2="32" />)}
        <rect className="cr-series-0" y="7" width={asPercent(row.value, max)} height="18" />
        {!!row.secondary && <rect className="cr-series-1" x={asPercent(row.value, max)} y="7" width={asPercent(row.secondary, max)} height="18" />}
        {reference != null && <line className="cr-reference" x1={asPercent(reference, max)} x2={asPercent(reference, max)} y1="0" y2="32" />}
      </svg>
      <strong>{row.detail}</strong>
    </li>)}</ul>
    {rows.length > chartLimit && <figcaption>Se muestran {chartLimit} de {display(rows.length)} cursos con registros. La tabla incluye todos.</figcaption>}
  </figure>
}

function AttendanceRing({ counts }: { counts: number[] }) {
  const total = counts.reduce((sum, count) => sum + count, 0)
  if (!total) return null
  let offset = 0
  const slices = counts.map((count) => {
    const size = asPercent(count, total)
    const slice = { size, offset }
    offset += size
    return slice
  })
  return <figure className="cr-ring">
    <figcaption>Distribución de registros</figcaption>
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle className="cr-ring-track" cx="60" cy="60" r="45" />
      {slices.map(({ size, offset: start }, index) => size > 0 && <circle key={index} className={`cr-series-${index}`} cx="60" cy="60" r="45"
        pathLength="100" strokeDasharray={`${size} ${100 - size}`} strokeDashoffset={-start} transform="rotate(-90 60 60)" />)}
      <text x="60" y="57" textAnchor="middle" dominantBaseline="middle">{display(total)}</text>
      <text className="cr-ring-caption" x="60" y="74" textAnchor="middle">registros</text>
    </svg>
    <ul className="cr-legend">{counts.map((count, index) => <li key={attendanceLabels[index]}>
      <span className={`cr-series-${index}`} aria-hidden="true" /><span>{attendanceLabels[index]}</span><strong>{display(count)}</strong>
    </li>)}</ul>
  </figure>
}

export function CoordinationReports({ workspace }: { workspace: Workspace }) {
  const [enrollment, setEnrollment] = useState<{ workspace: Workspace; totals: Record<string, EnrollmentTotal>; status: EnrollmentStatus }>()
  const [exportOpen, setExportOpen] = useState(false)
  const [format, setFormat] = useState<ExportFormat>('csv')
  const [selected, setSelected] = useState<ReportSectionId[]>(['summary', 'performance', 'attendance', 'deliveries'])

  useEffect(() => {
    let active = true
    loadEnrollmentTotals(workspace).then((totals) => {
      if (active) setEnrollment({ workspace, totals, status: 'ready' })
    }).catch(() => { if (active) setEnrollment({ workspace, totals: {}, status: 'error' }) })
    return () => { active = false }
  }, [workspace])

  const currentEnrollment = enrollment?.workspace === workspace ? enrollment : undefined
  const enrollmentStatus = currentEnrollment?.status ?? 'loading'
  const report = useMemo(() => buildCoordinationReport(workspace, courseAnalytics(workspace, currentEnrollment?.totals ?? {}), enrollmentStatus, attendanceRate),
    [workspace, currentEnrollment, enrollmentStatus])
  const exportSections = selectReportSections(report.sections, selected)
  const waitsForEnrollment = enrollmentStatus === 'loading' && exportSections.some(({ id }) => id === 'summary' || id === 'performance')
  const courseBar = (course: { id: string; name: string }, value: number, detail: string, secondary?: number) => ({
    id: course.id, label: course.name, value, detail, secondary,
  })
  const gradeRows = report.courses.flatMap(({ course, average, difference }) => average === null ? [] : [
    courseBar(course, average, `${display(average)} / 20 · ${signed(difference ?? 0)} pts`),
  ])
  const attendanceRows = report.courses.flatMap(({ course, attendance }) => attendance === null ? [] : [courseBar(course, attendance, `${display(attendance)} %`)],
  )
  const deliveries = report.courses.filter(({ scoreCount, pending }) => scoreCount || pending)
  const deliveryRows = deliveries.map(({ course, scoreCount, pending }) =>
    courseBar(course, scoreCount, `${display(scoreCount)} con nota · ${display(pending)} pendientes`, pending))

  return <section className="cr-report" aria-labelledby="cr-heading">
    <header className="p-section-heading">
      <div><h1 id="cr-heading">Reportes</h1><p>Consulta los indicadores del campus y selecciona qué información exportar.</p></div>
      <button type="button" className="p-button p-button-primary cr-export-button" aria-controls="cr-export" aria-expanded={exportOpen} onClick={() => setExportOpen(!exportOpen)}>
        <Download size={17} aria-hidden="true" /> Exportar
      </button>
    </header>

    <form className="cr-export" id="cr-export" hidden={!exportOpen} onSubmit={(event) => {
      event.preventDefault()
      if (!exportSections.length || waitsForEnrollment) return
      if (format === 'pdf') window.print()
      else exportReport(format, exportSections)
    }}>
      <fieldset><legend>Secciones del archivo</legend>
        {report.sections.map((section) => <label className="p-checkbox-row" key={section.id}>
          <input type="checkbox" checked={selected.includes(section.id)} onChange={(event) => {
            const checked = event.target.checked
            setSelected((current) => checked ? [...current, section.id] : current.filter((id) => id !== section.id))
          }} /> {section.title}
        </label>)}
      </fieldset>
      <div className="cr-export-actions">
        <label className="p-report-filter">Formato
          <select value={format} onChange={(event) => setFormat(event.target.value as ExportFormat)}>
            <option value="csv">CSV · Hoja de cálculo</option><option value="json">JSON · Datos estructurados</option>
            <option value="html">HTML · Documento web</option><option value="pdf">PDF · Desde el navegador</option>
          </select>
        </label>
        <small>{format === 'pdf' ? 'Elige «Guardar como PDF» en el diálogo de impresión.' : 'El archivo incluye las tablas de las secciones marcadas.'}</small>
        <button type="submit" className="p-button p-button-primary cr-export-button" disabled={!exportSections.length || waitsForEnrollment}>
          {format === 'pdf' ? <><Printer size={16} aria-hidden="true" /> Imprimir / guardar PDF</> : <><Download size={16} aria-hidden="true" /> Descargar {format.toUpperCase()}</>}
        </button>
      </div>
    </form>

    <nav className="cr-index" aria-label="Secciones de Reportes">
      {report.sections.map(({ id, title }) => <a href={`#cr-${id}`} key={id}>{title}</a>)}
    </nav>
    {enrollmentStatus === 'error' && <p className="p-warning" role="status">No se pudieron consultar las matrículas. Las demás estadísticas siguen disponibles.</p>}

    {report.sections.map((section) => <section className="cr-section" id={`cr-${section.id}`} key={section.id} aria-labelledby={`cr-title-${section.id}`} tabIndex={-1}>
      <header className="cr-section-heading">
        <h2 id={`cr-title-${section.id}`}>{section.title}</h2>
        {exportOpen && <span className={`p-badge${selected.includes(section.id) ? ' tone-soft-accent' : ''}`}>
          {selected.includes(section.id) ? 'Se exporta' : 'No se exporta'}
        </span>}
      </header>
      {section.id === 'summary' ? <>
        <dl className="cr-metrics">{section.rows.map(([label, value]) => <div key={label}>
          <dt>{label}</dt><dd>{display(value)}</dd>
        </div>)}</dl>
        {!env.hasSupabase && <p className="p-meta">Entorno de prueba: las matrículas corresponden a este navegador.</p>}
      </> : <>
        {section.id === 'performance' && <>
          <p className="cr-note">Notas sobre 20. La línea punteada marca el promedio general; los puntos indican la diferencia respecto de ese promedio.</p>
          <ReportBars rows={gradeRows} ticks={[0, 5, 10, 15, 20]} reference={report.average} />
        </>}
        {section.id === 'attendance' && <div className="cr-attendance">
          <ReportBars rows={attendanceRows} ticks={[0, 25, 50, 75, 100]} unit="%" />
          <AttendanceRing counts={report.attendanceCounts} />
        </div>}
        {section.id === 'deliveries' && <>
          {!!deliveryRows.length && <ul className="cr-legend cr-legend-inline"><li><span className="cr-series-0" />Calificadas</li><li><span className="cr-series-1" />Pendientes</li></ul>}
          <ReportBars rows={deliveryRows} ticks={countAxis(Math.max(0, ...deliveries.map(({ scoreCount, pending }) => scoreCount + pending)))} />
        </>}
        {section.id === 'audit' && <p className="cr-note">Actividad reciente disponible para tu perfil.</p>}
        <ReportTable section={section} />
      </>}
    </section>)}

    {exportOpen && format === 'pdf' && createPortal(<main className="cr-print-output">
      <h1>Junior’s Sparks · Reporte académico</h1>
      {exportSections.map((section) => <section key={section.id}><h2>{section.title}</h2><ReportTable section={section} print /></section>)}
    </main>, document.body)}
  </section>
}
