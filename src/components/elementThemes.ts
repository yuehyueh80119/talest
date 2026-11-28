import { Flame, Snowflake, type LucideIcon } from 'lucide-react'
import type { CardElement } from '../types'

export interface ElementTheme {
  label: string
  english: string
  icon: LucideIcon
  orb: string
  text: string
  artTint: string
  /** rgb triplet for glows */
  glow: string
}

export const elementThemes: Record<CardElement, ElementTheme> = {
  fire: {
    label: 'Fire',
    english: 'Fire',
    icon: Flame,
    orb: 'from-amber-300 via-accent-fire to-accent-fire-deep',
    text: 'text-accent-fire-deep',
    artTint: 'from-accent-fire/30 via-accent-fire-deep/10 to-transparent',
    glow: '249 115 22',
  },
  ice: {
    label: 'Ice',
    english: 'Ice',
    icon: Snowflake,
    orb: 'from-sky-100 via-accent-ice to-accent-ice-deep',
    text: 'text-accent-ice-deep',
    artTint: 'from-accent-ice/30 via-accent-ice-deep/10 to-transparent',
    glow: '56 189 248',
  },
}
