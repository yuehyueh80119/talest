import type { Achievement } from '../types'

// Results for members with an omnidexId are added automatically by the daily sync
// (src/data/generated/results.json). Put anything the sync can't see here, e.g. events
// outside Omnidex. Same event + date as a synced result is shown only once.
export const achievements: Achievement[] = []
