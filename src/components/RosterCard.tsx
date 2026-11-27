import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { Flame, Layers, Snowflake, UserRound, type LucideIcon } from 'lucide-react'
import type { CardElement, Player } from '../types'

interface ElementStyle {
  label: string
  icon: LucideIcon
  /** Resting border gradient */
  frame: string
  /** Full-strength border shown on hover */
  frameActive: string
  badge: string
  accentText: string
  photoTint: string
  /** rgb triplet used for the animated glow */
  glow: string
}

const elementStyles: Record<CardElement, ElementStyle> = {
  fire: {
    label: '火屬性',
    icon: Flame,
    frame: 'from-accent-fire/50 via-white/5 to-accent-fire-deep/30',
    frameActive: 'from-accent-fire via-amber-300 to-accent-fire-deep',
    badge: 'border-accent-fire/40 bg-accent-fire/10 text-accent-fire',
    accentText: 'text-accent-fire',
    photoTint: 'from-accent-fire/25 to-transparent',
    glow: '249 115 22',
  },
  ice: {
    label: '冰屬性',
    icon: Snowflake,
    frame: 'from-accent-ice/50 via-white/5 to-accent-ice-deep/30',
    frameActive: 'from-accent-ice via-sky-200 to-accent-ice-deep',
    badge: 'border-accent-ice/40 bg-accent-ice/10 text-accent-ice',
    accentText: 'text-accent-ice',
    photoTint: 'from-accent-ice/25 to-transparent',
    glow: '56 189 248',
  },
}

const formatStat = (value: number | null, suffix = '') =>
  value === null ? '--' : `${value}${suffix}`

interface RosterCardProps {
  player: Player
}

function RosterCard({ player }: RosterCardProps) {
  const reduceMotion = useReducedMotion()
  const style = elementStyles[player.element]
  const ElementIcon = style.icon

  const cardVariants: Variants = {
    rest: {
      y: 0,
      scale: 1,
      boxShadow: `0 0 0px 0px rgb(${style.glow} / 0), 0 10px 20px -10px rgb(0 0 0 / 0.6)`,
    },
    hover: {
      y: reduceMotion ? 0 : -12,
      scale: reduceMotion ? 1 : 1.03,
      boxShadow: `0 0 36px 2px rgb(${style.glow} / 0.45), 0 24px 40px -12px rgb(0 0 0 / 0.7)`,
    },
  }

  const glowVariants: Variants = {
    rest: { opacity: 0 },
    hover: { opacity: 1 },
  }

  return (
    <motion.article
      variants={cardVariants}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      tabIndex={0}
      aria-label={`${player.handle}，${style.label}-${player.role}`}
      className="relative mx-auto aspect-[3/4] w-full max-w-sm rounded-xl outline-none"
    >
      {/* Border: resting gradient, brightened on hover */}
      <div className={`absolute inset-0 rounded-xl bg-linear-to-br ${style.frame}`} />
      <motion.div
        variants={glowVariants}
        transition={{ duration: 0.25 }}
        className={`absolute inset-0 rounded-xl bg-linear-to-br ${style.frameActive}`}
      />

      <div className="absolute inset-[2px] flex flex-col gap-3 overflow-hidden rounded-[10px] bg-bg-secondary p-3">
        {/* Header: ID + element / role */}
        <header className="flex items-start justify-between gap-2">
          <h3 className="truncate font-display text-xl font-bold tracking-wider text-text-main">
            {player.handle}
          </h3>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${style.badge}`}
          >
            <ElementIcon className="size-3" />
            {style.label}-{player.role}
          </span>
        </header>

        {/* Photo frame */}
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-white/10 bg-bg-primary">
          {player.photo ? (
            <img
              src={player.photo}
              alt={player.handle}
              className="size-full object-cover object-top"
            />
          ) : (
            <>
              <div className={`absolute inset-0 bg-linear-to-t ${style.photoTint}`} />
              <div className="absolute inset-2 flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-white/15 text-text-muted">
                <UserRound className="size-10 opacity-60" />
                <span className="text-xs">選手形象照</span>
              </div>
            </>
          )}
        </div>

        {/* Signature deck */}
        <div className="rounded-md border border-white/5 bg-bg-primary/60 px-3 py-2">
          <p className="flex items-center gap-1 font-display text-[10px] font-semibold tracking-[0.2em] text-text-muted">
            <Layers className="size-3" />
            SIGNATURE DECK
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-text-main">
            {player.deck.name}
          </p>
          <p className={`truncate text-xs ${style.accentText}`}>{player.deck.archetype}</p>
        </div>

        {/* Stats */}
        <div className="flex items-end justify-between px-1">
          <div>
            <p className="text-[11px] text-text-muted">勝率</p>
            <p className={`font-display text-2xl font-bold leading-none ${style.accentText}`}>
              {formatStat(player.winRate, '%')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-text-muted">出賽場次</p>
            <p className="font-display text-lg font-semibold leading-none text-text-main">
              {formatStat(player.matches)}
            </p>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export default RosterCard
