import type { HonorCard } from '../types'

// 冠軍 and 勝率 are replaced with team totals from the results sync once it has data
// (see HonorCard.tsx); the values here are the fallback.
export const honorCard: HonorCard = {
  name: 'TALEST',
  title: '戰隊榮譽代表卡',
  rarity: 'UR',
  serial: 'TLS-001',
  stats: [
    { label: '冠軍', value: '--' },
    { label: '勝率', value: '--' },
    { label: '賽季', value: '2026' },
  ],
  flavor: '每一場都是練習，每一場都算數。',
}
