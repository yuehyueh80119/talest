import type { Player } from '../types'

// Placeholder roster: replace handles, decks and numbers with the team's real data.
// To add a photo, put it in src/assets/players/ and import it here.
export const roster: Player[] = [
  {
    id: 'p1',
    handle: 'PLAYER_01',
    element: 'fire',
    role: '快攻手',
    deck: { name: '代表牌組名稱', archetype: '速攻 Aggro' },
    winRate: null,
    matches: null,
  },
  {
    id: 'p2',
    handle: 'PLAYER_02',
    element: 'ice',
    role: '控制大師',
    deck: { name: '代表牌組名稱', archetype: '控制 Control' },
    winRate: null,
    matches: null,
  },
  {
    id: 'p3',
    handle: 'PLAYER_03',
    element: 'fire',
    role: '中速破壞者',
    deck: { name: '代表牌組名稱', archetype: '中速 Midrange' },
    winRate: null,
    matches: null,
  },
  {
    id: 'p4',
    handle: 'PLAYER_04',
    element: 'ice',
    role: '組合技專家',
    deck: { name: '代表牌組名稱', archetype: '組合技 Combo' },
    winRate: null,
    matches: null,
  },
]
