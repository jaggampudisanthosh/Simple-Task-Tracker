import { AlertTriangle, CheckCircle2, Clock, ListTodo } from 'lucide-react';

export default function StatsCards({ stats, loading }) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      meta: `${completionRate}% completion rate`,
      icon: ListTodo,
      tone: 'indigo',
    },
    {
      label: 'Completed',
      value: stats.completed,
      meta: stats.completed === 1 ? '1 task finished' : `${stats.completed} tasks finished`,
      icon: CheckCircle2,
      tone: 'emerald',
    },
    {
      label: 'Pending',
      value: stats.pending,
      meta: stats.pending === 1 ? '1 task remaining' : `${stats.pending} tasks remaining`,
      icon: Clock,
      tone: 'amber',
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      meta: stats.overdue > 0 ? 'Needs attention' : 'All caught up',
      icon: AlertTriangle,
      tone: stats.overdue > 0 ? 'rose' : 'slate',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className={`stat-card stat-card-${card.tone}`}>
            <div className="stat-card-top">
              <span className="stat-label">{card.label}</span>
              <span className={`stat-icon stat-icon-${card.tone}`}>
                <Icon size={18} />
              </span>
            </div>
            <div className="stat-value">{loading ? '—' : card.value}</div>
            <p className="stat-meta">{card.meta}</p>
          </div>
        );
      })}
    </section>
  );
}
