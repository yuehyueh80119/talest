import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import { Flame, Snowflake } from 'lucide-react'
import { useState, type PointerEvent } from 'react'
import { honorCard } from '../data/honorCard'
import { ArtWindow, CardFrame, CornerBadge, NamePlate, RulesBox, TypeLine } from './CardParts'
import Logo from './Logo'
import { teamSummary } from '../utils/results'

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

  const { name, title, rarity, serial, flavor } = honorCard
  const team = teamSummary()
  const stats = honorCard.stats.map((stat) => {
    if (team.matches === 0) return stat
    if (stat.label === 'Champion') return { ...stat, value: String(team.titles) }
    if (stat.label === 'Win Rate') return { ...stat, value: `${team.winRate}%` }
    return stat
  })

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
          className="relative aspect-[5/7] w-72 rounded-[12px] cursor-pointer select-none sm:w-80"
          role="img"
          aria-label={`${name} ${title}, rarity ${rarity}`}
        >
          {/* Glow behind the card */}
          <div
            aria-hidden
            className={`absolute -inset-4 rounded-3xl bg-linear-to-br from-accent-fire/40 via-gilt/20 to-accent-ice/40 blur-2xl transition-opacity duration-500 ${
              isActive ? 'opacity-90' : 'opacity-50'
            }`}
          />

          <CardFrame>
            <div style={{ transform: 'translateZ(30px)' }}>
              <NamePlate
                badge={<CornerBadge top="Rank" bottom={rarity} />}
                name={name}
                element="fire"
              />
            </div>

            <ArtWindow>
              <div className="absolute inset-0 bg-linear-to-br from-accent-fire/70 to-accent-fire-deep/30 [clip-path:polygon(0_0,100%_0,0_100%)]" />
              <div className="absolute inset-0 bg-linear-to-tl from-accent-ice/70 to-accent-ice-deep/30 [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(11_19_32/0.1),rgb(11_19_32/0.75))]" />
              {/* Arcane rings */}
              <div className="absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gilt/40" />
              <div className="absolute left-1/2 top-1/2 size-28 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white/25" />
              <Flame className="absolute left-2 top-2 size-4 text-white/80" />
              <Snowflake className="absolute bottom-2 right-2 size-4 text-white/80" />
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ transform: 'translateZ(20px)' }}
              >
                <Logo variant="mark" className="h-32 drop-shadow-[0_0_16px_rgb(255_255_255/0.3)]" />
              </div>
            </ArtWindow>

            <TypeLine element="ice">Team — Fire · Ice | {title}</TypeLine>

            <div style={{ transform: 'translateZ(15px)' }}>
              <RulesBox>
                <div className="grid grid-cols-3 divide-x divide-parchment-ink/15 text-center">
                  {stats.map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-lg font-bold leading-tight">{stat.value}</p>
                      <p className="text-[10px] text-parchment-ink/60">{stat.label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 border-t border-parchment-ink/15 pt-1.5 text-center font-serif text-[11px] italic text-parchment-ink/75">
                  {flavor}
                </p>
              </RulesBox>
            </div>

            <p className="flex justify-between px-1 font-display text-[9px] tracking-widest text-frame/70">
              <span>{serial}</span>
              <span>© TALEST</span>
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
          </CardFrame>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default HonorCard
