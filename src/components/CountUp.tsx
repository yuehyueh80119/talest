import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface CountUpProps {
  to: number
  duration?: number
  className?: string
}

/** Counts from 0 to `to` the first time it scrolls into view. */
function CountUp({ to, duration = 1.4, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-40px' })
  const reduceMotion = useReducedMotion()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!isInView || reduceMotion) return
    const controls = animate(0, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setValue(Math.round(latest)),
    })
    return () => controls.stop()
  }, [isInView, reduceMotion, to, duration])

  return (
    <span ref={ref} className={className}>
      {reduceMotion ? to : value}
    </span>
  )
}

export default CountUp
