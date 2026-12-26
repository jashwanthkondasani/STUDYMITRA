import React, { useState, useEffect } from 'react';
import { ActiveView, DashboardStats, Note, Task, Folder } from './types';
import { api } from './services/api';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { TaskModal } from './components/TaskModal';
import { FolderModal } from './components/FolderModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { Dashboard } from './pages/Dashboard';
import { JobHuntPage } from './pages/JobHuntPage';
import { NotesPage } from './pages/NotesPage';
import { TasksPage } from './pages/TasksPage';
import { CalendarPage } from './pages/CalendarPage';
import { ConceptsPage } from './pages/ConceptsPage';
import { DSAPage } from './pages/DSAPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [aiPromptToTrigger, setAiPromptToTrigger] = useState<string>('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const loadWorkspaceData = async () => {
    try {
      const [statsData, foldersData, tasksData, notesData] = await Promise.all([
        api.getDashboardStats(),
        api.getFolders(),
        api.getTasks(),
        api.getNotes(),
      ]);
      setStats(statsData);
      setFolders(foldersData);
      setTasks(tasksData);
      setNotes(notesData);
    } catch (err) {
      console.error('Failed to load workspace data:', err);
    }
  };

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search-input')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleTask = async (taskId: string) => {
    try {
      await api.toggleTask(taskId);
      await loadWorkspaceData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveTask = async (taskData: any) => {
    if (editingTask) {
      await api.updateTask(editingTask.id, taskData);
    } else {
      await api.createTask(taskData);
    }
    setEditingTask(null);
    await loadWorkspaceData();
  };

  const handleCreateFolder = async (folderData: { name: string; color: string }) => {
    await api.createFolder(folderData);
    await loadWorkspaceData();
  };

  const handleOpenNoteFromAnywhere = (noteId: string) => {
    setSelectedNoteId(noteId);
    setActiveView('notes');
  };

  const handleCreateNoteFromDSA = async (title: string, content: string, tags: string[]) => {
    const created = await api.createNote({ title, content, tags });
    setSelectedNoteId(created.id);
    await loadWorkspaceData();
    setActiveView('notes');
  };

  const handleSaveConceptToNotes = async (title: string, content: string, tags: string[]) => {
    await api.createNote({ title, content, tags });
    await loadWorkspaceData();
  };

  const handleScheduleRevisionFromDSA = async (problemId: string) => {
    await api.autoScheduleRevision(problemId);
    await loadWorkspaceData();
  };

  const handleAddTaskFromAi = async (title: string, category: string) => {
    await api.createTask({
      title,
      category,
      priority: 'high',
      status: 'todo',
    });
    await loadWorkspaceData();
  };

  return (
    <div className="app-container">
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        notesCount={notes.filter((n) => !n.is_deleted).length}
        tasksCount={tasks.filter((t) => t.status !== 'completed').length}
        jobsCount={stats?.jobs_overview?.total ?? 0}
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        onOpenNewTaskModal={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
      />

      <main className="app-main">
        <Header
          searchQuery={globalSearch}
          setSearchQuery={(q) => {
            setGlobalSearch(q);
            if (q && activeView !== 'notes' && activeView !== 'tasks' && activeView !== 'jobs') {
              setActiveView('notes');
            }
          }}
          onOpenMobileMenu={() => setIsMobileNavOpen(true)}
          onOpenNewTaskModal={() => {
            setEditingTask(null);
            setIsTaskModalOpen(true);
          }}
          onOpenAiDrawer={() => setIsAiDrawerOpen(true)}
        />

        {activeView === 'dashboard' && (
          <Dashboard
            stats={stats}
            onToggleTask={handleToggleTask}
            onSelectNote={handleOpenNoteFromAnywhere}
            setActiveView={setActiveView}
            onOpenNewTaskModal={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeView === 'jobs' && (
          <JobHuntPage onJobsChanged={loadWorkspaceData} />
        )}

        {activeView === 'notes' && (
          <NotesPage
            initialNoteId={selectedNoteId}
            onOpenFolderModal={() => setIsFolderModalOpen(true)}
            folders={folders}
            onFoldersChanged={loadWorkspaceData}
          />
        )}

        {activeView === 'tasks' && (
          <TasksPage
            onOpenCreateTaskModal={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
            onEditTask={(task) => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeView === 'calendar' && (
          <CalendarPage
            onNavigateToNote={handleOpenNoteFromAnywhere}
            onNavigateToDSA={() => setActiveView('dsa')}
          />
        )}

        {activeView === 'concepts' && (
          <ConceptsPage onSaveToNotes={handleSaveConceptToNotes} />
        )}

        {activeView === 'dsa' && (
          <DSAPage
            onCreateNoteFromDSA={handleCreateNoteFromDSA}
            onOpenCalendarRevision={handleScheduleRevisionFromDSA}
          />
        )}

        {activeView === 'focus' && <FocusTimerPage />}

        {activeView === 'ai' && (
          <AiAssistantPage
            notes={notes}
            tasks={tasks}
            onAddTask={handleAddTaskFromAi}
          />
        )}

        {activeView === 'settings' && <SettingsPage />}

        <footer className="app-credit-footer">
          Made with <span className="credit-heart" aria-label="love">❤️</span> by{' '}
          <span className="credit-name">Jashwanth</span> • 2026
        </footer>
      </main>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />

      <FolderModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        onSave={handleCreateFolder}
      />

      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => {
          setIsAiDrawerOpen(false);
          setAiPromptToTrigger('');
        }}
        initialPrompt={aiPromptToTrigger}
        notes={notes}
        tasks={tasks}
        onAddTaskFromAi={handleAddTaskFromAi}
      />
    </div>
  );
}

export default App;
