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

type Side = 'fire' | 'ice'

/** Fanned hand of card backs behind the emblem: fire cards on the left, ice on the right. */
const FAN: { side: Side; rotate: number; lift: number }[] = [
  { side: 'fire', rotate: -42, lift: 0 },
  { side: 'fire', rotate: -21, lift: 8 },
  { side: 'ice', rotate: 21, lift: 8 },
  { side: 'ice', rotate: 42, lift: 0 },
]

const SIDE_STYLE: Record<Side, { tint: string; glow: string }> = {
  fire: { tint: 'from-[#3a1a0c] via-[#1d1410] to-[#120e10]', glow: 'rgb(249 115 22 / 0.35)' },
  ice: { tint: 'from-[#0b2236] via-[#101826] to-[#0e1119]', glow: 'rgb(56 189 248 / 0.35)' },
}

/** Card back in the site's frame style: brushed-silver frame, gilt trim, diamond lattice. */
function CardBack({ side }: { side: Side }) {
  const { tint, glow } = SIDE_STYLE[side]
  return (
    <div
      className="size-full rounded-[10px] bg-linear-to-br from-frame-light via-frame to-frame-dark p-[4px]"
      style={{ boxShadow: `0 10px 30px -8px rgb(0 0 0 / 0.7), 0 0 24px -6px ${glow}` }}
    >
      <div
        className={`relative size-full overflow-hidden rounded-[7px] bg-linear-to-b ${tint} ring-1 ring-gilt/70 ring-inset`}
      >
        {/* Diamond lattice */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(45deg, rgb(201 168 106 / 0.5) 1px, transparent 1px), linear-gradient(-45deg, rgb(201 168 106 / 0.5) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        />
        {/* Inner gilt border and centre diamond */}
        <div className="absolute inset-[7%] rounded-[4px] border border-gilt/50" />
        <div className="absolute left-1/2 top-1/2 size-[34%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gilt/60 bg-bg-primary/60" />
        <div className="absolute left-1/2 top-1/2 size-[18%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-gilt/40" />
        {/* Foil sheen */}
        <div className="absolute inset-0 bg-linear-to-tr from-transparent via-white/8 to-transparent" />
      </div>
    </div>
  )
}

function HeroEmblem() {
  const reduceMotion = useReducedMotion()

  return (
    <div aria-hidden className="relative aspect-square w-[min(28rem,82vw)] select-none">
      {/* Hand of card backs fanned out behind everything, swaying gently */}
      <motion.div
        animate={reduceMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0"
        style={{ transformOrigin: '50% 50%' }}
      >
        {FAN.map((card, i) => (
          <motion.div
            key={`card-${i}`}
            className="absolute left-1/2 top-[6%] aspect-[5/7] w-[26%] -ml-[13%]"
            style={{ transformOrigin: '50% 125%' }}
            initial={{ rotate: 0, opacity: 0 }}
            animate={{ rotate: card.rotate, y: -card.lift, opacity: 0.7 }}
            transition={{ duration: 0.9, delay: 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <CardBack side={card.side} />
          </motion.div>
        ))}
      </motion.div>

      {/* Dark backing so the emblem stays the focus over the cards */}
      <div className="absolute inset-[16%] rounded-full bg-bg-primary/85 shadow-[0_0_60px_20px_rgb(11_19_32/0.8)]" />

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
