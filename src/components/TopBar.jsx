import { Menu, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useBriefs } from '../context/BriefContext';
import './TopBar.css';

export function TopBar({ onOpenSidebar, sidebarOpen = false }) {
  const { isDark, toggleTheme } = useTheme();
  const { storageStatus, storageMode } = useBriefs();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onOpenSidebar}
          aria-expanded={sidebarOpen}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <span className="topbar__tagline">Plan Better. Build Smarter.</span>
      </div>

      <div className="topbar__right">
        <div
          className="topbar__storage"
          title={
            storageMode === 'cloud'
              ? 'Synced to MongoDB with local fallback'
              : 'Using local browser storage (MongoDB offline or unconfigured)'
          }
        >
          <span className="topbar__storage-dot" aria-hidden="true" />
          <span>{storageStatus}</span>
        </div>

        <button
          type="button"
          className="topbar__theme-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
