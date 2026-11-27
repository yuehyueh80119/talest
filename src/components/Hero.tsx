import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowRight, Users } from 'lucide-react'
import { useRef } from 'react'
import { heroContent } from '../data/hero'
import HonorCard from './HonorCard'

function HeroBackground({ glowY }: { glowY: MotionValue<number> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Fire glow (left) */}
      <motion.div
        style={{ y: glowY }}
        className="absolute -left-40 top-1/4 size-[36rem] rounded-full bg-accent-fire/20 blur-[140px]"
      />
      {/* Ice glow (right) */}
      <motion.div
        style={{ y: glowY }}
        className="absolute -right-40 top-1/3 size-[36rem] rounded-full bg-accent-ice/20 blur-[140px]"
      />
      {/* Diamond lattice, like the filigree on a card back, faded toward the edges */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgb(201 168 106 / 0.07) 0 1px, transparent 1px 44px), repeating-linear-gradient(-45deg, rgb(185 189 199 / 0.07) 0 1px, transparent 1px 44px)',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, black 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 60% at 50% 45%, black 40%, transparent 100%)',
        }}
      />
      {/* Arcane rings behind the card */}
      <div className="absolute right-[8%] top-1/2 hidden size-[34rem] -translate-y-1/2 rounded-full border border-gilt/15 lg:block" />
      <div className="absolute right-[12%] top-1/2 hidden size-[26rem] -translate-y-1/2 rounded-full border border-dashed border-frame/15 lg:block" />
      <div className="absolute right-[15.5%] top-1/2 hidden size-[20rem] -translate-y-1/2 rotate-45 border border-gilt/10 lg:block" />
      {/* Fade into the next section */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-bg-primary" />
    </div>
  )
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
}

function Hero() {
  const { eyebrow, sloganFire, sloganIce, intro, primaryCta, secondaryCta } = heroContent

  // Parallax as the hero scrolls out of view
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const textY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0, -8])
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 200])
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden pt-16"
    >
      <HeroBackground glowY={glowY} />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.12 }}
          style={{ y: textY, opacity: fade }}
          className="text-center lg:text-left"
        >
          <motion.p
            variants={fadeUp}
            className="font-serif text-sm font-semibold tracking-[0.35em] text-gilt"
          >
            {eyebrow}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="mt-5 font-serif text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl"
          >
            <span className="bg-linear-to-r from-accent-fire to-accent-fire-deep bg-clip-text text-transparent">
              {sloganFire}
            </span>
            <br />
            <span className="bg-linear-to-r from-accent-ice to-accent-ice-deep bg-clip-text text-transparent">
              {sloganIce}
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-text-muted lg:mx-0"
          >
            {intro}
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-wrap justify-center gap-4 lg:justify-start"
          >
            <a
              href={primaryCta.href}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-gilt/70 bg-linear-to-b from-accent-fire to-accent-fire-deep font-serif font-semibold tracking-wide text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_24px_-6px_rgb(249_115_22/0.7)] transition hover:brightness-110"
            >
              {primaryCta.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={secondaryCta.href}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-frame/40 bg-linear-to-b from-[#3a3d46] to-[#23252c] font-serif font-semibold tracking-wide text-text-main shadow-[inset_0_1px_0_rgb(255_255_255/0.15)] transition hover:border-frame hover:from-[#454955]"
            >
              <Users className="size-4" />
              {secondaryCta.label}
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
          className="flex justify-center"
        >
          <motion.div style={{ y: cardY, rotate: cardRotate, opacity: fade }}>
            <HonorCard />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
