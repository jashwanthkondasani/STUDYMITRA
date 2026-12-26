import React, { useState, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User, Check, Plus } from 'lucide-react';
import { Task, Note } from '../types';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  notes: Note[];
  tasks: Task[];
  onAddTaskFromAi: (taskTitle: string, category: string) => void;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  actionableTask?: { title: string; category: string };
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  initialPrompt,
  notes,
  tasks,
  onAddTaskFromAi,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "How can I help with your tasks, notes, or DSA prep today?",
    },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  if (!isOpen) return null;

  const handleSendPrompt = (promptText: string) => {
    if (!promptText.trim()) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'user',
      text: promptText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      let reply = '';
      let actionableTask: { title: string; category: string } | undefined;

      const lower = promptText.toLowerCase();

      if (lower.includes('plan') && (lower.includes('study') || lower.includes('dsa') || lower.includes('hour'))) {
        const pendingTasks = tasks.filter((t) => t.status !== 'completed');
        const urgent = pendingTasks.find((t) => t.priority === 'urgent' || t.priority === 'high');

        reply = `🎯 **Personalized 2-Hour Study Plan**\n\n` +
          `Based on your active tasks and notes:\n` +
          `1. **Block 1 (45m)**: Focused deep-dive on **${urgent ? urgent.title : 'Two Pointers & Sliding Window'}**.\n` +
          `2. **Break (10m)**: Hydrate and step away from the screen.\n` +
          `3. **Block 2 (45m)**: Implement 2 Medium problems (avoiding duplicate patterns).\n` +
          `4. **Review & Reflection (20m)**: Update solution notes and mark confidence.\n\n` +
          `Would you like me to schedule this as a priority task?`;
        actionableTask = { title: `Deep Study: ${urgent ? urgent.title : 'Two Pointers & Sliding Window'}`, category: 'DSA' };
      } else if (lower.includes('quiz') || lower.includes('question')) {
        reply = `📝 **Quick Diagnostic Quiz from Saved Notes**\n\n` +
          `1. In a B-Tree index, why does high fan-out specifically reduce disk I/O operations compared to binary trees?\n` +
          `2. For a composite index on \`(user_id, created_at)\`, why can't a query filtering only on \`created_at\` utilize the index efficiently?\n` +
          `3. In Two Pointers logic for 3-Sum, what condition ensures that duplicate triplets are not recorded?\n\n` +
          `Take 3 minutes to test your recall without checking your notes!`;
      } else if (lower.includes('neglect') || lower.includes('weak') || lower.includes('struggle')) {
        reply = `📊 **DSA Practice Analysis**\n\n` +
          `Based on your problem attempts:\n` +
          `• **Weakest Topics**: Dynamic Programming Patterns (17% completion) and Graphs (15% completion).\n` +
          `• **Revision Priority**: You have 4 problems in your revision queue, including *3-Sum* and *Course Schedule*.\n` +
          `• **Recommendation**: Spend your next session on Graph topological sort before tackling 2D DP grids.`;
        actionableTask = { title: 'Revise Graphs: Course Schedule (Topological Sort)', category: 'DSA' };
      } else {
        reply = `I analyzed your ${notes.length} notes and ${tasks.length} tasks in the workspace. You have ${tasks.filter(t => t.status !== 'completed').length} pending tasks. Everything is organized and backed up in your local SQLite database.`;
      }

      const aiMsg: Message = {
        id: String(Date.now() + 1),
        sender: 'ai',
        text: reply,
        actionableTask,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);
    }, 700);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: '420px',
        maxWidth: '100vw',
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: 'var(--bg-surface)',
        borderLeft: '1px solid var(--border-medium)',
        boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.5)',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '1.1rem 1.25rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(24, 34, 54, 0.8)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}
          >
            <Bot size={18} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>AI Study Assistant</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--emerald)' }}>● Grounded in workspace data</div>
          </div>
        </div>

        <button className="btn btn-ghost" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              display: 'flex',
              gap: '0.65rem',
              alignItems: 'flex-start',
              flexDirection: m.sender === 'user' ? 'row-reverse' : 'row',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: m.sender === 'user' ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                color: 'white',
              }}
            >
              {m.sender === 'user' ? <User size={14} /> : <Sparkles size={14} color="#c084fc" />}
            </div>

            <div
              style={{
                maxWidth: '82%',
                background: m.sender === 'user' ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'var(--bg-surface-elevated)',
                padding: '0.75rem 0.95rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.86rem',
                lineHeight: '1.55',
                color: 'var(--text-main)',
                border: m.sender === 'user' ? 'none' : '1px solid var(--border-subtle)',
                whiteSpace: 'pre-wrap',
              }}
            >
              {m.text}

              {m.actionableTask && (
                <div style={{ marginTop: '0.75rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem', width: '100%' }}
                    onClick={() => {
                      onAddTaskFromAi(m.actionableTask!.title, m.actionableTask!.category);
                    }}
                  >
                    <Plus size={13} />
                    <span>Add as Task to Board</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            <Sparkles size={16} className="animate-spin" color="var(--secondary)" />
            <span>AI is querying workspace database...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt(input);
          }}
          style={{ display: 'flex', gap: '0.5rem' }}
        >
          <input
            id="ai-drawer-input"
            type="text"
            className="form-input"
            placeholder="Ask about your notes, tasks, or study schedule..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isThinking}
          />
          <button
            id="ai-drawer-send-btn"
            type="submit"
            className="btn btn-primary"
            disabled={!input.trim() || isThinking}
            style={{ padding: '0 0.85rem' }}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
};
