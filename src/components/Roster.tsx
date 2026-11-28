import { motion } from 'framer-motion'
import { roster } from '../data/roster'
import RosterCard from './RosterCard'
import SectionHeading from './SectionHeading'

function Roster() {
  return (
    <section id="members" className="relative scroll-mt-16 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionHeading eyebrow="ROSTER" title="核心成員" />
        <p className="mt-4 text-center text-sm text-text-muted">
          共 <span className="font-display text-base font-bold text-text-main">{roster.length}</span>{' '}
          位選手
        </p>

        <p className="mt-6 text-center text-xs text-text-muted sm:hidden">← 左右滑動查看更多 →</p>

        {/*
          Phone: a horizontal swipe row. sm and up: wrapped rows, last row centred.
          Cards are dealt in: flipped from their back, fanned, then squared up.
        */}
        <ul
          className="-mx-6 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-8 pt-6 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:snap-none sm:flex-wrap sm:justify-center sm:gap-6 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {roster.map((player, index) => (
              // The li is never rotated, so its on-screen check uses the card's real
              // position; the flip-in runs on the inner div through variants.
              <motion.li
                key={player.id}
                id={`member-${player.id}`}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: '-40px 0px' }}
                className="w-[72vw] max-w-[300px] shrink-0 scroll-mt-24 snap-center [perspective:1400px] sm:w-[calc(50%-12px)] sm:max-w-none lg:w-[calc(25%-18px)]"
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 120, rotateY: -100, rotateZ: ((index % 4) - 1.5) * 6 },
                    shown: { opacity: 1, y: 0, rotateY: 0, rotateZ: 0 },
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 90,
                    damping: 16,
                    delay: 0.15 + (index % 4) * 0.1,
                  }}
                >
                  <RosterCard player={player} number={index + 1} />
                </motion.div>
              </motion.li>
            ))}
        </ul>
      </div>
    </section>
  )
}

export default Roster
