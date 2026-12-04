import type { Activity } from '../../types/workspace'

const guideExtensions: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt',
}
export const guideMimeTypes = Object.keys(guideExtensions)

export function isGuideDocument(name: string, mime: string) {
  return Object.hasOwn(guideExtensions, mime) && name.toLowerCase().endsWith(guideExtensions[mime])
}

function isDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
}

export function hasValidActivityDates(due: string, closesOn?: string) {
  return isDateKey(due) && (!closesOn || (isDateKey(closesOn) && closesOn >= due))
}

export function activityDeadline({ due, closesOn }: Pick<Activity, 'due' | 'closesOn'>, today: string) {
  if (closesOn && hasValidActivityDates(due, closesOn) && today > closesOn) return 'closed'
  return today > due ? 'late' : 'open'
}
