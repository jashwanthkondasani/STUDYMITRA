import React, { useState } from 'react';
import { Download, Cpu, Check } from 'lucide-react';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const [openaiKey, setOpenaiKey] = useState(localStorage.getItem('openai_api_key') || '');
  const [selectedModel, setSelectedModel] = useState(localStorage.getItem('openai_model') || 'gpt-4o-mini');
  const [aiSaveSuccess, setAiSaveSuccess] = useState(false);

  const handleSaveAISettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('openai_api_key', openaiKey.trim());
    localStorage.setItem('openai_model', selectedModel);
    setAiSaveSuccess(true);
    setTimeout(() => setAiSaveSuccess(false), 3000);
  };

  const handleExportData = async () => {
    try {
      setExporting(true);
      const [notes, tasks, folders, jobs] = await Promise.all([
        api.getNotes(),
        api.getTasks(),
        api.getFolders(),
        api.getJobs(),
      ]);

      const backup = {
        exported_at: new Date().toISOString(),
        folders,
        notes,
        tasks,
        jobs,
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `workspace_backup_${new Date().toISOString().substring(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Export failed: ' + String(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-container" id="settings-page">
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.25rem' }}>
        Settings
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '720px' }}>
        {/* AI Model Configuration */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Cpu size={18} color="#10b981" />
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>AI Configuration</h3>
            </div>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.2rem 0.6rem',
                borderRadius: '999px',
                background: openaiKey ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                color: openaiKey ? '#34d399' : '#60a5fa',
              }}
            >
              {openaiKey ? 'OpenAI Connected' : 'Built-in Planner'}
            </span>
          </div>

          <form onSubmit={handleSaveAISettings} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="settings-ai-grid">
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                  OpenAI API Key
                </label>
                <input
                  type="password"
                  className="clean-input"
                  placeholder="sk-..."
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.25rem' }}>
                  Model
                </label>
                <select
                  className="clean-input"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  <option value="gpt-4o-mini">GPT-4o-mini</option>
                  <option value="gpt-4o">GPT-4o</option>
                  <option value="gpt-4-turbo">GPT-4 Turbo</option>
                  <option value="builtin">Built-in Engine</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', alignItems: 'center' }}>
              {aiSaveSuccess && (
                <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 600 }}>
                  Saved
                </span>
              )}
              <button type="submit" className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}>
                Save
              </button>
            </div>
          </form>
        </div>

        {/* Data Export */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Export Data</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Download a JSON backup of jobs, tasks, notes, and folders.
            </p>
          </div>

          <button
            id="settings-export-btn"
            className="btn btn-secondary"
            onClick={handleExportData}
            disabled={exporting}
          >
            {exportSuccess ? <Check size={16} /> : <Download size={16} />}
            <span>{exportSuccess ? 'Exported' : 'Export JSON'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
