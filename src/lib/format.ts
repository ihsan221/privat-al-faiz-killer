export function formatClock(totalSec: number) {
  const s = Math.max(0, Math.ceil(totalSec))
  const pad = (n: number) => String(n).padStart(2, '0')
  const h = Math.floor(s / 3600)
  const rest = `${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
  return h ? `${h}:${rest}` : rest
}

export function formatDuration(totalSec: number) {
  const s = Math.round(totalSec)
  if (s < 60) return `${s} detik`
  const m = Math.floor(s / 60)
  return s % 60 ? `${m} mnt ${s % 60} dtk` : `${m} menit`
}

const longDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const shortDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' })
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' })

export const formatDate = (iso: string) => longDate.format(new Date(iso))
export const formatShortDate = (iso: string) => shortDate.format(new Date(iso))
export const formatWeekday = (d: Date) => weekday.format(d)
export const formatPercent = (x: number) => `${Math.round(x * 100)}%`
