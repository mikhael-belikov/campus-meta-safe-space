export interface AvatarState {
  seed: number;
  displacements: number[];
  color: string;
  eyeColor: string;
  accessories: string[];
  expression: 'happy' | 'neutral' | 'surprised' | 'drowning';
}

export interface Task {
  id: string;
  title: string;
  description: string;
  module: string;
  deadline: number;
  completed: boolean;
  points: number;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar: AvatarState;
  score: number;
  streak: number;
  completedTasks: string[];
  zone: 'sofa-a' | 'puff-chair' | 'sofa-b';
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  score: number;
  streak: number;
  zone: 'sofa-a' | 'puff-chair' | 'sofa-b';
}

export interface HudWidget {
  id: string;
  type: 'leaderboard' | 'tasks' | 'avatar' | 'timer' | 'custom';
  label: string;
  visible: boolean;
  order: number;
}

export interface ThemeConfig {
  bg: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textMuted: string;
  backgroundImage?: string;
}

export interface LayoutConfig {
  widgets: HudWidget[];
  theme: ThemeConfig;
  customButtons: CustomButton[];
}

export interface CustomButton {
  id: string;
  label: string;
  icon?: string;
  action: string;
  color: string;
}

export type SculptTool = 'inflate' | 'pinch' | 'smooth' | 'flatten' | 'reset';

export interface ModuleManifest {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  route: string;
}
