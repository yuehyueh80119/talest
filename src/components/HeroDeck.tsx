import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { roster } from '../data/roster'
import type { CardElement } from '../types'
import { ArtWindow, CardFrame, CornerBadge, NamePlate } from './CardParts'
import { elementThemes } from './elementThemes'
import Logo from './Logo'

// A deck that draws one member at a time: portrait and name only (stats stay in 核心成員).
// Clicking the drawn card jumps to that member's card in the roster.

const DRAW_MS = 3200
/** Same fire/ice alternation as the roster cards */
const elementAt = (index: number): CardElement => (index % 2 === 0 ? 'fire' : 'ice')

const cardSize = 'w-[min(18rem,68vw)] aspect-[3/4]'

/** Card back: silver frame, diamond lattice and the TALEST mark */
function CardBack() {
  return (
    <CardFrame>
      <div
        className="absolute inset-1.5 rounded-sm border border-gilt/40"
        style={{
          backgroundColor: '#141a28',
          backgroundImage:
            'repeating-linear-gradient(45deg, rgb(201 168 106 / 0.12) 0 1px, transparent 1px 18px), repeating-linear-gradient(-45deg, rgb(201 168 106 / 0.12) 0 1px, transparent 1px 18px)',
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="grid size-28 rotate-45 place-items-center border border-gilt/60 bg-bg-primary/80">
          <div className="-rotate-45">
            <Logo variant="mark" className="h-16 opacity-90" />
          </div>
        </div>
      </div>
    </CardFrame>
  )
}

function HeroDeck() {
  const reduceMotion = useReducedMotion()
  const [drawn, setDrawn] = useState(0)
  const [paused, setPaused] = useState(false)
  const player = roster[drawn]
  const element = elementAt(drawn)
  const theme = elementThemes[element]

  useEffect(() => {
    if (paused || reduceMotion || roster.length < 2) return
    const timer = window.setTimeout(() => setDrawn((i) => (i + 1) % roster.length), DRAW_MS)
    return () => window.clearTimeout(timer)
  }, [drawn, paused, reduceMotion])

  if (!player) return null

  return (
    <div
      className={`relative ${cardSize}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* The deck: a few card backs fanned slightly behind */}
      {[3, 2, 1].map((depth) => (
        <div
          key={depth}
          aria-hidden
          className="absolute inset-0"
          style={{ transform: `translate(${depth * 10}px, ${depth * 8}px) rotate(${depth * 3}deg)` }}
        >
          <CardBack />
        </div>
      ))}

      {/* Drawn card: flips up off the deck, then is tossed aside for the next */}
      <div className="absolute inset-0 [perspective:1400px]">
        <AnimatePresence initial={false}>
          <motion.a
            key={player.id}
            href={`#member-${player.id}`}
            aria-label={`${player.handle}，前往核心成員查看`}
            initial={{ x: 30, y: 24, rotateY: 180, rotate: 6, opacity: 0.6 }}
            animate={{ x: 0, y: 0, rotateY: 0, rotate: -3, opacity: 1 }}
            exit={{ x: -160, y: -30, rotate: -18, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            whileHover={reduceMotion ? undefined : { y: -10, rotate: 0, scale: 1.03 }}
            className="group absolute inset-0 block rounded-[12px] outline-none [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-gilt"
            style={{ boxShadow: `0 0 48px 2px rgb(${theme.glow} / 0.35), 0 24px 40px -12px rgb(0 0 0 / 0.8)` }}
          >
            <div className="absolute inset-0 backface-hidden">
              <CardFrame>
                <NamePlate
                  badge={<CornerBadge top="No." bottom={String(drawn + 1).padStart(2, '0')} />}
                  name={player.handle}
                  element={element}
                />
                <ArtWindow>
                  {player.photo ? (
                    <img src={player.photo} alt="" className="size-full object-cover object-top" />
                  ) : (
                    <>
                      <div className={`absolute inset-0 bg-linear-to-t ${theme.artTint}`} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-text-muted">
                        <UserRound className="size-14 opacity-50" />
                        <span className="font-serif text-[11px] tracking-widest">PORTRAIT</span>
                      </div>
                    </>
                  )}
                </ArtWindow>
                <p className="flex items-center justify-center gap-1.5 pb-0.5 font-serif text-[11px] tracking-[0.2em] text-frame/80 transition group-hover:text-gilt">
                  查看成員
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </p>
              </CardFrame>
            </div>
            <div className="absolute inset-0 backface-hidden [transform:rotateY(180deg)]">
              <CardBack />
            </div>
          </motion.a>
        </AnimatePresence>
      </div>

      {/* Draw counter */}
      <p className="absolute -bottom-10 inset-x-0 text-center font-display text-xs tracking-[0.3em] text-text-muted">
        {String(drawn + 1).padStart(2, '0')} / {String(roster.length).padStart(2, '0')}
      </p>
    </div>
  )
}

export default HeroDeck
