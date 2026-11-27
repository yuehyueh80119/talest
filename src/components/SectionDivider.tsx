import { motion, type Variants } from 'framer-motion'

const lineVariants: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  show: { scaleX: 1, opacity: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
}

const coreVariants: Variants = {
  hidden: { scale: 0, rotate: 45 },
  show: {
    scale: [0, 1.6, 1],
    rotate: 225,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
}

const flashVariants: Variants = {
  hidden: { opacity: 0, scale: 0.2 },
  show: { opacity: [0, 1, 0], scale: [0.2, 1.4, 1.8], transition: { duration: 0.7 } },
}

// Diagonal fire/ice slash that ignites from the centre when scrolled into view.
function SectionDivider() {
  return (
    // Outer wrapper clips the tilted line so it never makes the page scroll sideways
    <div className="overflow-x-clip">
    <motion.div
      aria-hidden
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      className="pointer-events-none relative mx-auto h-20 max-w-7xl -rotate-2 px-6"
    >
      <div className="absolute inset-x-6 top-1/2 flex -translate-y-1/2">
        <motion.div
          variants={lineVariants}
          className="h-px flex-1 origin-right bg-linear-to-r from-transparent to-accent-fire shadow-[0_0_10px_2px_rgb(249_115_22/0.6)]"
        />
        <motion.div
          variants={lineVariants}
          className="h-px flex-1 origin-left bg-linear-to-r from-accent-ice to-transparent shadow-[0_0_10px_2px_rgb(56_189_248/0.6)]"
        />
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          variants={flashVariants}
          className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.5),rgb(249_115_22/0.25)_40%,transparent_70%)]"
        />
        <motion.div
          variants={coreVariants}
          className="size-3.5 border border-gilt bg-linear-to-br from-accent-fire to-accent-ice shadow-[0_0_0_3px_rgb(11_19_32),0_0_0_4px_rgb(201_168_106/0.6),0_0_14px_rgb(255_255_255/0.5)]"
        />
      </div>
    </motion.div>
    </div>
  )
}

export default SectionDivider
