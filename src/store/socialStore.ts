import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { migrateAvatar } from '../avatar/randomize'
import { BINGO_PROMPTS, MOCK_USERS, makeEvents } from '../data/mockCohort'
import { dateKey, dayIndex } from '../lib/day'
import { seededRng } from '../lib/rng'
import type { BingoCell, ChatThread, Critique, EventItem } from '../types'

interface DailyState {
  day: string
  mysteryRevealed: boolean
  thisOrThatVote: 'A' | 'B' | null
  challengeCompleted: boolean
  pairing: { partnerId: string; theme: string } | null
}

interface SocialState {
  threads: ChatThread[]
  bingoGrid: BingoCell[]
  events: EventItem[]
  daily: DailyState
  critiques: Record<string, Critique[]>
  startDay: () => void
  addThread: (t: ChatThread) => void
  upvoteThread: (id: string) => void
  replyThread: (id: string, author: string, text: string) => void
  toggleBingo: (idx: number) => void
  rsvpEvent: (id: string) => void
  revealMystery: () => void
  voteThisOrThat: (choice: 'A' | 'B') => void
  completeChallenge: () => void
  doPairing: () => void
  addCritique: (momentId: string, critique: Critique) => void
}

const MYSTERIES = [
  'Draw your neighbour with your eyes closed.', 'Photograph something purple on campus.',
  'Write a haiku about your morning chai.', 'Sketch the view from your favourite spot.',
  'Send an anonymous compliment to a classmate.',
]
const PAIRS = [['Figma', 'Paper'], ['Morning studio', 'Late-night grind'], ['Serif', 'Sans'], ['Illustration', 'Photography'], ['Print', 'Screen']]
const CHALLENGES = [
  'Make a mini poster in ten minutes.', 'Draw a self-portrait without looking down.',
  'Design a logo using only circles.', 'Make art from what is on your desk.',
]
const THEMES = ['Redesign a street sign', 'A chai cup as a character', 'Campus in 2050', 'Your mood as a palette']

const today = <T,>(list: T[]) => list[dayIndex() % list.length]
export const todayMystery = () => today(MYSTERIES)
export const todayPair = () => today(PAIRS)
export const todayChallenge = () => today(CHALLENGES)
export function todayPairVotes() {
  const r = seededRng(dayIndex() * 31)
  return { A: Math.floor(r() * 30) + 20, B: Math.floor(r() * 30) + 20 }
}

const freshDay = (): DailyState => ({
  day: dateKey(), mysteryRevealed: false, thisOrThatVote: null, challengeCompleted: false, pairing: null,
})

const STARTERS = [
  { text: 'Does anyone else find the lounge too cosy to sketch in? I keep falling asleep.', upvotes: 12, anonymous: false },
  { text: 'Hot take: Comic Sans is underrated for playful brands.', upvotes: 7, anonymous: false },
  { text: 'Looking for two honest people to tear my portfolio apart. Kindly.', upvotes: 15, anonymous: true },
  { text: 'What if we ran a midnight design jam?', upvotes: 21, anonymous: false },
]

const initialThreads = (): ChatThread[] => STARTERS.map((t, i) => ({
  ...t, id: `thread-${i}`, author: MOCK_USERS[i].username, authorAvatar: MOCK_USERS[i].avatar,
  replies: i === 0 ? [{ id: 'r1', author: 'Zoya', text: 'The banquette is a trap. A velvet trap.', timestamp: Date.now() - 3600000 }] : [],
  timestamp: Date.now() - (4 - i) * 7200000,
}))

export const useSocialStore = create<SocialState>()(persist((set, get) => {
  const patchDay = (d: Partial<DailyState>) => set({ daily: { ...get().daily, ...d } })
  return {
    threads: initialThreads(),
    bingoGrid: BINGO_PROMPTS.map(text => ({ text, completed: false })),
    events: makeEvents(),
    daily: freshDay(),
    critiques: {},
    startDay: () => {
      if (get().daily.day !== dateKey()) set({ daily: freshDay() })
      if (get().events.some(e => e.date < dateKey())) set({ events: makeEvents() })
    },
    addThread: (t) => set({ threads: [t, ...get().threads] }),
    upvoteThread: (id) => set({
      threads: get().threads.map(t => (t.id === id
        ? { ...t, upvotes: t.upvotes + (t.upvotedByMe ? -1 : 1), upvotedByMe: !t.upvotedByMe }
        : t)),
    }),
    replyThread: (id, author, text) => set({
      threads: get().threads.map(t => (t.id === id
        ? { ...t, replies: [...t.replies, { id: `r-${Date.now()}`, author, text, timestamp: Date.now() }] }
        : t)),
    }),
    toggleBingo: (idx) => set({ bingoGrid: get().bingoGrid.map((c, i) => (i === idx ? { ...c, completed: !c.completed } : c)) }),
    rsvpEvent: (id) => set({
      events: get().events.map(e => (e.id === id ? { ...e, rsvped: !e.rsvped, attendees: e.attendees + (e.rsvped ? -1 : 1) } : e)),
    }),
    revealMystery: () => patchDay({ mysteryRevealed: true }),
    voteThisOrThat: (choice) => { if (!get().daily.thisOrThatVote) patchDay({ thisOrThatVote: choice }) },
    completeChallenge: () => patchDay({ challengeCompleted: true }),
    doPairing: () => {
      const r = seededRng(dayIndex() * 13)
      patchDay({ pairing: { partnerId: MOCK_USERS[Math.floor(r() * MOCK_USERS.length)].id, theme: today(THEMES) } })
    },
    addCritique: (momentId, critique) => set({
      critiques: { ...get().critiques, [momentId]: [...(get().critiques[momentId] ?? []), critique] },
    }),
  }
}, {
  name: 'adda-social',
  version: 1,
  migrate: (raw) => {
    const s = raw as Partial<SocialState>
    const mine = (s.threads ?? []).filter(t => !t.id.startsWith('thread-'))
      .map(t => ({ ...t, authorAvatar: migrateAvatar(t.authorAvatar) }))
    const done = new Set((s.bingoGrid ?? []).flatMap((c, i) => (c.completed ? [i] : [])))
    return {
      threads: [...mine, ...initialThreads()],
      bingoGrid: BINGO_PROMPTS.map((text, i) => ({ text, completed: done.has(i) })),
      events: makeEvents(), daily: freshDay(), critiques: {},
    } as unknown as SocialState
  },
}))
