import { motion, useScroll, useSpring } from 'framer-motion'

// Thin fire → ice bar at the very top showing how far down the page you are.
function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 25, mass: 0.3 })

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-linear-to-r from-accent-fire via-amber-300 to-accent-ice shadow-[0_0_12px_rgb(249_115_22/0.8)]"
    />
  )
}

export default ScrollProgress
