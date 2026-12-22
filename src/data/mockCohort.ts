import { generateRandomAvatar } from '../avatar/randomize'
import { dateKey } from '../lib/day'
import { seededRng } from '../lib/rng'
import type { AvatarState, TaskCategory, UserProfile } from '../types'

type Curated = Omit<AvatarState, 'displacements'>

function profile(id: string, username: string, course: string, roll: number, avatar: AvatarState): UserProfile {
  const r = seededRng(roll * 53)
  return {
    id, username, course, avatar,
    email: `${username.toLowerCase().replace(/\s/g, '.')}@js-instituteofdesign.com`,
    role: course === 'Faculty' ? 'Teacher' : 'Student',
    rollNumber: roll,
    chaiPoints: Math.floor(r() * 180) + 40,
    dailyStreak: Math.floor(r() * 12) + 1,
    anonymous: false, onboarded: true, joinedAt: 0,
  }
}

const lobby = (id: string, name: string, course: string, roll: number, a: Curated) =>
  profile(id, name, course, roll, { ...a, displacements: [] })

/** The five peers who are always in the lounge. */
export const LOBBY_PEERS: UserProfile[] = [
  lobby('mock-0', 'Mitali', 'DPD/VC', 101, {
    preset: 'round', color: '#EF8560', finish: 'plush', expression: 'happy',
    mouthStyle: 'smile', accessory: 'beret', prop: 'sketchbook', hasBlush: true,
  }),
  lobby('mock-1', 'Arjun', 'GAD', 102, {
    preset: 'cube', color: '#7CC4B2', finish: 'jelly', expression: 'focused',
    mouthStyle: 'line', accessory: 'headphones', prop: 'laptop', hasBlush: false,
  }),
  lobby('mock-2', 'Zoya', 'INT', 103, {
    preset: 'tall', color: '#F2B84B', finish: 'plush', expression: 'giggly',
    mouthStyle: 'open', accessory: 'beanie', prop: 'chai', hasBlush: true,
  }),
  lobby('mock-3', 'Agrim', 'Animation', 104, {
    preset: 'drop', color: '#8E9BE8', finish: 'clay', expression: 'wink',
    mouthStyle: 'cat', accessory: 'sprout', prop: 'cards', hasBlush: true,
  }),
  lobby('mock-4', 'Faculty Guest', 'Faculty', 7, {
    preset: 'round', color: '#EAD8BC', finish: 'plush', expression: 'happy',
    mouthStyle: 'smile', accessory: 'glasses', prop: 'none', hasBlush: true,
  }),
]

const OTHERS: [string, string][] = [
  ['Priya', 'Advertising'], ['Rohan', 'GAD'], ['Isha', 'DPD/VC'], ['Kabir', 'INT'], ['Naina', 'Animation'],
  ['Dev', 'GAD'], ['Riya', 'Advertising'], ['Veer', 'INT'], ['Ananya', 'DPD/VC'], ['Harsh', 'Animation'],
  ['Meera', 'Advertising'], ['Sahil', 'GAD'], ['Tara', 'Faculty'], ['Advait', 'Faculty'],
]

export const MOCK_USERS: UserProfile[] = [
  ...LOBBY_PEERS,
  ...OTHERS.map(([name, course], i) => profile(`mock-${i + 5}`, name, course, 105 + i, generateRandomAvatar(i * 7919 + 42))),
]

export const CATEGORY_LABEL: Record<TaskCategory, string> = {
  art: 'Art of the Day', doodle: 'Doodle of the Day', quote: 'Quote of the Day',
  photography: 'Photography of the Day', poster: 'Poster of the Day', story: 'Story of the Day',
}

export const TASK_CATEGORIES = Object.keys(CATEGORY_LABEL) as TaskCategory[]

export const DAILY_PROMPTS: Record<TaskCategory, string[]> = {
  art: ['Your Monday mood as abstract art', 'A campus corner that inspires you', 'The colour of this week'],
  doodle: ['Your dream workspace', 'Your spirit animal at JSID', 'The last thing you ate, but heroic'],
  quote: ['A line that changed your design thinking', 'Something overheard on campus today', 'Your creative mantra'],
  photography: ['Light and shadow on campus', 'Your desk right now', 'Something everyone walks past'],
  poster: ['A poster for a fictional JSID fest', 'Your course in one poster', 'Recruit for your dream studio'],
  story: ['A six-word campus story', 'Your first day at JSID', 'The project that taught you most'],
}

/** One entry per lobby peer, in LOBBY_PEERS order. */
export const PEER_ENTRIES: Record<TaskCategory, string[]> = {
  art: [
    'Three pinks arguing over one square of blue.', 'A gradient that gives up halfway across.',
    'Torn tram tickets, arranged by how late I was.', 'One continuous line. It never left the page, unlike me.',
    'Ink wash of the stairwell at 8 am, before anyone speaks.',
  ],
  doodle: [
    'A desk with a pond in it. The stapler is a frog.', 'Red panda holding a render that is stuck at 99%.',
    'A samosa on a horse, looking to the horizon.', 'My chair, but it has knees and opinions.',
    'A library ladder that only goes sideways.',
  ],
  quote: [
    '“If it needs an arrow, move the thing.”', '“Export it. You can hate it tomorrow.”',
    '“The room told me where the door was.”', '“Hold the pose until it is funny, then two more frames.”',
    '“Begin with the worst idea and be polite to it.”',
  ],
  photography: [
    'Window grille shadow crossing an empty plate.', 'Four chargers, one socket, no survivors.',
    'The chair stack behind the auditorium, at 5 pm.', 'A puddle holding the whole library upside down.',
    'Chalk dust on the sill, after the last lecture.',
  ],
  poster: [
    'CHAI MELA: the type is steam, rising off the page.', 'PIXEL NIGHT: one giant cursor and a time.',
    'OPEN HOUSE: a floor plan folded into a smile.', 'LOOP: twelve frames of the same jump.',
    'LETTERS WE LOST: one missing glyph per line.',
  ],
  story: [
    'Missed the bus. Found the studio.', 'Saved as final. Then final two.',
    'Drew a door. Someone walked through.', 'He blinked on frame eleven. Applause.',
    'They argued kindly. The work improved.',
  ],
}

export const BINGO_PROMPTS = [
  'Spot someone sketching in the lounge', 'Swap feedback with a teacher', 'Finish a task before lunch',
  'Give 3 upvotes today', 'Attend a campus meetup', 'Try a new sculpt brush', 'Customise your Home page',
  'Visit the Hub 3 days running', 'Make a custom button', 'Post anonymously in Charcha',
  'Win a task of the day', 'Randomise your blob', 'Vote in This or That', 'Complete a creative challenge',
  'Get a creative pairing', 'Meet someone from another course',
]

function inDays(n: number) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return dateKey(d)
}

export const makeEvents = () => [
  { id: 'e1', title: 'Portfolio review night', date: inDays(3), location: 'Main lounge', rsvped: false, attendees: 12 },
  { id: 'e2', title: 'Type and chai', date: inDays(6), location: 'Library corner', rsvped: false, attendees: 8 },
  { id: 'e3', title: 'Friday Figma jam', date: inDays(9), location: 'Lab 2', rsvped: false, attendees: 15 },
  { id: 'e4', title: 'Guest lecture: motion', date: inDays(13), location: 'Auditorium', rsvped: false, attendees: 40 },
  { id: 'e5', title: 'Open crit circle', date: inDays(17), location: 'Courtyard', rsvped: false, attendees: 20 },
]
