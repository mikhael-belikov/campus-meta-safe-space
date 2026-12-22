import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DailyTask, TaskEntry, TaskCategory } from '../types'
import { MOCK_USERS, TASK_CATEGORIES, DAILY_PROMPTS } from '../data/mockCohort'

function getTodayStr() { return new Date().toISOString().slice(0, 10) }

function getDailyCategory(rollNumber: number): TaskCategory {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
  return TASK_CATEGORIES[(dayOfYear + rollNumber) % TASK_CATEGORIES.length].category
}

function getDailyPrompt(cat: TaskCategory): string {
  const prompts = DAILY_PROMPTS[cat]
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
  return prompts[dayOfYear % prompts.length]
}

function generateMockEntries(cat: TaskCategory): TaskEntry[] {
  const seed = getTodayStr().replace(/-/g, '')
  return MOCK_USERS.slice(0, 6).map((u, i) => ({
    userId: u.id,
    username: u.username,
    avatar: u.avatar,
    text: `My ${cat} submission — ${getDailyPrompt(cat)} (${u.username}'s take)`,
    votes: Math.max(0, 5 - i + (parseInt(seed) % 3)),
    votedBy: MOCK_USERS.slice(i + 1, i + 4).map(m => m.id),
    timestamp: Date.now() - (6 - i) * 3600000,
  }))
}

interface TaskState {
  dailyTask: DailyTask | null
  archive: DailyTask[]
  initDaily: (rollNumber: number) => void
  postEntry: (entry: TaskEntry) => void
  voteEntry: (userId: string, voterId: string) => void
  revealWinner: () => void
  resetRound: (rollNumber: number) => void
}

export const useTaskStore = create<TaskState>()(persist((set, get) => ({
  dailyTask: null,
  archive: [],
  initDaily: (rollNumber) => {
    const today = getTodayStr()
    const existing = get().dailyTask
    if (existing && existing.date === today) return
    const cat = getDailyCategory(rollNumber)
    set({
      dailyTask: {
        category: cat,
        prompt: getDailyPrompt(cat),
        date: today,
        entries: generateMockEntries(cat),
        revealed: false,
      }
    })
  },
  postEntry: (entry) => {
    const dt = get().dailyTask
    if (!dt) return
    set({ dailyTask: { ...dt, entries: [...dt.entries, entry] } })
  },
  voteEntry: (userId, voterId) => {
    const dt = get().dailyTask
    if (!dt) return
    set({
      dailyTask: {
        ...dt,
        entries: dt.entries.map(e =>
          e.userId === userId && !e.votedBy.includes(voterId)
            ? { ...e, votes: e.votes + 1, votedBy: [...e.votedBy, voterId] }
            : e
        ),
      }
    })
  },
  revealWinner: () => {
    const dt = get().dailyTask
    if (!dt) return
    const sorted = [...dt.entries].sort((a, b) => b.votes - a.votes)
    const winner = sorted[0]?.userId
    const revealed = { ...dt, winnerId: winner, revealed: true }
    set({ dailyTask: revealed, archive: [...get().archive, revealed] })
  },
  resetRound: (rollNumber) => {
    const cat = getDailyCategory(rollNumber)
    set({
      dailyTask: {
        category: cat,
        prompt: getDailyPrompt(cat),
        date: getTodayStr(),
        entries: generateMockEntries(cat),
        revealed: false,
      }
    })
  },
}), { name: 'adda-tasks' }))
