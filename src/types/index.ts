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
  /** e.g. 快攻手, 控制大師 */
  role: string
  /** Path to the player's photo; leave undefined to show the placeholder frame */
  photo?: string
  /** Win rate in percent (0–100); null until real data is filled in */
  winRate: number | null
  /** Recorded matches; null until real data is filled in */
  matches: number | null
  /** Short introduction shown on the back of the card */
  bio?: string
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

export type EventTier = 'ascent' | 'regional' | 'store' | 'online'

export interface Achievement {
  id: string
  date: DateString
  /** Tournament name */
  event: string
  tier: EventTier
  location: string
  /** Final rank: 1 = 冠軍, 2 = 亞軍 … */
  placement: number
  /** Number of entrants, if known */
  entrants?: number
  /** Handles of the TALEST players involved */
  players: string[]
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
