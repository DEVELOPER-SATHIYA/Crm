/** Date and number helpers. Dates are handled as plain 'yyyy-mm-dd' strings to avoid time-zone shifts. */

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ISO = /^\d{4}-\d{2}-\d{2}/

/** Local demo date value ('2025-02-03 00:00:00.000Z' or '2025-02-03') -> '2025-02-03'; anything else -> ''. */
export const dateOnly = (value: unknown): string => {
  const text = String(value ?? '')
  return ISO.test(text) ? text.slice(0, 10) : ''
}

/** 'yyyy-mm-dd' -> local demo date value ('' clears the field). */
export const toPbDate = (value: unknown) => {
  const d = dateOnly(value)
  return d ? `${d} 00:00:00.000Z` : ''
}

/** '2025-02-03' -> '03-02-2025' (DD-MM-YYYY, as used in the sheets). */
export const showDate = (value: unknown) => {
  const d = dateOnly(value)
  if (!d) return ''
  if (d === '2099-12-01') return 'Perpetual'
  return `${d.slice(8, 10)}-${d.slice(5, 7)}-${d.slice(0, 4)}`
}

export const todayISO = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const parts = (iso: string) => iso.split('-').map(Number)
const fmt = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`

/** Adds whole months (and optional days) to a 'yyyy-mm-dd' date. */
export const addMonths = (iso: string, months: number, days = 0) => {
  if (!ISO.test(iso)) return ''
  const [y, m, d] = parts(iso)
  const target = new Date(Date.UTC(y, m - 1 + months, 1))
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  target.setUTCDate(Math.min(d, lastDay) + days)
  return fmt(target)
}

/** Adds a period written like "24 Months", "20 Weeks", "6 Months" to a date. */
export const addPeriod = (iso: string, period: string) => {
  const m = /(\d+)\s*(month|week|day|year)/i.exec(period)
  if (!ISO.test(iso) || !m) return ''
  const n = Number(m[1])
  const unit = m[2].toLowerCase()
  if (unit === 'month') return addMonths(iso, n)
  if (unit === 'year') return addMonths(iso, n * 12)
  const [y, mo, d] = parts(iso)
  return fmt(new Date(Date.UTC(y, mo - 1, d + (unit === 'week' ? n * 7 : n))))
}

/** Today plus `days`, as 'yyyy-mm-dd'. */
export const addDays = (days: number) => {
  const [y, m, d] = parts(todayISO())
  return fmt(new Date(Date.UTC(y, m - 1, d + days)))
}

/** Whole days from today to `iso` (negative = in the past). */
export const daysUntil = (iso: string) => {
  if (!ISO.test(iso)) return NaN
  const [y, m, d] = parts(iso)
  const [ty, tm, td] = parts(todayISO())
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(ty, tm - 1, td)) / 86_400_000)
}

/** Long heading date, e.g. "WEDNESDAY, 3 DECEMBER". */
export const headingDate = (d = new Date()) =>
  d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()
