'use client';

import type { RefObject } from 'react';
import {
  LayoutGrid,
  List,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';

interface PolicyHeaderProps {
  query: string;
  onQueryChange: (value: string) => void;
  searchRef: RefObject<HTMLInputElement | null>;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  navOpen: boolean;
  onToggleNav: () => void;
  onToggleTheme: () => void;
  onResetHome: () => void;
}

export default function PolicyHeader({
  query,
  onQueryChange,
  searchRef,
  viewMode,
  onViewModeChange,
  navOpen,
  onToggleNav,
  onToggleTheme,
  onResetHome,
}: PolicyHeaderProps) {
  return (
    <header className="pf-header">
      <button
        type="button"
        className="pf-icon-btn"
        onClick={onToggleNav}
        aria-label={navOpen ? 'Hide filters sidebar' : 'Show filters sidebar'}
        aria-expanded={navOpen}
      >
        <Menu size={18} strokeWidth={1.8} />
      </button>

      <button
        type="button"
        className="pf-brand"
        onClick={onResetHome}
        aria-label="PolicyForge home — reset filters"
      >
        <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
          <rect width="10" height="10" rx="1.5" fill="#f25022" />
          <rect x="12" width="10" height="10" rx="1.5" fill="#7fba00" />
          <rect y="12" width="10" height="10" rx="1.5" fill="#00a4ef" />
          <rect x="12" y="12" width="10" height="10" rx="1.5" fill="#ffb900" />
        </svg>
        <span>PolicyForge</span>
      </button>

      <div className="pf-search-wrap" role="search">
        <span className="pf-search-icon" aria-hidden="true">
          <Search size={15} strokeWidth={2} />
        </span>
        <input
          ref={searchRef}
          id="policy-search"
          type="search"
          className="pf-search-input"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search policies, registry keys, OMA-URIs, MITRE IDs…"
          aria-label="Search policies"
        />
        {query ? (
          <button
            type="button"
            className="pf-search-clear"
            onClick={() => {
              onQueryChange('');
              searchRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            <X size={14} strokeWidth={2.2} />
          </button>
        ) : (
          <kbd className="pf-search-kbd" aria-hidden="true">/</kbd>
        )}
      </div>

      <div className="pf-header-actions">
        <div className="pf-view-toggle" role="group" aria-label="View layout">
          <button
            type="button"
            className="pf-view-btn"
            aria-pressed={viewMode === 'grid'}
            aria-label="Grid view"
            title="Grid view"
            onClick={() => onViewModeChange('grid')}
          >
            <LayoutGrid size={15} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="pf-view-btn"
            aria-pressed={viewMode === 'list'}
            aria-label="List view"
            title="List view"
            onClick={() => onViewModeChange('list')}
          >
            <List size={15} strokeWidth={2} />
          </button>
        </div>

        <button
          type="button"
          className="pf-icon-btn"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          title="Toggle color theme"
        >
          <span className="pf-theme-icon-dark" aria-hidden="true">
            <Sun size={16} strokeWidth={1.9} />
          </span>
          <span className="pf-theme-icon-light" aria-hidden="true">
            <Moon size={16} strokeWidth={1.9} />
          </span>
        </button>

        <nav className="pf-header-links" aria-label="Site">
          <a href="/lookup/">Lookup</a>
          <a href="/translate/">Translate</a>
          <a href="/compare/">Compare</a>
          <a href="/compliance/">Compliance</a>
          <a href="/weekly/">Weekly</a>
          <a href="/tool/">Audit Tool</a>
          <a href="/guide/">Guide</a>
          <a href="/about/">About</a>
          <a href="/ar/" lang="ar">العربية</a>
        </nav>

        <a
          className="pf-gh-link"
          href="https://github.com/SamoTech/PolicyForge"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
          <span className="pf-gh-label">GitHub</span>
        </a>
      </div>
    </header>
  );
}
