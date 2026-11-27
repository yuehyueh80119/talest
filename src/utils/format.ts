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
const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六']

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

export const placementLabel = (placement: number) => {
  if (placement === 1) return '冠軍'
  if (placement === 2) return '亞軍'
  if (placement === 3) return '季軍'
  if (placement <= 4) return '四強'
  if (placement <= 8) return '八強'
  if (placement <= 16) return '十六強'
  return `第 ${placement} 名`
}

export const tierLabels: Record<EventTier, string> = {
  worlds: '世界賽',
  nationals: '全國賽',
  ascent: 'Ascent',
  regionals: '地區賽',
  'store-championships': '店家冠軍賽',
  regular: '一般賽',
}

export const eventTypeLabels: Record<TeamEventType, string> = {
  tournament: '正式賽事',
  scrim: '練習賽',
  community: '社群活動',
}
