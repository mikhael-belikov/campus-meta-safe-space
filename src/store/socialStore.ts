import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ChatThread, BingoCell, EventItem } from '../types'
import { MOCK_USERS, BINGO_PROMPTS, MOCK_EVENTS } from '../data/mockCohort'

interface SocialState {
  threads: ChatThread[]
  bingoGrid: BingoCell[]
  events: EventItem[]
  mysteryRevealed: boolean
  todayMystery: string
  thisOrThatVote: 'A' | 'B' | null
  thisOrThatA: number
  thisOrThatB: number
  challengeCompleted: boolean
  pairingResult: { user1: string; user2: string; theme: string } | null
  addThread: (t: ChatThread) => void
  upvoteThread: (id: string) => void
  replyThread: (id: string, reply: { id: string; author: string; text: string; timestamp: number }) => void
  toggleBingo: (idx: number) => void
  rsvpEvent: (id: string) => void
  revealMystery: () => void
  voteThisOrThat: (choice: 'A' | 'B') => void
  completeChallenge: () => void
  doPairing: (username: string) => void
}

const MYSTERIES = [
  'Draw your neighbor with your eyes closed!',
  'Take a photo of something purple on campus',
  'Write a haiku about your morning chai',
  'Sketch the view from your favorite spot',
  'Send an anonymous compliment to a classmate',
]

const THIS_OR_THAT_PAIRS = [
  ['Figma', 'Sketch'], ['Morning Studio', 'Late Night Grind'], ['Serif', 'Sans-Serif'],
  ['Illustration', 'Photography'], ['Print', 'Digital'],
]

const CHALLENGES = [
  'Create a mini poster in 10 minutes', 'Doodle a self-portrait blind',
  'Design a logo using only circles', 'Make art from found objects on your desk',
]

function seeded(seed: number) { return ((seed * 16807) % 2147483647 - 1) / 2147483646 }
const dayNum = Math.floor(Date.now() / 86400000)

export const useSocialStore = create<SocialState>()(persist((set, get) => ({
  threads: MOCK_USERS.slice(0, 4).map((u, i) => ({
    id: `thread-${i}`, author: u.username, authorAvatar: u.avatar,
    text: ['Anybody else find the lounge lighting too dim for sketching?',
      'Hot take: Comic Sans is underrated for playful brands',
      'Looking for feedback on my portfolio — link in bio',
      'What if JSID had a midnight design jam?'][i],
    upvotes: Math.floor(seeded(i * 71) * 20), anonymous: i === 2,
    replies: i === 0 ? [{ id: 'r1', author: 'Zoya', text: 'Yes! We need warmer bulbs', timestamp: Date.now() - 3600000 }] : [],
    timestamp: Date.now() - (4 - i) * 7200000,
  })),
  bingoGrid: BINGO_PROMPTS.map(text => ({ text, completed: false })),
  events: MOCK_EVENTS,
  mysteryRevealed: false,
  todayMystery: MYSTERIES[dayNum % MYSTERIES.length],
  thisOrThatVote: null,
  thisOrThatA: Math.floor(seeded(dayNum * 3) * 30) + 20,
  thisOrThatB: Math.floor(seeded(dayNum * 7) * 30) + 20,
  challengeCompleted: false,
  pairingResult: null,

  addThread: (t) => set({ threads: [t, ...get().threads] }),
  upvoteThread: (id) => set({ threads: get().threads.map(t => t.id === id ? { ...t, upvotes: t.upvotes + 1 } : t) }),
  replyThread: (id, reply) => set({ threads: get().threads.map(t => t.id === id ? { ...t, replies: [...t.replies, reply] } : t) }),
  toggleBingo: (idx) => {
    const grid = [...get().bingoGrid]
    grid[idx] = { ...grid[idx], completed: !grid[idx].completed }
    set({ bingoGrid: grid })
  },
  rsvpEvent: (id) => set({ events: get().events.map(e => e.id === id ? { ...e, rsvped: !e.rsvped, attendees: e.attendees + (e.rsvped ? -1 : 1) } : e) }),
  revealMystery: () => set({ mysteryRevealed: true }),
  voteThisOrThat: (choice) => {
    if (get().thisOrThatVote) return
    set({
      thisOrThatVote: choice,
      thisOrThatA: get().thisOrThatA + (choice === 'A' ? 1 : 0),
      thisOrThatB: get().thisOrThatB + (choice === 'B' ? 1 : 0),
    })
  },
  completeChallenge: () => set({ challengeCompleted: true }),
  doPairing: (username) => {
    const others = MOCK_USERS.filter(u => u.username !== username)
    const partner = others[Math.floor(seeded(dayNum * 13 + username.length) * others.length)]
    const themes = ['Redesign a street sign', 'Chai cup as a character', 'Campus in 2050', 'Your mood today as a color palette']
    set({ pairingResult: { user1: username, user2: partner.username, theme: themes[dayNum % themes.length] } })
  },
}), { name: 'adda-social' }))

export function getTodayThisOrThat() {
  const pair = THIS_OR_THAT_PAIRS[dayNum % THIS_OR_THAT_PAIRS.length]
  return { optionA: pair[0], optionB: pair[1] }
}

export function getTodayChallenge() {
  return CHALLENGES[dayNum % CHALLENGES.length]
}
