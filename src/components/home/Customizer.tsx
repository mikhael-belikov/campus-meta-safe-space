import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Eye, EyeOff, Lock, X } from 'lucide-react'
import { fileToDataUrl } from '../../lib/image'
import { useLayoutStore } from '../../store/layoutStore'
import type { LayoutConfig } from '../../types'

const THEMES: { name: string; bg: string; accent: string; hub: string }[] = [
  { name: 'Vellum', bg: '#E9DAC5', accent: '#B64234', hub: '#4A2458' },
  { name: 'Plum Evening', bg: '#3A1C49', accent: '#E8BC4E', hub: '#B64234' },
  { name: 'ADDA Cobalt', bg: '#0818A8', accent: '#E8BC4E', hub: '#7078B8' },
  { name: 'Periwinkle', bg: '#7078B8', accent: '#4A2458', hub: '#0818A8' },
  { name: 'Sage', bg: '#9ACFC0', accent: '#486043', hub: '#4A2458' },
]
const FONTS = ['Nunito', 'Fraunces', 'Space Grotesk', 'Syne']

const Colour = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <label className="tint"><input type="color" value={value} onChange={e => onChange(e.target.value)} />{label}</label>
)
function Pick<T extends string>({ label, options, value, onChange, fonts }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; fonts?: boolean }) {
  return (
    <fieldset><legend className="label">{label}</legend>
      <div className="choices">{options.map(([id, name]) => <button key={id} type="button" className="choice" style={fonts ? { fontFamily: `'${id}'` } : undefined} aria-pressed={value === id} onClick={() => onChange(id)}>{name}</button>)}</div>
    </fieldset>
  )
}

function QuickLinks({ layout }: { layout: LayoutConfig }) {
  const { addCustomButton, removeCustomButton } = useLayoutStore.getState()
  const [label, setLabel] = useState(''), [link, setLink] = useState(''), [color, setColor] = useState('#486043'), [error, setError] = useState('')
  const add = () => {
    let url: URL
    try { url = new URL(/^[a-z][a-z\d+.-]*:/i.test(link.trim()) ? link.trim() : `https://${link.trim()}`) } catch { return setError('That address does not look right.') }
    if (!label.trim()) return setError('Give the button a name.')
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) return setError('Use a web address, like behance.net/you.')
    addCustomButton(label.trim(), color, url.href)
    setLabel('')
    setLink('')
    setError('')
  }
  return (
    <section>
      <h3>Your own buttons</h3>
      <form className="link-form" onSubmit={e => { e.preventDefault(); add() }}>
        <input className="field" value={label} onChange={e => setLabel(e.target.value)} placeholder="Name, such as Portfolio" aria-label="Button name" maxLength={28} />
        <input className="field" value={link} onChange={e => setLink(e.target.value)} placeholder="Web address" aria-label="Web address" inputMode="url" />
        <div className="link-row"><Colour label="Colour" value={color} onChange={setColor} /><button className="btn small">Add button</button></div>
        <p className="form-error" role="alert">{error}</p>
      </form>
      <ul className="link-list">{layout.customButtons.map(b => <li key={b.id}><i style={{ background: b.color }} />{b.label}<button type="button" className="icon-btn" aria-label={`Remove ${b.label}`} onClick={() => removeCustomButton(b.id)}><X size={15} aria-hidden /></button></li>)}</ul>
    </section>
  )
}

