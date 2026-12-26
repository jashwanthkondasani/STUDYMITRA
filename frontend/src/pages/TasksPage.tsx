import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  List, 
  LayoutGrid, 
  Plus, 
  Search, 
  Clock, 
  Calendar, 
  ChevronDown, 
  ChevronRight, 
  Trash2, 
  Edit2, 
  Check, 
  ArrowRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { Task, Subtask, Priority, TaskStatus } from '../types';
import { api } from '../services/api';

interface TasksPageProps {
  onOpenCreateTaskModal: () => void;
  onEditTask: (task: Task) => void;
}

export const TasksPage: React.FC<TasksPageProps> = ({
  onOpenCreateTaskModal,
  onEditTask,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [dueFilter, setDueFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [newSubtaskInputs, setNewSubtaskInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const categories = ['All', 'DSA', 'Study', 'Project', 'Personal', 'Work'];

  const loadTasks = async () => {
    try {
      setLoading(true);
      const fetched = await api.getTasks({
        status: statusFilter || undefined,
        due_filter: dueFilter || undefined,
        category: categoryFilter && categoryFilter !== 'All' ? categoryFilter : undefined,
        q: searchQuery || undefined,
      });
      setTasks(fetched);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [statusFilter, dueFilter, categoryFilter, searchQuery]);

  const handleToggleTask = async (taskId: string) => {
    try {
      const updated = await api.toggleTask(taskId);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const updated = await api.updateTask(taskId, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    try {
      const updatedSub = await api.toggleSubtask(subtaskId);
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: t.subtasks.map((s) => (s.id === updatedSub.id ? updatedSub : s)),
          };
        })
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubtaskInline = async (taskId: string) => {
    const text = newSubtaskInputs[taskId];
    if (!text || !text.trim()) return;

    try {
      const newSub = await api.addSubtask(taskId, text.trim());
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            subtasks: [...t.subtasks, newSub],
          };
        })
      );
      setNewSubtaskInputs((prev) => ({ ...prev, [taskId]: '' }));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (taskId: string) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  // Completion metrics
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Kanban Columns
  const kanbanColumns: Array<{ status: TaskStatus; label: string; color: string }> = [
    { status: 'todo', label: 'To Do', color: '#94a3b8' },
    { status: 'in_progress', label: 'In Progress', color: '#22d3ee' },
    { status: 'completed', label: 'Completed', color: '#34d399' },
    { status: 'deferred', label: 'Deferred', color: '#64748b' },
  ];

  return (
    <div className="page-container" id="tasks-page">
      {/* Top Header & Metrics Bar */}
      <div 
        className="glass-card" 
        style={{ 
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckSquare size={20} color="var(--primary)" />
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Tasks</h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* List / Kanban Toggle */}
          <div style={{ display: 'flex', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
            <button
              id="tasks-view-list-btn"
              className={`btn btn-ghost ${viewMode === 'list' ? 'active' : ''}`}
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              onClick={() => setViewMode('list')}
            >
              <List size={15} />
              <span>List</span>
            </button>
            <button
              id="tasks-view-kanban-btn"
              className={`btn btn-ghost ${viewMode === 'kanban' ? 'active' : ''}`}
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
              onClick={() => setViewMode('kanban')}
            >
              <LayoutGrid size={15} />
              <span>Kanban</span>
            </button>
          </div>

          <button
            id="tasks-new-task-btn"
            className="btn btn-primary"
            onClick={onOpenCreateTaskModal}
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Metric Cards Matching Image 1 */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
          gap: '1rem',
          marginBottom: '1.25rem' 
        }}
      >
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.9rem 1.1rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
            <CheckSquare size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{totalCount}</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.9rem 1.1rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24' }}>
            <Clock size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>In Progress</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{tasks.filter(t => t.status === 'in_progress').length}</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.9rem 1.1rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
            <Check size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Completed</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{completedCount}</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', padding: '0.9rem 1.1rem' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fb7185' }}>
            <AlertTriangle size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Overdue</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed').length}</div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          flexWrap: 'wrap', 
          gap: '1rem',
          marginBottom: '1.25rem' 
        }}
      >
        {/* Due Filters */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {[
            { id: '', label: 'All Tasks' },
            { id: 'today', label: 'Due Today' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'completed', label: 'Completed' },
          ].map((df) => (
            <button
              key={df.id}
              className={`btn ${dueFilter === df.id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
              onClick={() => setDueFilter(df.id)}
            >
              {df.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="header-search" style={{ width: '100%', maxWidth: '260px', padding: '0.35rem 0.75rem' }}>
          <Search size={14} />
          <input
            id="tasks-search-input"
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ fontSize: '0.82rem' }}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat === 'All' ? '' : cat)}
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '9999px',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: (categoryFilter === cat || (cat === 'All' && !categoryFilter)) ? 'var(--primary)' : 'var(--bg-surface-elevated)',
              color: (categoryFilter === cat || (cat === 'All' && !categoryFilter)) ? '#fff' : 'var(--text-secondary)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main View: List View vs Kanban View */}
      {viewMode === 'list' ? (
        /* LIST VIEW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {tasks.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <CheckSquare size={40} color="var(--text-dim)" style={{ margin: '0 auto 0.75rem auto' }} />
              <p style={{ fontWeight: 600 }}>No tasks matching filters</p>
              <button
                className="btn btn-primary"
                style={{ marginTop: '0.75rem', fontSize: '0.82rem' }}
                onClick={onOpenCreateTaskModal}
              >
                + Create Task
              </button>
            </div>
          ) : (
            tasks.map((task) => {
              const isExpanded = !!expandedTaskIds[task.id];
              const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
              const completedSubtasks = task.subtasks.filter((s) => s.is_completed).length;

              return (
                <div
                  key={task.id}
                  id={`task-row-${task.id}`}
                  className="glass-card"
                  style={{
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    borderLeft: `4px solid ${
                      task.priority === 'urgent' ? 'var(--rose)' :
                      task.priority === 'high' ? 'var(--amber)' :
                      task.priority === 'medium' ? 'var(--primary)' : 'var(--text-muted)'
                    }`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={task.status === 'completed'}
                        onChange={() => handleToggleTask(task.id)}
                        style={{ accentColor: 'var(--emerald)', width: '18px', height: '18px', cursor: 'pointer' }}
                      />

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '0.95rem',
                              fontWeight: 600,
                              textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                              color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text-main)',
                            }}
                          >
                            {task.title}
                          </span>

                          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                          <span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span>

                          <span
                            style={{
                              fontSize: '0.72rem',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '4px',
                              background: 'var(--bg-surface)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {task.category}
                          </span>
                        </div>

                        {task.description && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            {task.description}
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.35rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {task.due_date && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: isOverdue ? 'var(--rose)' : 'inherit' }}>
                              {isOverdue && <AlertTriangle size={12} />}
                              <Calendar size={12} />
                              {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}

                          {task.estimated_minutes && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Clock size={12} />
                              {task.estimated_minutes} mins
                            </span>
                          )}

                          {task.subtasks.length > 0 && (
                            <button
                              onClick={() => toggleExpand(task.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--primary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.2rem',
                                fontSize: '0.75rem',
                              }}
                            >
                              {completedSubtasks}/{task.subtasks.length} subtasks
                              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.35rem', color: 'var(--text-secondary)' }}
                        onClick={() => toggleExpand(task.id)}
                        title="Add/view subtasks"
                      >
                        <Plus size={15} />
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.35rem', color: 'var(--text-secondary)' }}
                        onClick={() => onEditTask(task)}
                        title="Edit task"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.35rem', color: 'var(--rose)' }}
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Subtasks Checklist */}
                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '0.85rem',
                        paddingTop: '0.85rem',
                        borderTop: '1px solid var(--border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                      }}
                    >
                      {task.subtasks.map((sub) => (
                        <div
                          key={sub.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.35rem 0.6rem',
                            background: 'var(--bg-surface)',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={sub.is_completed}
                            onChange={() => handleToggleSubtask(task.id, sub.id)}
                            style={{ accentColor: 'var(--emerald)' }}
                          />
                          <span
                            style={{
                              fontSize: '0.82rem',
                              textDecoration: sub.is_completed ? 'line-through' : 'none',
                              color: sub.is_completed ? 'var(--text-muted)' : 'var(--text-main)',
                            }}
                          >
                            {sub.title}
                          </span>
                        </div>
                      ))}

                      {/* Inline Subtask Input */}
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                        <input
                          type="text"
                          className="form-input"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                          placeholder="Add subtask and hit enter..."
                          value={newSubtaskInputs[task.id] || ''}
                          onChange={(e) =>
                            setNewSubtaskInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSubtaskInline(task.id);
                            }
                          }}
                        />
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                          onClick={() => handleAddSubtaskInline(task.id)}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* KANBAN BOARD VIEW */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(260px, 1fr))',
            gap: '1.25rem',
            alignItems: 'start',
            overflowX: 'auto',
          }}
        >
          {kanbanColumns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-subtle)',
                  padding: '1.15rem',
                  minHeight: '400px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1rem',
                    paddingBottom: '0.5rem',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: col.color }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{col.label}</span>
                  </div>
                  <span className="nav-badge">{colTasks.length}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                  {colTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      No tasks
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        style={{
                          background: 'var(--bg-surface-elevated)',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--border-subtle)',
                          padding: '0.85rem',
                          boxShadow: 'var(--shadow-sm)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{task.category}</span>
                        </div>

                        <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: '0.4rem' }}>
                          {task.title}
                        </div>

                        {task.due_date && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.6rem' }}>
                            <Calendar size={11} />
                            {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.4rem', borderTop: '1px solid var(--border-subtle)' }}>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '0.2rem 0.4rem', fontSize: '0.72rem' }}
                            onClick={() => onEditTask(task)}
                          >
                            Edit
                          </button>

                          {/* Quick Status Transition Button */}
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.2rem 0.5rem', fontSize: '0.72rem', gap: '0.2rem' }}
                            onClick={() => {
                              const nextStatusMap: Record<TaskStatus, TaskStatus> = {
                                todo: 'in_progress',
                                in_progress: 'completed',
                                completed: 'deferred',
                                deferred: 'todo',
                              };
                              handleStatusChange(task.id, nextStatusMap[task.status]);
                            }}
                          >
                            <span>Move</span>
                            <ArrowRight size={11} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
