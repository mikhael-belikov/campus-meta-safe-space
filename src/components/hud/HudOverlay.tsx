import { useState } from 'react';
import { Settings, X } from 'lucide-react';
import { useLayoutStore } from '../../stores/layoutStore';
import { TaskPanel } from '../../tasks/TaskPanel';
import { LeaderboardPanel } from '../../tasks/LeaderboardPanel';
import { ThemeCustomizer } from './ThemeCustomizer';

export function HudOverlay() {
  const { layout } = useLayoutStore();
  const [showCustomizer, setShowCustomizer] = useState(false);

  const visibleWidgets = layout.widgets
    .filter((w) => w.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {/* Top bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-auto">
        <h1
          className="text-lg font-bold tracking-wider px-6 py-2 rounded-full"
          style={{
            background: 'rgba(26, 26, 46, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(124, 58, 237, 0.3)',
            color: 'var(--theme-text)',
          }}
        >
          Campus Meta Safe Space
        </h1>
      </div>

      {/* Settings toggle */}
      <button
        onClick={() => setShowCustomizer(!showCustomizer)}
        className="absolute top-4 right-4 pointer-events-auto p-2 rounded-lg transition-all hover:opacity-80"
        style={{
          background: 'rgba(26, 26, 46, 0.9)',
          border: '1px solid rgba(124, 58, 237, 0.3)',
          color: 'var(--theme-text)',
        }}
      >
        {showCustomizer ? <X size={20} /> : <Settings size={20} />}
      </button>

      {/* Right panel widgets */}
      <div className="absolute right-4 top-16 bottom-4 w-72 flex flex-col gap-3 overflow-y-auto pointer-events-auto">
        {visibleWidgets.map((widget) => {
          switch (widget.type) {
            case 'leaderboard':
              return <LeaderboardPanel key={widget.id} />;
            case 'tasks':
              return <TaskPanel key={widget.id} />;
            default:
              return null;
          }
        })}
      </div>

      {/* Theme customizer panel */}
      {showCustomizer && (
        <div className="absolute right-80 top-16 w-64 pointer-events-auto">
          <ThemeCustomizer />
        </div>
      )}

      {/* Custom buttons */}
      {layout.customButtons.length > 0 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 pointer-events-auto">
          {layout.customButtons.map((btn) => (
            <button
              key={btn.id}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
              style={{ background: btn.color, color: '#fff' }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
