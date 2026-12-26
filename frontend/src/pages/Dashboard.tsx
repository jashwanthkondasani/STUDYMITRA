import React from 'react';
import {
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  ArrowRight,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { DashboardStats, ActiveView } from '../types';

interface DashboardProps {
  stats: DashboardStats | null;
  onToggleTask: (taskId: string) => Promise<void>;
  onSelectNote: (noteId: string) => void;
  setActiveView: (view: ActiveView) => void;
  onOpenNewTaskModal: () => void;
}

const JOB_STATUS_COLORS: Record<string, string> = {
  applied: '#60a5fa',
  assessment: '#fbbf24',
  interview: '#c084fc',
  offer: '#34d399',
  rejected: '#fb7185',
};

export const Dashboard: React.FC<DashboardProps> = ({
  stats,
  onToggleTask,
  onSelectNote,
  setActiveView,
  onOpenNewTaskModal,
}) => {
  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const pendingTasksCount =
    (stats?.task_counts_by_status?.todo ?? 0) +
    (stats?.task_counts_by_status?.in_progress ?? 0);

  const activeTasks = [
    ...(stats?.overdue_tasks ?? []),
    ...(stats?.tasks_due_today ?? []),
    ...(stats?.in_progress_tasks ?? []),
  ]
    .filter((t, index, arr) => t.status !== 'completed' && arr.findIndex((x) => x.id === t.id) === index)
    .slice(0, 5);

  const recentJobs = stats?.recent_jobs ?? [];
  const recentNotes = stats?.recent_notes ?? [];

  return (
    <div className="page-container" id="dashboard-page">
      {/* Compact Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <h1 style={{ fontSize: '1.55rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
          {stats?.greeting || 'Overview'}
        </h1>
        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {todayFormatted}
        </span>
      </div>

      {/* 4 Live KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div
          className="glass-card"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}
          onClick={() => setActiveView('jobs')}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' }}>
            <Briefcase size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Jobs Applied</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {stats?.jobs_overview?.total ?? 0}
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#60a5fa', marginLeft: '0.4rem' }}>
                ({stats?.jobs_overview?.today ?? 0} today)
              </span>
            </div>
          </div>
        </div>

        <div
          className="glass-card"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}
          onClick={() => setActiveView('tasks')}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Pending Tasks</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{pendingTasksCount}</div>
          </div>
        </div>

        <div
          className="glass-card"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}
          onClick={() => setActiveView('dsa')}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22d3ee' }}>
            <Code2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>DSA Solved</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats?.dsa_overview?.solved ?? 0}</div>
          </div>
        </div>

        <div
          className="glass-card"
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}
          onClick={() => setActiveView('notes')}
        >
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc' }}>
            <FileText size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Notes</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats?.total_notes ?? 0}</div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace Summary */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '1.25rem',
          marginBottom: '1.5rem',
        }}
      >
        {/* Recent Job Applications */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Job Applications</h3>
            <button
              className="btn btn-ghost"
              style={{ fontSize: '0.78rem', padding: '0.2rem 0.5rem', color: '#60a5fa' }}
              onClick={() => setActiveView('jobs')}
            >
              <span>Log / View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {recentJobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              No applications logged yet.
              <div style={{ marginTop: '0.75rem' }}>
                <button className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '0.4rem 0.85rem' }} onClick={() => setActiveView('jobs')}>
                  <Plus size={14} />
                  <span>Add First Job</span>
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {recentJobs.map((job, idx) => (
                <div
                  key={job.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.6rem 0.8rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', minWidth: '18px' }}>
                      {idx + 1}.
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.company_name}</span>
                        {job.job_url && <ExternalLink size={11} color="#60a5fa" />}
                      </div>
                      {job.role && (
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {job.role}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {job.applied_date}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        color: JOB_STATUS_COLORS[job.status] || '#60a5fa',
                      }}
                    >
                      {job.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Active Tasks */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Active Tasks</h3>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                className="btn btn-ghost"
                style={{ fontSize: '0.78rem', padding: '0.2rem 0.5rem' }}
                onClick={onOpenNewTaskModal}
              >
                <Plus size={14} />
                <span>Add</span>
              </button>
              <button
                className="btn btn-ghost"
                style={{ fontSize: '0.78rem', padding: '0.2rem 0.5rem', color: '#60a5fa' }}
                onClick={() => setActiveView('tasks')}
              >
                <span>View All</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {activeTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              All caught up.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {activeTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.6rem 0.8rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer', flex: 1, minWidth: 0 }}>
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => onToggleTask(task.id)}
                      style={{ accentColor: 'var(--emerald)', width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.86rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </span>
                  </label>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Notes */}
      {recentNotes.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Notes</h3>
            <button
              className="btn btn-ghost"
              style={{ fontSize: '0.78rem', color: '#60a5fa' }}
              onClick={() => setActiveView('notes')}
            >
              <span>All Notes</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '1rem',
            }}
          >
            {recentNotes.slice(0, 4).map((note) => (
              <div
                key={note.id}
                className="glass-card"
                style={{
                  cursor: 'pointer',
                  padding: '1rem',
                  borderLeft: `3px solid ${note.folder_color || '#3b82f6'}`,
                }}
                onClick={() => {
                  onSelectNote(note.id);
                  setActiveView('notes');
                }}
              >
                <div style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {note.title || 'Untitled Note'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(note.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
