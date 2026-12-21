import { Eye, EyeOff, RotateCcw, Plus } from 'lucide-react';
import { useLayoutStore } from '../../stores/layoutStore';

const COLOR_FIELDS = [
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'primary', label: 'Primary' },
  { key: 'secondary', label: 'Secondary' },
  { key: 'accent', label: 'Accent' },
  { key: 'text', label: 'Text' },
] as const;

export function ThemeCustomizer() {
  const { layout, setTheme, toggleWidget, addCustomButton, removeCustomButton, resetLayout } = useLayoutStore();

  return (
    <div
      className="flex flex-col gap-3 p-4 rounded-xl max-h-[80vh] overflow-y-auto"
      style={{
        background: 'rgba(26, 26, 46, 0.95)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(124, 58, 237, 0.3)',
      }}
    >
      <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text)' }}>
        Customize HUD
      </h3>

      {/* Widget toggles */}
      <div className="text-xs font-semibold uppercase" style={{ color: 'var(--theme-text-muted)' }}>
        Widgets
      </div>
      {layout.widgets.map((widget) => (
        <button
          key={widget.id}
          onClick={() => toggleWidget(widget.id)}
          className="flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all"
          style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--theme-text)' }}
        >
          <span>{widget.label}</span>
          {widget.visible ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
      ))}

      <div className="border-t border-white/10 my-1" />

      {/* Theme colors */}
      <div className="text-xs font-semibold uppercase" style={{ color: 'var(--theme-text-muted)' }}>
        Theme Colors
      </div>
      {COLOR_FIELDS.map(({ key, label }) => (
        <div key={key} className="flex items-center justify-between">
          <span className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>{label}</span>
          <input
            type="color"
            value={layout.theme[key]}
            onChange={(e) => setTheme({ [key]: e.target.value })}
            className="w-8 h-6 rounded cursor-pointer border-0"
          />
        </div>
      ))}

      <div className="border-t border-white/10 my-1" />

      {/* Custom buttons */}
      <div className="text-xs font-semibold uppercase" style={{ color: 'var(--theme-text-muted)' }}>
        Custom Buttons
      </div>
      {layout.customButtons.map((btn) => (
        <div key={btn.id} className="flex items-center justify-between text-xs">
          <span style={{ color: btn.color }}>{btn.label}</span>
          <button
            onClick={() => removeCustomButton(btn.id)}
            className="text-red-400 hover:text-red-300"
          >
            Remove
          </button>
        </div>
      ))}
      <button
        onClick={() =>
          addCustomButton({
            id: `btn-${Date.now()}`,
            label: 'My Button',
            action: 'custom',
            color: 'var(--theme-primary)',
          })
        }
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all hover:opacity-80"
        style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--theme-text-muted)' }}
      >
        <Plus size={12} /> Add Button
      </button>

      <div className="border-t border-white/10 my-1" />

      <button
        onClick={resetLayout}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all hover:opacity-80"
        style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--theme-danger)' }}
      >
        <RotateCcw size={12} /> Reset All
      </button>
    </div>
  );
}
