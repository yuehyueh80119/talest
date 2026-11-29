// Shared TypeScript types for TALEST data (members, matches, decklists, achievements).

export interface NavLink {
  label: string
  href: string
}

export type Rarity = 'R' | 'SR' | 'SSR' | 'UR'

export interface CardStat {
  label: string
  value: string
}

export interface HonorCard {
  name: string
  title: string
  rarity: Rarity
  serial: string
  stats: CardStat[]
  flavor: string
}

export type CardElement = 'fire' | 'ice'

export interface Player {
  id: string
  /** In-game handle shown on the card */
  handle: string
  element: CardElement
  /** e.g. Aggro Specialist, Control Master */
  role: string
  /** Path to the player's photo; leave undefined to show the placeholder frame */
  photo?: string
  /** Win rate in percent (0–100); null until real data is filled in */
  winRate: number | null
  /** Recorded matches; null until real data is filled in */
  matches: number | null
  /** Short introduction shown on the back of the card */
  bio?: string
  /**
   * Grand Archive Omnidex player ID (the number in fractalofin.site/player/<id>.html).
   * When set, win rate and matches come from the daily results sync instead of the fields above.
   */
  omnidexId?: number
}

export type SocialPlatform = 'facebook' | 'x'

export interface SocialLink {
  platform: SocialPlatform
  label: string
  href: string
}

export type ContactTopic = 'sponsor' | 'scrim'

export interface ContactTopicOption {
  value: ContactTopic
  label: string
  description: string
}

/** Date written as 'YYYY-MM-DD' */
export type DateString = `${number}-${number}-${number}`

/** Omnidex event categories */
export type EventTier =
  | 'worlds'
  | 'nationals'
  | 'ascent'
  | 'regionals'
  | 'store-championships'
  | 'regular'

export interface Achievement {
  id: string
  date: DateString
  /** Tournament name */
  event: string
  tier: EventTier
  location: string
  /** Final rank: 1 = Champion, 2 = Runner-up … */
  placement: number
  /** Number of entrants, if known */
  entrants?: number
  /** Handles of the TALEST players involved */
  players: string[]
  online?: boolean
  /** Made the single-elimination top cut */
  madeCut?: boolean
  /** Each player's own placement, when several members placed in one event */
  placements?: Record<string, number>
}

export type TeamEventType = 'tournament' | 'scrim' | 'community'

export interface TeamEvent {
  id: string
  date: DateString
  /** e.g. '13:00' */
  time?: string
  title: string
  type: TeamEventType
  location: string
  /** Handles of the TALEST players taking part */
  players?: string[]
  /** Sign-up or details page */
  link?: string
}

/* ── Results synced from the Omnidex API (scripts/sync-results.ts) ── */

export interface SyncedEventResult {
  eventId: number
  name: string
  /** 'YYYY-MM-DD' */
  date: string
  category: EventTier
  online: boolean
  host: string
  country: string
  entrants: number
  /** Top-cut size; 0 when the event had no cut */
  cutSize: number
  placement: number | null
  /** Match wins, byes included (a bye counts as a win) */
  wins: number
  losses: number
  ties: number
  /** Byes received (already counted in wins) */
  byes: number
  /** Season-scoped Elo after the event, if reported */
  elo: number | null
  /** Global ranking (by CP) after the event; missing on results synced before ranks were stored */
  rank?: number | null
}

export interface SyncedPlayer {
  omnidexId: number
  username: string
  country: string
  events: SyncedEventResult[]
}

export interface SyncedUpcomingEvent {
  eventId: number
  name: string
  /** ISO date-time */
  startsAt: string
  category: EventTier
  online: boolean
  host: string
  /** Omnidex IDs of TALEST members registered */
  members: number[]
}

export interface SyncedResults {
  /** ISO date-time of the last successful sync; null before the first run */
  updatedAt: string | null
  players: Record<string, SyncedPlayer>
  upcoming: SyncedUpcomingEvent[]
}

/* ── Compact summary the site bundles (src/data/generated/site-results.json) ── */

export interface SitePlayerSummary {
  omnidexId: number
  username: string
  events: number
  wins: number
  losses: number
  ties: number
  /** Most recent Elo reported by Omnidex */
  elo: number | null
  /** Most recent global ranking reported by Omnidex */
  rank: number | null
}

export interface SiteNotableResult {
  eventId: number
  name: string
  date: string
  category: EventTier
  online: boolean
  host: string
  entrants: number
  cutSize: number
  /** Best placement among the members in this event */
  placement: number
  /** Members with a notable finish here, best first */
  members: { omnidexId: number; placement: number }[]
}

export interface SiteResults {
  updatedAt: string | null
  players: Record<string, SitePlayerSummary>
  notable: SiteNotableResult[]
  upcoming: SyncedUpcomingEvent[]
}
