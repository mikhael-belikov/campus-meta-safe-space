import { Trophy, Droplets, Armchair } from 'lucide-react';
import { useTaskStore } from '../stores/taskStore';

const ZONE_CONFIG = {
  'sofa-a': { icon: Trophy, label: 'Winner', color: '#fbbf24' },
  'puff-chair': { icon: Armchair, label: 'Runner-Up', color: '#06b6d4' },
  'sofa-b': { icon: Droplets, label: 'Deep Water', color: '#0ea5e9' },
} as const;

export function LeaderboardPanel() {
  const { leaderboard } = useTaskStore();

  return (
    <div
      className="flex flex-col gap-2 p-4 rounded-xl"
      style={{
        background: 'rgba(26, 26, 46, 0.9)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(124, 58, 237, 0.3)',
      }}
    >
      <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text)' }}>
        Leaderboard
      </h3>

      {leaderboard.map((entry, i) => {
        const cfg = ZONE_CONFIG[entry.zone];
        const Icon = cfg.icon;
        const isMe = entry.userId === 'me';

        return (
          <div
            key={entry.userId}
            className="flex items-center gap-3 p-2 rounded-lg"
            style={{
              background: isMe ? 'rgba(124, 58, 237, 0.15)' : 'rgba(255,255,255,0.03)',
              border: isMe ? '1px solid rgba(124, 58, 237, 0.4)' : '1px solid transparent',
            }}
          >
            <span
              className="w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold"
              style={{
                background: i === 0 ? '#fbbf24' : i <= 2 ? '#06b6d4' : '#374151',
                color: i <= 2 ? '#000' : '#9ca3af',
              }}
            >
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium" style={{ color: isMe ? 'var(--theme-primary)' : 'var(--theme-text)' }}>
                {entry.name} {isMe && '(You)'}
              </div>
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
                <span>{entry.score} pts</span>
                <span>·</span>
                <span>{entry.streak} streak</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs" style={{ color: cfg.color }}>
              <Icon size={14} />
              <span>{cfg.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
