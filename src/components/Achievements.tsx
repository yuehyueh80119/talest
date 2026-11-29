import { motion, useScroll } from 'framer-motion'
import { ChevronDown, Crown, Medal, RefreshCw, Swords, Trophy, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Achievement } from '../types'
import { formatDate, parseDate, placementLabel, tierLabels } from '../utils/format'
import { roster } from '../data/roster'
import { allAchievements, playerSummary, resultsUpdatedAt } from '../utils/results'
import CountUp from './CountUp'
import SectionHeading from './SectionHeading'

const achievements = allAchievements()
const sorted = [...achievements].sort(
  (a, b) => parseDate(b.date).getTime() - parseDate(a.date).getTime(),
)

/** Members whose current global rank (from the Omnidex sync) is in the top 100 */
const TOP_RANK = 100
const topRankedMembers = roster.filter((player) => {
  const rank = playerSummary(player.omnidexId)?.rank
  return rank != null && rank <= TOP_RANK
}).length

const stats: { label: string; value: number; icon: LucideIcon }[] = [
  { label: 'Champion', value: achievements.filter((a) => a.placement === 1).length, icon: Crown },
  { label: 'Top Cuts', value: achievements.filter((a) => a.madeCut).length, icon: Swords },
  { label: `Top ${TOP_RANK} Players`, value: topRankedMembers, icon: Medal },
]

interface MedalStyle {
  ring: string
  text: string
  glow: string
}

/** How many timeline entries show at first, and how many more each "Show more" adds. */
const INITIAL_COUNT = 8
const STEP = 10

