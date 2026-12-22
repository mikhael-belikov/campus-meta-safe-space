import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { migrateAvatar } from '../avatar/randomize'
import { DAILY_PROMPTS, LOBBY_PEERS, PEER_ENTRIES, TASK_CATEGORIES } from '../data/mockCohort'
import { dateKey, dayIndex } from '../lib/day'
import { hashString, seededRng } from '../lib/rng'
import type { DailyTask, TaskEntry } from '../types'

export const VOTES_PER_ROUND = 3

/** `round` shifts the prompt so "play again" on the same day is a new brief. */
function makeRound(rollNumber: number, round: number): DailyTask {
  const day = dayIndex()
  const category = TASK_CATEGORIES[(day + rollNumber + round) % TASK_CATEGORIES.length]
  const prompts = DAILY_PROMPTS[category]
  const r = seededRng(day * 97 + rollNumber * 13 + round * 7)
  return {
    category, prompt: prompts[(day + round) % prompts.length], date: dateKey(), revealed: false,
    entries: LOBBY_PEERS.map((u, i) => ({
      userId: u.id, username: u.username, avatar: u.avatar, text: PEER_ENTRIES[category][i],
      votes: 2 + Math.floor(r() * 6), votedBy: [], timestamp: Date.now() - (6 - i) * 3600000,
    })),
  }
}

interface TaskState {
  dailyTask: DailyTask | null
  round: number
  archive: DailyTask[]
  initDaily: (rollNumber: number) => void
  postEntry: (entry: TaskEntry) => void
  voteEntry: (userId: string, voterId: string) => void
  revealWinner: (playerId: string) => string | undefined
  resetRound: (rollNumber: number) => void
}

export const leader = (task: DailyTask) => [...task.entries].sort((a, b) => b.votes - a.votes)[0]
export const votesCast = (task: DailyTask, voterId: string) => task.entries.filter(e => e.votedBy.includes(voterId)).length

export const useTaskStore = create<TaskState>()(persist((set, get) => ({
  dailyTask: null,
  round: 0,
  archive: [],
  initDaily: (rollNumber) => {
    if (get().dailyTask?.date === dateKey()) return
    set({ dailyTask: makeRound(rollNumber, 0), round: 0 })
  },
  postEntry: (entry) => {
    const dt = get().dailyTask
    if (dt) set({ dailyTask: { ...dt, entries: [...dt.entries, entry] } })
  },
  voteEntry: (userId, voterId) => {
    const dt = get().dailyTask
    if (!dt || votesCast(dt, voterId) >= VOTES_PER_ROUND) return
    set({
      dailyTask: {
        ...dt,
        entries: dt.entries.map(e => (e.userId === userId && !e.votedBy.includes(voterId)
          ? { ...e, votes: e.votes + 1, votedBy: [...e.votedBy, voterId] }
          : e)),
      },
    })
  },
  revealWinner: (playerId) => {
    const dt = get().dailyTask
    if (!dt || dt.revealed) return dt?.winnerId
    // The cohort is simulated, so its votes on the player's own entry are cast here.
    const entries = dt.entries.map(e => (e.userId === playerId
      ? { ...e, votes: e.votes + 3 + Math.floor(seededRng(hashString(e.text + dt.date))() * 7) }
      : e))
    const winnerId = leader({ ...dt, entries })?.userId
    const revealed: DailyTask = { ...dt, entries, winnerId, revealed: true }
    set({ dailyTask: revealed, archive: [...get().archive, revealed] })
    return winnerId
  },
  resetRound: (rollNumber) => {
    const round = get().round + 1
    set({ round, dailyTask: makeRound(rollNumber, round) })
  },
}), {
  name: 'adda-tasks',
  version: 1,
  migrate: (raw) => {
    const s = raw as { archive?: DailyTask[] }
    const archive = (s.archive ?? []).map(t => ({ ...t, entries: t.entries.map(e => ({ ...e, avatar: migrateAvatar(e.avatar) })) }))
    return { dailyTask: null, round: 0, archive } as unknown as TaskState
  },
}))
