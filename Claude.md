# Project: TALEST TCG Team Official Website

## 1. Brand Identity & Color Palette
- **Brand Name**: TALEST
- **Theme**: Competitive Trading Card Game (TCG) Esports Team
- **Visual Concept**: "Fire & Ice" duality (Aggressive offense meets strategic control). Diagonal split motifs, glowing card borders, sleek dark UI.
- **Color Palette (Tailwind Custom Colors)**:
  - `bg-primary`: `#0B1320` (Deep Midnight Navy - Main Background)
  - `bg-secondary`: `#131E32` (Card & Section Surface)
  - `accent-fire`: `#F97316` to `#EA580C` (Vibrant Flame Orange - Primary CTA, Highlights)
  - `accent-ice`: `#38BDF8` to `#0284C7` (Frost Cyan Blue - Secondary accents, Stats, Borders)
  - `text-main`: `#F8FAFC` (Crisp White)
  - `text-muted`: `#94A3B8` (Slate Gray)

## 2. Typography & Styling Rules
- **Fonts**: Use `Rajdhani` or `Oxanium` for English headings/numbers (esports feel), paired with `Noto Sans TC` for Traditional Chinese.
- **Card UI Aesthetics**: Incorporate TCG card elements—3D tilt hover effects, subtle holographic/foil sheen on hover, and rarity badges.
- **Tech Stack**: React, TypeScript (Strict mode, no `any`), Tailwind CSS, Framer Motion, Lucide React.
- **Data Separation**: Store all team members, match records, decklists, and achievements as typed TypeScript arrays in `src/data/`.
