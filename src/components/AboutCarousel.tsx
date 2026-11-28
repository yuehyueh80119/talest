import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

// Every image in src/assets/about/ becomes a slide, in filename order (01.jpg, 02.jpg, ...).
// The old single src/assets/about.* file still works and goes first.
const imageModules = import.meta.glob<string>(
  ['../assets/about.{jpg,jpeg,png,webp}', '../assets/about/*.{jpg,jpeg,png,webp}'],
  { eager: true, import: 'default' },
)
const images: string[] = Object.keys(imageModules)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((path) => imageModules[path])

/** Shown until real photos are added, so the carousel can be seen working */
const PLACEHOLDER_COUNT = 3
/** Distinct colors so the placeholder slides visibly change */
const PLACEHOLDER_TINTS = [
  'from-accent-fire/60 via-accent-fire-deep/30 to-bg-secondary',
  'from-accent-ice/60 via-accent-ice-deep/30 to-bg-secondary',
  'from-gilt/60 via-frame-dark/40 to-bg-secondary',
]
const AUTOPLAY_MS = 5000
const SWIPE_PX = 60

interface AboutCarouselProps {
  alt: string
}

function AboutCarousel({ alt }: AboutCarouselProps) {
  const reduceMotion = useReducedMotion()
  const count = images.length > 0 ? images.length : PLACEHOLDER_COUNT
  const [[index, direction], setSlide] = useState<[number, number]>([0, 1])
  const [paused, setPaused] = useState(false)

  const go = useCallback(
    (step: number) => setSlide(([current]) => [(current + step + count) % count, step]),
    [count],
  )

  useEffect(() => {
    if (paused || reduceMotion || count < 2) return
    const timer = window.setTimeout(() => go(1), AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [index, paused, reduceMotion, count, go])

  const onDragEnd = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.x < -SWIPE_PX) go(1)
    else if (info.offset.x > SWIPE_PX) go(-1)
  }

  const offset = reduceMotion ? 0 : 60

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Team photos"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') go(-1)
        if (event.key === 'ArrowRight') go(1)
      }}
      className="group relative aspect-[4/3] overflow-hidden rounded-[8px] bg-bg-secondary"
    >
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={index}
          custom={direction}
          variants={{
            enter: (dir: number) => ({ opacity: 0, x: dir * offset, scale: 1.04 }),
            center: { opacity: 1, x: 0, scale: 1 },
            exit: (dir: number) => ({ opacity: 0, x: dir * -offset, scale: 0.98 }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
          drag={count > 1 ? 'x' : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={onDragEnd}
          aria-roledescription="slide"
          aria-label={`${index + 1} / ${count}`}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        >
          {images.length > 0 ? (
            <img
              src={images[index]}
              alt={`${alt} (${index + 1})`}
              draggable={false}
              className="size-full select-none object-cover"
            />
          ) : (
            <div
              className={`flex size-full flex-col items-center justify-center gap-2 bg-linear-to-br ${PLACEHOLDER_TINTS[index % PLACEHOLDER_TINTS.length]}`}
            >
              <span className="font-display text-7xl font-bold text-white/85 drop-shadow-lg">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex items-center gap-2 font-serif text-sm tracking-widest text-white/75">
                <ImageIcon className="size-4" />
                Team photo {index + 1}
              </span>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Gilt inner trim, above the slides */}
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[8px] ring-1 ring-gilt/70 ring-inset" />

      {count > 1 && (
        <>
          {[
            { step: -1, label: 'Previous', Icon: ChevronLeft, side: 'left-3' },
            { step: 1, label: 'Next', Icon: ChevronRight, side: 'right-3' },
          ].map(({ step, label, Icon, side }) => (
            <button
              key={label}
              type="button"
              onClick={() => go(step)}
              aria-label={label}
              className={`absolute ${side} top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-sm border border-gilt/60 bg-bg-primary/70 text-frame-light backdrop-blur-sm transition hover:border-gilt hover:text-white focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100`}
            >
              <Icon className="size-5" />
            </button>
          ))}

          {/* Diamond dots */}
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2.5">
            {Array.from({ length: count }, (_, dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setSlide(([current]) => [dot, dot >= current ? 1 : -1])}
                aria-label={`Photo ${dot + 1}`}
                aria-current={dot === index}
                className={`size-2.5 rotate-45 border border-gilt transition ${
                  dot === index ? 'scale-110 bg-gilt' : 'bg-bg-primary/60 hover:bg-gilt/50'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default AboutCarousel
