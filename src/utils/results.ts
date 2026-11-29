import { achievements as manualAchievements } from '../data/achievements'
import { events as manualEvents } from '../data/events'
import siteJson from '../data/generated/site-results.json'
import { roster } from '../data/roster'
import type { Achievement, DateString, EventTier, SiteResults, TeamEvent } from '../types'

// Small summary written by scripts/sync-results.ts (daily GitHub Action). The full per-event
// data lives in data/results.json and is not bundled into the site.
const synced = siteJson as SiteResults

export const resultsUpdatedAt = synced.updatedAt

const handleFor = (omnidexId: number) =>
  roster.find((player) => player.omnidexId === omnidexId)?.handle ??
  synced.players[String(omnidexId)]?.username ??
  `#${omnidexId}`

export interface PlayerSummary {
  events: number
  matches: number
  wins: number
  losses: number
  ties: number
  /** Match win rate in percent, draws counted as non-wins */
  winRate: number | null
  /** Most recent Elo reported by Omnidex */
  elo: number | null
  /** Most recent global ranking reported by Omnidex */
  rank: number | null
}

const winRateOf = (wins: number, matches: number) =>
  matches > 0 ? Math.round((wins / matches) * 1000) / 10 : null

export function playerSummary(omnidexId: number | undefined): PlayerSummary | null {
  if (omnidexId === undefined) return null
  const player = synced.players[String(omnidexId)]
  if (!player || player.events === 0) return null
  const matches = player.wins + player.losses + player.ties
  return {
    events: player.events,
    matches,
    wins: player.wins,
    losses: player.losses,
    ties: player.ties,
    winRate: winRateOf(player.wins, matches),
    elo: player.elo,
    rank: player.rank ?? null,
  }
}

/** Breaks ties between equally strong finishes: bigger events first. */
const tierWeight: Record<EventTier, number> = {
  worlds: 5,
  nationals: 4,
  ascent: 3,
  regionals: 2,
  'store-championships': 1,
  regular: 0,
}

export interface HighlightFinish {
  placement: number
  event: string
  tier: EventTier
  entrants: number
  date: string
}

export interface PlayerHighlights {
  titles: number
  topCuts: number
  /** Best finishes: highest share of the field beaten first (placement ÷ players) */
  best: HighlightFinish[]
}

/** A member's own notable finishes (from the sync), summarised for the back of their card. */
export function playerHighlights(omnidexId: number | undefined, limit = 2): PlayerHighlights | null {
  if (omnidexId === undefined) return null
  const finishes = synced.notable.flatMap((result) => {
    const own = result.members.find((m) => m.omnidexId === omnidexId)
    return own ? [{ result, placement: own.placement }] : []
  })
  if (finishes.length === 0) return null
  const best = [...finishes]
    .sort(
      (a, b) =>
        a.placement / a.result.entrants - b.placement / b.result.entrants ||
        tierWeight[b.result.category] - tierWeight[a.result.category] ||
        b.result.date.localeCompare(a.result.date),
    )
    .slice(0, limit)
    .map(({ result, placement }) => ({
      placement,
      event: result.name,
      tier: result.category,
      entrants: result.entrants,
      date: result.date,
    }))
  return {
    titles: finishes.filter((f) => f.placement === 1).length,
    topCuts: finishes.filter(
      ({ result, placement }) =>
        result.cutSize > 0 && result.cutSize < result.entrants && placement <= result.cutSize,
    ).length,
    best,
  }
}

/** Manual achievements plus notable synced finishes (chosen by the sync script). */
export function allAchievements(): Achievement[] {
  const fromSync: Achievement[] = synced.notable.map((result) => ({
    id: `omni-${result.eventId}`,
    date: result.date as DateString,
    event: result.name,
    tier: result.category,
    location: result.online ? 'Online' : result.host,
    placement: result.placement,
    entrants: result.entrants,
    players: result.members.map((m) => handleFor(m.omnidexId)),
    online: result.online,
    madeCut: result.cutSize > 0 && result.cutSize < result.entrants && result.placement <= result.cutSize,
    placements:
      result.members.length > 1
        ? Object.fromEntries(result.members.map((m) => [handleFor(m.omnidexId), m.placement]))
        : undefined,
  }))
  const manual = manualAchievements.filter(
    (m) => !fromSync.some((s) => s.date === m.date && s.event === m.event),
  )
  return [...manual, ...fromSync]
}

/** Manual schedule plus synced Omnidex events that members have registered for. */
export function allUpcomingEvents(): TeamEvent[] {
  const pad = (n: number) => String(n).padStart(2, '0')
  const fromOmnidex: TeamEvent[] = synced.upcoming.map((event) => {
    const start = new Date(event.startsAt)
    return {
      id: `omni-${event.eventId}`,
      date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}` as DateString,
      time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
      title: event.name,
      type: 'tournament',
      location: event.online ? 'Online' : event.host,
      players: event.members.map(handleFor),
    }
  })
  return [...manualEvents, ...fromOmnidex]
}

/** Team-wide totals across every synced member. */
export function teamSummary() {
  const players = Object.values(synced.players)
  const wins = players.reduce((t, p) => t + p.wins, 0)
  const matches = players.reduce((t, p) => t + p.wins + p.losses + p.ties, 0)
  return {
    titles: synced.notable.filter((n) => n.placement === 1).length,
    matches,
    winRate: winRateOf(wins, matches),
    members: players.length,
  }
}
