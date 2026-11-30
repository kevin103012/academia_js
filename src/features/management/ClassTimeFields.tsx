import { parseClassTime, weekdayOptions } from '../../utils/attendance'
import '../../styles/attendance.css'

/** Días, horas y aula del curso. Solo está en el formulario de administración y coordinación. */
export function ClassTimeFields({ summary }: { summary?: string }) {
  const current = parseClassTime(summary ?? 'Mar y Jue · 09:00 - 11:15')

  return (
    <>
      <fieldset className="att-weekdays">
        <legend>Días de clase</legend>
        {weekdayOptions.map((day) => (
          <label key={day.value} title={day.full}>
            <input type="checkbox" name="weekday" value={day.value} defaultChecked={current.weekdays.includes(day.value)} />
            <span>{day.short}</span>
          </label>
        ))}
      </fieldset>
      <div className="p-form-grid-3">
        <label>
          Hora de entrada
          <input type="time" name="classStart" defaultValue={current.start} required />
        </label>
        <label>
          Hora de salida
          <input type="time" name="classEnd" defaultValue={current.end} required />
        </label>
        <label>
          Aula o laboratorio
          <input name="classRoom" maxLength={60} defaultValue={current.room} />
        </label>
      </div>
    </>
  )
}
