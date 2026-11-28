import type { DateString, EventTier, TeamEventType } from '../types'

/** Parses 'YYYY-MM-DD' as a local date (no timezone shift). */
export const parseDate = (value: DateString): Date => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Midnight today, read once when the page loads. */
export const startOfToday = (() => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
})()

const DAY_MS = 24 * 60 * 60 * 1000

export const daysFromToday = (value: DateString) =>
  Math.round((parseDate(value).getTime() - startOfToday.getTime()) / DAY_MS)

const monthsShort = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

export const dateParts = (value: DateString) => {
  const date = parseDate(value)
  return {
    year: date.getFullYear(),
    month: monthsShort[date.getMonth()],
    day: String(date.getDate()).padStart(2, '0'),
    weekday: weekdays[date.getDay()],
  }
}

/** '2026.10.18' */
export const formatDate = (value: DateString) => value.replaceAll('-', '.')

/** 1 → '1st', 22 → '22nd', 13 → '13th' */
export const ordinal = (n: number) => {
  const suffixes = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${suffixes[(v - 20) % 10] ?? suffixes[v] ?? suffixes[0]}`
}

export const placementLabel = (placement: number) => {
  if (placement === 1) return 'Champion'
  if (placement === 2) return 'Runner-up'
  if (placement === 3) return '3rd Place'
  if (placement <= 4) return 'Top 4'
  if (placement <= 8) return 'Top 8'
  if (placement <= 16) return 'Top 16'
  return `${ordinal(placement)} Place`
}

export const tierLabels: Record<EventTier, string> = {
  worlds: 'Worlds',
  nationals: 'Nationals',
  ascent: 'Ascent',
  regionals: 'Regionals',
  'store-championships': 'Store Championship',
  regular: 'Casual',
}

export const eventTypeLabels: Record<TeamEventType, string> = {
  tournament: 'Tournament',
  scrim: 'Scrim',
  community: 'Community',
}
