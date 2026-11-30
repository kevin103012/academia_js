import { MessageSquare, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import type { DemoUser } from '../../types/auth'
import type { Workspace } from '../../types/workspace'
import { MessagingView } from '../community/MessagingView'
import { MessagesView } from './MessagesView'

interface MessagesPageProps {
  user: DemoUser
  workspace: Workspace
  inboxUnread: number
}

type MailTab = 'private' | 'inbox'

export function MessagesPage({ user, workspace, inboxUnread }: MessagesPageProps) {
  const [tab, setTab] = useState<MailTab>('private')

  // Coordinación y Administración atienden directamente la bandeja de incidencias y urgentes.
  if (user.role === 'admin' || user.role === 'coordinator') return <MessagingView user={user} workspace={workspace} />

  return (
    <div className="p-mail">
      <SegmentedControl<MailTab>
        tabs
        className="p-tabs"
        label="Tipo de mensajería"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'private', label: 'Mensajes', id: 'mail-tab-private', panelId: 'mail-panel', icon: <MessageSquare size={15} aria-hidden="true" /> },
          {
            value: 'inbox',
            label: 'Incidencias y urgentes',
            id: 'mail-tab-inbox',
            panelId: 'mail-panel',
            icon: inboxUnread > 0
              ? <span className="p-count-warn">{inboxUnread > 99 ? '99+' : inboxUnread}</span>
              : <TriangleAlert size={15} aria-hidden="true" />,
          },
        ]}
      />
      <div id="mail-panel" role="tabpanel" aria-labelledby={`mail-tab-${tab}`}>
        {tab === 'private'
          ? <MessagesView user={user} workspace={workspace} />
          : <MessagingView user={user} workspace={workspace} />}
      </div>
    </div>
  )
}
