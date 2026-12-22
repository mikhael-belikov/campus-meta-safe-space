import { useMemo } from 'react'
import { hashString } from '../../lib/rng'
import { useAuthStore } from '../../store/authStore'
import { useHubStore } from '../../store/hubStore'
import { VOTES_PER_ROUND, leader, useTaskStore, votesCast } from '../../store/taskStore'

/** The day's task from the player's side: where they are in it, and the moves open to them. */
export function useTask() {
  const user = useAuthStore(s => s.user)!
  const task = useTaskStore(s => s.dailyTask)
  const reveal = useHubStore(s => s.reveal), revealDone = useHubStore(s => s.revealDone)
  const running = !!reveal && !revealDone
  const mine = task?.entries.find(e => e.userId === user.id)
  const votes = task ? votesCast(task, user.id) : 0
  /** Results stay secret until the CCTV has finished its rounds. */
  const revealed = !!task?.revealed && !running
  const winner = revealed ? task?.entries.find(e => e.userId === task.winnerId) : undefined
  const ranked = useMemo(() => (task ? [...task.entries].sort((a, b) => b.votes - a.votes) : []), [task])
  const blind = useMemo(() => (task ? task.entries.filter(e => e.userId !== user.id)
    .map(e => ({ e, k: hashString(e.userId + task.date + task.category) })).sort((a, b) => a.k - b.k)
    .map(({ e }, i) => ({ ...e, label: `Entry ${String.fromCharCode(65 + i)}` })) : []), [task, user.id])
  const asActor = (id: string) => (id === user.id ? 'player' : id)

  return {
    user, task, mine, votes, revealed, running, winner, ranked, blind,
    canReveal: !!mine && votes > 0 && !task?.revealed,
    votesLeft: VOTES_PER_ROUND - votes,
    post: (text: string, imageDataUrl?: string) => {
      if (!task || mine || (!text.trim() && !imageDataUrl)) return
      useTaskStore.getState().postEntry({ userId: user.id, username: user.username, avatar: user.avatar, text: text.trim(), imageDataUrl, votes: 0, votedBy: [], timestamp: Date.now() })
      useAuthStore.getState().addChai(10)
      useAuthStore.getState().incrementStreak()
    },
    vote: (userId: string) => {
      if (!task || votes >= VOTES_PER_ROUND) return
      useTaskStore.getState().voteEntry(userId, user.id)
      useAuthStore.getState().addChai(2)
    },
    reveal: () => {
      if (!task || task.revealed) return
      const id = useTaskStore.getState().revealWinner(user.id)
      if (!id) return
      if (id === user.id) useAuthStore.getState().addChai(25)
      useHubStore.getState().startReveal(asActor(id), false)
    },
    preview: () => { if (task) useHubStore.getState().startReveal(asActor(task.winnerId ?? leader(task).userId), !task.revealed) },
    again: () => {
      useTaskStore.getState().resetRound(user.rollNumber)
      useHubStore.getState().clearReveal()
    },
  }
}
