import type { Restaurant } from '../api/restaurants'

/** Dates are sent to the backend as YYYY-MM-DD in the visitor's own calendar, times as "7:30 PM". */
const two = (n: number) => String(n).padStart(2, '0')
export const isoDate = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
export const nextDays = (n: number) => {
  const now = new Date()
  return Array.from({ length: n }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i))
}
export const fromIso = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const longDate = (s: string) => fromIso(s).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

/** Minutes after midnight, from "7:30 PM" or "19:30". */
export function minutes(t: string) {
  const m = t.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i)
  if (!m) return null
  const h = m[3] ? (Number(m[1]) % 12) + (/pm/i.test(m[3]) ? 12 : 0) : Number(m[1])
  return h * 60 + Number(m[2])
}
export function clock(t: string) {
  const m = minutes(t)
  if (m === null) return t
  return `${Math.floor(m / 60) % 12 || 12}${m % 60 ? `:${two(m % 60)}` : ''} ${m % 1440 >= 720 ? 'PM' : 'AM'}`
}

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
export const hoursOn = (r: Restaurant, d: Date) => r.operatingHours?.find((h) => h.day?.toLowerCase() === DAYS[d.getDay()])
/** Closed only when the restaurant has said so. */
export const closedOn = (r: Restaurant, d: Date) => hoursOn(r, d)?.isOpen === false

/** Whether a time can still be booked: inside opening hours, and far enough ahead. */
export function bookable(r: Restaurant, date: string, time: string) {
  const at = minutes(time)
  if (at === null) return true
  const day = fromIso(date)
  if (closedOn(r, day)) return false
  const slots = (hoursOn(r, day)?.slots ?? []).map((s) => [minutes(s.open), minutes(s.close)]).filter((s): s is [number, number] => s[0] !== null && s[1] !== null)
  if (slots.length && !slots.some(([a, b]) => at >= a && at < (b <= a ? b + 1440 : b))) return false
  return day.getTime() + at * 60000 >= Date.now() + (r.bookingSettings?.minAdvanceBookingHours ?? 0) * 3600000
}
