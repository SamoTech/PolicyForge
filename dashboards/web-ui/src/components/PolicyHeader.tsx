'use client';

import type { RefObject } from 'react';
import {
  Github,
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

        <a
          className="pf-gh-link"
          href="https://github.com/SamoTech/PolicyForge"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={14} strokeWidth={2} />
          <span className="pf-gh-label">GitHub</span>
        </a>
      </div>
    </header>
  );
}
