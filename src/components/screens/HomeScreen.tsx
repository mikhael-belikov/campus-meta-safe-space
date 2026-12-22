import { useAuthStore } from '../../store/authStore'
import { useAppStore } from '../../store/appStore'
import { useLayoutStore } from '../../store/layoutStore'
import { useTaskStore } from '../../store/taskStore'
import { RandomCharcha, MysteryBox, ThisOrThat, CreativeChallenges, ArtOfTheDay, RandomCreativePairing, CohortBingo, EventsMeetups, PeopleDiscovery, CreativeShowcase } from '../social/Widgets'
import { Settings, Eye, EyeOff, X, RotateCcw } from 'lucide-react'
import { useEffect } from 'react'

const WIDGET_MAP: Record<string, () => JSX.Element> = {
  charcha: RandomCharcha, mystery: MysteryBox, thisorthat: ThisOrThat,
  challenges: CreativeChallenges, artofday: ArtOfTheDay, pairing: RandomCreativePairing,
  bingo: CohortBingo, events: EventsMeetups, people: PeopleDiscovery, showcase: CreativeShowcase,
}

const FONTS = ['Nunito', 'Fraunces', 'Space Grotesk', 'Syne']
const THEMES = [
  { name: 'Art Nouveau Plum', bg: '#32153d', accent: '#f08db8' },
  { name: 'ADDA Cobalt', bg: '#0a1040', accent: '#7078B8' },
  { name: 'Periwinkle', bg: '#2a2850', accent: '#7078B8' },
  { name: 'Sage Mint', bg: '#1a3028', accent: '#9ACFC0' },
  { name: 'Dark Loft', bg: '#1a1a1a', accent: '#c89b54' },
]

