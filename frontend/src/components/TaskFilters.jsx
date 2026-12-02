import { Search, X } from 'lucide-react';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
];

export default function TaskFilters({
  search,
  status,
  priority,
  sort,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onSortChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    Boolean(search.trim()) || status !== 'all' || priority !== 'all' || sort !== 'newest';

  return (
    <section className="filters-bar" aria-label="Search and filter tasks">
      <div className="search-input-wrap">
        <Search size={17} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search tasks by title or description..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search tasks"
        />
        {search && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="filters-controls">
        <div className="status-pills" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={status === tab.id}
              className={`status-pill ${status === tab.id ? 'status-pill-active' : ''}`}
              onClick={() => onStatusChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          className="filter-select"
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="all">All Priorities</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>

        <select
          className="filter-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort tasks"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="dueDate">Due Date</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onResetFilters}>
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
