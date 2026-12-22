import { useState } from 'react'
import { Maximize2, Minus, Circle, RotateCcw, Move, Hand, Dice5 } from 'lucide-react'
import type { AvatarState, SculptTool, BlobPreset, EyeStyle, Accessory, BlobFinish } from '../types'
import { generateRandomAvatar } from './randomize'

const TOOLS: { tool: SculptTool; icon: typeof Circle; label: string }[] = [
  { tool: 'inflate', icon: Maximize2, label: 'Inflate' },
  { tool: 'pinch', icon: Minus, label: 'Pinch' },
  { tool: 'smooth', icon: Circle, label: 'Smooth' },
  { tool: 'flatten', icon: Hand, label: 'Flatten' },
  { tool: 'grab', icon: Move, label: 'Grab' },
  { tool: 'reset', icon: RotateCcw, label: 'Reset' },
]

const PRESETS: BlobPreset[] = ['round', 'drop', 'cube', 'star', 'tall']
const COLORS = ['#f08db8', '#8fd3c1', '#ffcf87', '#9db4ff', '#e8705f']
const EYES: EyeStyle[] = ['classic', 'sleepy', 'sparkle', 'wink', 'determined']
const ACCESSORIES: Accessory[] = ['none', 'sprout', 'crown', 'glasses', 'headphones', 'beret', 'bowtie', 'halo']
const FINISHES: BlobFinish[] = ['matte', 'jelly', 'iridescent']

interface Props {
  avatar: AvatarState
  activeTool: SculptTool
  brushSize: number
  brushStrength: number
  onToolChange: (t: SculptTool) => void
  onBrushSize: (n: number) => void
  onBrushStrength: (n: number) => void
  onAvatarChange: (a: AvatarState) => void
  onSave: () => void
}

export function SculptToolbar({ avatar, activeTool, brushSize, brushStrength, onToolChange, onBrushSize, onBrushStrength, onAvatarChange, onSave }: Props) {
  const [customColor, setCustomColor] = useState(avatar.color)

  return (
    <div className="glass-strong" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', width: 260, borderRadius: 16, padding: 16, zIndex: 20, maxHeight: '90vh', overflowY: 'auto', fontFamily: 'var(--font-body)' }}>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 12, color: '#ffcf87' }}>Avatar Studio</h3>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase', letterSpacing: 1 }}>Shape Preset</label>
        <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
          {PRESETS.map(p => (
            <button key={p} onClick={() => onAvatarChange({ ...avatar, preset: p, displacements: [] })}
              style={{ flex: 1, padding: '5px 2px', borderRadius: 8, border: avatar.preset === p ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.3)', background: avatar.preset === p ? 'rgba(200,155,84,0.2)' : 'transparent', color: 'white', fontSize: 10, cursor: 'pointer', textTransform: 'capitalize' }}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase', letterSpacing: 1 }}>Sculpt Tools</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginTop: 4 }}>
          {TOOLS.map(({ tool, icon: Icon, label }) => (
            <button key={tool} onClick={() => onToolChange(tool)}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 6, borderRadius: 8, border: activeTool === tool ? '2px solid #f08db8' : '1px solid rgba(177,118,194,0.3)', background: activeTool === tool ? 'rgba(240,141,184,0.2)' : 'transparent', color: 'white', cursor: 'pointer', fontSize: 10 }}>
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 8 }}>
        <label style={{ fontSize: 11, color: '#a89bb2' }}>Brush Size: {brushSize.toFixed(2)}</label>
        <input type="range" min={0.1} max={0.8} step={0.05} value={brushSize} onChange={e => onBrushSize(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#f08db8' }} />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2' }}>Strength: {brushStrength.toFixed(2)}</label>
        <input type="range" min={0.02} max={0.4} step={0.02} value={brushStrength} onChange={e => onBrushStrength(Number(e.target.value))}
          style={{ width: '100%', accentColor: '#f08db8' }} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase', letterSpacing: 1 }}>Color</label>
        <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
          {COLORS.map(c => (
            <button key={c} onClick={() => { onAvatarChange({ ...avatar, color: c }); setCustomColor(c) }}
              style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: avatar.color === c ? '3px solid #fff' : '2px solid transparent', cursor: 'pointer' }} />
          ))}
          <input type="color" value={customColor} onChange={e => { setCustomColor(e.target.value); onAvatarChange({ ...avatar, color: e.target.value }) }}
            style={{ width: 28, height: 28, border: 'none', borderRadius: '50%', cursor: 'pointer', background: 'transparent' }} />
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase', letterSpacing: 1 }}>Finish</label>
        <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
          {FINISHES.map(f => (
            <button key={f} onClick={() => onAvatarChange({ ...avatar, finish: f })}
              style={{ flex: 1, padding: 5, borderRadius: 8, border: avatar.finish === f ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.3)', background: avatar.finish === f ? 'rgba(200,155,84,0.2)' : 'transparent', color: 'white', fontSize: 11, cursor: 'pointer', textTransform: 'capitalize' }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase', letterSpacing: 1 }}>Eyes</label>
        <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
          {EYES.map(e => (
            <button key={e} onClick={() => onAvatarChange({ ...avatar, eyeStyle: e })}
              style={{ padding: '4px 8px', borderRadius: 8, border: avatar.eyeStyle === e ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.3)', background: avatar.eyeStyle === e ? 'rgba(200,155,84,0.2)' : 'transparent', color: 'white', fontSize: 10, cursor: 'pointer', textTransform: 'capitalize' }}>
              {e}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 11, color: '#a89bb2', textTransform: 'uppercase', letterSpacing: 1 }}>Accessory</label>
        <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
          {ACCESSORIES.map(a => (
            <button key={a} onClick={() => onAvatarChange({ ...avatar, accessory: a })}
              style={{ padding: '4px 8px', borderRadius: 8, border: avatar.accessory === a ? '2px solid #c89b54' : '1px solid rgba(177,118,194,0.3)', background: avatar.accessory === a ? 'rgba(200,155,84,0.2)' : 'transparent', color: 'white', fontSize: 10, cursor: 'pointer', textTransform: 'capitalize' }}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => onAvatarChange(generateRandomAvatar())}
          style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 8, borderRadius: 10, background: 'rgba(122,69,140,0.4)', border: '1px solid rgba(177,118,194,0.3)', color: 'white', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
          <Dice5 size={14} /> Randomize
        </button>
        <button onClick={onSave} className="btn-primary" style={{ flex: 1, fontSize: 13 }}>
          Save & Enter
        </button>
      </div>
    </div>
  )
}
