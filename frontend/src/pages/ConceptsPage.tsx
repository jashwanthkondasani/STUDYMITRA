import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Check,
  Copy,
  ChevronDown,
  ChevronRight,
  FileText,
  Terminal,
  Database,
  Code2,
} from 'lucide-react';
import { CONCEPT_TOPICS, ConceptSubject, ConceptTopic } from '../data/conceptsData';

interface ConceptsPageProps {
  onSaveToNotes: (title: string, content: string, tags: string[]) => Promise<void>;
}

const SUBJECTS: Array<{ id: ConceptSubject; icon: React.ComponentType<{ size?: number; color?: string }>; color: string }> = [
  { id: 'Python', icon: Code2, color: '#3b82f6' },
  { id: 'SQL', icon: Database, color: '#10b981' },
  { id: 'Linux', icon: Terminal, color: '#f59e0b' },
];

const STORAGE_KEY = 'concepts_learned_ids';

export const ConceptsPage: React.FC<ConceptsPageProps> = ({ onSaveToNotes }) => {
  const [activeSubject, setActiveSubject] = useState<ConceptSubject>('Python');
  const [levelFilter, setLevelFilter] = useState<'All' | 'Basic' | 'Medium'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(CONCEPT_TOPICS[0].id);
  const [openSolutions, setOpenSolutions] = useState<Record<number, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [learnedIds, setLearnedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const filteredTopics = useMemo(() => {
    return CONCEPT_TOPICS.filter((t) => {
      if (t.subject !== activeSubject) return false;
      if (levelFilter !== 'All' && t.level !== levelFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.keyPoints.some((kp) => kp.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [activeSubject, levelFilter, searchQuery]);

  const activeTopic: ConceptTopic | null = useMemo(() => {
    const found = filteredTopics.find((t) => t.id === selectedTopicId);
    return found || filteredTopics[0] || null;
  }, [filteredTopics, selectedTopicId]);

  const handleSelectSubject = (subj: ConceptSubject) => {
    setActiveSubject(subj);
    setOpenSolutions({});
    const first = CONCEPT_TOPICS.find((t) => t.subject === subj);
    if (first) setSelectedTopicId(first.id);
  };

  const handleSelectTopic = (id: string) => {
    setSelectedTopicId(id);
    setOpenSolutions({});
  };

  const toggleLearned = (id: string) => {
    setLearnedIds((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleCopyCode = (topic: ConceptTopic) => {
    navigator.clipboard.writeText(topic.codeExample);
    setCopiedId(topic.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSaveTopicToNotes = async (topic: ConceptTopic) => {
    const md =
      `# ${topic.subject}: ${topic.title}\n\n` +
      `Level: ${topic.level}\n\n` +
      `## Key Points\n` +
      topic.keyPoints.map((p) => `- ${p}`).join('\n') +
      `\n\n## Example\n\`\`\`${topic.codeLang}\n${topic.codeExample}\n\`\`\`\n\n` +
      `## Interview Problems\n` +
      topic.problems.map((pr, i) => `${i + 1}. **${pr.question}**\n\`\`\`${topic.codeLang}\n${pr.answer}\n\`\`\``).join('\n\n');

    await onSaveToNotes(`${topic.subject} - ${topic.title}`, md, [
      topic.subject.toLowerCase(),
      topic.level.toLowerCase(),
      'interview',
    ]);
    setSavedNotice(`Saved "${topic.title}" to Notes`);
    setTimeout(() => setSavedNotice(null), 3000);
  };

  const subjectLearnedCount = CONCEPT_TOPICS.filter(
    (t) => t.subject === activeSubject && learnedIds[t.id]
  ).length;
  const subjectTotalCount = CONCEPT_TOPICS.filter((t) => t.subject === activeSubject).length;

  return (
    <div className="page-container" id="concepts-page">
      {savedNotice && (
        <div
          style={{
            padding: '0.65rem 1rem',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: '#34d399',
            fontWeight: 600,
            fontSize: '0.84rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem',
          }}
        >
          <Check size={16} />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Header & Subject Switcher */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.15rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <BookOpen size={22} color="var(--primary)" />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Concepts
          </h1>
        </div>

        {/* Subject Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {SUBJECTS.map((s) => {
            const Icon = s.icon;
            const isActive = activeSubject === s.id;
            const done = CONCEPT_TOPICS.filter((t) => t.subject === s.id && learnedIds[t.id]).length;
            const total = CONCEPT_TOPICS.filter((t) => t.subject === s.id).length;

            return (
              <button
                key={s.id}
                id={`concept-tab-${s.id.toLowerCase()}`}
                onClick={() => handleSelectSubject(s.id)}
                className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.84rem', padding: '0.45rem 0.95rem' }}
              >
                <Icon size={15} color={isActive ? '#fff' : s.color} />
                <span>{s.id}</span>
                <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                  {done}/{total}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.15rem',
        }}
      >
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {(['All', 'Basic', 'Medium'] as const).map((lvl) => (
            <button
              key={lvl}
              className={`btn ${levelFilter === lvl ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="header-search" style={{ width: '100%', maxWidth: '260px' }}>
          <Search size={14} />
          <input
            type="text"
            placeholder={`Search ${activeSubject} topics...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ fontSize: '0.82rem' }}
          />
        </div>
      </div>

      {/* 2-Column Split: Topics List (Left) | Topic Details & Problems (Right) */}
      <div className="two-col-sidebar-grid">
        {/* Left Topics List */}
        <div className="glass-card" style={{ padding: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', padding: '0 0.25rem' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>{activeSubject} Topics</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {subjectLearnedCount}/{subjectTotalCount} done
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {filteredTopics.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', padding: '1rem', textAlign: 'center' }}>
                No matching topics
              </div>
            ) : (
              filteredTopics.map((topic, idx) => {
                const isSelected = activeTopic?.id === topic.id;
                const isDone = !!learnedIds[topic.id];
                return (
                  <button
                    key={topic.id}
                    id={`concept-topic-${topic.id}`}
                    onClick={() => handleSelectTopic(topic.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.6rem 0.7rem',
                      borderRadius: 'var(--radius-sm)',
                      background: isSelected ? 'rgba(59, 130, 246, 0.16)' : 'rgba(255, 255, 255, 0.03)',
                      border: isSelected ? '1px solid rgba(59, 130, 246, 0.45)' : '1px solid var(--border-subtle)',
                      color: isSelected ? '#93c5fd' : 'var(--text-main)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {idx + 1}. {topic.title}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: '0.66rem',
                          fontWeight: 700,
                          padding: '0.12rem 0.42rem',
                          borderRadius: '4px',
                          background: topic.level === 'Basic' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: topic.level === 'Basic' ? '#34d399' : '#fbbf24',
                        }}
                      >
                        {topic.level}
                      </span>
                      {isDone && <Check size={14} color="#34d399" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Selected Topic Details */}
        {activeTopic ? (
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            {/* Topic Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase' }}>
                    {activeTopic.subject}
                  </span>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '0.12rem 0.5rem',
                      borderRadius: '999px',
                      background: activeTopic.level === 'Basic' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: activeTopic.level === 'Basic' ? '#34d399' : '#fbbf24',
                    }}
                  >
                    {activeTopic.level}
                  </span>
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{activeTopic.title}</h2>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className={`btn ${learnedIds[activeTopic.id] ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
                  onClick={() => toggleLearned(activeTopic.id)}
                >
                  <Check size={14} />
                  <span>{learnedIds[activeTopic.id] ? 'Learned' : 'Mark Learned'}</span>
                </button>

                <button
                  className="btn btn-secondary"
                  style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
                  onClick={() => handleSaveTopicToNotes(activeTopic)}
                >
                  <FileText size={14} />
                  <span>Save to Notes</span>
                </button>
              </div>
            </div>

            {/* Key Points */}
            <div>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                Key Concepts
              </h4>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', paddingLeft: '1.15rem', fontSize: '0.88rem', color: 'var(--text-main)' }}>
                {activeTopic.keyPoints.map((pt, i) => (
                  <li key={i} style={{ lineHeight: 1.5 }}>{pt}</li>
                ))}
              </ul>
            </div>

            {/* Example Code / Query / Command */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Example ({activeTopic.codeLang})
                </h4>
                <button
                  className="btn btn-ghost"
                  style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                  onClick={() => handleCopyCode(activeTopic)}
                >
                  {copiedId === activeTopic.id ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                  <span>{copiedId === activeTopic.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre
                style={{
                  background: 'rgba(6, 10, 20, 0.85)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.9rem 1rem',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.82rem',
                  lineHeight: 1.55,
                  color: '#e2e8f0',
                  overflowX: 'auto',
                }}
              >
                <code>{activeTopic.codeExample}</code>
              </pre>
            </div>

            {/* Interview Practice Problems */}
            <div>
              <h4 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
                Interview Practice Problems ({activeTopic.problems.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {activeTopic.problems.map((prob, idx) => {
                  const isOpen = !!openSolutions[idx];
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '0.8rem 0.95rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(255, 255, 255, 0.03)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                        <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                          {idx + 1}. {prob.question}
                        </div>
                        <button
                          className="btn btn-secondary"
                          style={{ fontSize: '0.74rem', padding: '0.25rem 0.6rem', flexShrink: 0 }}
                          onClick={() => setOpenSolutions((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        >
                          {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                          <span>{isOpen ? 'Hide' : 'Solution'}</span>
                        </button>
                      </div>

                      {isOpen && (
                        <pre
                          style={{
                            marginTop: '0.65rem',
                            background: 'rgba(6, 10, 20, 0.85)',
                            border: '1px solid rgba(59, 130, 246, 0.25)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.7rem 0.85rem',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.8rem',
                            lineHeight: 1.5,
                            color: '#93c5fd',
                            overflowX: 'auto',
                            whiteSpace: 'pre-wrap',
                          }}
                        >
                          <code>{prob.answer}</code>
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Select a topic to view details.
          </div>
        )}
      </div>
    </div>
  );
};
