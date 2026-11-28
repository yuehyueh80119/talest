import { AnimatePresence, motion, useReducedMotion, type Transition } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { contactLink, navLinks } from '../data/navigation'

const sectionLabels: Record<string, string> = {
  top: '首頁',
  ...Object.fromEntries([...navLinks, contactLink].map((link) => [link.href.slice(1), link.label])),
}

const COVER_MS = 420
const HOLD_MS = 220
const ease: Transition['ease'] = [0.76, 0, 0.24, 1]

const scrollToSection = (id: string) => {
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'instant' })
  } else {
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }
  history.pushState(null, '', `#${id}`)
}

/**
 * Intercepts clicks on in-page links (href="#…"). Two diagonal panels, fire from the
 * left and ice from the right, close over the screen, the page jumps underneath,
 * then they slide apart on the new section.
 */
function SectionTransition() {
  const reduceMotion = useReducedMotion()
  const [target, setTarget] = useState<string | null>(null)
  const isBusy = useRef(false)

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as HTMLElement | null)?.closest('a')
      const href = anchor?.getAttribute('href')
      if (!href || !href.startsWith('#') || href.length < 2) return
      const id = href.slice(1)
      if (id !== 'top' && !document.getElementById(id)) return

      event.preventDefault()
      if (isBusy.current) return

      if (reduceMotion) {
        scrollToSection(id)
        return
      }

      isBusy.current = true
      setTarget(id)
      window.setTimeout(() => {
        scrollToSection(id)
        window.setTimeout(() => setTarget(null), HOLD_MS)
      }, COVER_MS)
    }

    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [reduceMotion])

  // Links to one member's card (#member-…) land inside 核心成員
  const label = target
    ? (sectionLabels[target] ?? (target.startsWith('member-') ? sectionLabels.members : ''))
    : ''

  return (
    <AnimatePresence onExitComplete={() => (isBusy.current = false)}>
      {target && (
        <motion.div
          key="section-transition"
          aria-hidden
          className="pointer-events-auto fixed inset-0 z-[70] overflow-hidden"
        >
          {/* Fire panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '-100%' }}
            transition={{ duration: COVER_MS / 1000, ease }}
            className="absolute inset-0 bg-linear-to-r from-bg-primary via-[#2a1408] to-accent-fire-deep [clip-path:polygon(0_0,61%_0,41%_100%,0_100%)]"
          />
          {/* Ice panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: COVER_MS / 1000, ease }}
            className="absolute inset-0 bg-linear-to-l from-bg-primary via-[#0a2236] to-accent-ice-deep [clip-path:polygon(60%_0,100%_0,100%_100%,40%_100%)]"
          />

          {/* Seam flash where the panels meet */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.7] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, delay: COVER_MS / 1000 - 0.1 }}
            className="absolute inset-0 drop-shadow-[0_0_10px_rgb(255_255_255/0.9)] drop-shadow-[0_0_28px_rgb(249_115_22/0.6)]"
          >
            <div className="absolute inset-0 bg-white [clip-path:polygon(60.4%_0,60.7%_0,40.7%_100%,40.4%_100%)]" />
          </motion.div>

          {/* Destination label */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.15, filter: 'blur(8px)' }}
            transition={{ duration: 0.3, delay: COVER_MS / 1000 - 0.15 }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            <span className="font-serif text-xs font-semibold tracking-[0.5em] text-gilt">
              TALEST
            </span>
            <span className="mt-2 font-serif text-4xl font-bold text-white drop-shadow-[0_0_20px_rgb(255_255_255/0.4)] sm:text-5xl">
              {label}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default SectionTransition
