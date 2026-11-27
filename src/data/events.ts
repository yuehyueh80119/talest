import type { TeamEvent } from '../types'

// Placeholder schedule: replace with real events.
// Events whose date has passed are hidden automatically.
export const events: TeamEvent[] = [
  {
    id: 'e1',
    date: '2026-12-06',
    time: '12:00',
    title: '賽事名稱（範例）',
    type: 'tournament',
    location: '台北・店家名稱',
    players: ['PLAYER_01', 'PLAYER_02', 'PLAYER_03'],
    link: '#',
  },
  {
    id: 'e2',
    date: '2026-12-13',
    time: '19:30',
    title: '練習賽（範例）',
    type: 'scrim',
    location: '線上',
    players: ['PLAYER_04', 'PLAYER_05'],
  },
  {
    id: 'e3',
    date: '2026-12-20',
    time: '14:00',
    title: '新手教學日（範例）',
    type: 'community',
    location: '台中・店家名稱',
  },
  {
    id: 'e4',
    date: '2027-01-10',
    time: '10:00',
    title: '賽事名稱（範例）',
    type: 'tournament',
    location: '高雄・場館名稱',
    players: ['PLAYER_06', 'PLAYER_07'],
    link: '#',
  },
]
