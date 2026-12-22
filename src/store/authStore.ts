import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_AVATAR, migrateAvatar } from '../avatar/randomize'
import { dateKey } from '../lib/day'
import type { AvatarState, Role, UserProfile } from '../types'

interface AuthState {
  user: UserProfile | null
  allUsers: UserProfile[]
  signUp: (email: string, username: string, role: Role) => void
  logIn: (email: string) => boolean
  logout: () => void
  saveAvatar: (avatar: AvatarState) => void
  finishOnboarding: () => void
  addChai: (n: number) => void
  incrementStreak: () => void
  toggleAnonymous: () => void
}

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

function migrateUser(raw: unknown): UserProfile | null {
  if (!raw) return null
  const u = raw as UserProfile
  return { ...u, avatar: migrateAvatar(u.avatar), onboarded: u.onboarded ?? (u.avatar?.displacements?.length > 0) }
}

export const useAuthStore = create<AuthState>()(persist((set, get) => {
  const patch = (change: (u: UserProfile) => Partial<UserProfile>) => {
    const u = get().user
    if (!u) return
    const next = { ...u, ...change(u) }
    set({ user: next, allUsers: get().allUsers.map(x => (x.id === next.id ? next : x)) })
  }
  return {
    user: null,
    allUsers: [],
    signUp: (email, username, role) => {
      if (get().logIn(email)) return
      const existing = get().allUsers
      const user: UserProfile = {
        id: `user-${Date.now()}`, email: email.trim(), username, role, rollNumber: existing.length + 1,
        avatar: DEFAULT_AVATAR, chaiPoints: 0, dailyStreak: 0, anonymous: false, onboarded: false,
        joinedAt: Date.now(), course: role === 'Teacher' ? 'Faculty' : 'GAD',
      }
      set({ user, allUsers: [...existing, user] })
    },
    logIn: (email) => {
      const found = get().allUsers.find(u => sameEmail(u.email, email))
      if (found) set({ user: found })
      return !!found
    },
    logout: () => set({ user: null }),
    saveAvatar: (avatar) => patch(() => ({ avatar, onboarded: true })),
    finishOnboarding: () => patch(() => ({ onboarded: true })),
    addChai: (n) => patch(u => ({ chaiPoints: u.chaiPoints + n })),
    incrementStreak: () => patch(u => (u.lastStreakDate === dateKey()
      ? {}
      : { dailyStreak: u.dailyStreak + 1, lastStreakDate: dateKey() })),
    toggleAnonymous: () => patch(u => ({ anonymous: !u.anonymous })),
  }
}, {
  name: 'adda-auth',
  version: 1,
  migrate: (raw) => {
    const s = raw as { user?: unknown; allUsers?: unknown[] }
    const user = migrateUser(s.user)
    const all = (s.allUsers ?? []).map(migrateUser).filter(u => u !== null)
    return { user, allUsers: user ? all.map(u => (u.id === user.id ? user : u)) : all } as AuthState
  },
}))
