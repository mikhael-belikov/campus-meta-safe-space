import type { UserProfile, Task, LeaderboardEntry, AvatarState } from '../types';

// Stubbed service layer for future Supabase integration
// All methods return mock data or use local Zustand state

export const api = {
  auth: {
    signIn: async (_email: string, _password: string): Promise<UserProfile | null> => {
      console.warn('[api.auth.signIn] Stubbed — connect Supabase');
      return null;
    },
    signUp: async (_email: string, _password: string, _name: string): Promise<UserProfile | null> => {
      console.warn('[api.auth.signUp] Stubbed — connect Supabase');
      return null;
    },
    signOut: async (): Promise<void> => {
      console.warn('[api.auth.signOut] Stubbed — connect Supabase');
    },
  },

  tasks: {
    list: async (_userId: string): Promise<Task[]> => {
      console.warn('[api.tasks.list] Stubbed — connect Supabase');
      return [];
    },
    complete: async (_taskId: string, _userId: string): Promise<boolean> => {
      console.warn('[api.tasks.complete] Stubbed — connect Supabase');
      return true;
    },
  },

  leaderboard: {
    get: async (): Promise<LeaderboardEntry[]> => {
      console.warn('[api.leaderboard.get] Stubbed — connect Supabase');
      return [];
    },
  },

  avatar: {
    save: async (_userId: string, _avatar: AvatarState): Promise<boolean> => {
      console.warn('[api.avatar.save] Stubbed — connect Supabase');
      return true;
    },
    load: async (_userId: string): Promise<AvatarState | null> => {
      console.warn('[api.avatar.load] Stubbed — connect Supabase');
      return null;
    },
  },
};
