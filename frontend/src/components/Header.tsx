import React, { useState } from 'react';
import { Search, Sparkles, Plus, Moon, Sun, Menu } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenNewTaskModal: () => void;
  onOpenAiDrawer: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenNewTaskModal,
  onOpenAiDrawer,
  onOpenMobileMenu,
}) => {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    if (next) {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  };

  return (
    <header className="app-header" id="app-header">
      <button
        id="mobile-menu-btn"
        className="btn btn-ghost mobile-menu-btn"
        style={{ padding: '0.45rem', flexShrink: 0 }}
        onClick={onOpenMobileMenu}
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="brand-title mobile-brand-title" aria-label="StudyMitra">
        <span className="brand-study">Study</span>
        <span className="brand-mitra">Mitra</span>
      </div>

      <div className="header-search">
        <Search size={16} />
        <input
          id="global-search-input"
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <span className="header-search-badge">Ctrl K</span>
      </div>

      <div className="header-actions">
        <button
          id="header-theme-btn"
          className="btn btn-ghost"
          style={{ padding: '0.45rem', borderRadius: '50%' }}
          onClick={toggleTheme}
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          id="header-ai-btn"
          className="btn btn-secondary"
          style={{
            gap: '0.35rem',
            padding: '0.48rem 0.75rem',
            background: 'rgba(168, 85, 247, 0.12)',
            border: '1px solid rgba(168, 85, 247, 0.35)',
            color: '#c084fc',
          }}
          onClick={onOpenAiDrawer}
        >
          <Sparkles size={15} />
          <span className="header-btn-label">Ask AI</span>
        </button>

        <button
          id="header-add-task-btn"
          className="btn btn-primary"
          style={{ padding: '0.48rem 0.8rem' }}
          onClick={onOpenNewTaskModal}
        >
          <Plus size={16} />
          <span className="header-btn-label">New Task</span>
        </button>
      </div>
    </header>
  );
};
