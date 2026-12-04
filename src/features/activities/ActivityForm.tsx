import { FileText, Save, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import type { Activity } from '../../types/workspace'
import { formatSize, isSafeAttachment, maxFileBytes, prepareAttachment } from '../../utils/attachments'
import { dateKey } from '../../utils/date'
import { guideMimeTypes, hasValidActivityDates, isGuideDocument } from './activityDetails'

export type ActivityDraft = Pick<Activity, 'title' | 'instructions' | 'due' | 'closesOn' | 'guide'>

interface ActivityFormProps {
  heading: string
  submitLabel: string
  initial?: ActivityDraft
  extended?: boolean
  onSave: (draft: ActivityDraft) => void
  onCancel?: () => void
}

export function ActivityForm({ heading, submitLabel, initial, extended = false, onSave, onCancel }: ActivityFormProps) {
  const [guide, setGuide] = useState(() => isSafeAttachment(initial?.guide) && isGuideDocument(initial.guide.name, initial.guide.mime) ? initial.guide : undefined)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const element = event.currentTarget
    const form = new FormData(element)
    const title = String(form.get('title') ?? '').trim()
    const instructions = String(form.get('instructions') ?? '').trim()
    const due = String(form.get('due') ?? '')
    if (!title || !instructions || !due) return
    if (!extended) {
      onSave({ title, instructions, due })
      return
    }
    const closesOn = String(form.get('closesOn') ?? '') || undefined
    if (!hasValidActivityDates(due, closesOn)) {
      setError('La fecha de finalización debe ser igual o posterior a la fecha de entrega.')
      return
    }
    setError('')
    const picked = form.get('guide')
    let nextGuide = guide
    if (picked instanceof File && picked.name) {
      if (!isGuideDocument(picked.name, picked.type) || !picked.size || picked.size > maxFileBytes) {
        setError(`Elige un PDF, Word (.docx) o texto (.txt) válido de hasta ${formatSize(maxFileBytes)}.`)
        return
      }
      if (picked.name.length > 120) {
        setError('Acorta el nombre de la guía a 120 caracteres o menos.')
        return
      }
      setBusy(true)
      try {
        nextGuide = await prepareAttachment(picked)
      } catch (readError) {
        if (element.isConnected) setError(readError instanceof Error ? readError.message : 'No se pudo leer la guía.')
        return
      } finally {
        if (element.isConnected) setBusy(false)
      }
    }
    if (element.isConnected) onSave({ title, instructions, due, closesOn, guide: nextGuide })
  }

  return (
    <form className="p-form p-form-plain" onSubmit={submit}>
      <h2>{heading}</h2>
      <div className={extended ? 'act-fields' : 'p-form-row-asymmetric'}>
        <label className={extended ? 'act-field-wide' : undefined} htmlFor="act-title">
          {extended ? 'Título de la tarea' : 'Título'}
          <input id="act-title" name="title" required maxLength={100} defaultValue={initial?.title} />
        </label>
        <label htmlFor="act-due">
          Fecha de entrega
          <input id="act-due" name="due" type="date" defaultValue={initial?.due ?? dateKey()} required />
        </label>
        {extended && <label htmlFor="act-closes">
          Fecha de finalización
          <input id="act-closes" name="closesOn" type="date" defaultValue={initial?.closesOn} aria-describedby="act-closes-note" />
          <small id="act-closes-note">Después de esta fecha no se reciben entregas.</small>
        </label>}
      </div>
      <label htmlFor="act-instructions">
        Indicaciones
        <textarea id="act-instructions" name="instructions" rows={4} required maxLength={2000} defaultValue={initial?.instructions} />
      </label>
      {extended && <fieldset className="act-guide-fields" disabled={busy}>
        <legend><FileText size={16} aria-hidden="true" /> Documento guía</legend>
        <p>Adjunta las instrucciones o un ejemplo que el estudiante pueda descargar antes de entregar.</p>
        <label htmlFor="act-guide">{guide ? 'Reemplazar documento' : 'Adjuntar documento'}
          <input ref={fileInput} id="act-guide" name="guide" type="file" accept={guideMimeTypes.join(',')} aria-describedby="act-guide-note" />
        </label>
        <small id="act-guide-note">PDF, Word (.docx) o TXT. Máximo {formatSize(maxFileBytes)} en esta demo.</small>
        {guide && <p className="act-current-guide"><span>{guide.name}</span>
          <button type="button" className="p-text-button" onClick={() => {
            setGuide(undefined)
            if (fileInput.current) fileInput.current.value = ''
          }}><X size={14} aria-hidden="true" /> Quitar guía</button>
        </p>}
      </fieldset>}
      {!extended && <p className="p-meta">Este entorno todavía no admite documentos guía ni fechas de finalización.</p>}
      {error && <p className="p-warning" role="alert">{error}</p>}
      <div className="p-actions-row">
        <button className="p-button p-button-primary" type="submit" disabled={busy}>
          {extended && <Save size={16} aria-hidden="true" />} {busy ? 'Preparando guía…' : submitLabel}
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
