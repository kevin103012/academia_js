import { Check, UsersRound } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { MessageContact, MessageGroup } from '../../types/messaging'
import { initials, normalizeSearchText } from '../../utils/text'

export const roleLabels: Record<MessageContact['role'], string> = { teacher: 'Docente', student: 'Estudiante' }

type Option = { kind: 'group'; group: MessageGroup } | { kind: 'person'; contact: MessageContact }

interface RecipientSearchProps {
  contacts: MessageContact[]
  groups: MessageGroup[]
  /** Se eligió una sola persona: se abre su conversación. */
  onSelect: (contact: MessageContact) => void
  /** Se eligieron varias personas: se les escribe en privado a cada una. */
  onSelectMany: (contacts: MessageContact[]) => void
  onSelectGroup: (group: MessageGroup) => void
  /** Personas que ya estaban marcadas (al volver desde «Cambiar destinatarios»). */
  initialSelected?: string[]
  /** Máximo de personas que se pueden marcar a la vez. */
  maxPeople?: number
  /** Cambia cada vez que se pide un mensaje nuevo, para llevar el foco al buscador. */
  focusRequest: number
}

/** Docentes primero (los más importantes para el alumno), después los alumnos; cada bloque por nombre. */
const byImportance = (a: MessageContact, b: MessageContact) =>
  (a.role === b.role ? 0 : a.role === 'teacher' ? -1 : 1) || a.name.localeCompare(b.name, 'es')

function sectionOf(option: Option) {
  if (option.kind === 'group') return 'Grupos'
  return option.contact.role === 'teacher' ? 'Docentes de tus cursos' : 'Alumnos de tus cursos'
}

