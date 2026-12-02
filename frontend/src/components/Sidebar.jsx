import {
  CheckCircle2,
  CheckSquare,
  Clock,
  LayoutDashboard,
  LogOut,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'all', label: 'All Tasks', icon: LayoutDashboard },
  { id: 'pending', label: 'Pending', icon: Clock },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
];

export default function Sidebar({
  user,
  activeStatus,
  stats,
  onSelectStatus,
  onOpenCreateModal,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleNavClick = (statusId) => {
    onSelectStatus(statusId);
    onCloseMobile();
  };

  const getCountForNav = (id) => {
    if (id === 'all') return stats.total;
    if (id === 'pending') return stats.pending;
    if (id === 'completed') return stats.completed;
    return 0;
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <CheckSquare size={20} />
            </div>
            <div>
              <span className="brand-name">TaskFlow</span>
              <span className="brand-sub">Simple Task Tracker</span>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-cta">
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => {
              onOpenCreateModal();
              onCloseMobile();
            }}
          >
            <Plus size={18} />
            New Task
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Workspace</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeStatus === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                <span className="nav-count">{getCountForNav(item.id)}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-card">
            <div className="user-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="user-info">
              <p className="user-name" title={user?.name}>
                {user?.name || 'User'}
              </p>
              <p className="user-email" title={user?.email}>
                {user?.email || ''}
              </p>
            </div>
          </div>

          <button type="button" className="btn btn-ghost btn-block logout-btn" onClick={onLogout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
