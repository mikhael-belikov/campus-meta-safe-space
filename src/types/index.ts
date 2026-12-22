export type Role = 'Student' | 'Teacher'
export type Screen = 'login' | 'splash' | 'avatar-studio' | 'home' | 'hub'
export type Expression = 'happy' | 'focused' | 'giggly' | 'sleepy' | 'wink' | 'starry'
export type FaceMode = Expression | 'fainted'
export type MouthStyle = 'smile' | 'open' | 'cat' | 'line' | 'surprised'
export type Accessory = 'none' | 'sprout' | 'crown' | 'glasses' | 'beret' | 'beanie' | 'headphones' | 'bowtie' | 'halo'
export type HeldProp = 'none' | 'sketchbook' | 'chai' | 'laptop' | 'cards'
export type BlobPreset = 'round' | 'drop' | 'cube' | 'star' | 'tall'
export type SculptTool = 'inflate' | 'pinch' | 'smooth' | 'flatten' | 'grab'
export type BlobFinish = 'plush' | 'jelly' | 'clay'
export type MoodMode = 'dreamscape' | 'eerie'
export type TaskCategory = 'art' | 'doodle' | 'quote' | 'photography' | 'poster' | 'story'

export interface AvatarState {
  preset: BlobPreset
  displacements: number[]
  color: string
  finish: BlobFinish
  expression: Expression
  mouthStyle: MouthStyle
  accessory: Accessory
  prop: HeldProp
  hasBlush: boolean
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
  lastStreakDate?: string
  anonymous: boolean
  onboarded: boolean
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

export interface Critique {
  id: string
  author: string
  role: Role
  text: string
}

export interface Moment {
  id: string
  date: string
  category: TaskCategory
  title: string
  prompt: string
  text: string
  author: string
  avatar: AvatarState
  votes: number
  chai: number
  imageDataUrl?: string
  critiques: Critique[]
}

export interface ChatThread {
  id: string
  author: string
  authorAvatar: AvatarState
  text: string
  upvotes: number
  upvotedByMe?: boolean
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

export interface WidgetConfig {
  id: string
  name: string
  visible: boolean
  order: number
}

export type HubPlacement = 'top' | 'middle' | 'bottom'

export interface LayoutConfig {
  theme: string
  accentColor: string
  bgColor: string
  fontFamily: string
  bgImage?: string
  widgets: WidgetConfig[]
  hubButtonColor: string
  hubButtonSize: 'sm' | 'md' | 'lg'
  hubButtonFont: string
  hubPlacement: HubPlacement
  customButtons: { id: string; label: string; color: string; link: string }[]
}
