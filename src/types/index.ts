export type Role = 'Student' | 'Teacher'
export type Screen = 'login' | 'splash' | 'avatar-studio' | 'home' | 'hub'
export type EyeStyle = 'classic' | 'sleepy' | 'sparkle' | 'wink' | 'determined'
export type MouthStyle = 'smile' | 'open' | 'cat' | 'line' | 'surprised'
export type Accessory = 'none' | 'sprout' | 'crown' | 'glasses' | 'headphones' | 'beret' | 'bowtie' | 'halo'
export type BlobPreset = 'round' | 'drop' | 'cube' | 'star' | 'tall'
export type SculptTool = 'inflate' | 'pinch' | 'smooth' | 'flatten' | 'grab' | 'reset'
export type BlobFinish = 'matte' | 'jelly' | 'iridescent'
export type MoodMode = 'dreamscape' | 'dim-eerie'
export type TaskCategory = 'art' | 'doodle' | 'quote' | 'photography' | 'poster' | 'story'

export interface AvatarState {
  preset: BlobPreset
  displacements: number[]
  color: string
  finish: BlobFinish
  eyeStyle: EyeStyle
  eyeColor: string
  mouthStyle: MouthStyle
  accessory: Accessory
  hasBlush: boolean
  hasSprout: boolean
}

export interface UserProfile {
  id: string
  email: string
  username: string
  role: Role
  rollNumber: number
  avatar: AvatarState
  chaiPoints: number
  dailyStreak: number
  anonymous: boolean
  joinedAt: number
  course: string
}

export interface TaskEntry {
  userId: string
  username: string
  avatar: AvatarState
  text: string
  imageDataUrl?: string
  votes: number
  votedBy: string[]
  timestamp: number
}

export interface DailyTask {
  category: TaskCategory
  prompt: string
  date: string
  entries: TaskEntry[]
  winnerId?: string
  revealed: boolean
}

export interface ChatThread {
  id: string
  author: string
  authorAvatar: AvatarState
  text: string
  upvotes: number
  anonymous: boolean
  replies: { id: string; author: string; text: string; timestamp: number }[]
  timestamp: number
}

export interface BingoCell {
  text: string
  completed: boolean
}

export interface EventItem {
  id: string
  title: string
  date: string
  location: string
  rsvped: boolean
  attendees: number
}

export interface ThemePreset {
  name: string
  bg: string
  surface: string
  accent: string
  text: string
}

export interface WidgetConfig {
  id: string
  name: string
  visible: boolean
  order: number
}

export interface LayoutConfig {
  theme: string
  accentColor: string
  bgColor: string
  fontFamily: string
  bgImage?: string
  widgets: WidgetConfig[]
  hubButtonColor: string
  hubButtonSize: 'sm' | 'md' | 'lg'
  hubButtonPosition: number
  customButtons: { id: string; label: string; color: string; link: string }[]
}

export interface ModuleManifest {
  id: string
  name: string
  course: string
  enabled: boolean
}
