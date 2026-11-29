import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { roster } from '../data/roster'
import { useSwipeRow } from '../hooks/useSwipeRow'
import type { Player } from '../types'
import RosterCard from './RosterCard'
import SectionHeading from './SectionHeading'

/** Cards per row at the current width, matching the list's Tailwind classes below. */
const columnQueries = [
  { query: '(min-width: 1024px)', columns: 4 }, // lg
  { query: '(min-width: 640px)', columns: 2 }, // sm
]
const readColumns = () =>
  typeof window === 'undefined'
    ? 4
    : (columnQueries.find(({ query }) => window.matchMedia(query).matches)?.columns ?? 1)

function useColumns() {
  const [columns, setColumns] = useState(readColumns)
  useEffect(() => {
    const lists = columnQueries.map(({ query }) => window.matchMedia(query))
    const update = () => setColumns(readColumns())
    lists.forEach((list) => list.addEventListener('change', update))
    return () => lists.forEach((list) => list.removeEventListener('change', update))
  }, [])
  return columns
}

/**
 * Lays fire and ice out as a checkerboard for the given number of columns (on a single
 * swipe row that is simply fire, ice, fire …). Each element keeps its order from roster.ts;
 * if one side runs out, the other fills the remaining spots. The last row is centred on the
 * page, so its cells are shifted by the empty space on either side.
 */
const checkerboard = (players: Player[], columns: number): Player[] => {
  const fire = players.filter((player) => player.element === 'fire')
  const ice = players.filter((player) => player.element === 'ice')
  const lastRow = Math.floor((players.length - 1) / columns)
  const lastRowCount = players.length - lastRow * columns
  const lastRowOffset = Math.floor((columns - lastRowCount) / 2)

  return players.map((_, index) => {
    const row = Math.floor(index / columns)
    const column = (index % columns) + (row === lastRow ? lastRowOffset : 0)
    const wantFire = columns === 1 ? index % 2 === 0 : (row + column) % 2 === 0
    const [preferred, other] = wantFire ? [fire, ice] : [ice, fire]
    return (preferred.shift() ?? other.shift()) as Player
  })
}

/**
 * Each player's No. badge: their spot in the desktop (4-column) layout, read left to right,
 * so the desktop grid counts 01, 02, 03 … The same numbers are used at every screen width.
 */
const rosterNumbers = new Map(checkerboard(roster, 4).map((player, index) => [player.id, index + 1]))

function Roster() {
  const columns = useColumns()
  const orderedRoster = useMemo(() => checkerboard(roster, columns), [columns])
  // Phone swipe row: sideways swipes move the cards without also scrolling the page
  const rowRef = useRef<HTMLUListElement>(null)
  useSwipeRow(rowRef, columns === 1)

  return (
    <section id="members" className="relative scroll-mt-16 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading eyebrow="ROSTER" title="Core Members" />
        <p className="mt-4 text-center text-sm text-text-muted">
          <span className="font-display text-base font-bold text-text-main">{roster.length}</span> players
        </p>

        <p className="mt-6 text-center text-xs text-text-muted sm:hidden">← Swipe to see more →</p>

        {/*
          Phone: a horizontal swipe row (overflow-y hidden: a sideways row would otherwise also
          scroll up and down inside itself, cutting off the cards). sm and up: wrapped rows,
          last row centred.
          Cards are dealt in: flipped from their back, fanned, then squared up.
        */}
        <ul
          ref={rowRef}
          className="-mx-6 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden px-6 pb-8 pt-6 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:snap-none sm:flex-wrap sm:justify-center sm:gap-6 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {orderedRoster.map((player, index) => (
              // The li is never rotated, so its on-screen check uses the card's real
              // position; the flip-in runs on the inner div through variants.
              <motion.li
                key={player.id}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: '0px 0px -20px 0px' }}
                className="w-[72vw] max-w-[300px] shrink-0 snap-center [perspective:1400px] sm:w-[calc(50%-12px)] sm:max-w-none lg:w-[calc(25%-18px)]"
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 120, rotateY: -100, rotateZ: ((index % 4) - 1.5) * 6 },
                    shown: { opacity: 1, y: 0, rotateY: 0, rotateZ: 0 },
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 150,
                    damping: 20,
                    delay: 0.05 + (index % 4) * 0.06,
                  }}
                >
                  <RosterCard player={player} number={rosterNumbers.get(player.id) ?? index + 1} />
                </motion.div>
              </motion.li>
            ))}
        </ul>
      </div>
    </section>
  )
}

export default Roster
