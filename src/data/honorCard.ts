import type { HonorCard } from '../types'

// Titles and Win Rate are replaced with team totals from the results sync once it has data
// (see HonorCard.tsx); the values here are the fallback.
export const honorCard: HonorCard = {
  name: 'TALEST',
  title: 'Team Honor Card',
  rarity: 'UR',
  serial: 'TLS-001',
  stats: [
    { label: 'Titles', value: '--' },
    { label: 'Win Rate', value: '--' },
    { label: 'Season', value: '2026' },
  ],
  flavor: 'Every win and loss feeds the next deck.',
}
