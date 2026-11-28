import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import type { CardElement } from '../types'
import { elementThemes } from './elementThemes'
import Logo from './Logo'

// Fire & ice emblem for the hero: the TALEST mark over a slowly turning fire/ice split,
// with embers rising on the fire side, ice shards drifting down on the ice side, and a fanned
// hand of champion-style cards behind it.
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

/** Fanned hand of face-up cards behind the emblem: fire cards on the left, ice on the right. */
const FAN: { element: CardElement; name: string; rarity: string; cost: string; rotate: number; lift: number }[] = [
  { element: 'fire', name: '灰燼守望', rarity: 'R', cost: '3', rotate: -42, lift: 0 },
  { element: 'fire', name: '烈焰之刃', rarity: 'SR', cost: '5', rotate: -21, lift: 8 },
  { element: 'ice', name: '霜晶之盾', rarity: 'SR', cost: '4', rotate: 21, lift: 8 },
  { element: 'ice', name: '寒冰誓約', rarity: 'R', cost: '2', rotate: 42, lift: 0 },
]

/**
 * Small champion-style card face in the same frame language as CardParts (silver frame, gilt
 * trim, name plate + element orb, art window, type line, parchment rules box, stat gem).
 * Sized in container units so it scales with the emblem instead of CardParts' fixed sizes.
 */
function MiniCard({
  element,
  name,
  rarity,
  cost,
  sheenDelay,
  animateSheen,
}: (typeof FAN)[number] & { sheenDelay: number; animateSheen: boolean }) {
  const theme = elementThemes[element]
  const Icon = theme.icon
  return (
    <div
      className="size-full rounded-[7cqw] bg-linear-to-br from-frame-light via-frame to-frame-dark p-[3cqw]"
      style={{ boxShadow: `0 10px 30px -8px rgb(0 0 0 / 0.7), 0 0 24px -6px rgb(${theme.glow} / 0.45)` }}
    >
      <div className="relative flex size-full flex-col gap-[3cqw] overflow-hidden rounded-[5cqw] bg-[#16181f] p-[4cqw] ring-1 ring-gilt/70 ring-inset">
        {/* Name plate: rarity badge, name, element orb */}
        <div className="flex items-center gap-[3cqw]">
          <div className="flex size-[17cqw] shrink-0 items-center justify-center rounded-full border-[1.5cqw] border-frame bg-linear-to-b from-[#2a2d36] to-[#111318] font-display text-[6cqw] font-bold text-text-main">
            {rarity}
          </div>
          <div className="min-w-0 flex-1 rounded-[1.5cqw] border border-frame-dark bg-linear-to-b from-[#e9ebef] to-[#c3c7cf] px-[3cqw] py-[1.5cqw]">
            <p className="truncate font-serif text-[8cqw] leading-tight font-bold text-parchment-ink">{name}</p>
          </div>
          <div
            className={`flex size-[14cqw] shrink-0 items-center justify-center rounded-full border-[1.5cqw] border-frame bg-linear-to-br ${theme.orb}`}
          >
            <Icon className="size-[8cqw] text-white" />
          </div>
        </div>

        {/* Art window */}
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[1.5cqw] border border-frame-dark bg-bg-primary">
          <div className={`absolute inset-0 bg-linear-to-br ${theme.artTint}`} />
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'linear-gradient(45deg, rgb(201 168 106 / 0.5) 1px, transparent 1px), linear-gradient(-45deg, rgb(201 168 106 / 0.5) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <Icon
              className="size-[40cqw] text-white/80"
              style={{ filter: `drop-shadow(0 0 10px rgb(${theme.glow} / 0.9))` }}
            />
          </div>
        </div>

        {/* Type line */}
        <div className="flex items-center gap-[2cqw] rounded-[1.5cqw] border border-frame-dark bg-linear-to-b from-[#e9ebef] to-[#c3c7cf] px-[3cqw] py-[1cqw]">
          <Icon className={`size-[5cqw] shrink-0 ${theme.text}`} />
          <p className="truncate font-serif text-[5.5cqw] font-semibold text-parchment-ink">
            Spell — {theme.english}
          </p>
        </div>

        {/* Rules box with faux text lines and a stat gem */}
        <div className="relative h-[22%] shrink-0 rounded-[1.5cqw] border border-frame-dark bg-parchment px-[4cqw] py-[3cqw]">
          <div className="space-y-[2.5cqw]">
            <div className="h-[2cqw] w-[85%] rounded-full bg-parchment-ink/25" />
            <div className="h-[2cqw] w-[70%] rounded-full bg-parchment-ink/25" />
            <div className="h-[2cqw] w-[50%] rounded-full bg-parchment-ink/25" />
          </div>
          <div
            className={`absolute -right-[1.5cqw] -bottom-[1.5cqw] flex size-[15cqw] items-center justify-center rounded-[2.5cqw] border-[1.5cqw] border-frame bg-linear-to-br ${theme.orb}`}
          >
            <span className="font-display text-[8cqw] font-bold text-white drop-shadow">{cost}</span>
          </div>
        </div>

        {/* Holographic foil sheen sweeping across now and then */}
        {animateSheen && (
          <motion.div
            className="pointer-events-none absolute inset-y-0 -left-full w-[70%] mix-blend-screen"
            style={{
              background:
                'linear-gradient(105deg, transparent 20%, rgb(255 255 255 / 0.15) 40%, rgb(253 186 116 / 0.35) 47%, rgb(186 230 253 / 0.4) 53%, rgb(255 255 255 / 0.15) 60%, transparent 80%)',
            }}
            animate={{ x: ['0%', '320%'] }}
            transition={{ duration: 1.6, delay: sheenDelay, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut' }}
          />
        )}
      </div>
    </div>
  )
}

function HeroEmblem() {
  const reduceMotion = useReducedMotion()
  // Hovering the emblem spreads the hand a little wider, like picking it up
  const [spread, setSpread] = useState(false)

  return (
    <div
      aria-hidden
      onPointerEnter={() => setSpread(true)}
      onPointerLeave={() => setSpread(false)}
      className="relative aspect-square w-[min(28rem,82vw)] select-none"
    >
      {/* Hand of cards fanned out behind everything, swaying gently */}
      <motion.div
        animate={reduceMotion ? undefined : { rotate: [-1.5, 1.5, -1.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0"
        style={{ transformOrigin: '50% 50%' }}
      >
        {FAN.map((card, i) => (
          <motion.div
            key={`card-${i}`}
            className="@container absolute left-1/2 top-[6%] aspect-[5/7] w-[26%] -ml-[13%]"
            style={{ transformOrigin: '50% 125%' }}
            initial={{ rotate: 0, opacity: 0 }}
            animate={{
              rotate: card.rotate * (spread ? 1.12 : 1),
              y: -card.lift - (spread ? 14 : 0),
              opacity: 0.9,
            }}
            transition={{ duration: spread ? 0.5 : 0.9, delay: spread ? 0 : 0.3 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <MiniCard {...card} sheenDelay={1.5 + i * 0.25} animateSheen={!reduceMotion} />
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
