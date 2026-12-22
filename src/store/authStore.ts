import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserProfile, AvatarState } from '../types'

interface AuthState {
  user: UserProfile | null
  allUsers: UserProfile[]
  login: (email: string, username: string, role: 'Student' | 'Teacher') => void
  logout: () => void
  updateAvatar: (avatar: AvatarState) => void
  addChai: (n: number) => void
  incrementStreak: () => void
  toggleAnonymous: () => void
}

const DEFAULT_AVATAR: AvatarState = {
  preset: 'round', displacements: [], color: '#f08db8', finish: 'jelly',
  eyeStyle: 'classic', eyeColor: '#1a1a2e', mouthStyle: 'smile',
  accessory: 'sprout', hasBlush: true, hasSprout: true,
}

export const useAuthStore = create<AuthState>()(persist((set, get) => ({
  user: null,
  allUsers: [],
  login: (email, username, role) => {
    const existing = get().allUsers
    const rollNumber = existing.length + 1
    const user: UserProfile = {
      id: `user-${Date.now()}`, email, username, role, rollNumber,
      avatar: DEFAULT_AVATAR, chaiPoints: 0, dailyStreak: 0,
      anonymous: false, joinedAt: Date.now(), course: role === 'Teacher' ? 'Faculty' : 'GAD',
    }
    set({ user, allUsers: [...existing, user] })
  },
  logout: () => set({ user: null }),
  updateAvatar: (avatar) => {
    const u = get().user
    if (u) set({ user: { ...u, avatar } })
  },
  addChai: (n) => {
    const u = get().user
    if (u) set({ user: { ...u, chaiPoints: u.chaiPoints + n } })
  },
  incrementStreak: () => {
    const u = get().user
    if (u) set({ user: { ...u, dailyStreak: u.dailyStreak + 1 } })
  },
  toggleAnonymous: () => {
    const u = get().user
    if (u) set({ user: { ...u, anonymous: !u.anonymous } })
  },
}), { name: 'adda-auth' }))
