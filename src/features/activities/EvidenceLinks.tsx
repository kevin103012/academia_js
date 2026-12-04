import { ExternalLink } from 'lucide-react'
import { shortLink } from '../../utils/evidence'

/** List of external evidence URLs rendered with safe opener attributes. */
export function EvidenceLinks({ links }: { links: string[] }) {
  if (!links.length) return null
  return (
    <ul className="p-evidence-list" aria-label="Evidencias externas del trabajo">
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
