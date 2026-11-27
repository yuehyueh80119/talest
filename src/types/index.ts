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

export interface SignatureDeck {
  name: string
  archetype: string
}

export interface Player {
  id: string
  /** In-game handle shown on the card */
  handle: string
  element: CardElement
  /** e.g. 快攻手, 控制大師 */
  role: string
  /** Path to the player's photo; leave undefined to show the placeholder frame */
  photo?: string
  deck: SignatureDeck
  /** Win rate in percent (0–100); null until real data is filled in */
  winRate: number | null
  /** Recorded matches; null until real data is filled in */
  matches: number | null
}

export type SocialPlatform = 'discord' | 'x' | 'youtube'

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
