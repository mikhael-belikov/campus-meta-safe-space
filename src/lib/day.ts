const pad = (n: number) => String(n).padStart(2, '0')

export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function dayIndex(d = new Date()) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
}

export function daysAgoKey(days: number) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return dateKey(d)
}

export function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDay(key: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  return parseKey(key).toLocaleDateString('en-GB', options)
}

export function untilMidnight() {
  const end = new Date()
  end.setHours(24, 0, 0, 0)
  const mins = Math.max(0, Math.floor((end.getTime() - Date.now()) / 60000))
  return `${Math.floor(mins / 60)}h ${pad(mins % 60)}m`
}