export function RecipientSearch({
  contacts,
  groups,
  onSelect,
  onSelectMany,
  onSelectGroup,
  initialSelected = [],
  maxPeople = 20,
  focusRequest,
}: RecipientSearchProps) {
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const [filter, setFilter] = useState<'all' | MessageContact['role']>('all')
  const [selected, setSelected] = useState<string[]>(() => initialSelected.filter((id) => contacts.some((item) => item.id === id)))
  const [limitNote, setLimitNote] = useState(false)
  const showFilter = contacts.some((contact) => contact.role === 'teacher')
  const input = useRef<HTMLInputElement>(null)

  // Sin escribir nada se ven todas las personas (docentes primero); al escribir, cada palabra debe
  // aparecer en el nombre, correo, rol o curso. Los grupos van al final.
  const terms = normalizeSearchText(query).split(/\s+/).filter(Boolean)
  const people = contacts
    .filter((contact) => {
      if (filter !== 'all' && contact.role !== filter) return false
      if (!terms.length) return true
      const text = normalizeSearchText(
        [contact.name, contact.email ?? '', roleLabels[contact.role], ...contact.courseNames].join(' '),
      )
      return terms.every((term) => text.includes(term))
    })
    .sort(byImportance)
  const matches: Option[] = [
    ...people.map((contact): Option => ({ kind: 'person', contact })),
    ...groups
      .filter((group) => {
        if (filter === 'teacher') return false
        if (!terms.length) return true
        const text = normalizeSearchText(`${group.label} ${group.description} grupo`)
        return terms.every((term) => text.includes(term))
      })
      .map((group): Option => ({ kind: 'group', group })),
  ]
  const active = Math.min(highlight, matches.length - 1)
  const chosen = contacts.filter((contact) => selected.includes(contact.id)).sort(byImportance)

  useEffect(() => {
    if (focusRequest) input.current?.focus()
  }, [focusRequest])

  function toggle(contact: MessageContact) {
    setLimitNote(false)
    if (selected.includes(contact.id)) {
      setSelected((current) => current.filter((id) => id !== contact.id))
    } else if (selected.length >= maxPeople) {
      setLimitNote(true)
    } else {
      setSelected((current) => [...current, contact.id])
    }
  }

  function selectVisible() {
    const room = maxPeople - selected.length
    const add = people.filter((contact) => !selected.includes(contact.id)).slice(0, Math.max(0, room))
    setLimitNote(people.filter((contact) => !selected.includes(contact.id)).length > add.length)
    setSelected((current) => [...current, ...add.map((contact) => contact.id)])
  }

  function write() {
    if (chosen.length === 1) onSelect(chosen[0])
    else if (chosen.length > 1) onSelectMany(chosen)
  }

  const choose = (option: Option) => (option.kind === 'group' ? onSelectGroup(option.group) : toggle(option.contact))

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (!matches.length) return
      const next = (active + step + matches.length) % matches.length
      setHighlight(next)
      document.getElementById(`recipient-${next}`)?.scrollIntoView({ block: 'nearest' })
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (matches[active]) choose(matches[active])
    } else if (event.key === 'Escape') {
      setQuery('')
      setHighlight(0)
    }
  }

  const hasSeveralPeople = people.length > 1

  return (
    <div className="comm-recipient">
      <div className="comm-recipient-bar"><label className="comm-recipient-field">
        <span>Para:</span>
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-expanded={matches.length > 0}
          aria-controls="message-recipients"
          aria-autocomplete="list"
          aria-activedescendant={matches[active] ? `recipient-${active}` : undefined}
          autoComplete="off"
          placeholder="Busca un nombre, grupo o curso"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setHighlight(0)
          }}
          onKeyDown={onKeyDown}
        />
      </label>
      {showFilter && <div className="comm-recipient-filter" role="group" aria-label="Filtrar por rol">{([['all', 'Todos'], ['teacher', 'Docentes'], ['student', 'Alumnos']] as const).map(([value, text]) => <button type="button" key={value} aria-pressed={filter === value} onClick={() => { setFilter(value); setHighlight(0); input.current?.focus() }}>{text}</button>)}</div>}
      </div>
      <p className="comm-recipient-hint">Toca a las personas para marcarlas y escríbeles en privado a todas a la vez.</p>
      {chosen.length > 0 && (
        <div className="comm-recipient-chosen" role="region" aria-label="Personas elegidas">
          <ul className="comm-chip-list">
            {chosen.map((contact) => (
              <li key={contact.id}>
                <button type="button" className="comm-chip" onClick={() => toggle(contact)} aria-label={`Quitar a ${contact.name}`}>
                  {contact.name} <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="comm-recipient-actions">
            <button type="button" className="p-button tone-accent p-button-short" onClick={write}>
              {chosen.length === 1 ? 'Escribir a 1 persona' : `Escribir a ${chosen.length} personas`}
            </button>
            <button type="button" className="p-button p-button-short" onClick={() => { setSelected([]); setLimitNote(false) }}>
              Quitar todas
            </button>
          </div>
        </div>
      )}
      {limitNote && (
        <p className="comm-recipient-empty" role="status">
          Puedes elegir hasta {maxPeople} personas a la vez.
        </p>
      )}
      {hasSeveralPeople && (
        <button type="button" className="comm-recipient-all" onClick={selectVisible}>
          Marcar a las {people.length} personas de la lista
        </button>
      )}
      <ul className="comm-recipient-list" id="message-recipients" role="listbox" aria-multiselectable="true" aria-label="Personas y grupos de tus cursos">
        {matches.map((option, index) => {
          const section = sectionOf(option)
          const isFirstOfSection = index === 0 || sectionOf(matches[index - 1]) !== section
          const marked = option.kind === 'person' && selected.includes(option.contact.id)
          return (
            <li key={option.kind === 'group' ? `group:${option.group.id}` : option.contact.id} role="presentation" className="comm-recipient-item">
              {isFirstOfSection && <h3 className="comm-recipient-section">{section}</h3>}
              <div
                id={`recipient-${index}`}
                role="option"
                className="comm-recipient-row"
                aria-selected={option.kind === 'person' ? marked : index === active}
                data-active={index === active || undefined}
                onMouseMove={() => setHighlight(index)}
                onClick={() => choose(option)}
              >
                {option.kind === 'group' ? (
                  <>
                    <span className="p-avatar comm-group-avatar" aria-hidden="true">
                      <UsersRound size={16} />
                    </span>
                    <span className="comm-recipient-copy">
                      <strong>{option.group.label}</strong>
                      <small>{option.group.description}</small>
                    </span>
                    <span className="p-badge">Grupo</span>
                  </>
                ) : (
                  <>
                    <span className="comm-check" data-checked={marked || undefined} aria-hidden="true">
                      {marked && <Check size={13} />}
                    </span>
                    <span className="p-avatar" aria-hidden="true">
                      {initials(option.contact.name)}
                    </span>
                    <span className="comm-recipient-copy">
                      <strong>{option.contact.name}</strong>
                      {option.contact.email && <small>{option.contact.email}</small>}
                      <small>{option.contact.courseNames.join(' · ')}</small>
                    </span>
                    <span className="p-badge">{roleLabels[option.contact.role]}</span>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {!matches.length && (
        <p className="comm-recipient-empty" role="status">
          {terms.length ? 'No hay personas ni grupos de tus cursos que coincidan.' : 'Aún no hay personas a quienes escribir.'}
        </p>
      )}
    </div>
  )
}
