import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Menu,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { getApiErrorMessage } from '../api/axiosClient';
import {
  createTaskApi,
  deleteTaskApi,
  fetchTasksApi,
  toggleTaskStatusApi,
  updateTaskApi,
} from '../api/taskApi';
import ConfirmDialog from '../components/ConfirmDialog';
import Sidebar from '../components/Sidebar';
import StatsCards from '../components/StatsCards';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import TaskModal from '../components/TaskModal';
import { useAuth } from '../context/useAuth';

const INITIAL_STATS = { total: 0, completed: 0, pending: 0, overdue: 0 };

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter & search state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // UI modal & mobile drawer state
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const [togglingId, setTogglingId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Debounce search input so we don't fire a request on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Auto-hide toast notifications
  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = setTimeout(() => setToastMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const loadTasks = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) setLoading(true);
        setError('');
        const data = await fetchTasksApi({
          status: statusFilter,
          priority: priorityFilter,
          search: debouncedSearch,
          sort: sortBy,
        });
        setTasks(data.tasks || []);
        setStats(data.stats || INITIAL_STATS);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load tasks.'));
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, priorityFilter, debouncedSearch, sortBy]
  );

  useEffect(() => {
    let active = true;

    const fetchInitialOrFiltered = async () => {
      try {
        const data = await fetchTasksApi({
          status: statusFilter,
          priority: priorityFilter,
          search: debouncedSearch,
          sort: sortBy,
        });
        if (!active) return;
        setTasks(data.tasks || []);
        setStats(data.stats || INITIAL_STATS);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Failed to load tasks.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInitialOrFiltered();

    return () => {
      active = false;
    };
  }, [statusFilter, priorityFilter, debouncedSearch, sortBy]);

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setModalError('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setModalError('');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (modalSubmitting) return;
    setModalOpen(false);
    setEditingTask(null);
    setModalError('');
  };

  const handleSaveTask = async (payload) => {
    try {
      setModalSubmitting(true);
      setModalError('');
      if (editingTask) {
        await updateTaskApi(editingTask._id, payload);
        setToastMessage('Task updated successfully.');
      } else {
        await createTaskApi(payload);
        setToastMessage('New task created.');
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Unable to save task.'));
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleToggleStatus = async (task) => {
    try {
      setTogglingId(task._id);
      setError('');
      const data = await toggleTaskStatusApi(task._id);
      setToastMessage(data.message || 'Task status updated.');
      await loadTasks();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update task status.'));
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    try {
      setDeleting(true);
      setError('');
      await deleteTaskApi(taskToDelete._id);
      setTaskToDelete(null);
      setToastMessage('Task deleted.');
      await loadTasks();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to delete task.'));
      setTaskToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setSortBy('newest');
  };

  const firstName = (user?.name || 'there').split(' ')[0];
  const hasFiltersActive =
    Boolean(debouncedSearch.trim()) || statusFilter !== 'all' || priorityFilter !== 'all';

  return (
    <div className="dashboard-layout">
      <Sidebar
        user={user}
        activeStatus={statusFilter}
        stats={stats}
        onSelectStatus={setStatusFilter}
        onOpenCreateModal={handleOpenCreateModal}
        onLogout={logout}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1>Hello, {firstName}</h1>
              <p className="topbar-subtitle">
                Track your daily tasks, deadlines, and progress in one place.
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => loadTasks(true)}
              disabled={loading}
              title="Refresh tasks"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span className="hide-xs">Refresh</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={handleOpenCreateModal}>
              <Plus size={18} />
              Add Task
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <StatsCards stats={stats} loading={loading && tasks.length === 0} />

          <TaskFilters
            search={search}
            status={statusFilter}
            priority={priorityFilter}
            sort={sortBy}
            onSearchChange={setSearch}
            onStatusChange={setStatusFilter}
            onPriorityChange={setPriorityFilter}
            onSortChange={setSortBy}
            onResetFilters={handleResetFilters}
          />

          {error && (
            <div className="alert alert-error alert-with-action" role="alert">
              <div className="alert-left">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadTasks(true)}>
                Retry
              </button>
            </div>
          )}

          <section className="tasks-section" aria-label="Task list">
            <div className="tasks-section-header">
              <h2>
                {statusFilter === 'all'
                  ? 'All Tasks'
                  : statusFilter === 'pending'
                    ? 'Pending Tasks'
                    : 'Completed Tasks'}
              </h2>
              <span className="tasks-count-label">
                Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            {loading ? (
              <div className="task-skeleton-list" role="status" aria-live="polite">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="task-skeleton-card">
                    <div className="skeleton-line skeleton-title" />
                    <div className="skeleton-line skeleton-desc" />
                    <div className="skeleton-line skeleton-meta" />
                  </div>
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <ClipboardList size={32} />
                </div>
                <h3>
                  {hasFiltersActive ? 'No matching tasks found' : 'No tasks yet'}
                </h3>
                <p>
                  {hasFiltersActive
                    ? 'Try clearing or adjusting your search query and filters.'
                    : 'Create your first task to start organizing your work and tracking progress.'}
                </p>
                {hasFiltersActive ? (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleResetFilters}
                  >
                    Clear Filters
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleOpenCreateModal}
                  >
                    <Plus size={18} />
                    Create Your First Task
                  </button>
                )}
              </div>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleOpenEditModal}
                    onDelete={setTaskToDelete}
                    isToggling={togglingId === task._id}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      <TaskModal
        key={`${modalOpen}-${editingTask?._id || 'new'}`}
        isOpen={modalOpen}
        editingTask={editingTask}
        submitting={modalSubmitting}
        apiError={modalError}
        onClose={handleCloseModal}
        onSubmit={handleSaveTask}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        loading={deleting}
        onCancel={() => !deleting && setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {toastMessage && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={17} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
