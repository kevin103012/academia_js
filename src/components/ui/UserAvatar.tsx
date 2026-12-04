import { safeAvatarUrl } from '../../utils/avatar'

export interface UserAvatarProps {
  name: string
  initials: string
  avatarUrl?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  decorative?: boolean
}

/** Circular user avatar that renders a validated profile photo or falls back to initials. */
export function UserAvatar({
  name,
  initials,
  avatarUrl,
  size = 'md',
  className = '',
  decorative = false,
}: UserAvatarProps) {
  const validSrc = safeAvatarUrl(avatarUrl)
  const sizeClass = size === 'md' ? '' : `p-avatar--${size}`
  const classes = ['p-avatar', sizeClass, className].filter(Boolean).join(' ')

  return (
    <span className={classes} aria-hidden={decorative || undefined}>
      {validSrc ? <img src={validSrc} alt={decorative ? '' : name} /> : initials}
    </span>
  )
}
