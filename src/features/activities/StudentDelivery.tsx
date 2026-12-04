import { Check, FileUp, Link2, Plus, X } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { DemoUser } from '../../types/auth'
import type { MessageAttachment } from '../../types/messaging'
import type { Activity, Commit, Submission, Workspace } from '../../types/workspace'
import {
  acceptFiles,
  formatSize,
  maxAttachments,
  maxFileBytes,
  maxMessageBytes,
  prepareAttachment,
} from '../../utils/attachments'
import { dateKey, formatDate } from '../../utils/date'
import { maxEvidenceLinks, readActivity, readSubmission, safeUrl, writeSubmission } from '../../utils/evidence'
import { createId } from '../../utils/id'
import { PendingAttachments } from '../messages/Attachments'
import { activityDeadline } from './activityDetails'
import { EvidenceView } from './EvidenceView'
import '../../styles/community.css'

export function submissionStatus(activity: Activity, submission?: Submission) {
  if (submission?.score !== undefined) return 'Calificada'
  if (submission) return 'Entregada'
  const deadline = activityDeadline(activity, dateKey())
  if (deadline === 'closed') return 'Cerrada'
  if (deadline === 'late') return activity.closesOn ? 'Fuera de plazo' : 'Vencida'
  return 'Pendiente'
}

interface StudentDeliveryProps {
  user: DemoUser
  activity: Activity
  workspace: Workspace
  commit: Commit
}

