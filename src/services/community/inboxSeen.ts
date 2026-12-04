import { localStore } from '../storage/localStore'
import type { Thread } from './messagingService'

// La base de datos no guarda "leído" para esta bandeja: se recuerda en cada navegador.
const CHANGE_EVENT = 'juniors-sparks:inbox-changed'
const keyFor = (userId: string) => `junior-sparks:inbox-seen:v1:${userId}`

const received = (thread: Thread, userId: string) => thread.messages.filter((message) => message.senderId !== userId).length
const readSeen = (userId: string) => localStore.getJson<Record<string, number>>(keyFor(userId)) ?? {}

/** Mensajes de otras personas que el usuario todavía no ha abierto en esta conversación. */
export function unseenInThread(thread: Thread, userId: string): number {
  return Math.max(0, received(thread, userId) - (readSeen(userId)[thread.id] ?? 0))
}

export function markThreadSeen(thread: Thread, userId: string) {
  if (unseenInThread(thread, userId) === 0) return
  const next = { ...readSeen(userId), [thread.id]: received(thread, userId) }
  if (localStore.setJson(keyFor(userId), next)) window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Avisa al leer, al volver a la pestaña, al cambiar en otra pestaña y cada 20 segundos. */
export function onInboxChanged(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.includes('inbox')) callback()
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') callback()
  }
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', onStorage)
  document.addEventListener('visibilitychange', onVisible)
  const timer = window.setInterval(onVisible, 20_000)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', onStorage)
    document.removeEventListener('visibilitychange', onVisible)
    window.clearInterval(timer)
  }
}