export function HomeScreen() {
  const user = useAuthStore(s => s.user)!
  const toggleAnonymous = useAuthStore(s => s.toggleAnonymous)
  const setScreen = useAppStore(s => s.setScreen)
  const { layout, customizerOpen, setLayout, toggleWidget, moveWidget, resetLayout, setCustomizerOpen, addCustomButton, removeCustomButton } = useLayoutStore()
  const initDaily = useTaskStore(s => s.initDaily)

  useEffect(() => { initDaily(user.rollNumber) }, [initDaily, user.rollNumber])

  const visibleWidgets = layout.widgets.filter(w => w.visible).sort((a, b) => a.order - b.order)

  const hubSize = layout.hubButtonSize === 'sm' ? 44 : layout.hubButtonSize === 'md' ? 56 : 72

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'auto', background: layout.bgColor, fontFamily: layout.fontFamily + ', sans-serif', position: 'relative' }}>
      {layout.bgImage && <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${layout.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.15 }} />}

      <div style={{ position: 'relative', zIndex: 1, padding: 20, maxWidth: 900, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, background: `linear-gradient(90deg, ${layout.accentColor}, #ffcf87)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ADDA
            </h1>
            <p style={{ fontSize: 12, color: '#a89bb2' }}>Welcome, {user.username} #{user.rollNumber} · {user.role}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ background: 'rgba(200,155,84,0.2)', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, color: '#ffcf87' }}>
              {user.chaiPoints} Chai
            </div>
            <div style={{ background: 'rgba(240,141,184,0.2)', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700, color: '#f08db8' }}>
              {user.dailyStreak} day streak
            </div>
            <button onClick={toggleAnonymous} style={{ background: 'none', border: 'none', color: user.anonymous ? '#22c55e' : '#a89bb2', cursor: 'pointer' }} title="Toggle Anonymity">
              {user.anonymous ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <button onClick={() => setScreen('avatar-studio')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: user.avatar.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: 'white', fontWeight: 700, border: '2px solid rgba(200,155,84,0.5)' }}>
                {user.username[0]}
              </div>
            </button>
            <button onClick={() => setCustomizerOpen(true)} style={{ background: 'none', border: 'none', color: '#b176c2', cursor: 'pointer' }}><Settings size={20} /></button>
          </div>
        </div>

        {/* HUB Button — NON-REMOVABLE */}
        <button onClick={() => setScreen('hub')}
          style={{
            width: hubSize, height: hubSize, borderRadius: hubSize / 2,
            background: `linear-gradient(135deg, ${layout.hubButtonColor}, ${layout.accentColor})`,
            border: '3px solid rgba(255,255,255,0.3)', color: 'white',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: hubSize * 0.22,
            cursor: 'pointer', boxShadow: `0 4px 24px ${layout.hubButtonColor}66`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px', transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)' }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}>
          HUB
        </button>

        {/* Custom buttons */}
        {layout.customButtons.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            {layout.customButtons.map(b => (
              <a key={b.id} href={b.link} target="_blank" rel="noreferrer"
                style={{ padding: '6px 16px', borderRadius: 20, background: b.color, color: 'white', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
                {b.label}
              </a>
            ))}
          </div>
        )}

        {/* Widget grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320, 1fr))', gap: 16 }}>
          {visibleWidgets.map(w => {
            const Widget = WIDGET_MAP[w.id]
            return Widget ? <Widget key={w.id} /> : null
          })}
        </div>
      </div>

      {/* Customizer drawer */}
      {customizerOpen && (
        <div style={{ position: 'fixed', top: 0, right: 0, width: 340, height: '100%', zIndex: 50, overflowY: 'auto' }} className="glass-strong">
          <div style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: '#ffcf87' }}>Customize My Page</h3>
              <button onClick={() => setCustomizerOpen(false)} style={{ background: 'none', border: 'none', color: '#a89bb2', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase' }}>Theme</label>
              <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                {THEMES.map(t => (
                  <button key={t.name} onClick={() => setLayout({ theme: t.name, bgColor: t.bg, accentColor: t.accent })}
                    style={{ padding: '4px 10px', borderRadius: 8, fontSize: 10, border: layout.theme === t.name ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.2)', background: t.bg, color: 'white', cursor: 'pointer' }}>
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase' }}>Font</label>
              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                {FONTS.map(f => (
                  <button key={f} onClick={() => setLayout({ fontFamily: f })}
                    style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, fontFamily: f, border: layout.fontFamily === f ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.2)', background: 'transparent', color: 'white', cursor: 'pointer' }}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div>
                <label style={{ fontSize: 11, color: '#a89bb2' }}>Accent</label>
                <input type="color" value={layout.accentColor} onChange={e => setLayout({ accentColor: e.target.value })} style={{ display: 'block', width: 32, height: 24, border: 'none', cursor: 'pointer' }} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#a89bb2' }}>Background</label>
                <input type="color" value={layout.bgColor} onChange={e => setLayout({ bgColor: e.target.value })} style={{ display: 'block', width: 32, height: 24, border: 'none', cursor: 'pointer' }} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#a89bb2' }}>HUB Color</label>
                <input type="color" value={layout.hubButtonColor} onChange={e => setLayout({ hubButtonColor: e.target.value })} style={{ display: 'block', width: 32, height: 24, border: 'none', cursor: 'pointer' }} />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase' }}>HUB Size</label>
              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                {(['sm', 'md', 'lg'] as const).map(s => (
                  <button key={s} onClick={() => setLayout({ hubButtonSize: s })}
                    style={{ padding: '4px 12px', borderRadius: 8, fontSize: 11, border: layout.hubButtonSize === s ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.2)', background: 'transparent', color: 'white', cursor: 'pointer', textTransform: 'uppercase' }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase' }}>Background Image</label>
              <input type="file" accept="image/*" onChange={e => {
                const file = e.target.files?.[0]
                if (!file) return
                const reader = new FileReader()
                reader.onload = () => setLayout({ bgImage: reader.result as string })
                reader.readAsDataURL(file)
              }} style={{ marginTop: 4, fontSize: 11, color: '#a89bb2' }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase' }}>Widgets</label>
              {layout.widgets.sort((a, b) => a.order - b.order).map(w => (
                <div key={w.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                  <button onClick={() => toggleWidget(w.id)} style={{ background: 'none', border: 'none', color: w.visible ? '#22c55e' : '#a89bb2', cursor: 'pointer' }}>
                    {w.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                  <span style={{ flex: 1, fontSize: 12 }}>{w.name}</span>
                  <button onClick={() => moveWidget(w.id, 'up')} style={{ background: 'none', border: 'none', color: '#a89bb2', cursor: 'pointer', fontSize: 14 }}>^</button>
                  <button onClick={() => moveWidget(w.id, 'down')} style={{ background: 'none', border: 'none', color: '#a89bb2', cursor: 'pointer', fontSize: 14 }}>v</button>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase' }}>Custom Button</label>
              <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                <input id="cb-label" placeholder="Label" style={{ flex: 1, padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(177,118,194,0.2)', background: 'rgba(30,16,40,0.4)', color: 'white', fontSize: 11 }} />
                <input id="cb-link" placeholder="URL" style={{ flex: 1, padding: '4px 8px', borderRadius: 6, border: '1px solid rgba(177,118,194,0.2)', background: 'rgba(30,16,40,0.4)', color: 'white', fontSize: 11 }} />
                <button onClick={() => {
                  const label = (document.getElementById('cb-label') as HTMLInputElement).value
                  const link = (document.getElementById('cb-link') as HTMLInputElement).value
                  if (label && link) addCustomButton(label, layout.accentColor, link)
                }} style={{ padding: '4px 10px', borderRadius: 6, background: 'rgba(240,141,184,0.3)', border: 'none', color: 'white', fontSize: 11, cursor: 'pointer' }}>+</button>
              </div>
              {layout.customButtons.map(b => (
                <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: 11 }}>
                  <span style={{ color: b.color }}>{b.label}</span>
                  <button onClick={() => removeCustomButton(b.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 11 }}>x</button>
                </div>
              ))}
            </div>

            <button onClick={resetLayout} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1px solid rgba(177,118,194,0.3)', color: '#a89bb2', cursor: 'pointer', padding: '6px 14px', borderRadius: 8, fontSize: 12, width: '100%', justifyContent: 'center' }}>
              <RotateCcw size={14} /> Reset to Default
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
