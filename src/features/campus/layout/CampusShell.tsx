import { Bell, ChevronDown, ClipboardCheck, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { env } from '../../../config/env'
import { LoadingMark } from '../../../components/ui/LoadingMark'
import { SparksEmblem } from '../../../components/ui/SparksLogo'
import { UserAvatar } from '../../../components/ui/UserAvatar'
import { useAuth } from '../../../hooks/useAuth'
import { useInboxUnread } from '../../../hooks/useInboxUnread'
import { useUnreadMessages } from '../../../hooks/useUnreadMessages'
import { useWorkspace } from '../../../hooks/useWorkspace'
import { paths } from '../../../routes/paths'
import { profileService, themeService } from '../../../services'
import type { LearningEntry } from '../../../types/learning'
import { emitLanguageChange, useCampusLanguage } from '../../../utils/i18n'
import { visibleNotices } from '../../../utils/campusAccess'
import { ActivityView } from '../../activities/ActivityView'
import { AiControlView } from '../../ai/AiControlView'
import { CalendarView } from '../../community/CalendarView'
import { CommunityView } from '../../community/CommunityView'
import { NoticesView } from '../../community/NoticesView'
import { MessagesPage } from '../../messages/MessagesPage'
import Learning from '../../learning/Learning'
import { ManageView } from '../../management/ManageView'
import { ReportsView } from '../../management/ReportsView'
import { CoordinationReports } from '../../management/CoordinationReports'
import { SettingsView } from '../../settings/SettingsView'
import Tutor from '../../tutor/Tutor'
import { HomeView } from '../home/HomeView'
import { homeView, navTreeByRole, viewsByRole, type AiSectionId, type CampusPageId, type CommunitySectionId } from '../navigation'
import { CoordinationSummary } from '../../management/CoordinationSummary'
import '../../../styles/portal.css'

interface CampusShellProps {
  notice?: string
  onNotify: (message?: string) => void
}

export function CampusShell({ notice, onNotify }: CampusShellProps) {
  const { user, signOut } = useAuth()
  const { workspace, loaded, loadError, storageError, commit } = useWorkspace()
  const { t } = useCampusLanguage()
  const navigateRouter = useNavigate()
  const [page, setPage] = useState<CampusPageId>(() =>
    window.location.hash === '#configuracion' ? 'settings' : 'home',
  )
  const [courseSelection, setCourseSelection] = useState<string>()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ 'ai-group': true, 'community-group': true })
  const mainRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const unreadMessages = useUnreadMessages(user?.id)
  const unreadInbox = useInboxUnread(user)

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => onNotify(undefined), 4400)
    return () => window.clearTimeout(timer)
  }, [notice, onNotify])

  useEffect(() => {
    if (!menuOpen) return
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuRef.current?.focus()
    }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [menuOpen])

  useEffect(() => {
    if (!env.hasSupabase || !user) return
    let active = true
    Promise.all([
      themeService.loadCustomThemes(),
      profileService.loadPreferences(user.id),
    ])
      .then(([, prefs]) => {
        if (!active || !prefs) return
        if (prefs.theme) themeService.setPalette(prefs.theme)
        if (prefs.language === 'es' || prefs.language === 'en' || prefs.language === 'pt') {
          themeService.setLanguage(prefs.language)
          emitLanguageChange(prefs.language)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user])

  if (!user) return null
  if (loadError) return <main className="campus-loading">
    <div className="p-empty">
      <p role="alert">No se pudieron cargar los datos del campus.</p>
      <button type="button" className="p-button p-button-primary" onClick={() => window.location.reload()}>Reintentar</button>
      <button type="button" className="p-button" onClick={handleLogout}>{t.signOut}</button>
    </div>
  </main>
  if (!loaded) {
    return (
      <main className="campus-loading">
        <LoadingMark label="Cargando el campus" />
      </main>
    )
  }

  const views = viewsByRole[user.role] ?? [homeView]
  const navTree = navTreeByRole[user.role] ?? [{ kind: 'item', item: homeView }]
  const currentView = views.find((view) => view.id === page) ?? homeView
  const navLabel = (id: string, fallback: string) =>
    id === 'manage' && user.role !== 'admin' ? t.nav.manageCourses : (t.nav[id] ?? fallback)
  const breadcrumbGroup = currentView.id.startsWith('ai-')
    ? t.nav['ai-group']
    : currentView.id.startsWith('community-')
      ? t.nav['community-group']
      : currentView.groupLabel

  function navigate(next: CampusPageId, courseId?: string) {
    if (!views.some((view) => view.id === next)) return
    setPage(next)
    setCourseSelection(courseId)
    setMenuOpen(false)
    if (next.startsWith('ai-')) {
      setOpenGroups((prev) => ({ ...prev, 'ai-group': true }))
    }
    if (next.startsWith('community-')) {
      setOpenGroups((prev) => ({ ...prev, 'community-group': true }))
    }
    if (next === 'settings') {
      window.history.replaceState(null, '', '#configuracion')
    } else if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
  }

  function toggleGroup(groupId: string) {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }))
  }

  async function handleLogout() {
    await signOut()
    navigateRouter(paths.signIn)
  }

  function saveProgress(courseId: string, entry: LearningEntry) {
    if (!user) return
    const name = workspace.courses.find((course) => course.id === courseId)?.name ?? 'un curso'
    const before = workspace.progress[courseId]
    const description =
      entry.certifiedAt && !before?.certifiedAt
        ? 'Obtuvo un certificado en '
        : !before?.enrolled
          ? 'Se matriculó en '
          : 'Actualizó su progreso en '
    commit(description + name, (current) => {
      const shouldUpdateRoster = user.role === 'student' && entry.enrolled && (Boolean(current.courseRoster) || env.hasSupabase)
      const existingRoster = current.courseRoster?.[courseId] ?? []
      const nextRoster = shouldUpdateRoster
        ? {
            ...(current.courseRoster ?? {}),
            [courseId]: existingRoster.includes(user.id) ? existingRoster : [...existingRoster, user.id],
          }
        : current.courseRoster
      return {
        ...current,
        progress: { ...current.progress, [courseId]: entry },
        courseRoster: nextRoster,
      }
    })
  }

  const sharedProps = { user, workspace, commit }
  const renderAiSection = (section: AiSectionId) => (
    <AiControlView
      section={section}
      onNavigateSection={(next) => navigate(next)}
      commit={commit}
      notify={(message) => onNotify(message)}
    />
  )

  const renderCommunitySection = (section: CommunitySectionId) => (
    <CommunityView
      user={user}
      workspace={workspace}
      section={section}
      onNavigateSection={(next) => navigate(next)}
      notify={(message) => onNotify(message)}
    />
  )

  const content = {
    home: <>
      <HomeView user={user} workspace={workspace} navigate={navigate} overviewOnly={user.role === 'coordinator'} />
      {user.role === 'coordinator' && <CoordinationSummary workspace={workspace} />}
      {user.role === 'admin' && <ReportsView workspace={workspace} compact />}
    </>,
    learning: (
      <Learning
        key={courseSelection ?? 'catalog'}
        user={user}
        workspace={workspace}
        commit={commit}
        courses={workspace.courses}
        progress={workspace.progress}
        onProgress={saveProgress}
        canLearn={user.role === 'student'}
        studentName={user.name}
        initialCourse={courseSelection}
        notify={(message) => onNotify(message)}
      />
    ),
    activities: <ActivityView {...sharedProps} />,
    calendar: <CalendarView {...sharedProps} />,
    notices: <NoticesView {...sharedProps} />,
    messages: <MessagesPage user={user} workspace={workspace} inboxUnread={unreadInbox} />,
    manage: <ManageView {...sharedProps} notify={(message) => onNotify(message)} />,
    'ai-neural': renderAiSection('ai-neural'),
    'ai-trained': renderAiSection('ai-trained'),
    'ai-access': renderAiSection('ai-access'),
    'community-discover': renderCommunitySection('community-discover'),
    'community-mine': renderCommunitySection('community-mine'),
    reports: user.role === 'coordinator' ? <CoordinationReports workspace={workspace} /> : <ReportsView workspace={workspace} />,
    tutor: <Tutor user={user} />,
    settings: <SettingsView user={user} workspace={workspace} notify={(message) => onNotify(message)} />,
  }[currentView.id]

  return (
    <div className="p-shell">
      <a className="p-skip" href="#portal-content">
        Saltar al contenido
      </a>
      <aside className={`p-sidebar theme-dark${menuOpen ? ' p-sidebar-open' : ''}`} id="portal-sidebar">
        <button className="p-brand" aria-label="Junior’s Sparks, volver a resumen" onClick={() => navigate('home')}>
          <SparksEmblem size={38} />
          <span>
            Junior’s
            <br />
            Sparks
          </span>
        </button>
        <nav aria-label="Espacio académico">
          {navTree.map((node) => {
            if (node.kind === 'item') {
              const { id, label, icon: Icon } = node.item
              return (
                <button
                  className="p-nav"
                  key={id}
                  aria-current={currentView.id === id ? 'page' : undefined}
                  onClick={() => navigate(id)}
                >
                  <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                  <span>{navLabel(id, label)}</span>
                  {id === 'messages' && unreadMessages > 0 && <span className="p-badge tone-soft-accent p-nav-badge">{unreadMessages > 99 ? '99+' : unreadMessages}<span className="p-sr-only"> mensajes sin leer</span></span>}
                  {id === 'messages' && unreadInbox > 0 && <span className="p-count-warn">{unreadInbox > 99 ? '99+' : unreadInbox}<span className="p-sr-only"> sin leer en incidencias y urgentes</span></span>}
                </button>
              )
            }

            const { group } = node
            const GroupIcon = group.icon
            const hasActiveChild = group.children.some((child) => child.id === currentView.id)
            const isOpen = openGroups[group.id] ?? hasActiveChild

            return (
              <div className="p-nav-group" key={group.id}>
                <button
                  type="button"
                  className="p-nav p-nav-group-trigger"
                  aria-expanded={isOpen}
                  aria-controls={group.id}
                  data-group-active={hasActiveChild || undefined}
                  onClick={() => toggleGroup(group.id)}
                >
                  <GroupIcon size={19} strokeWidth={1.8} aria-hidden="true" />
                  <span>{t.nav[group.id] ?? group.label}</span>
                  <ChevronDown size={16} className="p-nav-chevron" aria-hidden="true" />
                </button>
                <div className="p-nav-sub" id={group.id} hidden={!isOpen}>
                  {group.children.map((child) => {
                    const ChildIcon = child.icon
                    return (
                      <button
                        type="button"
                        className="p-nav p-nav-sub-item"
                        key={child.id}
                        aria-current={currentView.id === child.id ? 'page' : undefined}
                        onClick={() => navigate(child.id)}
                      >
                        <ChildIcon size={16} strokeWidth={1.8} aria-hidden="true" />
                        <span>{t.nav[child.id] ?? child.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>
        <div className="p-sidebar-bottom">
          {!env.hasSupabase && <div className="p-demo-label">
            <span /> Entorno de prueba
          </div>}
          <button className="p-nav p-sign-out" onClick={handleLogout}>
            <LogOut size={19} aria-hidden="true" /> {t.signOut}
          </button>
        </div>
      </aside>

      <div className="p-main">
        <header className="p-topbar">
          <div className="p-breadcrumb">
            <button
              ref={menuRef}
              className="p-icon-button p-menu-button"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-controls="portal-sidebar"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <span>{t.workspaceBreadcrumb}</span>
            {breadcrumbGroup && (
              <>
                <span className="p-breadcrumb-line" aria-hidden="true" />
                <span>{breadcrumbGroup}</span>
              </>
            )}
            <span className="p-breadcrumb-line" aria-hidden="true" />
            <strong>{navLabel(currentView.id, currentView.fullLabel ?? currentView.label)}</strong>
          </div>
          <div className="p-top-actions">
            <button className="p-icon-button p-notification" aria-label="Ver avisos" onClick={() => navigate('notices')}>
              <Bell size={20} aria-hidden="true" />
              {visibleNotices(user, workspace).length > 0 && <span />}
            </button>
            <div className="p-user">
              <UserAvatar name={user.name} initials={user.initials} avatarUrl={user.avatarUrl} size="sm" decorative />
              <div>
                <strong>{user.name}</strong>
                <small>{user.roleLabel}</small>
              </div>
            </div>
            <button className="p-icon-button p-mobile-logout" onClick={handleLogout} aria-label="Cerrar sesión">
              <LogOut size={19} />
            </button>
          </div>
        </header>
        <main className="p-main-content" id="portal-content" tabIndex={-1} ref={mainRef}>
          {storageError && (
            <p className="p-warning" role="alert">
              No se pudieron guardar los cambios. Conserva esta pestaña abierta para evitar perderlos.
            </p>
          )}
          <div className="view-enter" key={currentView.id}>
            {content}
          </div>
        </main>
      </div>
      {notice && (
        <div className="p-toast theme-dark" role="status">
          <ClipboardCheck size={20} aria-hidden="true" />
          <span>{notice}</span>
          <button className="p-icon-button" aria-label="Cerrar aviso" onClick={() => onNotify(undefined)}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
