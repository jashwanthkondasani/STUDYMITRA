import React, { useState, useEffect, useMemo } from 'react';
import { 
  Code2, 
  RotateCcw, 
  Plus, 
  ExternalLink, 
  Search, 
  Calendar, 
  FileText, 
  Star,
  Check,
  AlertCircle,
  Clock,
  Lightbulb,
  Copy,
  Building2,
  X,
  BookOpen,
  Filter,
  Flame,
  Award
} from 'lucide-react';
import { DSAProblem, DSAOverviewStats } from '../types';
import { api } from '../services/api';

interface DSAPageProps {
  onCreateNoteFromDSA: (title: string, content: string, tags: string[]) => void;
  onOpenCalendarRevision: (problemId: string) => Promise<void>;
}

const TOPIC_ORDER = [
  'Basic Problems',
  'Arrays & Two Pointers',
  'Strings',
  'Hashing & Frequency Maps',
  'Binary Search & Sorting',
  'Linked Lists',
  'Trees & BST',
];

const TOPIC_COLORS: Record<string, string> = {
  'Basic Problems': '#22d3ee',
  'Arrays & Two Pointers': '#3b82f6',
  'Strings': '#10b981',
  'Hashing & Frequency Maps': '#06b6d4',
  'Binary Search & Sorting': '#8b5cf6',
  'Linked Lists': '#f59e0b',
  'Trees & BST': '#ec4899',
  'Dynamic Programming': '#ef4444',
  'Graphs': '#14b8a6',
};

const DIFFICULTY_RANK: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 };

const POPULAR_COMPANIES = [
  'All',
  'Amazon',
  'Google',
  'Meta',
  'Microsoft',
  'Apple',
  'Bloomberg',
  'Uber',
  'LinkedIn'
];

