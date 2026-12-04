import { useEffect, useState } from 'react'
import { onInboxChanged, unseenInThread } from '../services/community/inboxSeen'
import { messagingService } from '../services/community/messagingService'
import type { DemoUser } from '../types/auth'

/** Cantidad de mensajes sin leer en incidencias y urgentes. */
export function useInboxUnread(user: DemoUser | null | undefined): number {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!user) {
      setCount(0)
      return
    }
    let alive = true
    const refresh = () => {
      messagingService
        .list(user)
        .then((threads) => {
          if (alive) setCount(threads.reduce((total, thread) => total + unseenInThread(thread, user.id), 0))
        })
        .catch(() => {
          // Sin conexión se conserva el número anterior.
        })
    }
    refresh()
    const stop = onInboxChanged(refresh)
    return () => {
      alive = false
      stop()
    }
  }, [user])

  return count
}