/** Student deliverable form requiring verifiable simulator/project links or uploaded screenshot/file evidence. */
export function StudentDelivery({ user, activity, workspace, commit }: StudentDeliveryProps) {
  const current = workspace.submissions.find(
    (item) => item.activityId === activity.id && item.studentId === user.id,
  )
  const rules = readActivity(activity.instructions)
  const saved = readSubmission(current?.content ?? '')
  const form = useRef<HTMLFormElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const [links, setLinks] = useState<string[]>(saved.links.length ? saved.links : [''])
  const [files, setFiles] = useState<MessageAttachment[]>(saved.files)
  const [error, setError] = useState('')
  const deadlineState = activityDeadline(activity, dateKey())

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.current || current?.score !== undefined || deadlineState === 'closed') return
    const text = String(new FormData(form.current).get('content') ?? '').trim()
    if (!text) return

    const cleaned: string[] = []
    for (const raw of links) {
      if (!raw.trim()) continue
      const url = safeUrl(raw)
      if (!url) {
        setError(`«${raw.trim()}» no es un enlace válido. Usa una URL completa como https://www.tinkercad.com/...`)
        return
      }
      if (!cleaned.includes(url)) cleaned.push(url)
    }

    if (!cleaned.length && !files.length) {
      setError('Adjunta al menos un enlace del simulador/proyecto (ej. Tinkercad, Wokwi, GitHub) o sube una captura de pantalla como evidencia para el instructor.')
      return
    }

    setError('')
    const submission: Submission = {
      id: current?.id ?? createId(),
      activityId: activity.id,
      studentId: user.id,
      content: writeSubmission(text, cleaned, files),
      submittedAt: dateKey(),
    }
    commit(`Entregó «${activity.title}»`, (workspaceNow) => ({
      ...workspaceNow,
      submissions: [...workspaceNow.submissions.filter((item) => item.id !== submission.id), submission],
    }))
  }

  function changeLink(index: number, value: string) {
    setError('')
    setLinks((list) => list.map((item, position) => (position === index ? value : item)))
  }

  function removeLink(index: number) {
    setError('')
    setLinks((list) => (list.length > 1 ? list.filter((_, position) => position !== index) : ['']))
  }

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!chosen.length) return
    setError('')
    try {
      const next = [...files]
      for (const file of chosen) {
        if (next.length >= maxAttachments) {
          throw new Error(`Puedes adjuntar hasta ${maxAttachments} archivos por entrega.`)
        }
        next.push(await prepareAttachment(file))
      }
      if (next.reduce((sum, item) => sum + item.size, 0) > maxMessageBytes) {
        throw new Error(
          `Los archivos superan el límite combinado (${formatSize(maxMessageBytes)}). Para videos o archivos grandes usa un enlace.`,
        )
      }
      setFiles(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo adjuntar el archivo.')
    }
  }

  if (current?.score !== undefined) {
    return (
      <section className="p-act-section p-feedback" aria-label="Tu calificación">
        <span className="p-badge tone-soft-accent">
          <Check size={14} /> Calificada
        </span>
        <h3>{current.score}/20</h3>
        <p>{current.feedback}</p>
        <details>
          <summary>Ver mi entrega</summary>
          <p className="p-long-text">{saved.text}</p>
          <EvidenceView links={saved.links} files={saved.files} />
        </details>
      </section>
    )
  }

  if (deadlineState === 'closed') {
    return (
      <div className="p-feedback">
        <p>La actividad finalizó. Ya no se pueden enviar ni modificar entregas.</p>
        {current && (
          <details>
            <summary>Ver mi entrega</summary>
            <p className="p-long-text">{saved.text}</p>
            <EvidenceView links={saved.links} files={saved.files} />
          </details>
        )}
      </div>
    )
  }

  return (
    <form className="p-form p-form-plain p-act-section" onSubmit={submit} ref={form}>
      <h3>Tu entrega</h3>
      {activity.closesOn && deadlineState === 'late' && (
        <p className="p-meta">
          Se aceptan envíos hasta la fecha de finalización. Se registrarán como entregas fuera de plazo.
        </p>
      )}
      <label htmlFor="delivery-notes">
        Descripción o notas de tu solución
        <textarea
          id="delivery-notes"
          name="content"
          rows={3}
          defaultValue={saved.text}
          required
          maxLength={5000}
          placeholder="Explica brevemente tu diseño, mediciones o criterios aplicados."
        />
      </label>

      <fieldset className="p-act-fieldset p-evidence">
        <legend>
          <Link2 size={15} aria-hidden="true" /> Evidencia verificable (obligatoria)
        </legend>
        {rules.hint && <p className="p-act-hint">Tu docente pide: {rules.hint}</p>}
        <p className="p-meta">
          Adjunta al menos un enlace público de tu proyecto/simulador o una captura de pantalla para que el instructor pueda validarlo.
        </p>

        <div className="p-evidence-block">
          <strong>Enlaces del proyecto o simulador</strong>
          {links.map((link, index) => (
            <div className="p-evidence-row" key={index}>
              <input
                type="text"
                inputMode="url"
                maxLength={500}
                value={link}
                aria-label={`Enlace de evidencia ${index + 1}`}
                placeholder="https://www.tinkercad.com/things/... , Wokwi, GitHub, Figma o Drive"
                onChange={(event) => changeLink(index, event.target.value)}
              />
              {(links.length > 1 || link) && (
                <button
                  type="button"
                  className="p-icon-button"
                  aria-label={`Quitar enlace ${index + 1}`}
                  onClick={() => removeLink(index)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          {links.length < maxEvidenceLinks && (
            <button
              type="button"
              className="p-button p-button-short"
              onClick={() => setLinks((list) => [...list, ''])}
            >
              <Plus size={14} aria-hidden="true" /> Añadir otro enlace
            </button>
          )}
        </div>

        <div className="p-evidence-block">
          <strong>Capturas de pantalla o archivos</strong>
          <PendingAttachments
            attachments={files}
            onRemove={(id) => {
              setError('')
              setFiles((list) => list.filter((item) => item.id !== id))
            }}
          />
          <input
            ref={picker}
            type="file"
            accept={acceptFiles}
            multiple
            hidden
            onChange={(event) => void pick(event)}
          />
          {files.length < maxAttachments && (
            <button
              type="button"
              className="p-button p-button-short"
              onClick={() => picker.current?.click()}
            >
              <FileUp size={14} aria-hidden="true" /> Subir captura o archivo
            </button>
          )}
          <small className="p-meta">
            PNG, JPG, WEBP, PDF, DOCX o TXT. Hasta {maxAttachments} archivos de {formatSize(maxFileBytes)} cada uno.
          </small>
        </div>
        {error && <p className="p-warning" role="alert">{error}</p>}
      </fieldset>

      {current && (
        <div className="p-evidence-block">
          <p className="p-meta">
            <Check size={15} /> Entrega guardada el {formatDate(current.submittedAt)}
          </p>
          <EvidenceView links={saved.links} files={saved.files} />
        </div>
      )}

      <div className="p-actions-row">
        <button type="submit" className="p-button p-button-primary">
          {current ? 'Actualizar entrega' : 'Entregar actividad'}
        </button>
      </div>
    </form>
  )
}
