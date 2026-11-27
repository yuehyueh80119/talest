import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { Crown, Flame, Snowflake } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import { honorCard } from '../data/honorCard'
import Logo from './Logo'

const MAX_TILT = 15 // degrees
const spring = { stiffness: 200, damping: 20, mass: 0.5 }

function HonorCard() {
  const reduceMotion = useReducedMotion()
  const [isActive, setIsActive] = useState(false)

  // Pointer position over the card, -0.5 … 0.5 on each axis
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, spring)
  const y = useSpring(py, spring)

  const rotateX = useTransform(y, [-0.5, 0.5], [MAX_TILT, -MAX_TILT])
  const rotateY = useTransform(x, [-0.5, 0.5], [-MAX_TILT, MAX_TILT])

  // Light follows the pointer
  const glareX = useTransform(x, [-0.5, 0.5], [0, 100])
  const glareY = useTransform(y, [-0.5, 0.5], [0, 100])
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgb(255 255 255 / 0.45), transparent 45%)`

  // Holographic foil bands shift opposite to the pointer
  const foilX = useTransform(x, [-0.5, 0.5], [100, 0])
  const foilY = useTransform(y, [-0.5, 0.5], [100, 0])
  const foilPosition = useMotionTemplate`${foilX}% ${foilY}%`

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - rect.left) / rect.width - 0.5)
    py.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const reset = () => {
    setIsActive(false)
    px.set(0)
    py.set(0)
  }

  const { name, title, rarity, serial, stats, flavor } = honorCard

  return (
    <div className="[perspective:1200px]">
      <motion.div
        animate={reduceMotion || isActive ? { y: 0 } : { y: [0, -12, 0] }}
        transition={
          reduceMotion || isActive
            ? { duration: 0.3 }
            : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <motion.div
          onPointerEnter={() => setIsActive(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={reset}
          style={{
            rotateX: reduceMotion ? 0 : rotateX,
            rotateY: reduceMotion ? 0 : rotateY,
            transformStyle: 'preserve-3d',
          }}
          className="relative aspect-[5/7] w-72 cursor-pointer select-none sm:w-80"
          role="img"
          aria-label={`${name} ${title}，稀有度 ${rarity}`}
        >
          {/* Glow behind the card */}
          <div
            aria-hidden
            className={`absolute -inset-4 rounded-3xl bg-linear-to-br from-accent-fire/50 to-accent-ice/50 blur-2xl transition-opacity duration-500 ${
              isActive ? 'opacity-90' : 'opacity-50'
            }`}
          />

          {/* Fire → ice border */}
          <div className="relative h-full rounded-2xl bg-linear-to-br from-accent-fire via-accent-fire-deep/60 to-accent-ice p-[2px] shadow-2xl">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[14px] bg-bg-secondary">
              {/* Header */}
              <div
                className="flex items-center justify-between px-4 pt-4"
                style={{ transform: 'translateZ(30px)' }}
              >
                <span className="inline-flex items-center gap-1 rounded-sm bg-linear-to-r from-amber-300 via-accent-fire to-accent-fire-deep px-2 py-0.5 font-display text-xs font-bold tracking-widest text-bg-primary">
                  <Crown className="size-3" />
                  {rarity}
                </span>
                <span className="font-display text-xs tracking-widest text-text-muted">
                  {serial}
                </span>
              </div>

              {/* Art: diagonal fire / ice split */}
              <div
                className="relative mx-4 mt-3 flex-1 overflow-hidden rounded-lg border border-white/10"
                style={{ transform: 'translateZ(20px)' }}
              >
                <div className="absolute inset-0 bg-linear-to-br from-accent-fire/70 to-accent-fire-deep/30 [clip-path:polygon(0_0,100%_0,0_100%)]" />
                <div className="absolute inset-0 bg-linear-to-tl from-accent-ice/70 to-accent-ice-deep/30 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(11_19_32/0.1),rgb(11_19_32/0.75))]" />
                <Flame className="absolute left-3 top-3 size-5 text-white/80" />
                <Snowflake className="absolute bottom-3 right-3 size-5 text-white/80" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Logo className="h-20 drop-shadow-[0_0_18px_rgb(255_255_255/0.35)]" />
                </div>
              </div>

              {/* Name */}
              <div className="px-4 pt-3 text-center" style={{ transform: 'translateZ(25px)' }}>
                <p className="font-display text-xl font-bold tracking-[0.25em]">{name}</p>
                <p className="text-sm text-text-muted">{title}</p>
              </div>

              {/* Stats */}
              <div
                className="mx-4 mt-3 grid grid-cols-3 divide-x divide-white/10 rounded-md border border-accent-ice/20 bg-bg-primary/60 py-2"
                style={{ transform: 'translateZ(20px)' }}
              >
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <p className="font-display text-lg font-bold text-accent-ice">{stat.value}</p>
                    <p className="text-[11px] text-text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>

              <p className="px-4 pb-4 pt-3 text-center text-xs italic text-text-muted">
                {flavor}
              </p>

              {/* Holographic foil */}
              <motion.div
                aria-hidden
                className={`pointer-events-none absolute inset-0 mix-blend-color-dodge transition-opacity duration-300 ${
                  isActive ? 'opacity-25' : 'opacity-0'
                }`}
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(115deg, #f97316 0%, #facc15 7%, #4ade80 14%, #38bdf8 21%, #a78bfa 28%, #f472b6 35%, #f97316 42%)',
                  backgroundSize: '300% 300%',
                  backgroundPosition: foilPosition,
                }}
              />
              {/* Glare */}
              <motion.div
                aria-hidden
                className={`pointer-events-none absolute inset-0 mix-blend-overlay transition-opacity duration-300 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ backgroundImage: glare }}
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default HonorCard
