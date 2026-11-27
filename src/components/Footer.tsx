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
  discord: 'hover:border-[#5865F2] hover:bg-[#5865F2]/15 hover:text-[#8891F7]',
  x: 'hover:border-text-main hover:bg-white/10 hover:text-text-main',
  youtube: 'hover:border-[#FF0033] hover:bg-[#FF0033]/15 hover:text-[#FF4D6D]',
}

function Footer() {
  const [modalTopic, setModalTopic] = useState<ContactTopic>('sponsor')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = (topic: ContactTopic) => {
    setModalTopic(topic)
    setIsModalOpen(true)
  }

  const discord = socialLinks.find((link) => link.platform === 'discord')

  return (
    <footer id="contact" className="relative scroll-mt-16 border-t border-white/5 bg-bg-primary">
      <div className="h-px bg-linear-to-r from-transparent via-accent-fire/60 to-transparent" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px translate-y-px bg-linear-to-r from-transparent via-accent-ice/40 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-5">
            <Logo className="h-10" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-muted">
              以烈焰進攻，以寒冰掌控。TALEST 集換式卡牌競技戰隊。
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
                      className={`flex size-11 items-center justify-center rounded-lg border border-white/10 bg-bg-secondary text-text-muted transition ${socialHover[link.platform]}`}
                    >
                      <BrandIcon platform={link.platform} className="size-5" />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Quick links */}
          <nav aria-label="頁尾導覽" className="lg:col-span-2">
            <h3 className="font-display text-xs font-semibold tracking-[0.3em] text-text-muted">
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

          {/* Community + contact */}
          <div className="space-y-6 lg:col-span-5">
            {discord && (
              <a
                href={discord.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-xl border border-[#5865F2]/30 bg-[#5865F2]/10 p-4 transition hover:border-[#5865F2]/70 hover:bg-[#5865F2]/20"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#5865F2] text-white">
                  <BrandIcon platform="discord" className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">加入 TALEST Discord 社群</span>
                  <span className="block text-xs text-text-muted">
                    賽事情報、牌組討論、與選手交流
                  </span>
                </span>
                <span className="ml-auto shrink-0 rounded-md bg-[#5865F2] px-3 py-1.5 text-xs font-semibold text-white transition group-hover:brightness-110">
                  加入
                </span>
              </a>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => openModal('sponsor')}
                className="flex items-center justify-center gap-2 rounded-lg border border-accent-fire/40 bg-accent-fire/10 px-4 py-3 text-sm font-semibold text-accent-fire transition hover:border-accent-fire hover:bg-accent-fire/20"
              >
                <Handshake className="size-4" />
                贊助合作
              </button>
              <button
                type="button"
                onClick={() => openModal('scrim')}
                className="flex items-center justify-center gap-2 rounded-lg border border-accent-ice/40 bg-accent-ice/10 px-4 py-3 text-sm font-semibold text-accent-ice transition hover:border-accent-ice hover:bg-accent-ice/20"
              >
                <Swords className="size-4" />
                約戰邀請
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
            回到頂端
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
