import { ArrowUp, Handshake, Mail, Swords } from 'lucide-react'
import { useState } from 'react'
import { contactEmail } from '../data/contact'
import { navLinks } from '../data/navigation'
import { socialLinks } from '../data/social'
import type { ContactTopic, SocialPlatform } from '../types'
import BrandIcon from './BrandIcons'
import ContactModal from './ContactModal'
import Logo from './Logo'

const currentYear = new Date().getFullYear()

const socialHover: Record<SocialPlatform, string> = {
  facebook: 'hover:border-[#0866FF] hover:bg-[#0866FF]/15 hover:text-[#4D94FF]',
  x: 'hover:border-text-main hover:bg-white/10 hover:text-text-main',
}

function Footer() {
  const [modalTopic, setModalTopic] = useState<ContactTopic>('sponsor')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = (topic: ContactTopic) => {
    setModalTopic(topic)
    setIsModalOpen(true)
  }


  return (
    <footer id="contact" className="relative scroll-mt-16 border-t border-white/5 bg-bg-primary">
      <div className="h-px bg-linear-to-r from-transparent via-gilt/60 to-transparent" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px translate-y-px bg-linear-to-r from-transparent via-accent-ice/40 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <Logo className="h-14" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-muted">
              Attack with fire, control with ice. TALEST, a competitive trading card game team.
            </p>

            <ul className="mt-6 flex gap-3">
              {socialLinks.map((link) => {
                return (
                  <li key={link.platform}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      title={link.label}
                      className={`flex size-11 items-center justify-center rounded-sm border border-white/10 bg-bg-secondary text-text-muted transition ${socialHover[link.platform]}`}
                    >
                      <BrandIcon platform={link.platform} className="size-5" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Quick links */}
          <nav aria-label="Footer navigation" className="lg:col-span-2">
            <h3 className="font-serif text-xs font-semibold tracking-[0.3em] text-gilt">
              NAVIGATE
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-text-main/80 transition hover:text-accent-ice"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="space-y-4 lg:col-span-5">
            <h3 className="font-serif text-xs font-semibold tracking-[0.3em] text-gilt">
              CONTACT
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => openModal('sponsor')}
                className="flex items-center justify-center gap-2 rounded-sm border border-accent-fire/40 bg-accent-fire/10 px-4 py-3 text-sm font-semibold text-accent-fire transition hover:border-accent-fire hover:bg-accent-fire/20"
              >
                <Handshake className="size-4" />
                Sponsorships
              </button>
              <button
                type="button"
                onClick={() => openModal('scrim')}
                className="flex items-center justify-center gap-2 rounded-sm border border-accent-ice/40 bg-accent-ice/10 px-4 py-3 text-sm font-semibold text-accent-ice transition hover:border-accent-ice hover:bg-accent-ice/20"
              >
                <Swords className="size-4" />
                Scrim Requests
              </button>
            </div>

            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex items-center gap-2 text-sm text-text-muted transition hover:text-text-main"
            >
              <Mail className="size-4" />
              {contactEmail}
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 text-xs text-text-muted sm:flex-row">
          <p>© {currentYear} TALEST. All rights reserved.</p>
          <a
            href="#top"
            className="inline-flex items-center gap-1 transition hover:text-text-main"
          >
            Back to top
            <ArrowUp className="size-3.5" />
          </a>
        </div>
      </div>

      <ContactModal
        isOpen={isModalOpen}
        initialTopic={modalTopic}
        onClose={() => setIsModalOpen(false)}
      />
    </footer>
  )
}

export default Footer
