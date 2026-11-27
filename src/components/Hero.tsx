import { motion } from 'framer-motion'
import { ArrowRight, Users } from 'lucide-react'
import { heroContent } from '../data/hero'
import HonorCard from './HonorCard'

function HeroBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Fire glow (left) */}
      <div className="absolute -left-40 top-1/4 size-[36rem] rounded-full bg-accent-fire/20 blur-[140px]" />
      {/* Ice glow (right) */}
      <div className="absolute -right-40 top-1/3 size-[36rem] rounded-full bg-accent-ice/20 blur-[140px]" />
      {/* Grid texture, faded toward the edges */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(148 163 184 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(148 163 184 / 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, black 40%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 60% at 50% 45%, black 40%, transparent 100%)',
        }}
      />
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

  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden pt-16"
    >
      <HeroBackground />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-16 px-6 py-20 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.12 }}
          className="text-center lg:text-left"
        >
          <motion.p
            variants={fadeUp}
            className="font-display text-sm font-semibold tracking-[0.4em] text-accent-ice"
          >
            {eyebrow}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="mt-5 text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl"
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
              className="group inline-flex items-center gap-2 rounded-md bg-linear-to-r from-accent-fire to-accent-fire-deep px-6 py-3 font-semibold text-white shadow-[0_0_28px_-6px] shadow-accent-fire/70 transition hover:brightness-110"
            >
              {primaryCta.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-md border border-accent-ice/40 bg-accent-ice/5 px-6 py-3 font-semibold text-accent-ice transition hover:border-accent-ice hover:bg-accent-ice/10"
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
          <HonorCard />
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
