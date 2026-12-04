import type { FormEvent } from 'react'
import type { Activity } from '../../types/workspace'
import { dateKey } from '../../utils/date'
import { readActivity, writeActivity } from '../../utils/evidence'

export type ActivityDraft = Pick<Activity, 'title' | 'instructions' | 'due'>

interface ActivityFormProps {
  heading: string
  submitLabel: string
  initial?: ActivityDraft
  onSave: (draft: ActivityDraft) => void
  onCancel?: () => void
}

export function ActivityForm({ heading, submitLabel, initial, onSave, onCancel }: ActivityFormProps) {
  const rules = readActivity(initial?.instructions ?? '')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title') ?? '').trim()
    const text = String(form.get('instructions') ?? '').trim()
    const due = String(form.get('due') ?? '')
    const hint = String(form.get('hint') ?? '')
    if (!title || !text || !due) return
    onSave({ title, instructions: writeActivity(text, hint), due })
  }

  return (
    <form className="p-form p-form-plain" onSubmit={submit}>
      <h2>{heading}</h2>
      <div className="p-form-row-asymmetric">
        <label htmlFor="act-title">
          Título
          <input id="act-title" name="title" required maxLength={100} defaultValue={initial?.title} />
        </label>
        <label htmlFor="act-due">
          Fecha de entrega
          <input id="act-due" name="due" type="date" defaultValue={initial?.due ?? dateKey()} required />
        </label>
      </div>
      <label htmlFor="act-instructions">
        Indicaciones
        <textarea id="act-instructions" name="instructions" rows={4} required maxLength={2000} defaultValue={rules.text} />
      </label>
      <label htmlFor="act-hint">
        Pruebas que pides al alumno (opcional)
        <input
          id="act-hint"
          name="hint"
          maxLength={200}
          defaultValue={rules.hint}
          placeholder="Ej. Enlace al repositorio, captura del circuito o informe en PDF"
        />
        <small className="p-meta">El alumno puede adjuntar enlaces y documentos. Si entrega sin pruebas, se le pedirá confirmarlo.</small>
      </label>
      <div className="p-actions-row">
        <button className="p-button p-button-primary" type="submit">
          {submitLabel}
        </button>
        {onCancel && (
          <button className="p-button" type="button" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
