import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Trash2,
  Edit2,
  ExternalLink,
  Download,
  Calendar,
  X,
  Check,
} from 'lucide-react';
import { JobApplication, JobStats, JobStatus } from '../types';
import { api } from '../services/api';

interface JobHuntPageProps {
  onJobsChanged?: () => void;
}

const STATUS_OPTIONS: Array<{ value: JobStatus; label: string; color: string; bg: string }> = [
  { value: 'applied', label: 'Applied', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.14)' },
  { value: 'assessment', label: 'Assessment', color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.14)' },
  { value: 'interview', label: 'Interview', color: '#c084fc', bg: 'rgba(168, 85, 247, 0.14)' },
  { value: 'offer', label: 'Offer', color: '#34d399', bg: 'rgba(16, 185, 129, 0.14)' },
  { value: 'rejected', label: 'Rejected', color: '#fb7185', bg: 'rgba(244, 63, 94, 0.14)' },
];

const getTodayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const formatDisplayDate = (isoDate: string) => {
  if (!isoDate) return '-';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
};

export const JobHuntPage: React.FC<JobHuntPageProps> = ({ onJobsChanged }) => {
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [stats, setStats] = useState<JobStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Quick-add daily form
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [appliedDate, setAppliedDate] = useState(getTodayISO());
  const [status, setStatus] = useState<JobStatus>('applied');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit modal
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const [list, jobStats] = await Promise.all([
        api.getJobs({
          status: statusFilter || undefined,
          applied_date: dateFilter || undefined,
          q: searchQuery || undefined,
        }),
        api.getJobStats(),
      ]);
      setJobs(list);
      setStats(jobStats);
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [statusFilter, dateFilter, searchQuery]);

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    try {
      setSubmitting(true);
      await api.createJob({
        company_name: companyName.trim(),
        role: role.trim(),
        applied_date: appliedDate || getTodayISO(),
        status,
        job_url: jobUrl.trim(),
        notes: notes.trim(),
      });
      setCompanyName('');
      setRole('');
      setJobUrl('');
      setNotes('');
      setStatus('applied');
      setAppliedDate(getTodayISO());
      await loadJobs();
      onJobsChanged?.();
    } catch (err) {
      console.error('Failed to add job:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleInlineStatusChange = async (jobId: string, nextStatus: JobStatus) => {
    try {
      const updated = await api.updateJob(jobId, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)));
      const jobStats = await api.getJobStats();
      setStats(jobStats);
      onJobsChanged?.();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob || !editingJob.company_name.trim()) return;

    try {
      await api.updateJob(editingJob.id, {
        company_name: editingJob.company_name.trim(),
        role: editingJob.role.trim(),
        applied_date: editingJob.applied_date,
        status: editingJob.status,
        job_url: editingJob.job_url?.trim() || '',
        notes: editingJob.notes?.trim() || '',
      });
      setEditingJob(null);
      await loadJobs();
      onJobsChanged?.();
    } catch (err) {
      console.error('Failed to save job:', err);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Delete this application?')) return;
    try {
      await api.deleteJob(jobId);
      await loadJobs();
      onJobsChanged?.();
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Sl.No', 'Company Name', 'Role', 'Date Applied', 'Status', 'Link', 'Notes'];
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = jobs.map((job, idx) =>
      [
        idx + 1,
        escapeCsv(job.company_name),
        escapeCsv(job.role),
        job.applied_date,
        job.status,
        escapeCsv(job.job_url || ''),
        escapeCsv(job.notes || ''),
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `job_applications_${getTodayISO()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const todayISO = getTodayISO();

  return (
    <div className="page-container" id="jobs-page">
      {/* Header & Summary */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Briefcase size={22} color="var(--primary)" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Job Hunt
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <div className="stat-chip">
            <span className="stat-chip-label">Today</span>
            <span className="stat-chip-value" style={{ color: '#60a5fa' }}>{stats?.today ?? 0}</span>
          </div>
          <div className="stat-chip">
            <span className="stat-chip-label">Total</span>
            <span className="stat-chip-value">{stats?.total ?? 0}</span>
          </div>
          <div className="stat-chip">
            <span className="stat-chip-label">Interviews</span>
            <span className="stat-chip-value" style={{ color: '#c084fc' }}>{stats?.interview ?? 0}</span>
          </div>
          <div className="stat-chip">
            <span className="stat-chip-label">Offers</span>
            <span className="stat-chip-value" style={{ color: '#34d399' }}>{stats?.offer ?? 0}</span>
          </div>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
            onClick={handleExportCSV}
            disabled={jobs.length === 0}
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Quick Daily Log Form */}
      <form
        onSubmit={handleQuickAdd}
        className="glass-card"
        style={{
          marginBottom: '1.25rem',
          padding: '1rem 1.25rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(160px, 1.4fr) minmax(140px, 1.2fr) 150px 130px minmax(150px, 1.2fr) auto',
            gap: '0.65rem',
            alignItems: 'center',
          }}
          className="job-form-grid"
        >
          <input
            id="job-company-input"
            type="text"
            className="clean-input"
            placeholder="Company name *"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            required
          />
          <input
            id="job-role-input"
            type="text"
            className="clean-input"
            placeholder="Role (e.g. SDE-1)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <input
            id="job-date-input"
            type="date"
            className="clean-input"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
          />
          <select
            id="job-status-select"
            className="clean-input"
            value={status}
            onChange={(e) => setStatus(e.target.value as JobStatus)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            id="job-notes-input"
            type="text"
            className="clean-input"
            placeholder="Link or note (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button
            id="job-add-btn"
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !companyName.trim()}
            style={{ whiteSpace: 'nowrap', padding: '0.55rem 1rem' }}
          >
            <Plus size={16} />
            <span>Add</span>
          </button>
        </div>
      </form>

      {/* Filter Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            className={`btn ${dateFilter === '' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
            onClick={() => setDateFilter('')}
          >
            All Dates
          </button>
          <button
            className={`btn ${dateFilter === todayISO ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
            onClick={() => setDateFilter(dateFilter === todayISO ? '' : todayISO)}
          >
            <Calendar size={13} />
            <span>Today</span>
          </button>
          <input
            type="date"
            className="clean-input"
            style={{ width: 'auto', padding: '0.32rem 0.6rem', fontSize: '0.78rem' }}
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            title="Filter by specific date"
          />

          <div style={{ width: '1px', height: '20px', background: 'var(--border-subtle)', margin: '0 0.25rem' }} />

          <select
            className="clean-input"
            style={{ width: 'auto', padding: '0.34rem 0.7rem', fontSize: '0.78rem' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="header-search" style={{ width: '100%', maxWidth: '250px' }}>
          <Search size={14} />
          <input
            id="jobs-search-input"
            type="text"
            placeholder="Search company or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ fontSize: '0.82rem' }}
          />
        </div>
      </div>

      {/* Applied Jobs Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '620px', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255, 255, 255, 0.03)' }}>
                <th style={{ padding: '0.8rem 1rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, width: '70px' }}>
                  Sl. No
                </th>
                <th style={{ padding: '0.8rem 0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Company Name
                </th>
                <th style={{ padding: '0.8rem 0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Role
                </th>
                <th style={{ padding: '0.8rem 0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, width: '140px' }}>
                  Date Applied
                </th>
                <th style={{ padding: '0.8rem 0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, width: '140px' }}>
                  Status
                </th>
                <th style={{ padding: '0.8rem 0.85rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  Notes
                </th>
                <th style={{ padding: '0.8rem 1rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textAlign: 'right', width: '95px' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    Loading...
                  </td>
                </tr>
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Briefcase size={32} style={{ margin: '0 auto 0.6rem auto', opacity: 0.4 }} />
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>No job applications logged yet</div>
                  </td>
                </tr>
              ) : (
                jobs.map((job, idx) => {
                  const statusMeta = STATUS_OPTIONS.find((s) => s.value === job.status) || STATUS_OPTIONS[0];
                  return (
                    <tr
                      key={job.id}
                      id={`job-row-${job.id}`}
                      style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.15s ease' }}
                    >
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        {idx + 1}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span>{job.company_name}</span>
                          {job.job_url && (
                            <a
                              href={job.job_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open job posting"
                              style={{ color: '#60a5fa', display: 'inline-flex' }}
                            >
                              <ExternalLink size={13} />
                            </a>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {job.role || '—'}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontSize: '0.84rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(job.applied_date)}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem' }}>
                        <select
                          value={job.status}
                          onChange={(e) => handleInlineStatusChange(job.id, e.target.value as JobStatus)}
                          style={{
                            background: statusMeta.bg,
                            color: statusMeta.color,
                            border: `1px solid ${statusMeta.color}40`,
                            borderRadius: '9999px',
                            padding: '0.22rem 0.6rem',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            outline: 'none',
                          }}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value} style={{ background: '#0f172a', color: '#f8fafc' }}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={job.notes || ''}>
                        {job.notes || '—'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.25rem' }}>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '0.3rem', color: 'var(--text-secondary)' }}
                            onClick={() => setEditingJob(job)}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '0.3rem', color: 'var(--rose)' }}
                            onClick={() => handleDeleteJob(job.id)}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editingJob && (
        <div className="modal-overlay" onClick={() => setEditingJob(null)}>
          <div className="glass-card" style={{ maxWidth: '460px', width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Edit Application</h3>
              <button className="btn btn-ghost" onClick={() => setEditingJob(null)}><X size={18} /></button>
            </div>

            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Company Name *
                </label>
                <input
                  type="text"
                  className="clean-input"
                  value={editingJob.company_name}
                  onChange={(e) => setEditingJob({ ...editingJob, company_name: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.3rem' }}>
                    Role
                  </label>
                  <input
                    type="text"
                    className="clean-input"
                    value={editingJob.role || ''}
                    onChange={(e) => setEditingJob({ ...editingJob, role: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.3rem' }}>
                    Date Applied
                  </label>
                  <input
                    type="date"
                    className="clean-input"
                    value={editingJob.applied_date}
                    onChange={(e) => setEditingJob({ ...editingJob, applied_date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Status
                </label>
                <select
                  className="clean-input"
                  value={editingJob.status}
                  onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value as JobStatus })}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Job Link
                </label>
                <input
                  type="url"
                  className="clean-input"
                  placeholder="https://..."
                  value={editingJob.job_url || ''}
                  onChange={(e) => setEditingJob({ ...editingJob, job_url: e.target.value })}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Notes
                </label>
                <input
                  type="text"
                  className="clean-input"
                  value={editingJob.notes || ''}
                  onChange={(e) => setEditingJob({ ...editingJob, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.4rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingJob(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={15} />
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
