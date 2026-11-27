# Project: TALEST TCG Team Official Website

## 1. Brand Identity & Color Palette
- **Brand Name**: TALEST
- **Theme**: Competitive Trading Card Game (TCG) Esports Team playing **Grand Archive TCG** (https://www.gatcg.com/)
- **Visual Concept**: "Fire & Ice" duality (Aggressive offense meets strategic control) in a dark-fantasy "archive" style inspired by Grand Archive: brushed-silver card frames with thin gold trim, parchment rules boxes, serif headings, diamond/filigree ornaments, squared buttons. Diagonal split motifs and fire/ice glows stay. Never copy Grand Archive logos, card art or frame artwork.
- **Color Palette (Tailwind Custom Colors)**:
  - `bg-primary`: `#0B1320` (Deep Midnight Navy - Main Background)
  - `bg-secondary`: `#131E32` (Card & Section Surface)
  - `accent-fire`: `#F97316` to `#EA580C` (Vibrant Flame Orange - Primary CTA, Highlights)
  - `accent-ice`: `#38BDF8` to `#0284C7` (Frost Cyan Blue - Secondary accents, Stats, Borders)
  - `text-main`: `#F8FAFC` (Crisp White)
  - `text-muted`: `#94A3B8` (Slate Gray)
  - `frame`: `#B9BDC7` (Brushed Silver; `frame-light` `#E4E6EB`, `frame-dark` `#4B505C` Pewter) - card frames, name plates
  - `gilt`: `#C9A86A` (Gold Trim) - thin trims, eyebrows, ornaments
  - `parchment`: `#ECE7DC` (Rules-box paper; `parchment-ink` `#22212A` for text on it)

## 2. Typography & Styling Rules
- **Fonts**: `font-serif` = `Cinzel` + `Noto Serif TC` for headings, card names, nav and buttons. `font-display` = `Oxanium` for numbers and stats. `font-sans` = `Noto Sans TC` for body text.
- **Card UI Aesthetics**: Champion-card layout (see `src/components/CardParts.tsx`): metal frame, round corner badge + name plate + element orb, art window, type line, parchment rules box with a stat gem. 3D tilt hover effects, subtle holographic/foil sheen on hover, and rarity badges.
- **Tech Stack**: React, TypeScript (Strict mode, no `any`), Tailwind CSS, Framer Motion, Lucide React.
- **Data Separation**: Store all team members, match records, decklists, and achievements as typed TypeScript arrays in `src/data/`.
