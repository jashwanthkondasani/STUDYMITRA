import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Calendar, 
  CheckSquare, 
  BookOpen, 
  Cpu, 
  Key, 
  Settings2, 
  X, 
  Check, 
  Clock, 
  Layers, 
  Target, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight,
  Flame,
  Award
} from 'lucide-react';
import { Note, Task, AIStructuredPlan, AIChatResponse, AIChatMessagePayload } from '../types';
import { api } from '../services/api';

interface AiAssistantPageProps {
  notes: Note[];
  tasks: Task[];
  onAddTask: (title: string, category: string) => Promise<void>;
  onAddCalendarEvent?: (title: string, durationMinutes: number) => Promise<void>;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  modelUsed?: string;
  isLiveGpt?: boolean;
  plan?: AIStructuredPlan | null;
  timestamp: string;
}

export const AiAssistantPage: React.FC<AiAssistantPageProps> = ({
  notes,
  tasks,
  onAddTask,
  onAddCalendarEvent,
}) => {
  const [activeTab, setActiveTab] = useState<'Overview' | '90-Day Roadmap' | 'DSA Tutor' | 'Study Routine' | 'Reports'>('Overview');
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Settings & OpenAI API Key
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savedApiKey, setSavedApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [targetDays, setTargetDays] = useState(90);

  // Expanded weeks toggle in plan card
  const [expandedWeeks, setExpandedWeeks] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const key = localStorage.getItem('openai_api_key') || '';
    const model = localStorage.getItem('openai_model') || 'gpt-4o-mini';
    setSavedApiKey(key);
    setApiKeyInput(key);
    setSelectedModel(model);
  }, []);

  // Initial messages
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: "Ask me to build a study plan, schedule revisions, or review DSA patterns.",
      modelUsed: "Workspace AI",
      timestamp: 'Now'
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSaveApiSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = apiKeyInput.trim();
    localStorage.setItem('openai_api_key', cleanKey);
    localStorage.setItem('openai_model', selectedModel);
    setSavedApiKey(cleanKey);
    setShowKeyModal(false);
    setActionSuccess(cleanKey ? `Connected to OpenAI (${selectedModel})!` : 'Switched to Built-in Precision Planner!');
    setTimeout(() => setActionSuccess(null), 3500);
  };

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Build conversation history for context
      const history: AIChatMessagePayload[] = messages.slice(-5).map(m => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }));

      const res = await api.chatWithAI({
        message: query,
        conversation_history: history,
        api_key: savedApiKey || undefined,
        model: selectedModel,
        target_days: targetDays
      });

      const aiMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'ai',
        text: res.reply,
        modelUsed: res.model_used,
        isLiveGpt: res.is_live_gpt,
        plan: res.plan,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      const errMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'ai',
        text: `⚠️ Error communicating with AI: ${err.message || 'Unable to reach backend.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // 1-Click Action Handlers for Plans
  const handleApplyCalendarMilestones = async (plan: AIStructuredPlan) => {
    try {
      const res = await api.applyPlanToCalendar(plan);
      setActionSuccess(res.message);
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (e: any) {
      console.error(e);
      alert('Failed to schedule calendar milestones: ' + e.message);
    }
  };

  const handleSavePlanToNotes = async (plan: AIStructuredPlan) => {
    try {
      const note = await api.savePlanToNotes(plan);
      setActionSuccess(`Saved "${note.title}" as a persistent note in your Study folder!`);
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (e: any) {
      console.error(e);
      alert('Failed to save plan to notes: ' + e.message);
    }
  };

  const handleImportPlanTasks = async (plan: AIStructuredPlan) => {
    try {
      const res = await api.importPlanTasks(plan);
      setActionSuccess(res.message);
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (e: any) {
      console.error(e);
      alert('Failed to import tasks: ' + e.message);
    }
  };

  return (
    <div className="page-container" id="ai-assistant-page">
      {/* Toast Notification */}
      {actionSuccess && (
        <div 
          style={{ 
            background: 'rgba(16, 185, 129, 0.2)', 
            border: '1px solid #10b981', 
            color: '#34d399', 
            padding: '0.65rem 1rem', 
            borderRadius: 'var(--radius-md)', 
            marginBottom: '1rem',
            fontSize: '0.86rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <Check size={16} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Top Header & Model Connection Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.6rem', margin: 0 }}>
            <Bot size={24} color="#c084fc" />
            <span>AI Assistant</span>
          </h1>
        </div>

        {/* Model & API Key Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <button
            onClick={() => setShowKeyModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              background: savedApiKey ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)',
              border: savedApiKey ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(59, 130, 246, 0.35)',
              color: savedApiKey ? '#34d399' : '#60a5fa',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            title="Configure OpenAI API Key and Model"
          >
            <Sparkles size={14} />
            <span>{savedApiKey ? `OpenAI (${selectedModel}) Connected` : 'AI Engine (Add API Key)'}</span>
            <Settings2 size={13} style={{ marginLeft: '0.2rem' }} />
          </button>
        </div>
      </div>

      {/* Tab Filter Bar */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem', marginBottom: '1.25rem', overflowX: 'auto' }}>
        {(['Overview', '90-Day Roadmap', 'DSA Tutor', 'Study Routine', 'Reports'] as const).map((tab) => (
          <button
            key={tab}
            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
            style={{ fontSize: '0.82rem', padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-md)', whiteSpace: 'nowrap' }}
            onClick={() => {
              setActiveTab(tab);
              if (tab === '90-Day Roadmap') {
                handleSend('Generate a comprehensive 90 days study plan with exact dates, milestones, and weekly schedule');
              } else if (tab === 'DSA Tutor') {
                handleSend('How should I prioritize my weak DSA topics and spaced revision?');
              } else if (tab === 'Study Routine') {
                handleSend('Plan an optimal 2.5 hour daily study timetable for today');
              }
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Main Chat Container */}
      <div 
        className="glass-card" 
        style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          height: 'calc(100dvh - 205px)',
          minHeight: '420px',
          padding: '1rem',
          background: 'rgba(15, 23, 42, 0.75)'
        }}
      >
        {/* Messages Scroll Area */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingRight: '0.5rem', marginBottom: '1rem' }}>
          {messages.map((m) => (
            <div 
              key={m.id}
              style={{
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: m.sender === 'user' ? '70%' : '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem'
              }}
            >
              {/* Message Header / Attribution */}
              {m.sender === 'ai' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.72rem', color: 'var(--text-muted)', paddingLeft: '0.2rem' }}>
                  <Cpu size={12} color="#c084fc" />
                  <span style={{ fontWeight: 600, color: '#c084fc' }}>{m.modelUsed || 'StudyMitra AI'}</span>
                  <span>•</span>
                  <span>{m.timestamp}</span>
                </div>
              )}

              {/* Message Bubble */}
              <div
                style={{
                  padding: '1rem 1.25rem',
                  borderRadius: m.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: m.sender === 'user' 
                    ? 'linear-gradient(135deg, #3b82f6, #2563eb)' 
                    : 'rgba(255, 255, 255, 0.05)',
                  border: m.sender === 'user' ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                  color: 'var(--text-main)',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  boxShadow: m.sender === 'user' ? '0 4px 14px rgba(59, 130, 246, 0.3)' : 'none'
                }}
              >
                {/* Formatted Text Content */}
                <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {m.text}
                </div>

                {/* Structured Plan Card (Dates & Milestones) */}
                {m.plan && (
                  <div 
                    style={{ 
                      marginTop: '1.25rem',
                      background: 'rgba(10, 15, 29, 0.85)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      padding: '1.25rem',
                      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)'
                    }}
                  >
                    {/* Plan Header */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.75rem' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                          <span style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', color: '#fff', fontSize: '0.72rem', fontWeight: 800, padding: '0.2rem 0.55rem', borderRadius: '999px', textTransform: 'uppercase' }}>
                            {m.plan.total_days} Days Plan
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 600 }}>
                            {m.plan.start_date} → {m.plan.end_date}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                          {m.plan.title}
                        </h3>
                      </div>

                      <div style={{ fontSize: '0.78rem', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#93c5fd', padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                        ⏳ {m.plan.daily_hours_recommended}
                      </div>
                    </div>

                    {/* Strategic Phases Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                      {m.plan.phases.map((phase, pIdx) => (
                        <div 
                          key={pIdx}
                          style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid rgba(255, 255, 255, 0.06)',
                            padding: '0.85rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#c084fc' }}>{phase.days}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{phase.dates}</span>
                          </div>
                          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                            {phase.name.split(':')[1] || phase.name}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4, marginBottom: '0.5rem' }}>
                            {phase.summary}
                          </div>
                          <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.72rem', color: '#93c5fd' }}>
                            {phase.milestones.slice(0, 2).map((ms, msIdx) => (
                              <li key={msIdx} style={{ margin: '0.15rem 0' }}>{ms}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Collapsible Weeks Breakdown */}
                    <div style={{ marginBottom: '1.25rem' }}>
                      <button
                        onClick={() => setExpandedWeeks(!expandedWeeks)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#60a5fa',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: 0,
                          marginBottom: '0.65rem'
                        }}
                      >
                        <span>{expandedWeeks ? 'Hide Detailed 13-Week Sprint Timeline' : `View All ${m.plan.weeks.length} Weekly Sprints with Curated Problems`}</span>
                        {expandedWeeks ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>

                      {expandedWeeks && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '280px', overflowY: 'auto', paddingRight: '0.4rem' }}>
                          {m.plan.weeks.map((w) => (
                            <div 
                              key={w.week}
                              style={{
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '0.55rem 0.85rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '0.5rem'
                              }}
                            >
                              <div>
                                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)' }}>
                                  Week {w.week}: {w.topic}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                  {w.dates} • Practice: <strong style={{ color: '#93c5fd' }}>{w.problems.join(', ')}</strong>
                                </div>
                              </div>
                              <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 600 }}>
                                {w.daily_hours} / day
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Daily Schedule Breakdown */}
                    <div style={{ marginBottom: '1.25rem', background: 'rgba(255, 255, 255, 0.02)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Clock size={13} color="#38bdf8" />
                        <span>Daily Time-Blocked Routine</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.5rem' }}>
                        {m.plan.daily_schedule.map((slot, sIdx) => (
                          <div key={sIdx} style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                            <div style={{ color: '#60a5fa', fontWeight: 700 }}>{slot.time_slot}</div>
                            <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>{slot.focus}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 1-Click Action Bar */}
                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', paddingTop: '0.75rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
                      <button
                        onClick={() => handleApplyCalendarMilestones(m.plan!)}
                        className="btn btn-primary"
                        style={{ fontSize: '0.78rem', padding: '0.45rem 0.85rem', gap: '0.4rem' }}
                      >
                        <Calendar size={14} />
                        <span>Add Milestones to Calendar</span>
                      </button>

                      <button
                        onClick={() => handleSavePlanToNotes(m.plan!)}
                        className="btn btn-ghost"
                        style={{ fontSize: '0.78rem', padding: '0.45rem 0.85rem', gap: '0.4rem', border: '1px solid rgba(255, 255, 255, 0.15)' }}
                      >
                        <BookOpen size={14} />
                        <span>Save Full 90-Day Plan to Notes</span>
                      </button>

                      <button
                        onClick={() => handleImportPlanTasks(m.plan!)}
                        className="btn btn-ghost"
                        style={{ fontSize: '0.78rem', padding: '0.45rem 0.85rem', gap: '0.4rem', border: '1px solid rgba(255, 255, 255, 0.15)' }}
                      >
                        <CheckSquare size={14} />
                        <span>Import Checklist to Tasks</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {m.sender === 'user' && (
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: 'flex-end', paddingRight: '0.4rem' }}>
                  {m.timestamp}
                </span>
              )}
            </div>
          ))}

          {isTyping && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.82rem', padding: '0.5rem' }}>
              <Sparkles size={16} className="animate-spin" color="#c084fc" />
              <span>{savedApiKey ? `Querying OpenAI ${selectedModel}...` : 'StudyMitra AI calculating plan...'}</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', padding: '0.4rem 0', marginBottom: '0.65rem' }}>
          {[
            'Generate a 90 days study plan with exact dates and milestones',
            'Plan 30-Day Blind 75 LeetCode Sprint',
            'Plan my study for today for 2 hours',
            'Explain Two Sum two-pointer pattern with edge cases',
            'Which DSA topics should I revise next?'
          ].map((chip, idx) => (
            <button
              key={idx}
              className="btn btn-secondary"
              style={{ fontSize: '0.76rem', borderRadius: '999px', padding: '0.35rem 0.8rem', whiteSpace: 'nowrap' }}
              onClick={() => handleSend(chip)}
            >
              💡 {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div style={{ display: 'flex', gap: '0.75rem', position: 'relative' }}>
          <input
            type="text"
            placeholder="Ask for a 90-day plan, DSA pattern explanation, or study routine..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            style={{
              flex: 1,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 1rem',
              color: 'var(--text-main)',
              fontSize: '0.88rem',
              outline: 'none',
            }}
          />
          <button
            className="btn btn-primary"
            style={{ padding: '0.75rem 1.25rem' }}
            onClick={() => handleSend()}
            disabled={isTyping}
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* OpenAI API Key & Model Configuration Modal */}
      {showKeyModal && (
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
          onClick={() => setShowKeyModal(false)}
        >
          <div 
            className="glass-card"
            style={{
              width: '100%',
              maxWidth: '520px',
              padding: '1.75rem',
              background: 'rgba(15, 23, 42, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: 'var(--radius-lg)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Key size={20} color="#60a5fa" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>OpenAI API & Model Settings</h2>
              </div>
              <button onClick={() => setShowKeyModal(false)} className="btn btn-ghost" style={{ padding: '0.4rem' }}>
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
              Provide your OpenAI API Key to use <strong>GPT-4o / GPT-4o-mini</strong> in StudyMitra. Your key is stored locally in your browser.
            </p>

            <form onSubmit={handleSaveApiSettings} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                  OpenAI API Key
                </label>
                <input
                  type="password"
                  placeholder="sk-proj-..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.6rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none',
                    fontFamily: 'monospace'
                  }}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  Leave blank to use the built-in precision study planner engine.
                </span>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                  Preferred GPT Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(14,22,38,0.95)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.6rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                >
                  <option value="gpt-4o-mini">GPT-4o-mini (Fast, Cost-Effective & Smart — Recommended)</option>
                  <option value="gpt-4o">GPT-4o (Flagship — Highest Accuracy & Deep Reasoning)</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="builtin">Built-in Precision Planner Engine</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                  Default Study Plan Duration
                </label>
                <select
                  value={targetDays}
                  onChange={(e) => setTargetDays(Number(e.target.value))}
                  style={{
                    width: '100%',
                    background: 'rgba(14,22,38,0.95)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.6rem 0.85rem',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                >
                  <option value={90}>90 Days (Complete Master Plan: Foundations → Trees → FAANG Mocks)</option>
                  <option value={60}>60 Days (Accelerated Comprehensive Sprint)</option>
                  <option value={30}>30 Days (Intensive Blind 75 Sprint)</option>
                  <option value={14}>14 Days (Rapid Revision Checkpoint)</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.75rem' }}>
                <button type="button" onClick={() => setShowKeyModal(false)} className="btn btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
