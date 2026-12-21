import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AvatarState, SculptTool } from '../types';
import { generateRandomAvatar } from '../avatar/randomize';

interface AvatarStore {
  avatar: AvatarState;
  activeTool: SculptTool;
  brushSize: number;
  brushStrength: number;
  setAvatar: (avatar: AvatarState) => void;
  setTool: (tool: SculptTool) => void;
  setBrushSize: (size: number) => void;
  setBrushStrength: (strength: number) => void;
  setColor: (color: string) => void;
  setEyeColor: (color: string) => void;
  toggleAccessory: (accessory: string) => void;
  randomize: () => void;
  reset: () => void;
}

const DEFAULT_AVATAR: AvatarState = {
  seed: 42,
  displacements: [],
  color: '#7c3aed',
  eyeColor: '#ffffff',
  accessories: [],
  expression: 'happy',
};

export const useAvatarStore = create<AvatarStore>()(
  persist(
    (set) => ({
      avatar: DEFAULT_AVATAR,
      activeTool: 'inflate',
      brushSize: 0.3,
      brushStrength: 0.5,
      setAvatar: (avatar) => set({ avatar }),
      setTool: (tool) => set({ activeTool: tool }),
      setBrushSize: (size) => set({ brushSize: size }),
      setBrushStrength: (strength) => set({ brushStrength: strength }),
      setColor: (color) => set((s) => ({ avatar: { ...s.avatar, color } })),
      setEyeColor: (color) => set((s) => ({ avatar: { ...s.avatar, eyeColor: color } })),
      toggleAccessory: (accessory) =>
        set((s) => ({
          avatar: {
            ...s.avatar,
            accessories: s.avatar.accessories.includes(accessory)
              ? s.avatar.accessories.filter((a) => a !== accessory)
              : [...s.avatar.accessories, accessory],
          },
        })),
      randomize: () => {
        const seed = Math.floor(Math.random() * 999999);
        set({ avatar: generateRandomAvatar(seed) });
      },
      reset: () => set({ avatar: DEFAULT_AVATAR }),
    }),
    { name: 'campus-avatar' }
  )
);
