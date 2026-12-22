import { daysAgoKey } from '../lib/day'
import type { Critique, DailyTask, Moment, TaskCategory } from '../types'
import { MOCK_USERS } from './mockCohort'

type Seed = [daysAgo: number, category: TaskCategory, author: string, title: string, prompt: string, text: string, votes: number, critiques: [string, string][]]

const SEEDS: Seed[] = [
  [2, 'poster', 'Mitali', 'Chai Mela', 'A poster for a fictional JSID fest', 'The letters are steam. You only read them once the cup is drawn.', 11,
    [['Tara', 'The negative space does the shouting. Try it once with no colour at all.'], ['Zoya', 'I would steal this off a wall.']]],
  [4, 'story', 'Arjun', 'Final Two', 'A six-word campus story', 'Saved as final. Then final two.', 9,
    [['Naina', 'Six words and I felt every one of them.']]],
  [7, 'photography', 'Zoya', 'Stairwell, 5 pm', 'Light and shadow on campus', 'Nine seconds of sun, on the landing nobody stops at.', 13,
    [['Advait', 'You waited for this. It shows, and that is a compliment.'], ['Kabir', 'The railing shadow is the subject. Crop closer?']]],
  [11, 'doodle', 'Agrim', 'Frog Stapler', 'Your dream workspace', 'A desk with a pond in it. Productivity is down, morale is not.', 8,
    [['Mitali', 'Animate the blink. Please.']]],
  [16, 'quote', 'Isha', 'Move the Thing', 'A line that changed your design thinking', '“If it needs an arrow, move the thing.”', 14,
    [['Tara', 'Now printed above the plotter.'], ['Rohan', 'This ended a two-hour argument in our group.']]],
  [22, 'art', 'Naina', 'Three Pinks', 'The colour of this week', 'Three pinks arguing over one square of blue.', 10,
    [['Advait', 'The blue wins because you let it stay small.']]],
  [31, 'poster', 'Riya', 'Pixel Night', 'Recruit for your dream studio', 'One giant cursor, one time, no other information.', 7,
    [['Arjun', 'I went. There was nothing there. Ten out of ten.']]],
  [40, 'photography', 'Kabir', 'Upside-Down Library', 'Something everyone walks past', 'A puddle holding the whole library, very carefully.', 12,
    [['Zoya', 'I have stepped in that puddle.'], ['Tara', 'Straighten the horizon by one degree and frame it.']]],
  [54, 'art', 'Ananya', 'Late Tickets', 'Your Monday mood as abstract art', 'Torn tickets, arranged by how late I was.', 9,
    [['Harsh', 'The one from March is huge.']]],
  [68, 'story', 'Meera', 'The Door', 'Your first day at JSID', 'Drew a door. Someone walked through.', 15,
    [['Advait', 'Leave it at that. Do not explain it to anyone.']]],
  [83, 'doodle', 'Veer', 'Heroic Samosa', 'The last thing you ate, but heroic', 'He rides at dawn. He is also breakfast.', 11,
    [['Agrim', 'The cape is folded pastry. Genius.']]],
  [97, 'quote', 'Sahil', 'Worst Idea First', 'Your creative mantra', '“Begin with the worst idea and be polite to it.”', 8,
    [['Isha', 'Works on people too.']]],
]

const roleOf = (name: string) => MOCK_USERS.find(u => u.username === name)?.role ?? 'Student'

export const PAST_MOMENTS: Moment[] = SEEDS.map(([ago, category, author, title, prompt, text, votes, critiques], i) => ({
  id: `past-${i}`, date: daysAgoKey(ago), category, title, prompt, text, author, votes, chai: 25,
  avatar: MOCK_USERS.find(u => u.username === author)!.avatar,
  critiques: critiques.map(([who, said], j) => ({ id: `past-${i}-${j}`, author: who, role: roleOf(who), text: said })),
}))

/** Finished rounds first (newest first), then the seeded history. */
export function allMoments(archive: DailyTask[], extra: Record<string, Critique[]>): Moment[] {
  const played = archive.flatMap((round, i): Moment[] => {
    const w = round.entries.find(e => e.userId === round.winnerId)
    if (!w) return []
    return [{
      id: `round-${i}`, date: round.date, category: round.category, prompt: round.prompt,
      title: round.prompt, text: w.text, author: w.username, avatar: w.avatar, votes: w.votes, chai: 25,
      imageDataUrl: w.imageDataUrl, critiques: [],
    }]
  }).reverse()
  return [...played, ...PAST_MOMENTS].map(m => ({ ...m, critiques: [...m.critiques, ...(extra[m.id] ?? [])] }))
}
