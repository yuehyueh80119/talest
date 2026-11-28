import { motion, useReducedMotion, type Variants } from 'framer-motion'
import { Crown, Medal, RotateCw, Swords, Trophy, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { Player } from '../types'
import { ordinal, tierLabels } from '../utils/format'
import { playerHighlights, playerSummary } from '../utils/results'
import { ArtWindow, CardFrame, CornerBadge, NamePlate, TypeLine } from './CardParts'
import { elementThemes } from './elementThemes'

const formatStat = (value: number | null, suffix = '') =>
  value === null ? '--' : `${value}${suffix}`

interface RosterCardProps {
  player: Player
  /** Position in the roster, shown in the corner badge */
  number: number
}

/** Front: name and portrait only. Click (or Enter / Space) flips it in 3D to the details on the back. */
function RosterCard({ player, number }: RosterCardProps) {
  const reduceMotion = useReducedMotion()
  const [isFlipped, setIsFlipped] = useState(false)
  const theme = elementThemes[player.element]
  const summary = playerSummary(player.omnidexId)
  const highlights = playerHighlights(player.omnidexId, 3)
  const winRate = summary?.winRate ?? player.winRate
  const matches = summary?.matches ?? player.matches
  const badge = <CornerBadge top="No." bottom={String(number).padStart(2, '0')} />

  const cardVariants: Variants = {
    rest: {
      y: 0,
      scale: 1,
      boxShadow: `0 0 0px 0px rgb(${theme.glow} / 0), 0 12px 24px -12px rgb(0 0 0 / 0.7)`,
    },
    hover: {
      y: reduceMotion ? 0 : -12,
      scale: reduceMotion ? 1 : 1.03,
      boxShadow: `0 0 36px 4px rgb(${theme.glow} / 0.5), 0 24px 40px -12px rgb(0 0 0 / 0.8)`,
    },
  }

  const sheenVariants: Variants = {
    rest: { opacity: 0, x: '-60%' },
    hover: { opacity: 1, x: '60%', transition: { duration: 0.7, ease: 'easeOut' } },
  }

  return (
    <motion.button
      type="button"
      onClick={() => setIsFlipped((flipped) => !flipped)}
      aria-pressed={isFlipped}
      aria-label={`${player.handle}, ${theme.label} ${player.role}. ${
        isFlipped ? 'Tap to flip back' : 'Tap to flip and see player stats'
      }`}
      variants={cardVariants}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className="relative mx-auto block aspect-[3/4] w-full max-w-sm cursor-pointer rounded-[12px] text-left outline-none [perspective:1200px] focus-visible:ring-2 focus-visible:ring-gilt"
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
        className="absolute inset-0 [transform-style:preserve-3d]"
      >
        {/* ── Front ── */}
        <div className="absolute inset-0 backface-hidden" aria-hidden={isFlipped}>
          <CardFrame>
            <NamePlate badge={badge} name={player.handle} element={player.element} />

            <ArtWindow>
              {player.photo ? (
                <img
                  src={player.photo}
                  alt={player.handle}
                  className="size-full object-cover object-top"
                />
              ) : (
                <>
                  <div className={`absolute inset-0 bg-linear-to-t ${theme.artTint}`} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-text-muted">
                    <UserRound className="size-12 opacity-50" />
                    <span className="font-serif text-[11px] tracking-widest">PORTRAIT</span>
                  </div>
                </>
              )}
            </ArtWindow>

            <TypeLine element={player.element}>
              Champion — {theme.label} · {player.role}
            </TypeLine>

            <p className="flex items-center justify-center gap-1.5 pb-0.5 font-serif text-[10px] tracking-[0.2em] text-frame/70">
              <RotateCw className="size-3" />
              Tap to flip
            </p>

            {/* Light sweep on hover */}
            <motion.div
              aria-hidden
              variants={sheenVariants}
              className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-white/15 to-transparent"
            />
          </CardFrame>
        </div>

        {/* ── Back ── */}
        <div
          className="absolute inset-0 backface-hidden [transform:rotateY(180deg)]"
          aria-hidden={!isFlipped}
        >
          <CardFrame>
            <NamePlate badge={badge} name={player.handle} element={player.element} />

            {/* Record: from the Omnidex sync when the player has an omnidexId, else the roster fields */}
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Win Rate', icon: Trophy, value: formatStat(winRate, '%'), accent: true },
                { label: 'Matches', icon: Swords, value: formatStat(matches), accent: false },
                // Global rank: no data source yet, so it shows a dash until the sync stores one
                { label: 'Rank', icon: Medal, value: formatStat(null), accent: false },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-sm border border-frame-dark bg-[#1e2129] px-1 py-1.5 text-center"
                >
                  <p className="flex items-center justify-center gap-1 text-[10px] text-text-muted">
                    <stat.icon className="size-3" />
                    {stat.label}
                  </p>
                  <p
                    className={`font-display text-lg font-bold leading-tight ${
                      stat.accent ? `${theme.text} brightness-125` : 'text-text-main'
                    }`}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
            {summary && (
              <p className="text-center font-display text-[10px] tracking-wide text-text-muted">
                {summary.wins}W {summary.losses}L {summary.ties}D · {summary.events} events
              </p>
            )}

            {/* Highlights from the results sync; falls back to the bio when there are none */}
            <div className="min-h-0 flex-1 overflow-hidden rounded-sm border border-frame-dark bg-parchment px-2.5 py-2 text-parchment-ink shadow-[inset_0_0_12px_rgb(120_100_70/0.18)]">
              <p className="font-serif text-[10px] font-semibold tracking-wider text-parchment-ink/60">
                {highlights ? 'Highlights' : 'Profile'}
              </p>
              {highlights ? (
                <>
                  <p className="mt-1 flex items-center gap-3 font-display text-sm font-bold">
                    <span className="inline-flex items-center gap-1">
                      <Crown className="size-3.5 text-[#a07a2c]" />
                      {highlights.titles} {highlights.titles === 1 ? 'Title' : 'Titles'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Swords className="size-3.5 text-parchment-ink/60" />
                      {highlights.topCuts} {highlights.topCuts === 1 ? 'Top Cut' : 'Top Cuts'}
                    </span>
                  </p>
                  <ul className="mt-2 space-y-2 border-t border-parchment-ink/15 pt-2">
                    {highlights.best.map((finish) => (
                      <li key={`${finish.date}-${finish.event}`} className="flex items-start gap-2">
                        <span
                          className={`w-9 shrink-0 font-display text-base leading-tight font-bold ${
                            finish.placement === 1 ? 'text-[#a07a2c]' : 'text-parchment-ink'
                          }`}
                        >
                          {ordinal(finish.placement)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-serif text-xs leading-tight font-semibold">
                            {finish.event}
                          </span>
                          <span className="block text-[10px] text-parchment-ink/60">
                            {tierLabels[finish.tier]} · {finish.entrants} players
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-1 text-sm leading-relaxed">{player.bio ?? '—'}</p>
              )}
            </div>

            <p className="flex items-center justify-center gap-1.5 pb-0.5 font-serif text-[10px] tracking-[0.2em] text-frame/70">
              <RotateCw className="size-3" />
              Tap to flip back
            </p>
          </CardFrame>
        </div>
      </motion.div>
    </motion.button>
  )
}

export default RosterCard
