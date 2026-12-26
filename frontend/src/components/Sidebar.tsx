import React from 'react';
import {
  Home,
  Briefcase,
  FileText,
  CheckSquare,
  Calendar,
  BookOpen,
  Code2,
  Timer,
  Bot,
  Settings,
  Plus,
  GraduationCap,
  X,
} from 'lucide-react';
import { ActiveView } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  notesCount: number;
  tasksCount: number;
  jobsCount: number;
  onOpenNewTaskModal: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  notesCount,
  tasksCount,
  jobsCount,
  onOpenNewTaskModal,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const navItems: Array<{
    id: ActiveView;
    label: string;
    icon: React.ComponentType<{ size?: number; color?: string }>;
    badge?: number;
    isAi?: boolean;
  }> = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'jobs', label: 'Job Hunt', icon: Briefcase, badge: jobsCount },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare, badge: tasksCount },
    { id: 'notes', label: 'Notes', icon: FileText, badge: notesCount },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'concepts', label: 'Concepts', icon: BookOpen },
    { id: 'dsa', label: 'DSA', icon: Code2 },
    { id: 'focus', label: 'Focus Timer', icon: Timer },
    { id: 'ai', label: 'AI Assistant', icon: Bot, isAi: true },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (id: ActiveView) => {
    setActiveView(id);
    onCloseMobile?.();
  };

  return (
    <>
      {isMobileOpen && (
        <div className="mobile-sidebar-backdrop" onClick={onCloseMobile} />
      )}
      <aside className={`app-sidebar ${isMobileOpen ? 'mobile-open' : ''}`} id="app-sidebar">
        {/* Brand */}
        <div className="brand-section" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="brand-icon-box">
              <GraduationCap size={20} strokeWidth={2.2} />
            </div>
            <div>
              <div className="brand-title">
                <span className="brand-study">Study</span>
                <span className="brand-mitra">Mitra</span>
              </div>
              <div className="brand-subtitle">Workspace</div>
            </div>
          </div>
          <button
            className="btn btn-ghost mobile-sidebar-close"
            style={{ padding: '0.3rem' }}
            onClick={onCloseMobile}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="nav-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                id={`nav-link-${item.id}`}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Icon
                  size={18}
                  color={isActive ? '#60a5fa' : item.isAi ? '#c084fc' : undefined}
                />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Quick Action */}
        <div className="sidebar-footer">
          <button
            id="sidebar-quick-task-btn"
            className="btn btn-primary"
            style={{ width: '100%', fontSize: '0.84rem' }}
            onClick={() => {
              onCloseMobile?.();
              onOpenNewTaskModal();
            }}
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </aside>
    </>
  );
};
