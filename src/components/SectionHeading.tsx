import { motion, type Variants } from 'framer-motion'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  align?: 'left' | 'center'
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
}

const letter: Variants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.4 } },
}

const title: Variants = {
  hidden: { clipPath: 'inset(0 100% 0 0)' },
  show: {
    clipPath: 'inset(0 0% 0 0)',
    transition: { duration: 0.8, delay: 0.25, ease: [0.65, 0, 0.35, 1] },
  },
}

const sweep: Variants = {
  hidden: { x: '-120%', opacity: 0 },
  show: {
    x: '320%',
    opacity: [0, 1, 1, 0],
    transition: { duration: 1, delay: 0.25, ease: [0.65, 0, 0.35, 1] },
  },
}

const underline: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.6, delay: 0.9, ease: 'easeOut' } },
}

// Eyebrow types in letter by letter, the title is wiped in behind a light sweep.
function SectionHeading({ eyebrow, title: heading, align = 'center' }: SectionHeadingProps) {
  const isCenter = align === 'center'

  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      className={isCenter ? 'text-center' : ''}
    >
      <motion.p
        variants={container}
        aria-label={eyebrow}
        className="font-serif text-sm font-semibold tracking-[0.35em] text-gilt"
      >
        {Array.from(eyebrow).map((char, index) => (
          <motion.span key={index} variants={letter} aria-hidden className="inline-block">
            {char === ' ' ? ' ' : char}
          </motion.span>
        ))}
      </motion.p>

      <div className={`relative mt-3 overflow-hidden ${isCenter ? 'mx-auto w-fit' : 'w-fit'}`}>
        <motion.h2 variants={title} className="font-serif text-4xl font-bold sm:text-5xl">
          {heading}
        </motion.h2>
        <motion.span
          variants={sweep}
          aria-hidden
          className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/70 to-transparent mix-blend-overlay"
        />
      </div>

      {/* Ornament: fire line ◆ ice line, with gold trim */}
      <motion.div
        variants={underline}
        aria-hidden
        className={`mt-5 flex w-40 items-center gap-2 ${isCenter ? 'mx-auto origin-center' : 'origin-left'}`}
      >
        <span className="h-px flex-1 bg-linear-to-r from-transparent to-accent-fire" />
        <span className="size-1.5 rotate-45 bg-gilt/70" />
        <span className="size-2.5 rotate-45 border border-gilt bg-linear-to-br from-accent-fire to-accent-ice" />
        <span className="size-1.5 rotate-45 bg-gilt/70" />
        <span className="h-px flex-1 bg-linear-to-r from-accent-ice to-transparent" />
      </motion.div>
    </motion.div>
  )
}

export default SectionHeading
