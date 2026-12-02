import { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

const getInitialFormState = (task) => ({
  title: task?.title || '',
  description: task?.description || '',
  dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '',
  priority: task?.priority || 'medium',
  status: task?.status || 'pending',
});

export default function TaskModal({
  isOpen,
  editingTask,
  submitting,
  apiError,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(() => getInitialFormState(editingTask));
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();

    if (!trimmedTitle) {
      setValidationError('Task title is required.');
      return;
    }
    if (trimmedTitle.length > 120) {
      setValidationError('Task title cannot exceed 120 characters.');
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: formData.description.trim(),
      dueDate: formData.dueDate || null,
      priority: formData.priority,
      status: formData.status,
    });
  };

  const errorMessage = validationError || apiError;

  return (
    <div
      className="modal-backdrop"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="task-modal-title">{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
            <p className="modal-subtitle">
              {editingTask
                ? 'Update task details, due date, or completion status.'
                : 'Add a task with a clear title, notes, and target due date.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {errorMessage && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <div className="form-group">
            <label htmlFor="task-title">
              Title <span className="required-mark">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              placeholder="e.g., Submit weekly internship progress report"
              value={formData.title}
              onChange={handleChange}
              disabled={submitting}
              maxLength={120}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="task-description">Description</label>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              placeholder="Add helpful context, subtasks, or links..."
              value={formData.description}
              onChange={handleChange}
              disabled={submitting}
              maxLength={1000}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-due-date">Due Date</label>
              <input
                id="task-due-date"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={handleChange}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-status">Status</label>
              <select
                id="task-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="btn-spinner" />
                  {editingTask ? 'Saving...' : 'Creating...'}
                </>
              ) : editingTask ? (
                'Save Changes'
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
