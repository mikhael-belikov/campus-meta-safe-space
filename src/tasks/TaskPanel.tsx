import { CheckCircle, Circle, Clock, Flame } from 'lucide-react';
import { useTaskStore } from '../stores/taskStore';

export function TaskPanel() {
  const { tasks, score, streak, completeTask } = useTaskStore();

  const timeLeft = (deadline: number) => {
    const diff = deadline - Date.now();
    if (diff <= 0) return 'Expired';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
  };

  return (
    <div
      className="flex flex-col gap-3 p-4 rounded-xl max-h-80 overflow-y-auto"
      style={{
        background: 'rgba(26, 26, 46, 0.9)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(124, 58, 237, 0.3)',
      }}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--theme-text)' }}>
          Hero Objectives
        </h3>
        <div className="flex items-center gap-3 text-xs">
          <span style={{ color: 'var(--theme-accent)' }} className="flex items-center gap-1">
            <Flame size={14} /> {streak} streak
          </span>
          <span style={{ color: 'var(--theme-success)' }}>{score} pts</span>
        </div>
      </div>

      {tasks.map((task) => (
        <div
          key={task.id}
          className="flex items-start gap-3 p-3 rounded-lg transition-all"
          style={{ background: task.completed ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255,255,255,0.03)' }}
        >
          <button
            onClick={() => !task.completed && completeTask(task.id)}
            className="mt-0.5 shrink-0"
            disabled={task.completed}
          >
            {task.completed ? (
              <CheckCircle size={18} style={{ color: 'var(--theme-success)' }} />
            ) : (
              <Circle size={18} style={{ color: 'var(--theme-text-muted)' }} />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <div
              className="text-sm font-medium"
              style={{
                color: task.completed ? 'var(--theme-text-muted)' : 'var(--theme-text)',
                textDecoration: task.completed ? 'line-through' : 'none',
              }}
            >
              {task.title}
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
              {task.description}
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: 'var(--theme-text-muted)' }}>
              <span className="flex items-center gap-1">
                <Clock size={12} /> {timeLeft(task.deadline)}
              </span>
              <span style={{ color: 'var(--theme-accent)' }}>+{task.points} pts</span>
              <span className="px-1.5 py-0.5 rounded text-[10px]" style={{ background: 'rgba(124,58,237,0.2)', color: 'var(--theme-primary)' }}>
                {task.module}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
