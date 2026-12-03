import type { MessageAttachment } from '../types/messaging'
import { isSafeAttachment } from './attachments'

export const maxEvidenceLinks = 5

/** Las pruebas viajan dentro de los textos que ya guarda la base: no hace falta cambiar tablas. */
const activityMark = /\s*\[\[pruebas:(?:optional|required)(?:\|([^\]]*))?\]\]\s*$/
const submissionMark = '\n\n[[pruebas]]\n'
const filesMark = '\n[[archivos]]\n'

/** Indicaciones de la actividad y lo que el docente pide como prueba. */
export function readActivity(instructions: string): { text: string; hint: string } {
  const match = activityMark.exec(instructions)
  if (!match) return { text: instructions, hint: '' }
  return { text: instructions.slice(0, match.index), hint: (match[1] ?? '').trim() }
}

export function writeActivity(text: string, hint: string) {
  const clean = text.trim()
  const note = hint.replace(/[[\]|\r\n]+/g, ' ').trim().slice(0, 200)
  return note ? `${clean}\n\n[[pruebas:optional|${note}]]` : clean
}

/** Solo enlaces http(s) con dominio: nunca se muestra otro tipo de dirección. */
export function safeUrl(value: string): string | null {
  const raw = value.trim()
  if (!raw) return null
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`
  try {
    const url = new URL(candidate)
    const web = url.protocol === 'https:' || url.protocol === 'http:'
    return web && url.hostname.includes('.') ? url.href : null
  } catch {
    return null
  }
}

export function readSubmission(content: string): { text: string; links: string[]; files: MessageAttachment[] } {
  const index = content.indexOf(submissionMark)
  if (index === -1) return { text: content, links: [], files: [] }
  const block = content.slice(index + submissionMark.length)
  const split = block.indexOf(filesMark)
  const linkPart = split === -1 ? block : block.slice(0, split)
  const links = linkPart.split('\n').flatMap((line) => {
    const url = safeUrl(line)
    return url ? [url] : []
  })
  let files: MessageAttachment[] = []
  if (split !== -1) {
    try {
      const parsed: unknown = JSON.parse(block.slice(split + filesMark.length))
      if (Array.isArray(parsed)) files = parsed.filter(isSafeAttachment)
    } catch {
      files = []
    }
  }
  return { text: content.slice(0, index), links, files }
}

export function writeSubmission(text: string, links: string[], files: MessageAttachment[]) {
  const clean = text.trim()
  if (!links.length && !files.length) return clean
  const filePart = files.length ? `${filesMark}${JSON.stringify(files)}` : ''
  return `${clean}${submissionMark}${links.join('\n')}${filePart}`
}

export const shortLink = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
