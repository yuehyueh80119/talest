import type { TeamEvent } from '../types'

// Omnidex events that members have registered for are added automatically by the daily sync.
// Add anything else here: scrims, community days, events outside Omnidex.
// Dates are 'YYYY-MM-DD'; events whose date has passed are hidden automatically.
export const events: TeamEvent[] = []
