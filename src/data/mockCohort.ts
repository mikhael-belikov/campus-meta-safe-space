import type { AvatarState, UserProfile } from '../types'

function seededRng(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }
}

const COLORS = ['#f08db8','#8fd3c1','#ffcf87','#9db4ff','#e8705f','#b176c2','#9d9646','#e8a8b8','#c89b54','#7078B8']
const NAMES = ['Mitali','Arjun','Zoya','Agrim','Priya','Rohan','Isha','Kabir','Naina','Dev','Riya','Veer','Ananya','Harsh','Meera','Sahil','Tara','Advait']
const COURSES = ['GAD','DPD/VC','INT','Animation','Advertising','Faculty']
const EYES: AvatarState['eyeStyle'][] = ['classic','sleepy','sparkle','wink','determined']
const MOUTHS: AvatarState['mouthStyle'][] = ['smile','open','cat','line','surprised']
const ACCESSORIES: AvatarState['accessory'][] = ['none','sprout','glasses','headphones','beret','bowtie','halo']
const PRESETS: AvatarState['preset'][] = ['round','drop','cube','star','tall']
const FINISHES: AvatarState['finish'][] = ['matte','jelly','iridescent']

function generateMockAvatar(seed: number): AvatarState {
  const r = seededRng(seed)
  const vertCount = 667
  const displacements = Array.from({ length: vertCount }, () => (r() - 0.5) * 0.08)
  return {
    preset: PRESETS[Math.floor(r() * PRESETS.length)],
    displacements,
    color: COLORS[Math.floor(r() * COLORS.length)],
    finish: FINISHES[Math.floor(r() * FINISHES.length)],
    eyeStyle: EYES[Math.floor(r() * EYES.length)],
    eyeColor: '#1a1a2e',
    mouthStyle: MOUTHS[Math.floor(r() * MOUTHS.length)],
    accessory: ACCESSORIES[Math.floor(r() * ACCESSORIES.length)],
    hasBlush: r() > 0.4,
    hasSprout: r() > 0.5,
  }
}

export const MOCK_USERS: UserProfile[] = NAMES.map((name, i) => ({
  id: `mock-${i}`,
  email: `${name.toLowerCase()}@js-instituteofdesign.com`,
  username: name,
  role: i >= 16 ? 'Teacher' as const : 'Student' as const,
  rollNumber: i + 1,
  avatar: generateMockAvatar(i * 7919 + 42),
  chaiPoints: Math.floor(seededRng(i * 31)() * 200) + 10,
  dailyStreak: Math.floor(seededRng(i * 53)() * 14),
  anonymous: false,
  joinedAt: Date.now() - (18 - i) * 86400000,
  course: COURSES[i % COURSES.length],
}))

export const TASK_CATEGORIES: { category: AvatarState extends unknown ? import('../types').TaskCategory : never; label: string }[] = [
  { category: 'art', label: 'Art of the Day' },
  { category: 'doodle', label: 'Doodle of the Day' },
  { category: 'quote', label: 'Quote of the Day' },
  { category: 'photography', label: 'Photography of the Day' },
  { category: 'poster', label: 'Poster of the Day' },
  { category: 'story', label: 'Story of the Day' },
]

export const DAILY_PROMPTS: Record<string, string[]> = {
  art: ['Your Monday mood as abstract art', 'Campus corner that inspires you', 'Color of the week'],
  doodle: ['Your Monday mood', 'Dream workspace', 'Your spirit animal at JSID'],
  quote: ['A line that changed your design thinking', 'Overheard at campus today', 'Your creative mantra'],
  photography: ['Light and shadow on campus', 'Your desk right now', 'Something overlooked'],
  poster: ['Event poster for a fictional JSID fest', 'Your course in one poster', 'Recruit for your dream studio'],
  story: ['A 6-word campus story', 'Your first day at JSID', 'The project that taught you most'],
}

export const BINGO_PROMPTS = [
  'Spot someone sketching in the lounge','Swap feedback with a teacher','Finish a daily task before lunch',
  'Give 3 upvotes today','Attend a campus meetup','Try a new sculpt brush','Customize your Home page',
  'Visit the Hub 3 days in a row','Create a custom button','Post anonymously in Charcha',
  'Win Art of the Day','Randomize your blob','Vote in This or That','Complete a Creative Challenge',
  'Pair up in Random Creative Pairing','Discover a new cohort member',
]

export const MOCK_EVENTS = [
  { id: 'e1', title: 'Portfolio Review Night', date: '2027-01-15', location: 'Main Lounge', rsvped: false, attendees: 12 },
  { id: 'e2', title: 'Type & Chai Session', date: '2027-01-18', location: 'Library Corner', rsvped: false, attendees: 8 },
  { id: 'e3', title: 'Figma Jam Friday', date: '2027-01-20', location: 'Lab 2', rsvped: false, attendees: 15 },
  { id: 'e4', title: 'Guest Lecture: Motion Design', date: '2027-01-22', location: 'Auditorium', rsvped: false, attendees: 40 },
  { id: 'e5', title: 'Open Crit Circle', date: '2027-01-25', location: 'Courtyard', rsvped: false, attendees: 20 },
]
