import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Handshake, Mail, Send, Swords, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { contactEmail, contactTopics } from '../data/contact'
import type { ContactTopic } from '../types'

const topicIcons = { sponsor: Handshake, scrim: Swords } as const

interface ContactModalProps {
  isOpen: boolean
  initialTopic: ContactTopic
  onClose: () => void
}

function ContactModal({ isOpen, initialTopic, onClose }: ContactModalProps) {
  // Lock page scroll and close on Escape while open
  useEffect(() => {
    if (!isOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="contact-modal"
          className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-bg-primary/80 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />
          <ModalPanel initialTopic={initialTopic} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

interface ModalPanelProps {
  initialTopic: ContactTopic
  onClose: () => void
}

// Mounted only while open, so the form starts fresh each time.
function ModalPanel({ initialTopic, onClose }: ModalPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const firstFieldRef = useRef<HTMLInputElement>(null)
  const [topic, setTopic] = useState<ContactTopic>(initialTopic)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [message, setMessage] = useState('')
  const [isSent, setIsSent] = useState(false)
  const [isCopied, setIsCopied] = useState(false)

  // Move focus into the dialog, and give it back to the trigger on close
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null
    firstFieldRef.current?.focus()
    return () => trigger?.focus()
  }, [])

  // Keep Tab inside the dialog
  const trapFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !panelRef.current) return
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])',
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const topicLabel = contactTopics.find((option) => option.value === topic)?.label ?? ''

  // No backend yet: hand the message to the visitor's mail app.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const subject = `[${topicLabel}] ${organization || name}`
    const body = [
      `Type: ${topicLabel}`,
      `Name: ${name}`,
      `Email: ${email}`,
      organization ? `Organization / Team: ${organization}` : null,
      '',
      message,
    ]
      .filter((line): line is string => line !== null)
      .join('\n')
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setIsSent(true)
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setIsCopied(true)
      window.setTimeout(() => setIsCopied(false), 2000)
    } catch {
      // Clipboard unavailable: the address is still shown as text.
    }
  }

  const inputClass =
    'w-full rounded-sm border border-white/10 bg-bg-primary px-3 py-2.5 text-sm text-text-main placeholder:text-text-muted/60 outline-none transition focus:border-accent-ice focus:ring-2 focus:ring-accent-ice/30'

  return (
    <motion.div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onKeyDown={trapFocus}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-sm border border-white/10 bg-bg-secondary shadow-2xl"
    >
      <div className="h-1 bg-linear-to-r from-accent-fire via-gilt to-accent-ice" />

      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-serif text-xs font-semibold tracking-[0.3em] text-gilt">
              CONTACT
            </p>
            <h2 id="contact-modal-title" className="mt-1 font-serif text-2xl font-bold">
              Contact TALEST
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-sm p-1.5 text-text-muted transition hover:bg-white/5 hover:text-text-main"
          >
            <X className="size-5" />
          </button>
        </div>

        {isSent ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent-ice/10 text-accent-ice">
              <Mail className="size-7" />
            </div>
            <p className="mt-4 font-semibold">Your mail app is open</p>
            <p className="mt-2 text-sm text-text-muted">
              Check the message and send it. If nothing opened, email us directly at
            </p>
            <p className="mt-1 font-display text-accent-ice">{contactEmail}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-8 rounded-sm border border-white/10 px-5 py-2 text-sm transition hover:bg-white/5"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {/* Topic */}
            <fieldset>
              <legend className="mb-2 text-sm text-text-muted">Topic</legend>
              <div className="grid grid-cols-2 gap-3">
                {contactTopics.map((option) => {
                  const Icon = topicIcons[option.value]
                  const isSelected = topic === option.value
                  const tone =
                    option.value === 'sponsor'
                      ? 'border-accent-fire bg-accent-fire/10 text-accent-fire'
                      : 'border-accent-ice bg-accent-ice/10 text-accent-ice'
                  return (
                    <label
                      key={option.value}
                      className={`cursor-pointer rounded-sm border p-3 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-ice/40 ${
                        isSelected ? tone : 'border-white/10 text-text-muted hover:border-white/25'
                      }`}
                    >
                      <input
                        type="radio"
                        name="topic"
                        value={option.value}
                        checked={isSelected}
                        onChange={() => setTopic(option.value)}
                        className="sr-only"
                      />
                      <span className="flex items-center gap-2 font-semibold">
                        <Icon className="size-4" />
                        {option.label}
                      </span>
                      <span className="mt-1 block text-xs text-text-muted">
                        {option.description}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm text-text-muted">Name *</span>
                <input
                  ref={firstFieldRef}
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm text-text-muted">Email *</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className={inputClass}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm text-text-muted">
                {topic === 'sponsor' ? 'Company / Brand' : 'Team Name'}
              </span>
              <input
                value={organization}
                onChange={(event) => setOrganization(event.target.value)}
                autoComplete="organization"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm text-text-muted">Message *</span>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={
                  topic === 'sponsor'
                    ? 'Tell us about the partnership, budget or timeline'
                    : 'Preferred date and time, format and play setup'
                }
                className={`${inputClass} resize-none`}
              />
            </label>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-linear-to-r from-accent-fire to-accent-fire-deep py-3 font-semibold text-white shadow-[0_0_24px_-6px] shadow-accent-fire/70 transition hover:brightness-110"
            >
              <Send className="size-4" />
              Send
            </button>

            <div className="flex items-center justify-center gap-2 text-sm text-text-muted">
              <span>Or email us directly</span>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1 font-display text-accent-ice transition hover:text-text-main"
              >
                {contactEmail}
                {isCopied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </button>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  )
}

export default ContactModal
