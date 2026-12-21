import { Circle, Minus, Maximize2, RotateCcw, Paintbrush, Dice5 } from 'lucide-react';
import { useAvatarStore } from '../stores/avatarStore';
import type { SculptTool } from '../types';

const TOOLS: { id: SculptTool; label: string; icon: typeof Circle }[] = [
  { id: 'inflate', label: 'Inflate', icon: Circle },
  { id: 'pinch', label: 'Pinch', icon: Minus },
  { id: 'smooth', label: 'Smooth', icon: Paintbrush },
  { id: 'flatten', label: 'Flatten', icon: Maximize2 },
  { id: 'reset', label: 'Reset', icon: RotateCcw },
];

export function SculptToolbar() {
  const { activeTool, setTool, brushSize, setBrushSize, brushStrength, setBrushStrength, randomize, reset, avatar } = useAvatarStore();
  const { setColor, setEyeColor } = useAvatarStore();

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 p-3 rounded-xl"
      style={{ background: 'rgba(26, 26, 46, 0.9)', backdropFilter: 'blur(8px)', border: '1px solid rgba(124, 58, 237, 0.3)' }}
    >
      <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--theme-text-muted)' }}>
        Sculpt
      </div>
      {TOOLS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => id === 'reset' ? reset() : setTool(id)}
          title={label}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all"
          style={{
            background: activeTool === id ? 'var(--theme-primary)' : 'transparent',
            color: activeTool === id ? '#fff' : 'var(--theme-text)',
          }}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}

      <div className="border-t border-white/10 my-2" />

      <div className="text-xs mb-1" style={{ color: 'var(--theme-text-muted)' }}>Size</div>
      <input
        type="range"
        min={0.1}
        max={1}
        step={0.05}
        value={brushSize}
        onChange={(e) => setBrushSize(parseFloat(e.target.value))}
        className="w-full"
      />

      <div className="text-xs mb-1" style={{ color: 'var(--theme-text-muted)' }}>Strength</div>
      <input
        type="range"
        min={0.1}
        max={1}
        step={0.05}
        value={brushStrength}
        onChange={(e) => setBrushStrength(parseFloat(e.target.value))}
        className="w-full"
      />

      <div className="border-t border-white/10 my-2" />

      <div className="text-xs mb-1" style={{ color: 'var(--theme-text-muted)' }}>Body Color</div>
      <input
        type="color"
        value={avatar.color}
        onChange={(e) => setColor(e.target.value)}
        className="w-full h-8 rounded cursor-pointer"
      />

      <div className="text-xs mb-1" style={{ color: 'var(--theme-text-muted)' }}>Eye Color</div>
      <input
        type="color"
        value={avatar.eyeColor}
        onChange={(e) => setEyeColor(e.target.value)}
        className="w-full h-8 rounded cursor-pointer"
      />

      <div className="border-t border-white/10 my-2" />

      <button
        onClick={randomize}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all hover:opacity-80"
        style={{ background: 'var(--theme-accent)', color: '#000' }}
      >
        <Dice5 size={16} />
        Randomize
      </button>
    </div>
  );
}
