import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { contactLink, navLinks } from '../data/navigation'
import Logo from './Logo'

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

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
          ? 'border-b border-white/5 bg-bg-primary/80 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
        <a href="#top" aria-label="TALEST 首頁" onClick={close}>
          <Logo />
        </a>

        {/* Desktop */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative text-sm font-medium text-text-muted transition-colors hover:text-text-main"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-linear-to-r from-accent-fire to-accent-ice transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
          <a
            href={contactLink.href}
            className="rounded-md bg-linear-to-r from-accent-fire to-accent-fire-deep px-5 py-2 text-sm font-semibold text-white shadow-[0_0_20px_-4px] shadow-accent-fire/60 transition hover:brightness-110"
          >
            {contactLink.label}
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="rounded-md p-2 text-text-main md:hidden"
          aria-label={isOpen ? '關閉選單' : '開啟選單'}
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
                  className="rounded-md px-3 py-3 text-text-muted transition-colors hover:bg-bg-secondary hover:text-text-main"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={contactLink.href}
                onClick={close}
                className="mt-2 rounded-md bg-linear-to-r from-accent-fire to-accent-fire-deep px-3 py-3 text-center font-semibold text-white"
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
