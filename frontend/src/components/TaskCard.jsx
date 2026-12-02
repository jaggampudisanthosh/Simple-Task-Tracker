import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';

const formatDueDate = (dueDateValue) => {
  if (!dueDateValue) return null;
  const isoDate = new Date(dueDateValue).toISOString().slice(0, 10);
  const [year, month, day] = isoDate.split('-').map(Number);
  const displayDate = new Date(year, month - 1, day);
  return displayDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const isTaskOverdue = (task) => {
  if (!task.dueDate || task.status === 'completed') return false;
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const dueIso = new Date(task.dueDate).toISOString().slice(0, 10);
  return dueIso < todayIso;
};

export default function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
  isToggling,
}) {
  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);
  const formattedDueDate = formatDueDate(task.dueDate);

  return (
    <article className={`task-card ${isCompleted ? 'task-card-completed' : ''}`}>
      <div className="task-card-main">
        <button
          type="button"
          className={`task-check-btn ${isCompleted ? 'task-check-btn-done' : ''}`}
          onClick={() => onToggleStatus(task)}
          disabled={isToggling}
          aria-label={isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
          title={isCompleted ? 'Mark as pending' : 'Mark as completed'}
        >
          {isCompleted && <Check size={14} strokeWidth={3} />}
        </button>

        <div className="task-content">
          <div className="task-title-row">
            <h3 className={`task-title ${isCompleted ? 'task-title-done' : ''}`}>
              {task.title}
            </h3>
            <div className="task-badges">
              <span className={`badge badge-priority-${task.priority || 'medium'}`}>
                {task.priority || 'medium'}
              </span>
              <span className={`badge badge-status-${task.status}`}>
                {isCompleted ? 'Completed' : 'Pending'}
              </span>
            </div>
          </div>

          {task.description ? (
            <p className="task-description">{task.description}</p>
          ) : (
            <p className="task-description task-description-empty">No description provided.</p>
          )}

          <div className="task-meta-row">
            <span className={`task-due ${overdue ? 'task-due-overdue' : ''}`}>
              <Calendar size={14} />
              {formattedDueDate
                ? `${overdue ? 'Overdue · ' : 'Due '}${formattedDueDate}`
                : 'No due date'}
            </span>
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn-action"
          onClick={() => onToggleStatus(task)}
          disabled={isToggling}
        >
          {isToggling ? 'Updating...' : isCompleted ? 'Reopen' : 'Complete'}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
        >
          <Pencil size={16} />
        </button>

        <button
          type="button"
          className="icon-btn icon-btn-danger"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          title="Delete task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}
