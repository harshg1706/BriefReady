import { useState } from 'react';
import { Download, Trash2, Sun, Moon, RefreshCw, Cloud, HardDrive } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useTheme } from '../context/ThemeContext';
import { useBriefs } from '../context/BriefContext';
import { storageAdapter } from '../services/storageAdapter';
import './SettingsPage.css';

export function SettingsPage() {
  const { isDark, toggleTheme } = useTheme();
  const {
    deviceId,
    storageMode,
    storageStatus,
    refreshBriefs,
    settings,
    updateSettings,
    clearAllData,
    briefs,
  } = useBriefs();
  const [displayName, setDisplayName] = useState(settings.displayName || '');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [checkingSync, setCheckingSync] = useState(false);

  const handleSaveName = (e) => {
    e.preventDefault();
    updateSettings({ displayName: displayName.trim() });
    toast.success('Display name saved locally');
  };

  const handleCheckSync = async () => {
    setCheckingSync(true);
    const res = await refreshBriefs();
    setCheckingSync(false);
    toast.success(
      res.mode === 'cloud'
        ? 'Connected to cloud database (MongoDB)'
        : 'Using local device storage (cloud DB unavailable)'
    );
  };

  const handleExportJson = () => {
    const payload = storageAdapter.exportAllData(deviceId);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `briefready-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported all briefs as JSON');
  };

  const handleConfirmClearAll = async () => {
    await clearAllData();
    setDisplayName('');
    setConfirmClearOpen(false);
    toast.success('All briefs and local preferences cleared');
  };

  return (
    <div className="settings-page animate-in">
      <div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Settings</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
          No login required. Preferences and briefs are tied to this browser&apos;s anonymous device ID.
        </p>
      </div>

      <form className="card settings-card" onSubmit={handleSaveName}>
        <h2 className="settings-card__title">Profile (Optional)</h2>
        <div className="settings-field">
          <label htmlFor="settings-display-name" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
            Display name
          </label>
          <input
            id="settings-display-name"
            type="text"
            className="settings-input"
            placeholder="e.g. Alex"
            maxLength={40}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="btn btn-primary btn-sm">
            Save Name
          </button>
        </div>
      </form>

      <section className="card settings-card">
        <h2 className="settings-card__title">Appearance</h2>
        <div className="settings-row">
          <div>
            <div style={{ fontWeight: 600 }}>Theme</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Currently using {isDark ? 'Dark Mode' : 'Light Mode'}
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span>Switch to {isDark ? 'Light' : 'Dark'} Mode</span>
          </button>
        </div>
      </section>

      <section className="card settings-card">
        <h2 className="settings-card__title">Storage &amp; Anonymous Device Data</h2>
        <div className="settings-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {storageMode === 'cloud' ? (
              <Cloud size={18} color="var(--status-confirmed-text)" />
            ) : (
              <HardDrive size={18} color="var(--gold-700)" />
            )}
            <div>
              <div style={{ fontWeight: 600 }}>{storageStatus}</div>
              <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                {storageMode === 'cloud'
                  ? 'Briefs sync to MongoDB with automatic local backup.'
                  : 'MongoDB offline or unconfigured — LocalStorage fallback is active.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCheckSync}
            disabled={checkingSync}
          >
            <RefreshCw size={14} className={checkingSync ? 'analyzing-card__spin' : ''} />
            <span>{checkingSync ? 'Checking…' : 'Check Cloud Sync'}</span>
          </button>
        </div>

        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>
            Device ID (separates data per browser; not user authentication):
          </div>
          <code className="settings-code">{deviceId}</code>
        </div>

        <div className="settings-row" style={{ paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExportJson}
            disabled={briefs.length === 0}
          >
            <Download size={16} />
            <span>Export all my briefs (JSON)</span>
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmClearOpen(true)}
          >
            <Trash2 size={16} />
            <span>Clear all data on this device</span>
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear all data on this device?"
        message="This will permanently delete all saved briefs (locally and in cloud storage for this device ID), drafts, activity logs, and your display name."
        confirmLabel="Clear all data"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
