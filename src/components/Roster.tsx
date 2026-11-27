import { motion } from 'framer-motion'
import { roster } from '../data/roster'
import RosterCard from './RosterCard'

function Roster() {
  return (
    <section id="members" className="relative scroll-mt-16 py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <p className="font-display text-sm font-semibold tracking-[0.4em] text-accent-ice">
            ROSTER
          </p>
          <h2 className="mt-3 text-4xl font-bold sm:text-5xl">核心成員</h2>
          <div className="mx-auto mt-5 h-1 w-24 bg-linear-to-r from-accent-fire to-accent-ice" />
        </motion.div>

        <ul className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {roster.map((player, index) => (
            <motion.li
              key={player.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <RosterCard player={player} />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default Roster
