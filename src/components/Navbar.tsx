import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { contactLink, navLinks } from '../data/navigation'
import { useActiveSection } from '../hooks/useActiveSection'
import Logo from './Logo'

const sectionIds = [...navLinks, contactLink].map((link) => link.href.slice(1))

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const activeId = useActiveSection(sectionIds)

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const close = () => setIsOpen(false)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        isScrolled || isOpen
          ? 'bg-bg-primary/85 shadow-[0_1px_0_rgb(201_168_106/0.35),0_2px_0_rgb(0_0_0/0.6)] backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
        <a href="#top" aria-label="TALEST home" onClick={close}>
          <Logo className="h-11 sm:h-12" />
        </a>

        {/* Desktop */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = activeId === link.href.slice(1)
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`group relative font-serif text-sm font-semibold tracking-wide transition-colors hover:text-text-main ${
                  isActive ? 'text-text-main' : 'text-text-muted'
                }`}
              >
                {link.label}
                {isActive ? (
                  <motion.span
                    layoutId="nav-active"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute -bottom-1 left-0 h-0.5 w-full bg-linear-to-r from-accent-fire to-accent-ice shadow-[0_0_8px_rgb(249_115_22/0.7)]"
                  />
                ) : (
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-linear-to-r from-accent-fire to-accent-ice transition-all duration-300 group-hover:w-full" />
                )}
              </a>
            )
          })}
          <a
            href={contactLink.href}
            aria-current={activeId === 'contact' ? 'location' : undefined}
            className={`px-5 py-2 text-sm rounded-sm border border-gilt/70 bg-linear-to-b from-accent-fire to-accent-fire-deep font-serif font-semibold tracking-wide text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_24px_-6px_rgb(249_115_22/0.7)] transition hover:brightness-110 ${
              activeId === 'contact' ? 'ring-2 ring-accent-ice/60 ring-offset-2 ring-offset-bg-primary' : ''
            }`}
          >
            {contactLink.label}
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="rounded-md p-2 text-text-main md:hidden"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 pb-6">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="rounded-sm px-3 py-3 font-serif text-text-muted transition-colors hover:bg-bg-secondary hover:text-text-main"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={contactLink.href}
                onClick={close}
                className="mt-2 px-3 py-3 text-center rounded-sm border border-gilt/70 bg-linear-to-b from-accent-fire to-accent-fire-deep font-serif font-semibold tracking-wide text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_24px_-6px_rgb(249_115_22/0.7)] transition hover:brightness-110"
              >
                {contactLink.label}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
