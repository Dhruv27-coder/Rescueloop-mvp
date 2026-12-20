export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export function formatNumber(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0'
  return value.toLocaleString('en-IN')
}

export interface TimeLeft {
  label: string
  overdue: boolean
  urgent: boolean
}

export function timeLeft(iso: string): TimeLeft {
  const diff = new Date(iso).getTime() - Date.now()
  if (Number.isNaN(diff)) return { label: 'No deadline', overdue: false, urgent: false }
  if (diff <= 0) return { label: 'Deadline passed', overdue: true, urgent: true }

  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return { label: `${Math.max(minutes, 1)} min left`, overdue: false, urgent: true }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return { label: `${hours}h left`, overdue: false, urgent: hours < 4 }

  const days = Math.floor(hours / 24)
  return { label: `${days}d ${hours % 24}h left`, overdue: false, urgent: false }
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  if (Number.isNaN(diff)) return '—'
  if (diff < 60000) return 'just now'

  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`

  return formatDate(iso)
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/** Format a Date for an <input type="datetime-local"> value (local time). */
export function toDateTimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
