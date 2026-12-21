import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, LeaderboardEntry } from '../types';

interface TaskStore {
  tasks: Task[];
  score: number;
  streak: number;
  leaderboard: LeaderboardEntry[];
  completeTask: (taskId: string) => void;
  addTask: (task: Task) => void;
  getZone: () => 'sofa-a' | 'puff-chair' | 'sofa-b';
}

const SAMPLE_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Sculpt Your Blob',
    description: 'Create and customize your blob character using the sculpting tools',
    module: 'game-art',
    deadline: Date.now() + 86400000 * 3,
    completed: false,
    points: 100,
  },
  {
    id: 't2',
    title: 'Customize Your HUD',
    description: 'Rearrange widgets and pick a color theme for your dashboard',
    module: 'dpd-viscom',
    deadline: Date.now() + 86400000 * 5,
    completed: false,
    points: 75,
  },
  {
    id: 't3',
    title: 'Design a Room Layout',
    description: 'Sketch a lounge seating arrangement for the campus space',
    module: 'interior-design',
    deadline: Date.now() + 86400000 * 7,
    completed: false,
    points: 150,
  },
  {
    id: 't4',
    title: 'Animate Blob Victory',
    description: 'Create a celebration animation concept for your blob',
    module: 'animation-motion',
    deadline: Date.now() + 86400000 * 4,
    completed: false,
    points: 125,
  },
  {
    id: 't5',
    title: 'Campus Poster',
    description: 'Design a promotional poster for the meta safe space',
    module: 'advertising',
    deadline: Date.now() + 86400000 * 6,
    completed: false,
    points: 100,
  },
];

const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  { userId: 'npc1', name: 'BlobKing', score: 450, streak: 5, zone: 'sofa-a' },
  { userId: 'npc2', name: 'PixelPuff', score: 320, streak: 3, zone: 'puff-chair' },
  { userId: 'npc3', name: 'ChillBlob', score: 180, streak: 1, zone: 'sofa-b' },
  { userId: 'npc4', name: 'SofaSurfer', score: 90, streak: 0, zone: 'sofa-b' },
];

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: SAMPLE_TASKS,
      score: 0,
      streak: 0,
      leaderboard: SAMPLE_LEADERBOARD,

      completeTask: (taskId) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === taskId);
          if (!task || task.completed) return s;
          const newScore = s.score + task.points;
          const newStreak = s.streak + 1;
          const updatedTasks = s.tasks.map((t) =>
            t.id === taskId ? { ...t, completed: true } : t
          );
          const myEntry: LeaderboardEntry = {
            userId: 'me',
            name: 'You',
            score: newScore,
            streak: newStreak,
            zone: 'sofa-b',
          };
          const others = s.leaderboard.filter((e) => e.userId !== 'me');
          const all = [...others, myEntry].sort((a, b) => b.score - a.score);
          all.forEach((entry, i) => {
            if (i === 0) entry.zone = 'sofa-a';
            else if (i <= 2) entry.zone = 'puff-chair';
            else entry.zone = 'sofa-b';
          });
          return {
            tasks: updatedTasks,
            score: newScore,
            streak: newStreak,
            leaderboard: all,
          };
        }),

      addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),

      getZone: () => {
        const { leaderboard } = get();
        const me = leaderboard.find((e) => e.userId === 'me');
        return me?.zone ?? 'sofa-b';
      },
    }),
    { name: 'campus-tasks' }
  )
);
