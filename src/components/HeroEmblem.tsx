import { motion, useReducedMotion } from 'framer-motion'
import Logo from './Logo'

// Fire & ice emblem for the hero: the TALEST mark over a slowly turning fire/ice split,
// with embers rising on the fire side and ice shards drifting down on the ice side.
// Purely decorative, so it carries no team data and needs no updates.

/** Small deterministic pseudo-random sequence, so particle layout is stable between renders. */
const seeded = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

const EMBERS = Array.from({ length: 16 }, (_, i) => ({
  left: 8 + seeded(i + 1) * 36, // % from left, fire half
  size: 2 + seeded(i + 21) * 4, // px
  drift: (seeded(i + 41) - 0.5) * 60, // px sideways while rising
  duration: 4 + seeded(i + 61) * 4,
  delay: seeded(i + 81) * 6,
}))

const SHARDS = Array.from({ length: 12 }, (_, i) => ({
  left: 56 + seeded(i + 101) * 36, // % from left, ice half
  width: 3 + seeded(i + 121) * 4, // px
  height: 10 + seeded(i + 141) * 14, // px
  drift: (seeded(i + 161) - 0.5) * 40,
  spin: (seeded(i + 181) - 0.5) * 240,
  duration: 6 + seeded(i + 201) * 5,
  delay: seeded(i + 221) * 7,
}))

function HeroEmblem() {
  const reduceMotion = useReducedMotion()

  return (
    <div aria-hidden className="relative aspect-square w-[min(28rem,82vw)] select-none">
      {/* Fire / ice split disc, turning slowly */}
      <motion.div
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-[6%] rounded-full opacity-90 blur-[2px]"
        style={{
          background:
            'linear-gradient(135deg, rgb(249 115 22 / 0.42) 0%, rgb(234 88 12 / 0.1) 49.4%, rgb(201 168 106 / 0.85) 50%, rgb(2 132 199 / 0.1) 50.6%, rgb(56 189 248 / 0.42) 100%)',
          maskImage: 'radial-gradient(circle, black 45%, transparent 71%)',
          WebkitMaskImage: 'radial-gradient(circle, black 45%, transparent 71%)',
        }}
      />

      {/* Gilt rings, counter-rotating */}
      <motion.div
        animate={reduceMotion ? undefined : { rotate: -360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-[3%] rounded-full border border-dashed border-gilt/30"
      />
      <div className="absolute inset-[14%] rounded-full border border-gilt/40 shadow-[0_0_40px_-10px_rgb(201_168_106/0.5)]" />
      <div className="absolute inset-[24%] rotate-45 border border-frame/25" />

      {/* Embers rising on the fire side */}
      {!reduceMotion &&
        EMBERS.map((ember, i) => (
          <motion.span
            key={`ember-${i}`}
            className="absolute bottom-[12%] rounded-full bg-amber-300"
            style={{
              left: `${ember.left}%`,
              width: ember.size,
              height: ember.size,
              boxShadow: '0 0 8px 2px rgb(249 115 22 / 0.8)',
            }}
            initial={{ opacity: 0 }}
            animate={{ y: [0, -260], x: [0, ember.drift], opacity: [0, 1, 0.8, 0], scale: [1, 1, 0.4] }}
            transition={{ duration: ember.duration, delay: ember.delay, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}

      {/* Ice shards drifting down on the ice side */}
      {!reduceMotion &&
        SHARDS.map((shard, i) => (
          <motion.span
            key={`shard-${i}`}
            className="absolute top-[10%] bg-linear-to-b from-white to-accent-ice"
            style={{
              left: `${shard.left}%`,
              width: shard.width,
              height: shard.height,
              clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)',
              filter: 'drop-shadow(0 0 6px rgb(56 189 248 / 0.9))',
            }}
            initial={{ opacity: 0 }}
            animate={{ y: [0, 240], x: [0, shard.drift], rotate: [0, shard.spin], opacity: [0, 0.95, 0.8, 0] }}
            transition={{ duration: shard.duration, delay: shard.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}

      {/* Emblem, floating, lit orange from the left and cyan from the right */}
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <div
          style={{
            filter:
              'drop-shadow(-14px 0 28px rgb(249 115 22 / 0.55)) drop-shadow(14px 0 28px rgb(56 189 248 / 0.55))',
          }}
        >
          <Logo variant="mark" className="h-44 sm:h-52" />
        </div>
      </motion.div>
    </div>
  )
}

export default HeroEmblem
