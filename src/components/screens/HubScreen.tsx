import { useEffect, useState } from 'react'
import { setSound } from '../../lib/sound'
import { HubScene } from '../../scene/hub/HubScene'
import { useAuthStore } from '../../store/authStore'
import { useHubStore } from '../../store/hubStore'
import { useTaskStore } from '../../store/taskStore'
import { LookMenu, StatusPill, TodayMenu, Toggles } from '../hub/HubMenus'
import { Memory } from '../hub/Memory'
import { TaskSheet } from '../hub/TaskSheet'
import { WorldCards } from '../hub/WorldCards'

/** Canvas text needs the web font before the first texture is painted. */
function useFonts() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let live = true
    const wait = new Promise(r => setTimeout(r, 2500))
    void Promise.race([Promise.all(['700 60px Fraunces', 'italic 700 60px Fraunces', '700 30px Nunito'].map(f => document.fonts.load(f))), wait]).catch(() => {}).then(() => { if (live) setReady(true) })
    return () => { live = false }
  }, [])
  return ready
}

export default function HubScreen() {
  const roll = useAuthStore(s => s.user!.rollNumber)
  const initDaily = useTaskStore(s => s.initDaily)
  const { sound, memory, sheetOpen, setMemory, select, setSheet, setMenu } = useHubStore()
  const fonts = useFonts()
  const [seen, setSeen] = useState(false)

  useEffect(() => { initDaily(roll) }, [initDaily, roll])
  useEffect(() => { setSound(sound); return () => setSound(false) }, [sound])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || useHubStore.getState().memory) return
      select(null)
      setSheet(false)
      setMenu(null)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [select, setSheet, setMenu])

  return (
    <main className="hub" data-sheet={sheetOpen}>
      <h1 className="sr-only">The ADDA lounge</h1>
      <div className="hub-canvas">{fonts && <HubScene onReady={() => setSeen(true)} />}</div>
      <div className="hub-loading" data-done={seen} aria-hidden={seen}><p className="display">Plumping the cushions</p></div>
      <WorldCards />
      <div className="hub-top"><TodayMenu /><div className="hub-right"><LookMenu /><Toggles /></div></div>
      <div className="hub-bottom"><StatusPill /><p className="hub-hint"><span className="wide-only">Drag to orbit · Scroll to zoom · Tap floor to hop · Tap objects or blobs</span><span className="slim-only">Drag to look · Pinch to zoom · Tap to hop</span></p></div>
      <TaskSheet />
      {memory && <Memory view={memory} onView={setMemory} onClose={() => setMemory(null)} />}
    </main>
  )
}
