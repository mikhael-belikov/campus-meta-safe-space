import { ArrowRight } from 'lucide-react'
import { CATEGORY_LABEL } from '../../data/mockCohort'
import { readableOn } from '../../lib/color'
import { useAppStore } from '../../store/appStore'
import { useAuthStore } from '../../store/authStore'
import { useLayoutStore } from '../../store/layoutStore'
import { useTaskStore } from '../../store/taskStore'
import { LoungeVignette } from '../ui/LoungeVignette'

/** The one thing on Home that can be restyled and moved, but never hidden. */
export function HubPortal() {
  const { hubButtonColor: color, hubButtonFont: font, hubButtonSize: size } = useLayoutStore(s => s.layout)
  const user = useAuthStore(s => s.user)!
  const task = useTaskStore(s => s.dailyTask)
  const setScreen = useAppStore(s => s.setScreen)
  const ink = readableOn(color)
  return (
    <button
      type="button" className="portal" data-size={size} onClick={() => setScreen('hub')}
      style={{ '--portal': color, '--portal-ink': ink, '--portal-font': `'${font}', serif` } as React.CSSProperties}
    >
      <span className="portal-view"><LoungeVignette player={user.avatar} /></span>
      <span className="portal-words">
        <span className="portal-title">We saved you a spot</span>
        {task && <span className="portal-task">{task.revealed ? 'Today’s sofa is taken. Go and see who won.' : <>{CATEGORY_LABEL[task.category]}: {task.prompt}</>}</span>}
        <span className="portal-go">Enter HUB <ArrowRight size={18} aria-hidden /></span>
      </span>
    </button>
  )
}