const updatedLabel = resultsUpdatedAt
  ? new Date(resultsUpdatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  : null

const medalStyle = (placement: number): MedalStyle => {
  if (placement === 1)
    return {
      ring: 'from-[#FFF1C1] via-[#E8C674] to-[#9C7A2E]',
      text: 'text-[#E8C674]',
      glow: '232 198 116',
    }
  if (placement === 2)
    return {
      ring: 'from-white via-[#D7DBE2] to-[#7D8391]',
      text: 'text-[#D7DBE2]',
      glow: '215 219 226',
    }
  if (placement === 3)
    return {
      ring: 'from-[#F5C9A4] via-[#C9875A] to-[#7A4626]',
      text: 'text-[#D9996B]',
      glow: '201 135 90',
    }
  return {
    ring: 'from-frame-light via-frame to-frame-dark',
    text: 'text-frame',
    glow: '185 189 199',
  }
}

function MedalBadge({ placement }: { placement: number }) {
  const style = medalStyle(placement)
  const Icon = placement === 1 ? Crown : placement <= 3 ? Medal : Trophy
  return (
    <div
      className={`flex size-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br p-[2px] ${style.ring}`}
      style={{ boxShadow: `0 0 18px rgb(${style.glow} / 0.35)` }}
    >
      <div className="flex size-full items-center justify-center rounded-full bg-[#16181f]">
        <Icon className={`size-5 ${style.text}`} />
      </div>
    </div>
  )
}

function AchievementCard({ item }: { item: Achievement }) {
  const style = medalStyle(item.placement)
  return (
    <div className="rounded-[10px] bg-linear-to-br from-frame-light/70 via-frame/40 to-frame-dark/60 p-[2px]">
      <div className="rounded-[8px] bg-[#16181f] p-4 ring-1 ring-gilt/40 ring-inset">
        <div className="flex items-start gap-3">
          <MedalBadge placement={item.placement} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-serif text-lg font-bold ${style.text}`}>
                {placementLabel(item.placement)}
              </span>
              <span className="rounded-sm border border-gilt/40 px-1.5 py-0.5 font-serif text-[10px] tracking-wider text-gilt">
                {tierLabels[item.tier]}
              </span>
              {item.madeCut && item.placement !== 1 && (
                <span className="rounded-sm bg-accent-fire/15 px-1.5 py-0.5 font-serif text-[10px] font-semibold tracking-wider text-accent-fire">
                  Top Cut
                </span>
              )}
            </div>
            <h3 className="mt-0.5 truncate font-serif text-base font-semibold text-text-main">
              {item.event}
            </h3>
            <p className="mt-1 font-display text-xs tracking-wide text-text-muted">
              <span className="md:hidden">{formatDate(item.date)} · </span>
              {item.location}
              {item.entrants ? ` · ${item.entrants} players` : ''}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/5 pt-3">
          {item.players.map((player) => {
            // Several members in one event: each chip shows that player's own placement
            const own = item.placements?.[player]
            return (
              <span
                key={player}
                className="inline-flex items-center gap-1 rounded-sm bg-white/5 px-2 py-0.5 font-display text-[11px] text-text-main/80"
              >
                {player}
                {own !== undefined && (
                  <span className={`font-serif ${own === item.placement ? style.text : 'text-text-muted'}`}>
                    · {placementLabel(own)}
                  </span>
                )}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Achievements() {
  const [count, setCount] = useState(INITIAL_COUNT)
  const visible = sorted.slice(0, count)
  const remaining = sorted.length - visible.length
  const timelineRef = useRef<HTMLOListElement>(null)

  const showMore = () => setCount((current) => current + STEP)
  // Collapse back to the first entries and bring the top of the list back on screen,
  // since the button the visitor just pressed moves far up the page
  const showLess = () => {
    setCount(INITIAL_COUNT)
    timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  })

  return (
    <section id="achievements" className="relative scroll-mt-16 overflow-x-clip py-24">
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <SectionHeading eyebrow="ACHIEVEMENTS" title="Team Results" />

        {/* Stats strip, counted from the records below */}
        <ul className="mt-12 grid grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <motion.li
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -20px 0px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="rounded-sm border border-frame/20 bg-bg-secondary/70 px-4 py-5 text-center shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]"
            >
              <stat.icon className="mx-auto size-5 text-gilt" />
              <CountUp
                to={stat.value}
                className="mt-2 block font-display text-4xl font-bold text-text-main"
              />
              <p className="mt-1 font-serif text-xs tracking-widest text-text-muted">
                {stat.label}
              </p>
            </motion.li>
          ))}
        </ul>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-text-muted">
          <RefreshCw className="size-3" />
          {updatedLabel
            ? `Results from Grand Archive Omnidex, updated daily (last updated ${updatedLabel})`
            : 'Results from Grand Archive Omnidex, updated daily'}
        </p>

        {sorted.length === 0 && (
          <p className="mt-16 text-center font-serif text-text-muted">No top finishes yet.</p>
        )}

        {/* Timeline: line on the left on phones, centred with alternating cards on desktop */}
        <ol ref={timelineRef} className="relative mt-16">
          <div
            aria-hidden
            className="absolute bottom-0 left-6 top-0 w-px bg-frame/15 md:left-1/2 md:-translate-x-1/2"
          />
          <motion.div
            aria-hidden
            style={{ scaleY: scrollYProgress }}
            className="absolute bottom-0 left-6 top-0 w-px origin-top bg-linear-to-b from-accent-fire via-gilt to-accent-ice shadow-[0_0_8px_rgb(201_168_106/0.6)] md:left-1/2 md:-translate-x-1/2"
          />

          {visible.map((item, index) => {
            const onLeft = index % 2 === 0
            return (
              // The row decides when it is on screen (the node starts at scale 0, so it
              // can't), then the node and card animate through variants.
              <motion.li
                key={item.id}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: '0px 0px -20px 0px' }}
                className="relative pb-10 pl-16 last:pb-0 md:grid md:grid-cols-2 md:pl-0"
              >
                {/* Node */}
                <motion.span
                  aria-hidden
                  variants={{ hidden: { scale: 0, rotate: 45 }, shown: { scale: 1, rotate: 45 } }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="absolute left-6 top-5 size-3.5 -translate-x-1/2 border border-gilt bg-bg-primary shadow-[0_0_10px_rgb(201_168_106/0.6)] md:left-1/2"
                />
                {/* Date beside the node on desktop */}
                <p
                  className={`hidden pt-3.5 font-display text-sm tracking-widest text-text-muted md:block ${
                    onLeft ? 'order-2 pl-10' : 'order-1 pr-10 text-right'
                  }`}
                >
                  {formatDate(item.date)}
                </p>
                <motion.div
                  variants={{ hidden: { opacity: 0, x: onLeft ? -40 : 40 }, shown: { opacity: 1, x: 0 } }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className={onLeft ? 'md:order-1 md:pr-10' : 'md:order-2 md:pl-10'}
                >
                  <AchievementCard item={item} />
                </motion.div>
              </motion.li>
            )
          })}
        </ol>

        {sorted.length > INITIAL_COUNT && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={remaining > 0 ? showMore : showLess}
              className="inline-flex items-center gap-1.5 rounded-sm border border-frame/40 bg-linear-to-b from-[#3a3d46] to-[#23252c] px-5 py-2 font-serif text-sm font-semibold text-text-main transition hover:border-frame"
            >
              {remaining > 0 ? `Show ${Math.min(STEP, remaining)} more` : 'Show less'}
              <ChevronDown
                className={`size-4 transition-transform ${remaining > 0 ? '' : 'rotate-180'}`}
              />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default Achievements
