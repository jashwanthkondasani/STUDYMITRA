import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Flame,
  Target,
  Clock,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Trash2,
  Trophy,
  Coffee,
  BookOpen,
  SlidersHorizontal,
} from 'lucide-react';

type TimerMode = 'countdown' | 'stopwatch';
type TimerPhase = 'focus' | 'short_break' | 'long_break';
type PresetId = 'pomodoro' | 'deep' | 'sprint' | 'custom';

interface Preset {
  id: PresetId;
  label: string;
  tagline: string;
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  accent: string;
}

interface FocusSessionRecord {
  id: string;
  subject: string;
  durationMin: number;
  completedAt: string; // ISO
  dateKey: string; // YYYY-MM-DD
  presetLabel: string;
}

interface FocusStorageData {
  sessions: FocusSessionRecord[];
  dailyGoalMin: number;
  streakDays: number;
  lastActiveDate: string | null;
}

const STORAGE_KEY = 'studymitra_focus_timer_v1';

const PRESETS: Preset[] = [
  {
    id: 'pomodoro',
    label: 'Pomodoro',
    tagline: 'Quick momentum',
    focusMin: 25,
    shortBreakMin: 5,
    longBreakMin: 15,
    accent: '#38bdf8',
  },
  {
    id: 'deep',
    label: 'Deep Work',
    tagline: 'Concept mastery',
    focusMin: 50,
    shortBreakMin: 10,
    longBreakMin: 20,
    accent: '#818cf8',
  },
  {
    id: 'sprint',
    label: 'Exam Sprint',
    tagline: 'Aspirant block',
    focusMin: 90,
    shortBreakMin: 20,
    longBreakMin: 30,
    accent: '#fb923c',
  },
  {
    id: 'custom',
    label: 'Custom',
    tagline: 'Your own pace',
    focusMin: 45,
    shortBreakMin: 10,
    longBreakMin: 20,
    accent: '#34d399',
  },
];

const SUBJECT_TAGS = [
  'DSA Practice',
  'System Design',
  'Core CS',
  'Revision',
  'Mock Test',
  'Aptitude',
  'Project Work',
  'Job Prep',
];

const ASPIRANT_QUOTES = [
  {
    quote: 'While others wait for motivation, aspirants build discipline one focused hour at a time.',
    author: 'Daily Focus Principle',
  },
  {
    quote: 'One uninterrupted 50-minute block beats three hours of distracted scrolling.',
    author: 'Deep Work Habit',
  },
  {
    quote: 'Consistency compounds quietly. Today’s session is tomorrow’s confidence in the exam hall.',
    author: 'Aspirant Mindset',
  },
  {
    quote: 'Your future offer letter is built during the boring, quiet hours nobody claps for.',
    author: 'Placement Prep',
  },
  {
    quote: 'Don’t count the hours you study — make every minute on this clock count.',
    author: 'Focused Study',
  },
  {
    quote: 'Small daily wins create unstoppable momentum. Lock in and finish this session.',
    author: 'StudyMitra',
  },
];

function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayKey(d);
}

