import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Check,
  Trash2,
  Sparkles,
  Edit2,
} from 'lucide-react';
import { CalendarEvent, EventType } from '../types';
import { api } from '../services/api';

interface CalendarPageProps {
  onNavigateToNote?: (noteId: string) => void;
  onNavigateToDSA?: () => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const EVENT_TYPE_COLORS: Record<EventType, string> = {
  study_session: '#6366f1',
  dsa_practice: '#f59e0b',
  revision: '#10b981',
  deadline: '#f43f5e',
  routine: '#8b5cf6',
};

const toLocalDateKey = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const toLocalDateTimeInput = (d: Date) => {
  const datePart = toLocalDateKey(d);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${datePart}T${hh}:${mm}`;
};

export const CalendarPage: React.FC<CalendarPageProps> = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  // Quick-write form in Selected Date panel
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDescription, setQuickDescription] = useState('');
  const [quickStartTime, setQuickStartTime] = useState('09:00');
  const [quickEndTime, setQuickEndTime] = useState('10:00');
  const [quickType, setQuickType] = useState<EventType>('study_session');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [isQuickSaving, setIsQuickSaving] = useState(false);

  // Full modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState<EventType>('study_session');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [autoScheduledCount, setAutoScheduledCount] = useState<number | null>(null);

  const loadEvents = async () => {
    try {
      const fetched = await api.getCalendarEvents();
      setEvents(fetched);
    } catch (err) {
      console.error('Failed to load events:', err);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const years = Array.from({ length: 21 }, (_, i) => new Date().getFullYear() - 5 + i);

  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === 'day') next.setDate(next.getDate() - 1);
    else if (viewMode === 'week') next.setDate(next.getDate() - 7);
    else next.setMonth(next.getMonth() - 1, 1);
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === 'day') next.setDate(next.getDate() + 1);
    else if (viewMode === 'week') next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1, 1);
    setCurrentDate(next);
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  };

  const handleSelectDate = (d: Date) => {
    setSelectedDate(d);
    if (d.getMonth() !== currentMonth || d.getFullYear() !== currentYear) {
      setCurrentDate(new Date(d.getFullYear(), d.getMonth(), 1));
    }
    setEditingEventId(null);
    setQuickTitle('');
    setQuickDescription('');
  };

  const handleStartEditEvent = (ev: CalendarEvent) => {
    const start = new Date(ev.start_time);
    const end = new Date(ev.end_time);
    setEditingEventId(ev.id);
    setQuickTitle(ev.title);
    setQuickDescription(ev.description || '');
    setQuickStartTime(`${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`);
    setQuickEndTime(`${String(end.getHours()).padStart(2, '0')}:${String(end.getMinutes()).padStart(2, '0')}`);
    setQuickType(ev.event_type || 'study_session');
  };

  const handleSaveSelectedDateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    try {
      setIsQuickSaving(true);
      const dateStr = toLocalDateKey(selectedDate);
      const startDt = new Date(`${dateStr}T${quickStartTime || '09:00'}:00`);
      let endDt = new Date(`${dateStr}T${quickEndTime || '10:00'}:00`);
      if (endDt <= startDt) {
        endDt = new Date(startDt.getTime() + 60 * 60 * 1000);
      }

      if (editingEventId) {
        await api.updateCalendarEvent(editingEventId, {
          title: quickTitle.trim(),
          description: quickDescription.trim(),
          event_type: quickType,
          start_time: startDt.toISOString(),
          end_time: endDt.toISOString(),
          color: EVENT_TYPE_COLORS[quickType],
        });
      } else {
        await api.createCalendarEvent({
          title: quickTitle.trim(),
          description: quickDescription.trim(),
          event_type: quickType,
          start_time: startDt.toISOString(),
          end_time: endDt.toISOString(),
          color: EVENT_TYPE_COLORS[quickType],
        });
      }

      setEditingEventId(null);
      setQuickTitle('');
      setQuickDescription('');
      await loadEvents();
    } catch (err) {
      console.error('Failed to save event:', err);
    } finally {
      setIsQuickSaving(false);
    }
  };

  const handleOpenAddModal = (presetDate?: Date) => {
    const base = presetDate ? new Date(presetDate) : new Date(selectedDate);
    base.setHours(9, 0, 0, 0);
    const end = new Date(base);
    end.setHours(10, 0, 0, 0);

    setTitle('');
    setDescription('');
    setEventType('study_session');
    setStartTime(toLocalDateTimeInput(base));
    setEndTime(toLocalDateTimeInput(end));
    setColor('#6366f1');
    setConflictWarning(null);
    setIsModalOpen(true);
  };

  const handleCheckConflictAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startTime || !endTime) return;

    try {
      setIsSubmitting(true);
      const startIso = new Date(startTime).toISOString();
      const endIso = new Date(endTime).toISOString();

      const conflicts = await api.checkCalendarConflicts(startIso, endIso);
      if (conflicts.has_conflict && !conflictWarning) {
        setConflictWarning(
          `Overlaps with "${conflicts.conflicting_events[0].title}". Click Confirm to save anyway.`
        );
        setIsSubmitting(false);
        return;
      }

      await api.createCalendarEvent({
        title: title.trim(),
        description: description.trim(),
        event_type: eventType,
        start_time: startIso,
        end_time: endIso,
        color,
      });

      setIsModalOpen(false);
      await loadEvents();
    } catch (err) {
      console.error(err);
      alert('Error creating event: ' + String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Delete this event?')) return;
    try {
      await api.deleteCalendarEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      if (editingEventId === id) {
        setEditingEventId(null);
        setQuickTitle('');
        setQuickDescription('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAutoScheduleAllRevisions = async () => {
    try {
      const revisions = await api.getDSAProblems({ needs_revision: true });
      if (revisions.length === 0) {
        alert('No problems currently due in your revision queue.');
        return;
      }
      let count = 0;
      for (const rev of revisions) {
        await api.autoScheduleRevision(rev.id);
        count++;
      }
      await loadEvents();
      setAutoScheduledCount(count);
      setTimeout(() => setAutoScheduledCount(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  // Build 42-cell Google Calendar Month Grid (Sun - Sat)
  const firstOfMonth = new Date(currentYear, currentMonth, 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(1 - firstOfMonth.getDay());
  const monthCells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return d;
  });

  // Week Days Generator
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const selectedDateKey = toLocalDateKey(selectedDate);
  const selectedDayEvents = events
    .filter((e) => toLocalDateKey(new Date(e.start_time)) === selectedDateKey)
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

  const todayKey = toLocalDateKey(new Date());

  return (
    <div className="page-container" id="calendar-page">
      {autoScheduledCount && (
        <div
          style={{
            padding: '0.75rem 1.1rem',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--emerald)',
            fontWeight: 600,
            fontSize: '0.84rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <Check size={16} />
          <span>Auto-scheduled {autoScheduledCount} DSA revisions.</span>
        </div>
      )}

      {/* Google-Calendar Style Top Toolbar */}
      <div
        className="glass-card"
        style={{
          marginBottom: '1rem',
          padding: '0.85rem 1.15rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <CalendarIcon size={20} color="var(--primary)" />
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Calendar</h1>
          </div>

          <button
            className="btn btn-secondary"
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
            onClick={handleToday}
          >
            Today
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <button className="btn btn-ghost" style={{ padding: '0.35rem' }} onClick={handlePrev} title="Previous">
              <ChevronLeft size={18} />
            </button>
            <button className="btn btn-ghost" style={{ padding: '0.35rem' }} onClick={handleNext} title="Next">
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Month & Year Selectors */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <select
              id="calendar-month-select"
              className="clean-input"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.84rem', fontWeight: 700 }}
              value={currentMonth}
              onChange={(e) => setCurrentDate(new Date(currentYear, Number(e.target.value), 1))}
            >
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx}>{m}</option>
              ))}
            </select>

            <select
              id="calendar-year-select"
              className="clean-input"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.84rem', fontWeight: 700 }}
              value={currentYear}
              onChange={(e) => setCurrentDate(new Date(Number(e.target.value), currentMonth, 1))}
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
            {(['month', 'week', 'day'] as const).map((mode) => (
              <button
                key={mode}
                className={`btn btn-ghost ${viewMode === mode ? 'active' : ''}`}
                style={{
                  padding: '0.32rem 0.65rem',
                  fontSize: '0.78rem',
                  textTransform: 'capitalize',
                  background: viewMode === mode ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                  color: viewMode === mode ? '#60a5fa' : 'var(--text-secondary)',
                }}
                onClick={() => setViewMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            className="btn btn-secondary"
            style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
            onClick={handleAutoScheduleAllRevisions}
          >
            <Sparkles size={14} color="var(--emerald)" />
            <span>Auto-Schedule</span>
          </button>

          <button
            id="calendar-add-event-btn"
            className="btn btn-primary"
            style={{ fontSize: '0.8rem', padding: '0.42rem 0.85rem' }}
            onClick={() => handleOpenAddModal()}
          >
            <Plus size={15} />
            <span>New Event</span>
          </button>
        </div>
      </div>

      {/* Main Split: Calendar View (Left) + Selected Date & Description Panel (Right) */}
      <div className="cal-split-grid">
        {/* LEFT: Calendar Grid */}
        <div>
          {viewMode === 'month' && (
            <div className="glass-card" style={{ padding: '0.85rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.4rem', marginBottom: '0.4rem' }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div
                    key={d}
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                      textTransform: 'uppercase',
                      padding: '0.2rem 0',
                    }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.4rem' }}>
                {monthCells.map((cellDate) => {
                  const key = toLocalDateKey(cellDate);
                  const isCurrentMonth = cellDate.getMonth() === currentMonth;
                  const isToday = key === todayKey;
                  const isSelected = key === selectedDateKey;
                  const dayEvents = events.filter((e) => toLocalDateKey(new Date(e.start_time)) === key);

                  return (
                    <div
                      key={key}
                      id={`cal-day-${key}`}
                      className="cal-month-cell"
                      onClick={() => handleSelectDate(cellDate)}
                      style={{
                        borderRadius: 'var(--radius-sm)',
                        background: isSelected
                          ? 'rgba(59, 130, 246, 0.16)'
                          : isToday
                          ? 'rgba(59, 130, 246, 0.08)'
                          : 'rgba(255, 255, 255, 0.03)',
                        border: isSelected
                          ? '1.5px solid #3b82f6'
                          : isToday
                          ? '1px solid rgba(59, 130, 246, 0.45)'
                          : '1px solid var(--border-subtle)',
                        opacity: isCurrentMonth ? 1 : 0.45,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.2rem',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        transition: 'border-color 0.12s ease, background 0.12s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                        <span
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            width: '21px',
                            height: '21px',
                            borderRadius: '50%',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isToday ? '#3b82f6' : 'transparent',
                            color: isToday ? '#fff' : 'var(--text-main)',
                          }}
                        >
                          {cellDate.getDate()}
                        </span>
                        {dayEvents.length > 0 && (
                          <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                            {dayEvents.length}
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', overflow: 'hidden' }}>
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            style={{
                              fontSize: '0.66rem',
                              fontWeight: 600,
                              padding: '0.1rem 0.3rem',
                              borderRadius: '4px',
                              background: 'var(--bg-surface-elevated)',
                              borderLeft: `2.5px solid ${ev.color || 'var(--primary)'}`,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={ev.description ? `${ev.title}: ${ev.description}` : ev.title}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div style={{ fontSize: '0.62rem', color: '#60a5fa', fontWeight: 600 }}>
                            +{dayEvents.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'week' && (
            <div className="cal-week-scroll">
              <div className="cal-week-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0.5rem' }}>
              {weekDays.map((day) => {
                const key = toLocalDateKey(day);
                const isToday = key === todayKey;
                const isSelected = key === selectedDateKey;
                const dayEvents = events.filter((e) => toLocalDateKey(new Date(e.start_time)) === key);

                return (
                  <div
                    key={key}
                    className="glass-card"
                    onClick={() => handleSelectDate(day)}
                    style={{
                      padding: '0.6rem 0.5rem',
                      aspectRatio: '1 / 1',
                      minHeight: '125px',
                      maxHeight: '155px',
                      background: isSelected ? 'rgba(59, 130, 246, 0.16)' : 'var(--bg-surface)',
                      border: isSelected ? '1.5px solid #3b82f6' : isToday ? '1px solid rgba(59, 130, 246, 0.45)' : '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      cursor: 'pointer',
                      overflow: 'hidden',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {day.toLocaleDateString(undefined, { weekday: 'short' })}
                      </span>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 800,
                          background: isToday ? '#3b82f6' : 'transparent',
                          color: isToday ? '#fff' : 'var(--text-main)',
                          width: '21px',
                          height: '21px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {day.getDate()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, overflowY: 'auto' }}>
                      {dayEvents.map((ev) => (
                        <div
                          key={ev.id}
                          style={{
                            padding: '0.25rem 0.35rem',
                            borderRadius: '5px',
                            background: 'var(--bg-surface-elevated)',
                            borderLeft: `3px solid ${ev.color || 'var(--primary)'}`,
                            fontSize: '0.68rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {ev.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          )}

          {viewMode === 'day' && (
            <div className="glass-card" style={{ padding: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.85rem' }}>
                {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {selectedDayEvents.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    No events on this date.
                  </div>
                ) : (
                  selectedDayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      style={{
                        padding: '0.75rem 0.9rem',
                        background: 'var(--bg-surface-elevated)',
                        borderRadius: 'var(--radius-sm)',
                        borderLeft: `4px solid ${ev.color || 'var(--primary)'}`,
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{ev.title}</div>
                        {ev.description && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{ev.description}</div>
                        )}
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                          {new Date(ev.start_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} — {new Date(ev.end_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <button className="btn btn-ghost" onClick={() => handleDeleteEvent(ev.id)}>
                        <Trash2 size={14} color="var(--rose)" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Selected Date Details & Description Editor */}
        <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase' }}>
              Selected Date
            </div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '0.15rem' }}>
              {selectedDate.toLocaleDateString(undefined, {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </h3>
          </div>

          {/* Events / Notes on Selected Date */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '220px', overflowY: 'auto' }}>
            {selectedDayEvents.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '0.6rem 0' }}>
                No entries for this date yet.
              </div>
            ) : (
              selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    padding: '0.55rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255, 255, 255, 0.04)',
                    borderLeft: `3px solid ${ev.color || 'var(--primary)'}`,
                    borderTop: '1px solid var(--border-subtle)',
                    borderRight: '1px solid var(--border-subtle)',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.4rem' }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{ev.title}</div>
                    <div style={{ display: 'flex', gap: '0.15rem', flexShrink: 0 }}>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.15rem', color: 'var(--text-secondary)' }}
                        onClick={() => handleStartEditEvent(ev)}
                        title="Edit"
                      >
                        <Edit2 size={12} />
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '0.15rem', color: 'var(--rose)' }}
                        onClick={() => handleDeleteEvent(ev.id)}
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  {ev.description && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: '0.2rem', whiteSpace: 'pre-wrap' }}>
                      {ev.description}
                    </div>
                  )}
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Clock size={10} />
                    {new Date(ev.start_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Write Title & Description for Selected Date */}
          <form
            onSubmit={handleSaveSelectedDateEvent}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
              paddingTop: '0.75rem',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {editingEventId ? 'Edit Entry' : 'Add to Date'}
              </span>
              {editingEventId && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem' }}
                  onClick={() => {
                    setEditingEventId(null);
                    setQuickTitle('');
                    setQuickDescription('');
                  }}
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              id="cal-quick-title"
              type="text"
              className="clean-input"
              placeholder="Title *"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              required
            />

            <textarea
              id="cal-quick-desc"
              className="clean-input"
              placeholder="Write description or notes for this date..."
              rows={3}
              value={quickDescription}
              onChange={(e) => setQuickDescription(e.target.value)}
              style={{ resize: 'vertical' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
              <input
                type="time"
                className="clean-input"
                value={quickStartTime}
                onChange={(e) => setQuickStartTime(e.target.value)}
              />
              <input
                type="time"
                className="clean-input"
                value={quickEndTime}
                onChange={(e) => setQuickEndTime(e.target.value)}
              />
            </div>

            <select
              className="clean-input"
              value={quickType}
              onChange={(e) => setQuickType(e.target.value as EventType)}
            >
              <option value="study_session">Study Session</option>
              <option value="dsa_practice">DSA Practice</option>
              <option value="revision">Revision</option>
              <option value="deadline">Deadline</option>
              <option value="routine">Routine</option>
            </select>

            <button
              id="cal-quick-save-btn"
              type="submit"
              className="btn btn-primary"
              disabled={isQuickSaving || !quickTitle.trim()}
              style={{ width: '100%', fontSize: '0.82rem' }}
            >
              <Check size={15} />
              <span>{editingEventId ? 'Update' : 'Save on Date'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Full Modal (optional via New Event button) */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="glass-card" style={{ maxWidth: '460px', width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>New Calendar Event</h3>
              <button className="btn btn-ghost" onClick={() => setIsModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handleCheckConflictAndSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {conflictWarning && (
                <div
                  style={{
                    padding: '0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(245, 158, 11, 0.15)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    color: '#fbbf24',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <AlertTriangle size={16} />
                  <span>{conflictWarning}</span>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Title *
                </label>
                <input
                  type="text"
                  className="clean-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Description
                </label>
                <textarea
                  className="clean-input"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                    Start
                  </label>
                  <input
                    type="datetime-local"
                    className="clean-input"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                    End
                  </label>
                  <input
                    type="datetime-local"
                    className="clean-input"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Type
                </label>
                <select
                  className="clean-input"
                  value={eventType}
                  onChange={(e) => {
                    const t = e.target.value as EventType;
                    setEventType(t);
                    setColor(EVENT_TYPE_COLORS[t]);
                  }}
                >
                  <option value="study_session">Study Session</option>
                  <option value="dsa_practice">DSA Practice</option>
                  <option value="revision">Revision</option>
                  <option value="deadline">Deadline</option>
                  <option value="routine">Routine</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {conflictWarning ? 'Confirm' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