export const DSAPage: React.FC<DSAPageProps> = ({
  onCreateNoteFromDSA,
  onOpenCalendarRevision,
}) => {
  const [problems, setProblems] = useState<DSAProblem[]>([]);
  const [stats, setStats] = useState<DSAOverviewStats | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [selectedCompany, setSelectedCompany] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [scheduledNotification, setScheduledNotification] = useState<string | null>(null);

  // Modal / Drawer states
  const [activeProblem, setActiveProblem] = useState<DSAProblem | null>(null);
  const [revealedHints, setRevealedHints] = useState<boolean[]>([]);
  const [activeNotes, setActiveNotes] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);
  const [copyCodeSuccess, setCopyCodeSuccess] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New problem form state
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState('Basic Problems');
  const [newSubtopic, setNewSubtopic] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
  const [newUrl, setNewUrl] = useState('');
  const [newCompanies, setNewCompanies] = useState('');
  const [newHints, setNewHints] = useState('');
  const [newSolution, setNewSolution] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newTimeComp, setNewTimeComp] = useState('O(N)');
  const [newSpaceComp, setNewSpaceComp] = useState('O(1)');

  const loadData = async () => {
    try {
      const [probsData, statsData] = await Promise.all([
        api.getDSAProblems({
          topic: selectedTopic !== 'All' ? selectedTopic : undefined,
          difficulty: difficultyFilter || undefined,
          status: statusFilter || undefined,
          q: searchQuery || undefined,
        }),
        api.getDSAStats(),
      ]);
      setProblems(probsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load DSA data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedTopic, difficultyFilter, statusFilter, searchQuery]);

  // Client-side company filtering + scratch-to-advanced ordering
  const filteredProblems = useMemo(() => {
    const base = selectedCompany === 'All'
      ? [...problems]
      : problems.filter(p => p.companies && p.companies.toLowerCase().includes(selectedCompany.toLowerCase()));

    return base.sort((a, b) => {
      const idxA = TOPIC_ORDER.indexOf(a.topic);
      const idxB = TOPIC_ORDER.indexOf(b.topic);
      const orderA = idxA === -1 ? 99 : idxA;
      const orderB = idxB === -1 ? 99 : idxB;
      if (orderA !== orderB) return orderA - orderB;
      return (DIFFICULTY_RANK[a.difficulty] || 9) - (DIFFICULTY_RANK[b.difficulty] || 9);
    });
  }, [problems, selectedCompany]);

  // Topic roadmap stats from backend overview so all topic counts stay visible
  const dynamicTopics = useMemo(() => {
    if (stats?.topics && stats.topics.length > 0) {
      return stats.topics.map((t) => ({
        name: t.topic,
        total: t.total_problems,
        solved: t.solved_problems,
        color: TOPIC_COLORS[t.topic] || '#60a5fa',
        pct: Math.round(t.completion_rate),
      }));
    }

    return TOPIC_ORDER.map((name) => {
      const matching = problems.filter((p) => p.topic === name);
      const solved = matching.filter((p) => p.status === 'solved').length;
      return {
        name,
        total: matching.length,
        solved,
        color: TOPIC_COLORS[name] || '#60a5fa',
        pct: matching.length > 0 ? Math.round((solved / matching.length) * 100) : 0,
      };
    });
  }, [stats, problems]);

  const handleToggleSolved = async (id: string) => {
    try {
      const updated = await api.toggleDSAProblemSolved(id);
      setProblems((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      if (activeProblem && activeProblem.id === id) {
        setActiveProblem(updated);
      }
      const newStats = await api.getDSAStats();
      setStats(newStats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenPracticeModal = (problem: DSAProblem) => {
    setActiveProblem(problem);
    setActiveNotes(problem.notes || '');
    // Reset revealed hints
    if (problem.hints) {
      const hintCount = problem.hints.split('\n').filter(h => h.trim().length > 0).length;
      setRevealedHints(new Array(hintCount).fill(false));
    } else {
      setRevealedHints([]);
    }
  };

  const handleToggleHint = (index: number) => {
    setRevealedHints(prev => {
      const copy = [...prev];
      copy[index] = !copy[index];
      return copy;
    });
  };

  const handleSaveNotes = async () => {
    if (!activeProblem) return;
    setIsSavingNotes(true);
    try {
      const updated = await api.updateDSAProblem(activeProblem.id, { notes: activeNotes });
      setActiveProblem(updated);
      setProblems(prev => prev.map(p => p.id === updated.id ? updated : p));
      setScheduledNotification('Personal practice notes saved successfully!');
      setTimeout(() => setScheduledNotification(null), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handleUpdateConfidence = async (level: number) => {
    if (!activeProblem) return;
    try {
      const updated = await api.updateDSAProblem(activeProblem.id, { confidence_level: level });
      setActiveProblem(updated);
      setProblems(prev => prev.map(p => p.id === updated.id ? updated : p));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (status: 'solved' | 'attempted' | 'needs_revision' | 'not_started') => {
    if (!activeProblem) return;
    try {
      const updated = await api.updateDSAProblem(activeProblem.id, { status });
      setActiveProblem(updated);
      setProblems(prev => prev.map(p => p.id === updated.id ? updated : p));
      const newStats = await api.getDSAStats();
      setStats(newStats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyCode = () => {
    if (!activeProblem?.code_snippet) return;
    navigator.clipboard.writeText(activeProblem.code_snippet);
    setCopyCodeSuccess(true);
    setTimeout(() => setCopyCodeSuccess(false), 2000);
  };

  const handleAutoSchedule = async (problemId: string, title: string) => {
    try {
      await onOpenCalendarRevision(problemId);
      setScheduledNotification(`Scheduled spaced revision slot for "${title}" on your Calendar!`);
      setTimeout(() => setScheduledNotification(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateStudyNote = (problem: DSAProblem) => {
    const noteContent = `# ${problem.title} — Solution & Pattern Notes\n\n` +
      `**Topic**: ${problem.topic} (${problem.subtopic || 'General'})\n` +
      `**Difficulty**: ${problem.difficulty} | **Platform**: ${problem.platform}\n` +
      `**Problem Link**: ${problem.problem_url || 'N/A'}\n` +
      `**Companies**: ${problem.companies || 'Top Tech'}\n\n` +
      `### Complexity Analysis:\n` +
      `- **Time Complexity**: ${problem.time_complexity || 'O(N)'}\n` +
      `- **Space Complexity**: ${problem.space_complexity || 'O(1)'}\n\n` +
      `### Core Intuition & Approach:\n` +
      `${problem.solution_approach || 'Write optimal approach here...'}\n\n` +
      `### Python Solution:\n` +
      `\`\`\`python\n` +
      `${problem.code_snippet || 'def solve():\n    pass'}\n` +
      `\`\`\`\n\n` +
      `### Personal Key Takeaways & Edge Cases:\n` +
      `${problem.notes || '- Remember boundary checks\n- Test with empty / single element arrays'}\n`;

    onCreateNoteFromDSA(problem.title, noteContent, ['dsa', problem.topic.toLowerCase().replace(/[^a-z0-9]/g, '')]);
  };

  const handleCreateNewProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const created = await api.createDSAProblem({
        title: newTitle.trim(),
        topic: newTopic,
        subtopic: newSubtopic.trim() || undefined,
        difficulty: newDifficulty,
        platform: 'LeetCode',
        problem_url: newUrl.trim() || undefined,
        companies: newCompanies.trim() || undefined,
        hints: newHints.trim() || undefined,
        solution_approach: newSolution.trim() || undefined,
        code_snippet: newCode.trim() || undefined,
        time_complexity: newTimeComp.trim() || undefined,
        space_complexity: newSpaceComp.trim() || undefined,
        status: 'not_started',
        confidence_level: 3,
      });

      setProblems(prev => [created, ...prev]);
      setShowAddModal(false);
      setNewTitle('');
      setNewSubtopic('');
      setNewUrl('');
      setNewCompanies('');
      setNewHints('');
      setNewSolution('');
      setNewCode('');
      setScheduledNotification(`Added "${created.title}" to your DSA practice sheet!`);
      setTimeout(() => setScheduledNotification(null), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const totalCount = stats?.total_problems ?? problems.length;
  const solvedCount = stats?.solved_count ?? problems.filter(p => p.status === 'solved').length;
  const overallPercentage = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;
  const revisionCount = stats?.needs_revision_count ?? problems.filter(p => p.status === 'needs_revision').length;

  return (
    <div className="page-container" id="dsa-page">
      {/* Toast Notification */}
      {scheduledNotification && (
        <div 
          style={{
            padding: '0.75rem 1.25rem',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: '#34d399',
            fontWeight: 600,
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <Check size={18} />
          <span>{scheduledNotification}</span>
        </div>
      )}

      {/* Top Banner / Hero Overview Card */}
      <div 
        className="glass-card" 
        style={{ 
          padding: '1.25rem 1.5rem', 
          marginBottom: '1.25rem',
          background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.85) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              DSA Practice
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/* Quick Stats Pill */}
            <div style={{ display: 'flex', gap: '1.25rem', background: 'rgba(255, 255, 255, 0.04)', padding: '0.6rem 1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Progress</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#60a5fa' }}>{solvedCount} / {totalCount}</div>
              </div>
              <div style={{ width: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Completion</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>{overallPercentage}%</div>
              </div>
              <div style={{ width: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Need Revise</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f59e0b' }}>{revisionCount}</div>
              </div>
            </div>

            <button 
              className="btn btn-primary"
              onClick={() => setShowAddModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.1rem' }}
            >
              <Plus size={16} />
              <span>Add Problem</span>
            </button>
          </div>
        </div>

        {/* Company Quick Filter Strip */}
        <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700, marginRight: '0.4rem' }}>
            <Building2 size={14} />
            <span>Target Company:</span>
          </div>
          {POPULAR_COMPANIES.map(company => {
            const isSelected = selectedCompany === company;
            return (
              <button
                key={company}
                onClick={() => setSelectedCompany(company)}
                style={{
                  background: isSelected ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                  border: isSelected ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: isSelected ? '#93c5fd' : 'var(--text-secondary)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '999px',
                  fontSize: '0.78rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {company}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filter Bar */}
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
        <div className="header-search" style={{ width: '100%', maxWidth: '340px' }}>
          <Search size={14} />
          <input
            id="dsa-search-input"
            type="text"
            placeholder="Search problems by name, topic, company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            style={{
              background: 'rgba(14, 22, 38, 0.8)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-main)',
              padding: '0.45rem 0.85rem',
              fontSize: '0.82rem',
              outline: 'none'
            }}
          >
            <option value="All">All Topics</option>
            {dynamicTopics.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            style={{
              background: 'rgba(14, 22, 38, 0.8)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-main)',
              padding: '0.45rem 0.85rem',
              fontSize: '0.82rem',
              outline: 'none'
            }}
          >
            <option value="">All Difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              background: 'rgba(14, 22, 38, 0.8)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-main)',
              padding: '0.45rem 0.85rem',
              fontSize: '0.82rem',
              outline: 'none'
            }}
          >
            <option value="">All Status</option>
            <option value="solved">Solved</option>
            <option value="attempted">Attempted</option>
            <option value="needs_revision">Needs Revision</option>
            <option value="not_started">Not Started</option>
          </select>
        </div>
      </div>

      {/* 2-Column Main Layout: Left Topics Progress List | Right Problems Table */}
      <div className="two-col-sidebar-grid">
        {/* Left Topics Progress Column */}
        <div className="glass-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Topics Checklist
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {dynamicTopics.length} Core Topics
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div 
              onClick={() => setSelectedTopic('All')}
              style={{ 
                cursor: 'pointer',
                padding: '0.5rem 0.65rem',
                borderRadius: 'var(--radius-md)',
                background: selectedTopic === 'All' ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                border: selectedTopic === 'All' ? '1px solid rgba(59, 130, 246, 0.35)' : '1px solid transparent',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: selectedTopic === 'All' ? '#60a5fa' : 'var(--text-main)' }}>
                  All Core Topics
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {solvedCount}/{totalCount}
                </span>
              </div>
            </div>

            {dynamicTopics.map((top, idx) => {
              const isSelected = selectedTopic === top.name;

              return (
                <div 
                  key={top.name}
                  onClick={() => setSelectedTopic(isSelected ? 'All' : top.name)}
                  style={{ 
                    cursor: 'pointer',
                    padding: '0.5rem 0.65rem',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                    border: isSelected ? '1px solid rgba(59, 130, 246, 0.35)' : '1px solid rgba(255, 255, 255, 0.03)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: isSelected ? '#60a5fa' : 'var(--text-main)' }}>
                      {idx + 1}. {top.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {top.solved}/{top.total}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: '5px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${top.pct}%`, height: '100%', background: top.color, borderRadius: '999px', transition: 'width 0.3s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Problems Table */}
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '0.85rem 1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255, 255, 255, 0.02)' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
              {filteredProblems.length} Problems {selectedCompany !== 'All' ? `• ${selectedCompany}` : ''}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255, 255, 255, 0.03)' }}>
                <th style={{ padding: '0.85rem 1.25rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Problem & Concept</th>
                <th style={{ padding: '0.85rem 0.85rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Companies</th>
                <th style={{ padding: '0.85rem 0.85rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Complexity</th>
                <th style={{ padding: '0.85rem 0.85rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Difficulty</th>
                <th style={{ padding: '0.85rem 0.85rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Status</th>
                <th style={{ padding: '0.85rem 1.25rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No problems match your current search and filter criteria.
                  </td>
                </tr>
              ) : (
                filteredProblems.map((prob) => {
                  const isSolved = prob.status === 'solved';
                  const companyList = prob.companies ? prob.companies.split(',').map(c => c.trim()).slice(0, 3) : [];

                  return (
                    <tr 
                      key={prob.id}
                      style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.15s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Problem Name & Concept */}
                      <td style={{ padding: '0.85rem 1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
                          <input
                            type="checkbox"
                            checked={isSolved}
                            onChange={() => handleToggleSolved(prob.id)}
                            style={{ accentColor: '#10b981', width: '16px', height: '16px', cursor: 'pointer', marginTop: '3px' }}
                            title="Toggle solved"
                          />
                          <div>
                            <div 
                              onClick={() => handleOpenPracticeModal(prob)}
                              style={{ 
                                fontSize: '0.88rem', 
                                fontWeight: 600,
                                textDecoration: isSolved ? 'line-through' : 'none',
                                color: isSolved ? 'var(--text-muted)' : 'var(--text-main)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.35rem'
                              }}
                              className="hover-underline"
                            >
                              <span>{prob.title}</span>
                              {prob.problem_url && (
                                <a 
                                  href={prob.problem_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  onClick={(e) => e.stopPropagation()}
                                  title="Open directly on LeetCode"
                                  style={{ color: '#60a5fa', display: 'inline-flex' }}
                                >
                                  <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                              {prob.topic} {prob.subtopic ? `• ${prob.subtopic}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Companies */}
                      <td style={{ padding: '0.85rem 0.85rem' }}>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', maxWidth: '200px' }}>
                          {companyList.length > 0 ? (
                            companyList.map(c => (
                              <span 
                                key={c}
                                style={{
                                  fontSize: '0.68rem',
                                  padding: '0.15rem 0.45rem',
                                  borderRadius: '4px',
                                  background: 'rgba(59, 130, 246, 0.1)',
                                  border: '1px solid rgba(59, 130, 246, 0.2)',
                                  color: '#93c5fd',
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                {c}
                              </span>
                            ))
                          ) : (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Top Tech</span>
                          )}
                        </div>
                      </td>

                      {/* Complexity */}
                      <td style={{ padding: '0.85rem 0.85rem' }}>
                        <div style={{ fontSize: '0.74rem', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          <div>T: <span style={{ color: '#34d399' }}>{prob.time_complexity || 'O(N)'}</span></div>
                          <div>S: <span style={{ color: '#a78bfa' }}>{prob.space_complexity || 'O(1)'}</span></div>
                        </div>
                      </td>

                      {/* Difficulty */}
                      <td style={{ padding: '0.85rem 0.85rem' }}>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                          background:
                            prob.difficulty === 'Easy' ? 'rgba(16, 185, 129, 0.15)' :
                            prob.difficulty === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                          color:
                            prob.difficulty === 'Easy' ? '#34d399' :
                            prob.difficulty === 'Medium' ? '#fbbf24' : '#fb7185',
                        }}>
                          {prob.difficulty}
                        </span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '0.85rem 0.85rem' }}>
                        {prob.status === 'solved' && (
                          <span className="badge badge-solved" style={{ gap: '0.3rem', fontSize: '0.72rem' }}>
                            <Check size={12} /> Solved
                          </span>
                        )}
                        {prob.status === 'attempted' && (
                          <span className="badge badge-attempted" style={{ gap: '0.3rem', fontSize: '0.72rem' }}>
                            <Clock size={12} /> Attempted
                          </span>
                        )}
                        {prob.status === 'needs_revision' && (
                          <span className="badge badge-revision" style={{ gap: '0.3rem', fontSize: '0.72rem' }}>
                            <RotateCcw size={12} /> Needs Revise
                          </span>
                        )}
                        {prob.status === 'not_started' && (
                          <span className="badge badge-not-started" style={{ gap: '0.3rem', fontSize: '0.72rem' }}>
                            • Not Started
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '0.85rem 1.25rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-primary"
                            style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                            onClick={() => handleOpenPracticeModal(prob)}
                          >
                            Practice
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '0.25rem 0.45rem', fontSize: '0.75rem', color: '#60a5fa' }}
                            onClick={() => handleAutoSchedule(prob.id, prob.title)}
                            title="Schedule spaced revision slot"
                          >
                            <Calendar size={14} />
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '0.25rem 0.45rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}
                            onClick={() => handleCreateStudyNote(prob)}
                            title="Create linked note in workspace"
                          >
                            <FileText size={14} />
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
      </div>

      {/* Interactive Practice & Solution Modal */}
      {activeProblem && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1.5rem',
          }}
          onClick={() => setActiveProblem(null)}
        >
          <div 
            className="glass-card"
            style={{
              width: '100%',
              maxWidth: '850px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '1.75rem',
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    background:
                      activeProblem.difficulty === 'Easy' ? 'rgba(16, 185, 129, 0.15)' :
                      activeProblem.difficulty === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                    color:
                      activeProblem.difficulty === 'Easy' ? '#34d399' :
                      activeProblem.difficulty === 'Medium' ? '#fbbf24' : '#fb7185',
                  }}>
                    {activeProblem.difficulty}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {activeProblem.topic} • {activeProblem.subtopic || 'General'}
                  </span>
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {activeProblem.title}
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {activeProblem.problem_url && (
                  <a 
                    href={activeProblem.problem_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                    style={{ fontSize: '0.8rem', color: '#60a5fa', gap: '0.4rem', border: '1px solid rgba(96, 165, 250, 0.3)' }}
                  >
                    <span>Open on LeetCode</span>
                    <ExternalLink size={14} />
                  </a>
                )}
                <button 
                  onClick={() => setActiveProblem(null)}
                  className="btn btn-ghost"
                  style={{ padding: '0.4rem', color: 'var(--text-muted)' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Company & Complexity Bar */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              flexWrap: 'wrap', 
              gap: '1rem',
              padding: '0.75rem 1rem', 
              background: 'rgba(255, 255, 255, 0.03)', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              marginBottom: '1.25rem' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Building2 size={15} style={{ color: '#60a5fa' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Asked at: <strong style={{ color: '#93c5fd' }}>{activeProblem.companies || 'Amazon, Google, Meta'}</strong>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                <span>Time: <strong style={{ color: '#34d399' }}>{activeProblem.time_complexity || 'O(N)'}</strong></span>
                <span>Space: <strong style={{ color: '#a78bfa' }}>{activeProblem.space_complexity || 'O(1)'}</strong></span>
              </div>
            </div>

            {/* Progressive Hints Section */}
            {activeProblem.hints && (
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.6rem', color: '#fbbf24', fontSize: '0.85rem', fontWeight: 700 }}>
                  <Lightbulb size={16} />
                  <span>Interview Hints (Click to Reveal progressively):</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {activeProblem.hints.split('\n').filter(h => h.trim().length > 0).map((hint, idx) => {
                    const isRevealed = revealedHints[idx];
                    return (
                      <div 
                        key={idx}
                        style={{
                          background: isRevealed ? 'rgba(245, 158, 11, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                          border: isRevealed ? '1px solid rgba(245, 158, 11, 0.25)' : '1px solid rgba(255, 255, 255, 0.06)',
                          borderRadius: 'var(--radius-md)',
                          padding: '0.65rem 1rem',
                        }}
                      >
                        {isRevealed ? (
                          <div style={{ fontSize: '0.85rem', color: '#fef3c7', lineHeight: 1.5 }}>
                            {hint}
                          </div>
                        ) : (
                          <button
                            onClick={() => handleToggleHint(idx)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#fbbf24',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.4rem',
                              padding: 0
                            }}
                          >
                            <span>💡 Reveal Hint {idx + 1} (Avoid spoilers if practicing!)</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Solution Approach / Intuition */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <BookOpen size={15} style={{ color: '#38bdf8' }} />
                <span>Optimal Approach & Intuition</span>
              </div>
              <div style={{ 
                padding: '0.85rem 1rem', 
                background: 'rgba(255, 255, 255, 0.03)', 
                borderRadius: 'var(--radius-md)', 
                fontSize: '0.85rem', 
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}>
                {activeProblem.solution_approach || 'Review optimal pattern and implement two pointers or hashing.'}
              </div>
            </div>

            {/* Python Code Snippet */}
            {activeProblem.code_snippet && (
              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Code2 size={15} style={{ color: '#34d399' }} />
                    <span>Clean Optimal Python Solution</span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="btn btn-ghost"
                    style={{ fontSize: '0.75rem', gap: '0.35rem', padding: '0.2rem 0.6rem' }}
                  >
                    {copyCodeSuccess ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                    <span>{copyCodeSuccess ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>
                <pre 
                  style={{ 
                    background: '#090d16', 
                    padding: '1rem', 
                    borderRadius: 'var(--radius-md)', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#e2e8f0', 
                    fontSize: '0.84rem', 
                    fontFamily: 'monospace',
                    overflowX: 'auto',
                    margin: 0,
                    lineHeight: 1.5
                  }}
                >
                  {activeProblem.code_snippet}
                </pre>
              </div>
            )}

            {/* Personal Notes & Takeaways */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FileText size={15} style={{ color: '#a78bfa' }} />
                  <span>My Personal Notes & Edge Cases (Autosaved to workspace)</span>
                </div>
                <button
                  onClick={handleSaveNotes}
                  disabled={isSavingNotes}
                  className="btn btn-primary"
                  style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}
                >
                  {isSavingNotes ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
              <textarea
                value={activeNotes}
                onChange={(e) => setActiveNotes(e.target.value)}
                placeholder="Write your personal observations, edge cases you missed, or time/space complexities..."
                rows={3}
                style={{
                  width: '100%',
                  background: 'rgba(0, 0, 0, 0.3)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-main)',
                  padding: '0.75rem',
                  fontSize: '0.85rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Footer Status & Actions */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              flexWrap: 'wrap', 
              gap: '1rem',
              paddingTop: '1rem', 
              borderTop: '1px solid rgba(255, 255, 255, 0.08)' 
            }}>
              {/* Confidence Rating */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confidence:</span>
                <div style={{ display: 'flex', gap: '0.2rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => handleUpdateConfidence(star)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      title={`Set confidence to ${star}/5`}
                    >
                      <Star 
                        size={16} 
                        fill={star <= activeProblem.confidence_level ? '#fbbf24' : 'transparent'} 
                        color={star <= activeProblem.confidence_level ? '#fbbf24' : 'var(--text-muted)'} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mark as:</span>
                <button
                  onClick={() => handleUpdateStatus('solved')}
                  className={`btn ${activeProblem.status === 'solved' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                >
                  <Check size={12} /> Solved
                </button>
                <button
                  onClick={() => handleUpdateStatus('needs_revision')}
                  className={`btn ${activeProblem.status === 'needs_revision' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                >
                  <RotateCcw size={12} /> Needs Revision
                </button>
                <button
                  onClick={() => handleUpdateStatus('attempted')}
                  className={`btn ${activeProblem.status === 'attempted' ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                >
                  <Clock size={12} /> Attempted
                </button>
              </div>

              {/* Revision & Workspace Notes buttons */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-ghost"
                  onClick={() => handleAutoSchedule(activeProblem.id, activeProblem.title)}
                  style={{ fontSize: '0.75rem', color: '#60a5fa', gap: '0.4rem' }}
                >
                  <Calendar size={14} />
                  <span>Schedule Revision</span>
                </button>
                <button
                  className="btn btn-ghost"
                  onClick={() => handleCreateStudyNote(activeProblem)}
                  style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', gap: '0.4rem' }}
                >
                  <FileText size={14} />
                  <span>Workspace Note</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Problem Modal */}
      {showAddModal && (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1.5rem',
          }}
          onClick={() => setShowAddModal(false)}
        >
          <div 
            className="glass-card"
            style={{
              width: '100%',
              maxWidth: '650px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '1.75rem',
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 'var(--radius-lg)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0 }}>Add New LeetCode Problem</h2>
              <button onClick={() => setShowAddModal(false)} className="btn btn-ghost" style={{ padding: '0.4rem' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewProblem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                  Problem Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Trapping Rain Water"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.55rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                    Topic
                  </label>
                  <select
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(14,22,38,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.55rem 0.85rem',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  >
                    <option value="Arrays & Two Pointers">Arrays & Two Pointers</option>
                    <option value="Hashing & Frequency Maps">Hashing & Frequency Maps</option>
                    <option value="Binary Search & Sorting">Binary Search & Sorting</option>
                    <option value="Strings">Strings</option>
                    <option value="Linked Lists">Linked Lists</option>
                    <option value="Trees & BST">Trees & BST</option>
                    <option value="Dynamic Programming">Dynamic Programming</option>
                    <option value="Graphs">Graphs</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                    Difficulty
                  </label>
                  <select
                    value={newDifficulty}
                    onChange={(e) => setNewDifficulty(e.target.value as any)}
                    style={{
                      width: '100%',
                      background: 'rgba(14,22,38,0.9)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.55rem 0.85rem',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                  LeetCode URL
                </label>
                <input
                  type="url"
                  placeholder="https://leetcode.com/problems/..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.55rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                    Companies (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Amazon, Meta, Google"
                    value={newCompanies}
                    onChange={(e) => setNewCompanies(e.target.value)}
                    style={{
                      width: '100%',
                      background: 'rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.55rem 0.85rem',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                      Time Comp
                    </label>
                    <input
                      type="text"
                      placeholder="O(N)"
                      value={newTimeComp}
                      onChange={(e) => setNewTimeComp(e.target.value)}
                      style={{
                        width: '100%',
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.55rem 0.85rem',
                        color: 'var(--text-main)',
                        fontSize: '0.85rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                      Space Comp
                    </label>
                    <input
                      type="text"
                      placeholder="O(1)"
                      value={newSpaceComp}
                      onChange={(e) => setNewSpaceComp(e.target.value)}
                      style={{
                        width: '100%',
                        background: 'rgba(0,0,0,0.3)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 'var(--radius-md)',
                        padding: '0.55rem 0.85rem',
                        color: 'var(--text-main)',
                        fontSize: '0.85rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                  Progressive Hints (one per line)
                </label>
                <textarea
                  rows={2}
                  placeholder="💡 Hint 1: ...&#10;💡 Hint 2: ..."
                  value={newHints}
                  onChange={(e) => setNewHints(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.55rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                  Optimal Intuition & Approach
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe optimal pattern, edge cases, and algorithm steps..."
                  value={newSolution}
                  onChange={(e) => setNewSolution(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.55rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                  Python Solution Code
                </label>
                <textarea
                  rows={4}
                  placeholder="def solve():&#10;    pass"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  style={{
                    width: '100%',
                    background: '#090d16',
                    fontFamily: 'monospace',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.55rem 0.85rem',
                    color: '#e2e8f0',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Problem
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