function loadStorage(): FocusStorageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FocusStorageData>;
      return {
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        dailyGoalMin: typeof parsed.dailyGoalMin === 'number' ? parsed.dailyGoalMin : 240,
        streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
        lastActiveDate: parsed.lastActiveDate ?? null,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    sessions: [],
    dailyGoalMin: 240,
    streakDays: 0,
    lastActiveDate: null,
  };
}

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 gentle chord
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  } catch {
    // audio blocked by browser
  }
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDurationBadge(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export const FocusTimerPage: React.FC = () => {
  const [storage, setStorage] = useState<FocusStorageData>(() => loadStorage());
  const [mode, setMode] = useState<TimerMode>('countdown');
  const [presetId, setPresetId] = useState<PresetId>('deep');
  const [customFocusMin, setCustomFocusMin] = useState(45);
  const [customBreakMin, setCustomBreakMin] = useState(10);
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [subject, setSubject] = useState('DSA Practice');
  const [sessionGoal, setSessionGoal] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isZenMode, setIsZenMode] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);
  const [showGoalEditor, setShowGoalEditor] = useState(false);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[1];

  const getPhaseDurationSeconds = (targetPhase: TimerPhase, targetPreset: Preset): number => {
    if (targetPhase === 'focus') {
      const mins = targetPreset.id === 'custom' ? Math.max(1, customFocusMin) : targetPreset.focusMin;
      return mins * 60;
    }
    if (targetPhase === 'short_break') {
      const mins = targetPreset.id === 'custom' ? Math.max(1, customBreakMin) : targetPreset.shortBreakMin;
      return mins * 60;
    }
    return targetPreset.longBreakMin * 60;
  };

  const [secondsLeft, setSecondsLeft] = useState(() => getPhaseDurationSeconds('focus', activePreset));
  const totalPhaseSeconds = getPhaseDurationSeconds(phase, activePreset);
  const completedRef = useRef(false);

  // Persist storage changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
    } catch {
      // ignore quota error
    }
  }, [storage]);

  // Countdown / Stopwatch tick
  useEffect(() => {
    if (!isRunning) return;
    completedRef.current = false;

    const timer = window.setInterval(() => {
      if (mode === 'stopwatch') {
        setStopwatchSeconds((prev) => prev + 1);
      } else {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning, mode]);

  // Handle phase completion when secondsLeft hits 0 (countdown only)
  useEffect(() => {
    if (mode !== 'countdown' || secondsLeft !== 0 || completedRef.current || !isRunning) return;
    completedRef.current = true;
    setIsRunning(false);

    if (soundEnabled) {
      playCompletionChime();
    }

    if (phase === 'focus') {
      const focusMinutes =
        activePreset.id === 'custom' ? Math.max(1, customFocusMin) : activePreset.focusMin;
      const todayKey = getTodayKey();
      const yesterdayKey = getYesterdayKey();

      setStorage((prev) => {
        const nextStreak =
          prev.lastActiveDate === todayKey
            ? Math.max(1, prev.streakDays)
            : prev.lastActiveDate === yesterdayKey
              ? prev.streakDays + 1
              : 1;

        const record: FocusSessionRecord = {
          id: `${Date.now()}`,
          subject: sessionGoal.trim() || subject,
          durationMin: focusMinutes,
          completedAt: new Date().toISOString(),
          dateKey: todayKey,
          presetLabel: activePreset.label,
        };

        return {
          ...prev,
          sessions: [record, ...prev.sessions].slice(0, 100),
          streakDays: nextStreak,
          lastActiveDate: todayKey,
        };
      });

      setCompletedBanner(`🎉 Great discipline! ${focusMinutes}m focus block completed.`);
      setQuoteIdx((idx) => (idx + 1) % ASPIRANT_QUOTES.length);

      // Move to short break automatically
      setPhase('short_break');
      setSecondsLeft(getPhaseDurationSeconds('short_break', activePreset));
    } else {
      setCompletedBanner('☕ Break finished! Ready to lock in for the next session.');
      setPhase('focus');
      setSecondsLeft(getPhaseDurationSeconds('focus', activePreset));
    }
  }, [mode, secondsLeft, isRunning, phase, activePreset, customFocusMin, soundEnabled, subject, sessionGoal]);

  // Update browser tab title while timer runs
  useEffect(() => {
    const defaultTitle = 'StudyMitra';
    if (isRunning) {
      if (mode === 'stopwatch') {
        document.title = `${formatTime(stopwatchSeconds)} • Stopwatch — StudyMitra`;
      } else {
        const label = phase === 'focus' ? 'Focus' : 'Break';
        document.title = `${formatTime(secondsLeft)} • ${label} — StudyMitra`;
      }
    } else {
      document.title = defaultTitle;
    }
    return () => {
      document.title = defaultTitle;
    };
  }, [mode, stopwatchSeconds, secondsLeft, isRunning, phase]);

  // Clear banner after 6s
  useEffect(() => {
    if (!completedBanner) return;
    const t = window.setTimeout(() => setCompletedBanner(null), 6000);
    return () => window.clearTimeout(t);
  }, [completedBanner]);

  const handleSelectPreset = (id: PresetId) => {
    const nextPreset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    setPresetId(id);
    setIsRunning(false);
    setPhase('focus');
    const mins = id === 'custom' ? Math.max(1, customFocusMin) : nextPreset.focusMin;
    setSecondsLeft(mins * 60);
    setCompletedBanner(null);
  };

  const handleSwitchPhase = (nextPhase: TimerPhase) => {
    setIsRunning(false);
    setPhase(nextPhase);
    setSecondsLeft(getPhaseDurationSeconds(nextPhase, activePreset));
  };

  const handleReset = () => {
    setIsRunning(false);
    if (mode === 'stopwatch') {
      setStopwatchSeconds(0);
    } else {
      setSecondsLeft(totalPhaseSeconds);
    }
    setCompletedBanner(null);
  };

  const handleFinishStopwatch = () => {
    setIsRunning(false);
    if (stopwatchSeconds < 1) return;

    const loggedMinutes = Math.max(1, Math.round(stopwatchSeconds / 60));
    const todayKey = getTodayKey();
    const yesterdayKey = getYesterdayKey();

    if (soundEnabled) {
      playCompletionChime();
    }

    setStorage((prev) => {
      const nextStreak =
        prev.lastActiveDate === todayKey
          ? Math.max(1, prev.streakDays)
          : prev.lastActiveDate === yesterdayKey
            ? prev.streakDays + 1
            : 1;

      const record: FocusSessionRecord = {
        id: `${Date.now()}`,
        subject: sessionGoal.trim() || subject,
        durationMin: loggedMinutes,
        completedAt: new Date().toISOString(),
        dateKey: todayKey,
        presetLabel: 'Stopwatch',
      };

      return {
        ...prev,
        sessions: [record, ...prev.sessions].slice(0, 100),
        streakDays: nextStreak,
        lastActiveDate: todayKey,
      };
    });

    setCompletedBanner(`🎉 Awesome consistency! Logged ${formatTime(stopwatchSeconds)} (${loggedMinutes}m) study session.`);
    setQuoteIdx((idx) => (idx + 1) % ASPIRANT_QUOTES.length);
    setStopwatchSeconds(0);
  };

  const handleSwitchMode = (nextMode: TimerMode) => {
    if (nextMode === mode) return;
    setIsRunning(false);
    setMode(nextMode);
    setCompletedBanner(null);
  };

  const handleSkip = () => {
    const next: TimerPhase = phase === 'focus' ? 'short_break' : 'focus';
    handleSwitchPhase(next);
  };

  const handleCustomFocusChange = (val: number) => {
    const clamped = Math.min(180, Math.max(1, val || 1));
    setCustomFocusMin(clamped);
    if (presetId === 'custom' && phase === 'focus' && !isRunning) {
      setSecondsLeft(clamped * 60);
    }
  };

  const handleCustomBreakChange = (val: number) => {
    const clamped = Math.min(60, Math.max(1, val || 1));
    setCustomBreakMin(clamped);
    if (presetId === 'custom' && phase === 'short_break' && !isRunning) {
      setSecondsLeft(clamped * 60);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear your saved focus session history?')) {
      setStorage((prev) => ({
        ...prev,
        sessions: [],
        streakDays: 0,
        lastActiveDate: null,
      }));
    }
  };

  const todayKey = getTodayKey();
  const todaySessions = useMemo(
    () => storage.sessions.filter((s) => s.dateKey === todayKey),
    [storage.sessions, todayKey]
  );
  const todayMinutes = useMemo(
    () => todaySessions.reduce((acc, s) => acc + s.durationMin, 0),
    [todaySessions]
  );
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, storage.dailyGoalMin)) * 100));

  const displaySeconds = mode === 'stopwatch' ? stopwatchSeconds : secondsLeft;
  const progressRatio =
    mode === 'stopwatch'
      ? (stopwatchSeconds % 60) / 60
      : totalPhaseSeconds > 0
        ? 1 - secondsLeft / totalPhaseSeconds
        : 0;
  const ringRadius = 112;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - Math.min(1, Math.max(0, progressRatio)));

  const phaseColor =
    mode === 'stopwatch'
      ? '#38bdf8'
      : phase === 'focus'
        ? activePreset.accent
        : phase === 'short_break'
          ? '#10b981'
          : '#a855f7';

  const currentQuote = ASPIRANT_QUOTES[quoteIdx];

  return (
    <div
      className={`page-container focus-page ${isZenMode ? 'focus-zen-mode' : ''}`}
      id="focus-timer-page"
    >
      {/* Top Header */}
      <div className="focus-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.25rem' }}>
            <span className="focus-live-pill" style={{ borderColor: `${phaseColor}55`, color: phaseColor }}>
              <span
                className={`focus-live-dot ${isRunning ? 'pulsing' : ''}`}
                style={{ backgroundColor: phaseColor }}
              />
              {isRunning
                ? phase === 'focus'
                  ? 'ASPIRANT MODE • LOCKED IN'
                  : 'RECOVERY BREAK'
                : phase === 'focus'
                  ? 'READY TO FOCUS'
                  : 'BREAK PAUSED'}
            </span>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Focus Timer
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Distraction-free study sessions built for consistent exam & placement preparation.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            style={{ padding: '0.48rem 0.75rem' }}
            onClick={() => setSoundEnabled((s) => !s)}
            title={soundEnabled ? 'Mute completion chime' : 'Enable completion chime'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span className="hide-xs">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            className="btn btn-secondary"
            style={{ padding: '0.48rem 0.75rem' }}
            onClick={() => setIsZenMode((z) => !z)}
            title={isZenMode ? 'Exit Zen Mode' : 'Enter Zen Mode'}
          >
            {isZenMode ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            <span>{isZenMode ? 'Exit Zen' : 'Zen Mode'}</span>
          </button>
        </div>
      </div>

      {/* Completion Toast Banner */}
      {completedBanner && (
        <div className="focus-banner">
          <Sparkles size={16} color="#fbbf24" />
          <span>{completedBanner}</span>
        </div>
      )}

      {/* Main Split Grid */}
      <div className={`focus-grid ${isZenMode ? 'zen-single' : ''}`}>
        {/* Left: Timer Stage */}
        <section className="glass-card focus-stage-card">
          {/* Mode Switcher: Countdown vs Stopwatch */}
          <div className="focus-phase-tabs">
            <button
              className={`focus-phase-tab ${mode === 'countdown' ? 'active' : ''}`}
              style={
                mode === 'countdown'
                  ? {
                      color: phaseColor,
                      borderColor: `${phaseColor}66`,
                      background: `${phaseColor}1A`,
                    }
                  : undefined
              }
              onClick={() => handleSwitchMode('countdown')}
            >
              <Target size={14} />
              <span>Timer</span>
            </button>
            <button
              className={`focus-phase-tab ${mode === 'stopwatch' ? 'active' : ''}`}
              style={
                mode === 'stopwatch'
                  ? {
                      color: '#38bdf8',
                      borderColor: 'rgba(56, 189, 248, 0.45)',
                      background: 'rgba(56, 189, 248, 0.14)',
                    }
                  : undefined
              }
              onClick={() => handleSwitchMode('stopwatch')}
            >
              <Clock size={14} />
              <span>Stopwatch</span>
            </button>
          </div>

          {/* Phase Switcher Tabs (Countdown only) */}
          {mode === 'countdown' && (
            <div className="focus-phase-tabs" style={{ marginTop: '-0.35rem' }}>
              {(
                [
                  { id: 'focus', label: 'Focus', icon: Target },
                  { id: 'short_break', label: 'Short Break', icon: Coffee },
                  { id: 'long_break', label: 'Long Break', icon: Clock },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = phase === tab.id;
                return (
                  <button
                    key={tab.id}
                    className={`focus-phase-tab ${active ? 'active' : ''}`}
                    style={
                      active
                        ? {
                            color: phaseColor,
                            borderColor: `${phaseColor}66`,
                            background: `${phaseColor}1A`,
                          }
                        : undefined
                    }
                    onClick={() => handleSwitchPhase(tab.id)}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Preset Selector (Countdown only) */}
          {mode === 'countdown' && !isZenMode && (
            <div className="focus-preset-row">
              {PRESETS.map((preset) => {
                const active = presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    className={`focus-preset-pill ${active ? 'active' : ''}`}
                    style={
                      active
                        ? {
                            borderColor: `${preset.accent}88`,
                            background: `${preset.accent}18`,
                          }
                        : undefined
                    }
                    onClick={() => handleSelectPreset(preset.id)}
                  >
                    <span className="focus-preset-name" style={active ? { color: preset.accent } : undefined}>
                      {preset.label}
                    </span>
                    <span className="focus-preset-time">
                      {preset.id === 'custom'
                        ? `${customFocusMin}m / ${customBreakMin}m`
                        : `${preset.focusMin}m / ${preset.shortBreakMin}m`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Custom Duration Controls */}
          {mode === 'countdown' && presetId === 'custom' && !isZenMode && (
            <div className="focus-custom-row">
              <div className="focus-custom-field">
                <label>
                  <SlidersHorizontal size={12} /> Focus (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={customFocusMin}
                  onChange={(e) => handleCustomFocusChange(Number(e.target.value))}
                  className="clean-input"
                  disabled={isRunning}
                />
              </div>
              <div className="focus-custom-field">
                <label>
                  <Coffee size={12} /> Break (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={customBreakMin}
                  onChange={(e) => handleCustomBreakChange(Number(e.target.value))}
                  className="clean-input"
                  disabled={isRunning}
                />
              </div>
            </div>
          )}

          {/* Circular Countdown Ring */}
          <div className="focus-ring-wrap">
            <svg className="focus-ring-svg" viewBox="0 0 260 260">
              <defs>
                <linearGradient id="focusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={phase === 'focus' ? '#38bdf8' : phaseColor} />
                  <stop offset="100%" stopColor={phase === 'focus' ? '#fb923c' : phaseColor} />
                </linearGradient>
              </defs>
              <circle
                cx="130"
                cy="130"
                r={ringRadius}
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="12"
              />
              <circle
                cx="130"
                cy="130"
                r={ringRadius}
                fill="none"
                stroke="url(#focusRingGrad)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 130 130)"
                style={{
                  transition: 'stroke-dashoffset 0.5s ease',
                  filter: `drop-shadow(0 0 12px ${phaseColor}66)`,
                }}
              />
            </svg>

            <div className="focus-ring-center">
              <span className="focus-phase-label" style={{ color: phaseColor }}>
                {mode === 'stopwatch'
                  ? 'Stopwatch'
                  : phase === 'focus'
                    ? activePreset.label
                    : phase === 'short_break'
                      ? 'Short Break'
                      : 'Long Break'}
              </span>
              <div className="focus-clock-digits">{formatTime(displaySeconds)}</div>
              <span className="focus-subject-caption">
                <BookOpen size={12} />
                {sessionGoal.trim() || subject}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="focus-controls">
            <button
              className="btn btn-secondary focus-icon-btn"
              onClick={handleReset}
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw size={18} />
            </button>

            <button
              id="focus-start-pause-btn"
              className="btn btn-primary focus-main-btn"
              style={{
                background: isRunning
                  ? 'linear-gradient(135deg, #f59e0b, #ea580c)'
                  : 'linear-gradient(135deg, #0ea5e9, #3b82f6)',
              }}
              onClick={() => setIsRunning((r) => !r)}
            >
              {isRunning ? <Pause size={20} /> : <Play size={20} />}
              <span>
                {mode === 'stopwatch'
                  ? isRunning
                    ? 'Pause'
                    : stopwatchSeconds > 0
                      ? 'Resume'
                      : 'Start'
                  : isRunning
                    ? 'Pause'
                    : secondsLeft < totalPhaseSeconds && secondsLeft > 0
                      ? 'Resume'
                      : 'Start Focus'}
              </span>
            </button>

            {mode === 'stopwatch' ? (
              <button
                className="btn btn-secondary focus-icon-btn"
                onClick={handleFinishStopwatch}
                disabled={stopwatchSeconds < 1}
                title="Finish & log session"
                aria-label="Finish and log session"
                style={
                  stopwatchSeconds > 0
                    ? { borderColor: 'rgba(52, 211, 153, 0.5)', color: '#34d399' }
                    : undefined
                }
              >
                <CheckCircle2 size={18} />
              </button>
            ) : (
              <button
                className="btn btn-secondary focus-icon-btn"
                onClick={handleSkip}
                title={phase === 'focus' ? 'Skip to break' : 'Back to focus'}
                aria-label="Skip phase"
              >
                <SkipForward size={18} />
              </button>
            )}
          </div>

          {/* Subject Tags & Session Goal */}
          {!isZenMode && (
            <div className="focus-goal-box">
              <div className="focus-tag-list">
                {SUBJECT_TAGS.map((tag) => (
                  <button
                    key={tag}
                    className={`focus-subject-tag ${subject === tag ? 'active' : ''}`}
                    onClick={() => setSubject(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="clean-input"
                placeholder="Specific target for this block (e.g., Solve 3 Graph problems)..."
                value={sessionGoal}
                onChange={(e) => setSessionGoal(e.target.value)}
              />
            </div>
          )}

          {/* Aspirant Motivation Quote */}
          <div className="focus-quote-card">
            <div style={{ flex: 1 }}>
              <p className="focus-quote-text">“{currentQuote.quote}”</p>
              <span className="focus-quote-author">— {currentQuote.author}</span>
            </div>
            <button
              className="btn btn-ghost"
              style={{ padding: '0.4rem', flexShrink: 0 }}
              onClick={() => setQuoteIdx((i) => (i + 1) % ASPIRANT_QUOTES.length)}
              title="Next quote"
              aria-label="Next quote"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </section>

        {/* Right: Aspirant Progress & Session Log */}
        {!isZenMode && (
          <aside className="focus-side-col">
            {/* Aspirant Stats Card */}
            <div className="glass-card" style={{ padding: '1.15rem' }}>
              <div className="focus-stats-grid">
                <div className="focus-stat-tile">
                  <div className="focus-stat-icon" style={{ color: '#38bdf8', background: 'rgba(56, 189, 248, 0.14)' }}>
                    <Clock size={16} />
                  </div>
                  <div>
                    <div className="focus-stat-val">{formatDurationBadge(todayMinutes)}</div>
                    <div className="focus-stat-lbl">Today</div>
                  </div>
                </div>

                <div className="focus-stat-tile">
                  <div className="focus-stat-icon" style={{ color: '#fb923c', background: 'rgba(251, 146, 60, 0.14)' }}>
                    <Flame size={16} />
                  </div>
                  <div>
                    <div className="focus-stat-val">{storage.streakDays}d</div>
                    <div className="focus-stat-lbl">Streak</div>
                  </div>
                </div>

                <div className="focus-stat-tile">
                  <div className="focus-stat-icon" style={{ color: '#34d399', background: 'rgba(52, 211, 153, 0.14)' }}>
                    <CheckCircle2 size={16} />
                  </div>
                  <div>
                    <div className="focus-stat-val">{todaySessions.length}</div>
                    <div className="focus-stat-lbl">Sessions</div>
                  </div>
                </div>

                <div className="focus-stat-tile">
                  <div className="focus-stat-icon" style={{ color: '#c084fc', background: 'rgba(192, 132, 252, 0.14)' }}>
                    <Trophy size={16} />
                  </div>
                  <div>
                    <div className="focus-stat-val">{goalPct}%</div>
                    <div className="focus-stat-lbl">Daily Goal</div>
                  </div>
                </div>
              </div>

              {/* Daily Target Progress */}
              <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    Daily Target: {formatDurationBadge(storage.dailyGoalMin)}
                  </span>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '0.15rem 0.4rem', fontSize: '0.74rem' }}
                    onClick={() => setShowGoalEditor((v) => !v)}
                  >
                    {showGoalEditor ? 'Done' : 'Edit'}
                  </button>
                </div>

                <div className="focus-progress-track">
                  <div className="focus-progress-fill" style={{ width: `${goalPct}%` }} />
                </div>

                {showGoalEditor && (
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
                    {[120, 180, 240, 360, 480].map((mins) => (
                      <button
                        key={mins}
                        className={`focus-subject-tag ${storage.dailyGoalMin === mins ? 'active' : ''}`}
                        onClick={() => setStorage((prev) => ({ ...prev, dailyGoalMin: mins }))}
                      >
                        {formatDurationBadge(mins)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Aspirant Commitment Banner */}
            <div className="glass-card focus-aspirant-card">
              <div className="focus-aspirant-badge">
                <Sparkles size={14} /> Aspirant Protocol
              </div>
              <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Stay Ahead of the Crowd
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Keep your phone face-down, mute notifications, and complete one uninterrupted block before checking messages. Every completed session logs automatically here.
              </p>
            </div>

            {/* Session Log */}
            <div className="glass-card" style={{ padding: '1.15rem', flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700 }}>Completed Today ({todaySessions.length})</h3>
                {storage.sessions.length > 0 && (
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '0.25rem 0.45rem', fontSize: '0.72rem', color: '#fb7185' }}
                    onClick={handleClearHistory}
                    title="Clear focus history"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                )}
              </div>

              {todaySessions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                  No sessions logged yet today.<br />
                  Hit <strong>Start Focus</strong> to log your first block!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '260px', overflowY: 'auto' }}>
                  {todaySessions.map((s) => (
                    <div key={s.id} className="focus-log-item">
                      <CheckCircle2 size={15} color="#34d399" style={{ flexShrink: 0 }} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="focus-log-subject">{s.subject}</div>
                        <div className="focus-log-meta">
                          {s.presetLabel} •{' '}
                          {new Date(s.completedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                      <span className="focus-log-dur">{s.durationMin}m</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
