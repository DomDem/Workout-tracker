const DAYS = ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So']
const MONTHS = [
  'Január',
  'Február',
  'Marec',
  'Apríl',
  'Máj',
  'Jún',
  'Júl',
  'August',
  'September',
  'Október',
  'November',
  'December',
]

/** "So 6. 12." (+ year when not this year). */
export function formatDayLabel(iso: string, now = new Date()): string {
  const d = new Date(iso)
  const base = `${DAYS[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`
  return d.getFullYear() === now.getFullYear() ? base : `${base} ${d.getFullYear()}`
}

/** "December 2026" */
export function formatMonth(iso: string): string {
  const d = new Date(iso)
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

/** "07:02" (local time) */
export function formatTime(iso: string): string {
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** "17:02 – 18:14" (start only while unfinished). */
export function formatTimeRange(fromIso: string, toIso: string | null): string {
  return toIso ? `${formatTime(fromIso)} – ${formatTime(toIso)}` : formatTime(fromIso)
}

/** "1 h 05 min" / "45 min" */
export function formatDuration(fromIso: string, toIso: string): string {
  const min = Math.max(0, Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 60000))
  const h = Math.floor(min / 60)
  return h > 0 ? `${h} h ${String(min % 60).padStart(2, '0')} min` : `${min} min`
}

/** "dnes", "včera", "pred 5 dňami" */
export function formatRelativeDays(iso: string, now = Date.now()): string {
  const day = (t: number) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000)
  const days = day(now) - day(Date.parse(iso))
  if (days <= 0) return 'dnes'
  if (days === 1) return 'včera'
  return `pred ${days} dňami`
}

/** Local "YYYY-MM-DD" of a date. */
export function dayKey(d: Date | string): string {
  const x = typeof d === 'string' ? new Date(d) : d
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}