export function Customizer() {
  const layout = useLayoutStore(s => s.layout)
  const { setLayout, toggleWidget, moveWidget, resetLayout, setCustomizerOpen } = useLayoutStore.getState()
  const [error, setError] = useState('')
  const panel = useRef<HTMLElement>(null), file = useRef<HTMLInputElement>(null)
  const widgets = [...layout.widgets].sort((a, b) => a.order - b.order)
  useEffect(() => {
    panel.current?.focus()
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setCustomizerOpen(false) }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [setCustomizerOpen])
  return (
    <aside className="tailor paper" ref={panel} tabIndex={-1} aria-label="Customise Home">
      <header><h2>Make it yours</h2><button type="button" className="icon-btn" aria-label="Close" onClick={() => setCustomizerOpen(false)}><X size={19} aria-hidden /></button></header>
      <div className="tailor-body">
        <section>
          <h3>Theme</h3>
          <div className="themes">{THEMES.map(t => (
            <button key={t.name} type="button" aria-pressed={layout.theme === t.name} onClick={() => setLayout({ theme: t.name, bgColor: t.bg, accentColor: t.accent, hubButtonColor: t.hub })}>
              <span style={{ background: t.bg }}><i style={{ background: t.hub }} /><i style={{ background: '#F5ECE0' }} /><i style={{ background: t.accent }} /></span>{t.name}
            </button>
          ))}</div>
          <div className="tints">
            <Colour label="Page" value={layout.bgColor} onChange={bgColor => setLayout({ bgColor, theme: 'Custom' })} />
            <Colour label="Accent" value={layout.accentColor} onChange={accentColor => setLayout({ accentColor, theme: 'Custom' })} />
          </div>
          <Pick label="Lettering" fonts options={FONTS.map(f => [f, f] as const)} value={layout.fontFamily} onChange={fontFamily => setLayout({ fontFamily })} />
          <div className="bg-row">
            <button type="button" className="btn line small" onClick={() => file.current?.click()}>{layout.bgImage ? 'Change picture' : 'Add a background picture'}</button>
            {layout.bgImage && <button type="button" className="link small" onClick={() => setLayout({ bgImage: undefined })}>Remove</button>}
            <input ref={file} type="file" accept="image/*" hidden onChange={async e => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try { setLayout({ bgImage: await fileToDataUrl(f, 1400, 0.72) }); setError('') } catch { setError('That picture could not be used. Try a smaller JPG or PNG.') }
            }} />
          </div>
          <p className="form-error" role="alert">{error}</p>
        </section>
        <section>
          <h3>HUB door</h3>
          <Colour label="Colour" value={layout.hubButtonColor} onChange={hubButtonColor => setLayout({ hubButtonColor })} />
          <Pick label="Size" options={[['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']] as const} value={layout.hubButtonSize} onChange={hubButtonSize => setLayout({ hubButtonSize })} />
          <Pick label="Place" options={[['top', 'Top'], ['middle', 'Middle'], ['bottom', 'Bottom']] as const} value={layout.hubPlacement} onChange={hubPlacement => setLayout({ hubPlacement })} />
          <Pick label="Lettering" fonts options={FONTS.map(f => [f, f] as const)} value={layout.hubButtonFont} onChange={hubButtonFont => setLayout({ hubButtonFont })} />
          <p className="small soft locked"><Lock size={13} aria-hidden /> The door stays on Home. Everything else can go.</p>
        </section>
        <section>
          <h3>Widgets</h3>
          <ul className="widget-list">{widgets.map((w, i) => (
            <li key={w.id} data-off={!w.visible}>
              <button type="button" className="icon-btn" aria-pressed={w.visible} aria-label={`Show ${w.name}`} onClick={() => toggleWidget(w.id)}>{w.visible ? <Eye size={17} aria-hidden /> : <EyeOff size={17} aria-hidden />}</button>
              <span>{w.name}</span>
              <button type="button" className="icon-btn" aria-label={`Move ${w.name} up`} disabled={i === 0} onClick={() => moveWidget(w.id, 'up')}><ChevronUp size={17} aria-hidden /></button>
              <button type="button" className="icon-btn" aria-label={`Move ${w.name} down`} disabled={i === widgets.length - 1} onClick={() => moveWidget(w.id, 'down')}><ChevronDown size={17} aria-hidden /></button>
            </li>
          ))}</ul>
        </section>
        <QuickLinks layout={layout} />
        <button type="button" className="btn line wide" onClick={resetLayout}>Put everything back</button>
      </div>
    </aside>
  )
}
