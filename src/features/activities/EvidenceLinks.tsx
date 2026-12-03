import { ExternalLink } from 'lucide-react'
import { shortLink } from '../../utils/evidence'

/** Lista de enlaces de prueba; se abren en otra pestaña sin pasar datos de esta página. */
export function EvidenceLinks({ links }: { links: string[] }) {
  if (!links.length) return null
  return (
    <ul className="p-evidence-list" aria-label="Pruebas del trabajo">
      {links.map((link) => (
        <li key={link}>
          <a href={link} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} aria-hidden="true" /> {shortLink(link)}
          </a>
        </li>
      ))}
    </ul>
  )
}
