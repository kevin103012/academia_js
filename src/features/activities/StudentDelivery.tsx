import { Check, FileUp, Link2, Plus, X } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { DemoUser } from '../../types/auth'
import type { MessageAttachment } from '../../types/messaging'
import type { Activity, Commit, Submission, Workspace } from '../../types/workspace'
import { acceptFiles, formatSize, maxAttachments, maxFileBytes, maxMessageBytes, prepareAttachment } from '../../utils/attachments'
import { dateKey, formatDate } from '../../utils/date'
import { maxEvidenceLinks, readActivity, readSubmission, safeUrl, writeSubmission } from '../../utils/evidence'
import { createId } from '../../utils/id'
import { PendingAttachments } from '../messages/Attachments'
import { EvidenceView } from './EvidenceView'

export function submissionStatus(activity: Activity, submission?: Submission) {
  if (submission?.score !== undefined) return 'Calificada'
  if (submission) return 'Entregada'
  return activity.due < dateKey() ? 'Vencida' : 'Pendiente'
}

interface StudentDeliveryProps {
  user: DemoUser
  activity: Activity
  workspace: Workspace
  commit: Commit
}

/** Entrega propia del alumno, con sus pruebas (enlaces y documentos), y la retroalimentación recibida. */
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
  const [asking, setAsking] = useState(false)

  function send(skipWarning: boolean) {
    const text = String(new FormData(form.current ?? undefined).get('content') ?? '').trim()
    if (!text || current?.score !== undefined) return
    const cleaned: string[] = []
    for (const raw of links) {
      if (!raw.trim()) continue
      const url = safeUrl(raw)
      if (!url) {
        setAsking(false)
        setError(`«${raw.trim()}» no parece un enlace válido. Usa uno como https://drive.google.com/...`)
        return
      }
      if (!cleaned.includes(url)) cleaned.push(url)
    }
    if (!skipWarning && !cleaned.length && !files.length) {
      setError('')
      setAsking(true)
      return
    }
    setError('')
    setAsking(false)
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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send(false)
  }

  function changeLink(index: number, value: string) {
    setAsking(false)
    setLinks((list) => list.map((item, position) => (position === index ? value : item)))
  }

  function removeLink(index: number) {
    setLinks((list) => (list.length > 1 ? list.filter((_, position) => position !== index) : ['']))
  }

  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!chosen.length) return
    setError('')
    setAsking(false)
    try {
      const next = [...files]
      for (const file of chosen) {
        if (next.length >= maxAttachments) throw new Error(`Puedes adjuntar hasta ${maxAttachments} archivos por entrega.`)
        next.push(await prepareAttachment(file))
      }
      if (next.reduce((sum, item) => sum + item.size, 0) > maxMessageBytes) {
        throw new Error(`Los archivos pesan demasiado juntos (máximo ${formatSize(maxMessageBytes)}). Usa un enlace para los más grandes.`)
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

  return (
    <form className="p-form p-form-plain p-act-section" onSubmit={submit} ref={form}>
      <h3>Tu entrega</h3>
      <label>
        Respuesta
        <textarea
          name="content"
          rows={5}
          defaultValue={saved.text}
          required
          maxLength={5000}
          placeholder="Escribe tu respuesta o explica cómo lo hiciste."
        />
      </label>

      <fieldset className="p-act-fieldset p-evidence">
        <legend>
          <Link2 size={15} aria-hidden="true" /> Pruebas de tu trabajo
        </legend>
        {rules.hint && <p className="p-act-hint">Tu docente pide: {rules.hint}</p>}
        <p className="p-meta">
          Adjunta un enlace (Drive, OneDrive, GitHub, YouTube...) o sube un documento o imagen que muestre lo que hiciste.
        </p>

        <div className="p-evidence-block">
          <strong>Enlaces</strong>
          {links.map((link, index) => (
            <div className="p-evidence-row" key={index}>
              <input
                type="text"
                inputMode="url"
                maxLength={500}
                value={link}
                aria-label={`Enlace de prueba ${index + 1}`}
                placeholder="https://..."
                onChange={(event) => changeLink(index, event.target.value)}
              />
              {(links.length > 1 || link) && (
                <button type="button" className="p-icon-button" aria-label={`Quitar enlace ${index + 1}`} onClick={() => removeLink(index)}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          {links.length < maxEvidenceLinks && (
            <button type="button" className="p-button p-button-short" onClick={() => setLinks((list) => [...list, ''])}>
              <Plus size={14} aria-hidden="true" /> Añadir otro enlace
            </button>
          )}
        </div>

        <div className="p-evidence-block">
          <strong>Documentos o imágenes</strong>
          <PendingAttachments
            attachments={files}
            onRemove={(id) => { setAsking(false); setFiles((list) => list.filter((item) => item.id !== id)) }}
          />
          <input ref={picker} type="file" accept={acceptFiles} multiple hidden onChange={(event) => void pick(event)} />
          {files.length < maxAttachments && (
            <button type="button" className="p-button p-button-short" onClick={() => picker.current?.click()}>
              <FileUp size={14} aria-hidden="true" /> Subir archivo
            </button>
          )}
          <small className="p-meta">
            PDF, Word, Excel, PowerPoint, TXT o imágenes. Hasta {maxAttachments} archivos de {formatSize(maxFileBytes)} cada uno;
            para algo más grande usa un enlace.
          </small>
        </div>
        {error && <p className="p-warning" role="alert">{error}</p>}
      </fieldset>

      {asking && (
        <div className="p-act-alert" role="alert">
          <strong>No adjuntaste pruebas de tu trabajo.</strong>
          <p>Tu docente puede pedírtelas para dar por válida la entrega. ¿Quieres agregarlas antes de enviar?</p>
          <div className="p-actions-row">
            <button type="button" className="p-button p-button-primary" onClick={() => setAsking(false)}>
              Agregar pruebas
            </button>
            <button type="button" className="p-button" onClick={() => send(true)}>
              Enviar sin pruebas
            </button>
          </div>
        </div>
      )}

      {current && (
        <p className="p-meta">
          <Check size={15} /> Guardada el {formatDate(current.submittedAt)}
        </p>
      )}
      <div className="p-actions-row">
        <button type="submit" className="p-button p-button-primary">
          {current ? 'Actualizar entrega' : 'Entregar actividad'}
        </button>
      </div>
    </form>
  )
}
