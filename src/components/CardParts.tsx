import type { ReactNode } from 'react'
import type { CardElement } from '../types'
import { elementThemes } from './elementThemes'

// Building blocks for the champion-style card frame used by the roster and honor cards:
// brushed-silver frame with gold trim, name plate, art window, type line and parchment rules box.

/** Outer metal frame. Fills its parent, so the parent sets the card's size and ratio. */
export function CardFrame({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 rounded-[12px] bg-linear-to-br from-frame-light via-frame to-frame-dark p-[5px] shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]">
      <div className="relative flex h-full flex-col gap-1.5 overflow-hidden rounded-[8px] bg-[#16181f] p-1.5 ring-1 ring-gilt/70 ring-inset">
        {children}
      </div>
    </div>
  )
}

/** Round badge on the left of the name plate (Lv. on real cards; here a number or rarity). */
export function CornerBadge({ top, bottom }: { top: string; bottom: string }) {
  return (
    <div className="flex size-9 shrink-0 flex-col items-center justify-center rounded-full border-2 border-frame bg-linear-to-b from-[#2a2d36] to-[#111318] leading-none shadow-[0_0_0_1px_rgb(201_168_106/0.6)]">
      <span className="font-serif text-[8px] text-frame">{top}</span>
      <span className="font-display text-xs font-bold text-text-main">{bottom}</span>
    </div>
  )
}

export function ElementOrb({ element }: { element: CardElement }) {
  const theme = elementThemes[element]
  const Icon = theme.icon
  return (
    <div
      title={theme.label}
      className={`flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-frame bg-linear-to-br ${theme.orb}`}
      style={{ boxShadow: `0 0 10px rgb(${theme.glow} / 0.5)` }}
    >
      <Icon className="size-3.5 text-white drop-shadow" />
    </div>
  )
}

export function NamePlate({
  badge,
  name,
  element,
}: {
  badge: ReactNode
  name: string
  element: CardElement
}) {
  return (
    <div className="flex items-center gap-1.5">
      {badge}
      <div className="min-w-0 flex-1 rounded-sm border border-frame-dark bg-linear-to-b from-[#e9ebef] to-[#c3c7cf] px-2 py-1 shadow-[inset_0_1px_0_white]">
        <p className="truncate font-serif text-sm font-bold text-parchment-ink">{name}</p>
      </div>
      <ElementOrb element={element} />
    </div>
  )
}

export function ArtWindow({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden rounded-sm border border-frame-dark bg-bg-primary shadow-[inset_0_0_0_1px_rgb(201_168_106/0.35)]">
      {children}
    </div>
  )
}

export function TypeLine({ element, children }: { element: CardElement; children: ReactNode }) {
  const theme = elementThemes[element]
  const Icon = theme.icon
  return (
    <div className="flex items-center gap-1.5 rounded-sm border border-frame-dark bg-linear-to-b from-[#e9ebef] to-[#c3c7cf] px-2 py-0.5">
      <Icon className={`size-3 shrink-0 ${theme.text}`} />
      <p className="truncate font-serif text-[11px] font-semibold text-parchment-ink">{children}</p>
    </div>
  )
}

export function RulesBox({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-sm border border-frame-dark bg-parchment px-2.5 py-2 text-parchment-ink shadow-[inset_0_0_12px_rgb(120_100_70/0.18)]">
      {children}
    </div>
  )
}

/** Stat gem that sits on the bottom-right corner of the rules box, like a life total. */
export function StatGem({ value, label, element }: { value: string; label: string; element: CardElement }) {
  const theme = elementThemes[element]
  return (
    <div className="absolute -bottom-1 -right-1 flex flex-col items-center">
      <div
        className={`flex h-9 min-w-9 items-center justify-center rounded-md border-2 border-frame bg-linear-to-br px-1.5 ${theme.orb}`}
        style={{ boxShadow: `0 0 10px rgb(${theme.glow} / 0.45)` }}
      >
        <span className="font-display text-sm font-bold text-white drop-shadow">{value}</span>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  )
}
