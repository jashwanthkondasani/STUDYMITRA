import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder as FolderIcon, 
  FolderPlus, 
  Plus, 
  Search, 
  Pin, 
  Star, 
  Trash2, 
  RotateCcw, 
  Download, 
  Eye, 
  Edit3, 
  Columns, 
  Tag as TagIcon,
  CheckCircle,
  Clock,
  Code,
  Heading1,
  Heading2,
  Bold,
  Italic,
  List,
  CheckSquare
} from 'lucide-react';
import { Note, Folder } from '../types';
import { api } from '../services/api';

interface NotesPageProps {
  initialNoteId?: string | null;
  onOpenFolderModal: () => void;
  folders: Folder[];
  onFoldersChanged: () => void;
}

export const NotesPage: React.FC<NotesPageProps> = ({
  initialNoteId,
  onOpenFolderModal,
  folders,
  onFoldersChanged,
}) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [showTrash, setShowTrash] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showPinnedOnly, setShowPinnedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allTags, setAllTags] = useState<string[]>([]);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [editorMode, setEditorMode] = useState<'split' | 'edit' | 'preview'>('edit');
  const [newTagInput, setNewTagInput] = useState('');
  const [mobilePanel, setMobilePanel] = useState<'folders' | 'list' | 'editor'>('list');

  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load tags
  const loadTags = async () => {
    try {
      const tags = await api.getAllTags();
      setAllTags(tags);
    } catch (err) {
      console.error(err);
    }
  };

  // Load notes list with current filters
  const loadNotes = async (selectFirst: boolean = false, targetId?: string) => {
    try {
      const fetched = await api.getNotes({
        q: searchQuery || undefined,
        folder_id: activeFolderId || undefined,
        tag: activeTag || undefined,
        is_favorite: showFavoritesOnly ? true : undefined,
        is_pinned: showPinnedOnly ? true : undefined,
        is_deleted: showTrash,
      });
      setNotes(fetched);

      if (targetId) {
        const found = fetched.find((n) => n.id === targetId);
        if (found) {
          setSelectedNote(found);
          return;
        }
      }

      if (selectFirst && fetched.length > 0) {
        setSelectedNote(fetched[0]);
      } else if (fetched.length === 0) {
        setSelectedNote(null);
      } else if (selectedNote) {
        // Refresh selected note from fetched list
        const updated = fetched.find((n) => n.id === selectedNote.id);
        if (updated) setSelectedNote(updated);
      }
    } catch (err) {
      console.error('Failed to load notes:', err);
    }
  };

  useEffect(() => {
    loadTags();
  }, []);

  useEffect(() => {
    loadNotes(true, initialNoteId || undefined);
  }, [activeFolderId, activeTag, showTrash, showFavoritesOnly, showPinnedOnly, searchQuery, initialNoteId]);

  // Create new note
  const handleCreateNote = async () => {
    try {
      const created = await api.createNote({
        title: 'Untitled Note',
        content: '',
        folder_id: activeFolderId || (folders.length > 0 ? folders[0].id : null),
        tags: activeTag ? [activeTag] : [],
      });
      setShowTrash(false);
      await loadNotes(false, created.id);
      setSelectedNote(created);
      loadTags();
    } catch (err) {
      console.error('Failed to create note:', err);
    }
  };

  // Handle note content/title changes with debounce autosave
  const handleNoteChange = (fields: Partial<Note>) => {
    if (!selectedNote) return;

    const updated = { ...selectedNote, ...fields };
    setSelectedNote(updated);
    setSaveStatus('saving');

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(async () => {
      try {
        const res = await api.updateNote(updated.id, fields);
        setSaveStatus('saved');
        // Update item in notes list
        setNotes((prev) => prev.map((n) => (n.id === res.id ? res : n)));
      } catch (err) {
        console.error('Autosave error:', err);
        setSaveStatus('error');
      }
    }, 600);
  };

  // Delete note (soft or purge)
  const handleDeleteNote = async (noteId: string) => {
    try {
      if (showTrash) {
        if (!confirm('Permanently delete this note? This action cannot be undone.')) return;
        await api.deleteNote(noteId, true);
      } else {
        await api.deleteNote(noteId, false);
      }
      await loadNotes(true);
      loadTags();
      onFoldersChanged();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  // Restore note
  const handleRestoreNote = async (noteId: string) => {
    try {
      await api.restoreNote(noteId);
      await loadNotes(true);
      loadTags();
      onFoldersChanged();
    } catch (err) {
      console.error('Restore error:', err);
    }
  };

  // Export note to markdown
  const handleExportMarkdown = () => {
    if (!selectedNote) return;
    const blob = new Blob([selectedNote.content || ''], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedNote.title.replace(/[^a-z0-9_-]/gi, '_') || 'note'}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Tags management
  const handleAddTag = () => {
    if (!newTagInput.trim() || !selectedNote) return;
    const cleanTag = newTagInput.trim().toLowerCase();
    if (!selectedNote.tags.includes(cleanTag)) {
      const updatedTags = [...selectedNote.tags, cleanTag];
      handleNoteChange({ tags: updatedTags });
    }
    setNewTagInput('');
    loadTags();
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!selectedNote) return;
    const updatedTags = selectedNote.tags.filter((t) => t !== tagToRemove);
    handleNoteChange({ tags: updatedTags });
  };

  // Toolbar markdown injector
  const insertMarkdown = (syntax: string, placeholder = 'text') => {
    if (!selectedNote) return;
    const textarea = document.getElementById('note-markdown-textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = selectedNote.content;
    const selection = text.substring(start, end) || placeholder;

    let insertion = '';
    if (syntax === 'h1') insertion = `\n# ${selection}\n`;
    else if (syntax === 'h2') insertion = `\n## ${selection}\n`;
    else if (syntax === 'bold') insertion = `**${selection}**`;
    else if (syntax === 'italic') insertion = `*${selection}*`;
    else if (syntax === 'code') insertion = `\n\`\`\`python\n${selection}\n\`\`\`\n`;
    else if (syntax === 'list') insertion = `\n- ${selection}`;
    else if (syntax === 'check') insertion = `\n- [ ] ${selection}`;

    const newContent = text.substring(0, start) + insertion + text.substring(end);
    handleNoteChange({ content: newContent });
  };

  return (
    <div 
      id="notes-page"
      className="notes-shell"
      style={{
        display: 'flex',
        height: 'calc(100dvh - 64px)',
        overflow: 'hidden',
        background: 'transparent',
      }}
    >
      {/* Mobile Panel Switcher */}
      <div className="mobile-notes-bar">
        <button
          className={`btn ${mobilePanel === 'folders' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, fontSize: '0.78rem', padding: '0.35rem 0.5rem' }}
          onClick={() => setMobilePanel('folders')}
        >
          Folders
        </button>
        <button
          className={`btn ${mobilePanel === 'list' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, fontSize: '0.78rem', padding: '0.35rem 0.5rem' }}
          onClick={() => setMobilePanel('list')}
        >
          Notes ({notes.length})
        </button>
        <button
          className={`btn ${mobilePanel === 'editor' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ flex: 1, fontSize: '0.78rem', padding: '0.35rem 0.5rem' }}
          onClick={() => setMobilePanel('editor')}
        >
          Editor
        </button>
      </div>

      {/* Column 1: Folders, Filters & Tags */}
      <div
        className={mobilePanel === 'folders' ? 'notes-col-full-mobile' : 'notes-col-hidden-mobile'}
        style={{
          width: '240px',
          flexShrink: 0,
          borderRight: '1px solid var(--border-subtle)',
          background: 'rgba(10, 16, 30, 0.72)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          padding: '1.25rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          overflowY: 'auto',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Folders
            </span>
            <button
              id="notes-new-folder-btn"
              className="btn btn-ghost"
              style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
              onClick={onOpenFolderModal}
              title="Create Folder"
            >
              <FolderPlus size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <button
              className={`nav-item ${activeFolderId === null && !showTrash && !showFavoritesOnly && !showPinnedOnly ? 'active' : ''}`}
              style={{ padding: '0.5rem 0.65rem', fontSize: '0.84rem' }}
              onClick={() => {
                setActiveFolderId(null);
                setShowTrash(false);
                setShowFavoritesOnly(false);
                setShowPinnedOnly(false);
              }}
            >
              <FolderIcon size={15} color="var(--primary)" />
              <span>All Notes</span>
              <span className="nav-badge">{notes.length}</span>
            </button>

            {folders.map((f) => (
              <button
                key={f.id}
                className={`nav-item ${activeFolderId === f.id ? 'active' : ''}`}
                style={{ padding: '0.5rem 0.65rem', fontSize: '0.84rem' }}
                onClick={() => {
                  setActiveFolderId(f.id);
                  setShowTrash(false);
                  setShowFavoritesOnly(false);
                  setShowPinnedOnly(false);
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: f.color || 'var(--primary)',
                  }}
                />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {f.name}
                </span>
                {f.notes_count !== undefined && f.notes_count > 0 && (
                  <span className="nav-badge">{f.notes_count}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Filters */}
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Quick Views
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.5rem' }}>
            <button
              className={`nav-item ${showPinnedOnly ? 'active' : ''}`}
              style={{ padding: '0.5rem 0.65rem', fontSize: '0.84rem' }}
              onClick={() => {
                setShowPinnedOnly(!showPinnedOnly);
                setShowTrash(false);
              }}
            >
              <Pin size={14} color="#f59e0b" />
              <span>Pinned Notes</span>
            </button>

            <button
              className={`nav-item ${showFavoritesOnly ? 'active' : ''}`}
              style={{ padding: '0.5rem 0.65rem', fontSize: '0.84rem' }}
              onClick={() => {
                setShowFavoritesOnly(!showFavoritesOnly);
                setShowTrash(false);
              }}
            >
              <Star size={14} color="#ec4899" />
              <span>Favorites</span>
            </button>

            <button
              id="notes-trash-toggle-btn"
              className={`nav-item ${showTrash ? 'active' : ''}`}
              style={{ padding: '0.5rem 0.65rem', fontSize: '0.84rem', color: showTrash ? 'var(--rose)' : undefined }}
              onClick={() => {
                setShowTrash(!showTrash);
                setActiveFolderId(null);
                setShowFavoritesOnly(false);
                setShowPinnedOnly(false);
              }}
            >
              <Trash2 size={14} color={showTrash ? 'var(--rose)' : 'var(--text-muted)'} />
              <span>Trash Bin</span>
            </button>
          </div>
        </div>

        {/* Tags Cloud */}
        {allTags.length > 0 && (
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Tags
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.72rem',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '9999px',
                    background: activeTag === tag ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                    color: activeTag === tag ? '#fff' : 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                  }}
                >
                  <TagIcon size={10} />
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Column 2: Note List & Search */}
      <div
        className={mobilePanel === 'list' ? 'notes-col-full-mobile' : 'notes-col-hidden-mobile'}
        style={{
          width: '320px',
          flexShrink: 0,
          borderRight: '1px solid var(--border-subtle)',
          background: 'rgba(13, 20, 36, 0.72)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <button
              id="notes-create-note-btn"
              className="btn btn-primary"
              style={{ width: '100%', fontSize: '0.84rem' }}
              onClick={handleCreateNote}
              disabled={showTrash}
            >
              <Plus size={15} />
              <span>New Note</span>
            </button>
          </div>

          <div className="header-search" style={{ width: '100%', padding: '0.4rem 0.75rem' }}>
            <Search size={14} />
            <input
              id="notes-search-input"
              type="text"
              placeholder="Filter notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ fontSize: '0.82rem' }}
            />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem' }}>
          {notes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.88rem' }}>No notes found</p>
              {!showTrash && (
                <button
                  className="btn btn-secondary"
                  style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}
                  onClick={handleCreateNote}
                >
                  Create note
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {notes.map((note) => {
                const isSelected = selectedNote?.id === note.id;
                return (
                  <div
                    key={note.id}
                    id={`note-item-${note.id}`}
                    onClick={() => {
                      setSelectedNote(note);
                      setMobilePanel('editor');
                    }}
                    style={{
                      padding: '0.85rem',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {note.title || 'Untitled Note'}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        {note.is_pinned && <Pin size={12} color="#f59e0b" fill="#f59e0b" />}
                        {note.is_favorite && <Star size={12} color="#ec4899" fill="#ec4899" />}
                      </div>
                    </div>

                    <div style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      lineHeight: '1.4',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      marginBottom: '0.4rem',
                    }}>
                      {note.content ? note.content.replace(/[#*`_-]/g, '').substring(0, 100) : 'No content'}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      <span>{new Date(note.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      {note.folder && (
                        <span style={{
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                          background: 'rgba(255, 255, 255, 0.05)',
                          color: note.folder.color || 'var(--text-secondary)',
                        }}>
                          {note.folder.name}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Column 3: Rich Markdown Editor & Preview */}
      <div
        className={mobilePanel === 'editor' ? 'notes-col-full-mobile' : 'notes-col-hidden-mobile'}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          background: 'rgba(10, 16, 30, 0.65)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          overflow: 'hidden',
        }}
      >
        {selectedNote ? (
          <>
            {/* Note Editor Header */}
            <div
              style={{
                padding: '0.85rem 1.5rem',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
                background: 'rgba(18, 24, 38, 0.85)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <select
                  className="form-select"
                  style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}
                  value={selectedNote.folder_id || ''}
                  onChange={(e) => handleNoteChange({ folder_id: e.target.value || null })}
                  disabled={showTrash}
                >
                  <option value="">No Folder</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '0.35rem', color: selectedNote.is_pinned ? '#f59e0b' : 'var(--text-muted)' }}
                    onClick={() => handleNoteChange({ is_pinned: !selectedNote.is_pinned })}
                    title="Pin Note"
                  >
                    <Pin size={16} fill={selectedNote.is_pinned ? '#f59e0b' : 'none'} />
                  </button>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '0.35rem', color: selectedNote.is_favorite ? '#ec4899' : 'var(--text-muted)' }}
                    onClick={() => handleNoteChange({ is_favorite: !selectedNote.is_favorite })}
                    title="Favorite Note"
                  >
                    <Star size={16} fill={selectedNote.is_favorite ? '#ec4899' : 'none'} />
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {saveStatus === 'saving' && <span>Autosaving...</span>}
                  {saveStatus === 'saved' && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--emerald)' }}>
                      <CheckCircle size={12} /> Saved
                    </span>
                  )}
                  {saveStatus === 'error' && <span style={{ color: 'var(--rose)' }}>Autosave failed</span>}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {/* View toggles */}
                <div style={{ display: 'flex', background: 'var(--bg-surface-elevated)', borderRadius: 'var(--radius-sm)', padding: '2px' }}>
                  <button
                    className={`btn btn-ghost ${editorMode === 'edit' ? 'active' : ''}`}
                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                    onClick={() => setEditorMode('edit')}
                    title="Edit Markdown"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    className={`btn btn-ghost ${editorMode === 'split' ? 'active' : ''}`}
                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                    onClick={() => setEditorMode('split')}
                    title="Split View"
                  >
                    <Columns size={14} />
                  </button>
                  <button
                    className={`btn btn-ghost ${editorMode === 'preview' ? 'active' : ''}`}
                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.78rem' }}
                    onClick={() => setEditorMode('preview')}
                    title="Preview Markdown"
                  >
                    <Eye size={14} />
                  </button>
                </div>

                <button
                  id="note-export-btn"
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                  onClick={handleExportMarkdown}
                  title="Export Markdown (.md)"
                >
                  <Download size={14} />
                  <span>Export</span>
                </button>

                {showTrash ? (
                  <>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                      onClick={() => handleRestoreNote(selectedNote.id)}
                    >
                      <RotateCcw size={14} />
                      <span>Restore</span>
                    </button>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                      onClick={() => handleDeleteNote(selectedNote.id)}
                    >
                      <Trash2 size={14} />
                      <span>Purge</span>
                    </button>
                  </>
                ) : (
                  <button
                    id="note-delete-btn"
                    className="btn btn-ghost"
                    style={{ padding: '0.35rem 0.5rem', color: 'var(--rose)' }}
                    onClick={() => handleDeleteNote(selectedNote.id)}
                    title="Move to Trash"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* Note Title Input */}
            <div style={{ padding: '1.25rem 1.75rem 0.5rem 1.75rem' }}>
              <input
                id="note-title-input"
                type="text"
                placeholder="Note Title..."
                value={selectedNote.title}
                onChange={(e) => handleNoteChange({ title: e.target.value })}
                readOnly={showTrash}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '1.6rem',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  letterSpacing: '-0.02em',
                }}
              />

              {/* Tags Editor Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                {selectedNote.tags.map((t) => (
                  <span
                    key={t}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: 'var(--bg-surface-elevated)',
                      color: 'var(--text-secondary)',
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    #{t}
                    {!showTrash && (
                      <button
                        onClick={() => handleRemoveTag(t)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}

                {!showTrash && (
                  <input
                    type="text"
                    placeholder="+ Add tag..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                      width: '80px',
                    }}
                  />
                )}
              </div>
            </div>

            {/* Markdown Formatting Toolbar */}
            {editorMode !== 'preview' && !showTrash && (
              <div
                style={{
                  padding: '0.4rem 1.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface-elevated)',
                }}
              >
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('h1')} title="Heading 1">
                  <Heading1 size={14} />
                </button>
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('h2')} title="Heading 2">
                  <Heading2 size={14} />
                </button>
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('bold')} title="Bold">
                  <Bold size={14} />
                </button>
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('italic')} title="Italic">
                  <Italic size={14} />
                </button>
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('code')} title="Code Block">
                  <Code size={14} />
                </button>
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('list')} title="Bullet List">
                  <List size={14} />
                </button>
                <button className="btn btn-ghost" style={{ padding: '0.3rem' }} onClick={() => insertMarkdown('check')} title="Checklist">
                  <CheckSquare size={14} />
                </button>
              </div>
            )}

            {/* Editor & Preview Panes */}
            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
              {(editorMode === 'edit' || editorMode === 'split') && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <textarea
                    id="note-markdown-textarea"
                    value={selectedNote.content}
                    onChange={(e) => handleNoteChange({ content: e.target.value })}
                    readOnly={showTrash}
                    placeholder="Write your study notes, code snippets, or thoughts using Markdown..."
                    style={{
                      flex: 1,
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      padding: '1.25rem 1.75rem',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.9rem',
                      lineHeight: '1.65',
                      color: 'var(--text-main)',
                      resize: 'none',
                    }}
                  />
                </div>
              )}

              {(editorMode === 'preview' || editorMode === 'split') && (
                <div
                  style={{
                    flex: 1,
                    height: '100%',
                    overflowY: 'auto',
                    padding: '1.25rem 1.75rem',
                    borderLeft: editorMode === 'split' ? '1px solid var(--border-subtle)' : 'none',
                    background: editorMode === 'split' ? 'var(--bg-surface-elevated)' : 'transparent',
                  }}
                >
                  <div 
                    id="note-preview-content"
                    style={{ 
                      lineHeight: '1.7', 
                      fontSize: '0.92rem',
                      color: 'var(--text-main)',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {selectedNote.content || 'Nothing to preview'}
                  </div>
                </div>
              )}
            </div>

            {/* Editor Status Footer */}
            <div
              style={{
                padding: '0.4rem 1.5rem',
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-elevated)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
              }}
            >
              <div>
                Words: {selectedNote.content ? selectedNote.content.trim().split(/\s+/).filter(Boolean).length : 0} • Characters: {selectedNote.content ? selectedNote.content.length : 0}
              </div>
              <div>
                Updated: {new Date(selectedNote.updated_at).toLocaleString()}
              </div>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            <FolderIcon size={48} color="var(--text-dim)" style={{ marginBottom: '1rem' }} />
            <p style={{ fontWeight: 600, fontSize: '1rem' }}>No note selected</p>
            <p style={{ fontSize: '0.84rem', marginTop: '0.25rem' }}>Select a note from the list or create a new one</p>
            <button
              className="btn btn-primary"
              style={{ marginTop: '1rem' }}
              onClick={handleCreateNote}
            >
              <Plus size={16} />
              <span>Create Note</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
