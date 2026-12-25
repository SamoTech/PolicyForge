'use client';

import { useId, type RefObject } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  LayoutGrid,
  List,
  Menu,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';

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

const HOME_PRIMARY_LINKS = [
  { href: '/', label: 'Policies', current: true },
  { href: '/lookup/', label: 'Lookup' },
  { href: '/translate/', label: 'Translate' },
  { href: '/compare/', label: 'Compare' },
  { href: '/compliance/', label: 'Compliance' },
  { href: '/tool/', label: 'Audit Tool' },
];

const HOME_MORE_LINKS = [
  { href: '/mitre/', label: 'MITRE ATT&CK Matrix' },
  { href: '/weekly/', label: 'Policy of the Week' },
  { href: '/guide/', label: 'Deployment Guide' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/about/', label: 'About' },
  { href: '/ar/', label: 'العربية', lang: 'ar' },
];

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
  const uid = useId().replace(/:/g, '');
  const moreId = `pf-home-more-${uid}`;
  const mobileMenuId = `pf-home-mobile-${uid}`;

  return (
    <header className="pf-header">
      <button
        type="button"
        className="pf-icon-btn"
        onClick={onToggleNav}
        aria-label={navOpen ? 'Hide filters sidebar' : 'Show filters sidebar'}
        title={navOpen ? 'Hide filters' : 'Filters'}
        aria-expanded={navOpen}
      >
        <SlidersHorizontal size={17} strokeWidth={1.9} />
      </button>

      <button
        type="button"
        className="pf-brand"
        onClick={onResetHome}
        aria-label="PolicyForge home — reset filters"
      >
        <BrandLogo size={20} />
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
          placeholder="Search 207 policies, registry keys, OMA-URIs, MITRE IDs…"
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
        <nav className="pf-header-links" aria-label="Site">
          <Link href="/lookup/" className="pf-nav-link">Lookup</Link>
          <Link href="/compare/" className="pf-nav-link">Compare</Link>
          <Link href="/tool/" className="pf-nav-link">Audit Tool</Link>
          <div className="pf-popover-host">
            <button
              type="button"
              className="pf-nav-link pf-nav-more-btn"
              {...({ popovertarget: moreId, popovertargetaction: 'toggle' } as Record<string, string>)}
              aria-controls={moreId}
            >
              <span>More</span>
              <ChevronDown size={13} strokeWidth={2} aria-hidden="true" />
            </button>
            <div
              id={moreId}
              className="pf-nav-popover"
              {...({ popover: 'auto' } as Record<string, string>)}
            >
              <div className="pf-nav-popover-list">
                <Link href="/translate/" className="pf-nav-popover-link">Intune Translator</Link>
                <Link href="/compliance/" className="pf-nav-popover-link">Compliance Matrix</Link>
                {HOME_MORE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    lang={item.lang}
                    className="pf-nav-popover-link"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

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

        <ThemeToggle onToggle={onToggleTheme} />

        <div className="pf-home-mobile-menu pf-popover-host">
          <button
            type="button"
            className="pf-menu-pill-btn"
            {...({ popovertarget: mobileMenuId, popovertargetaction: 'toggle' } as Record<string, string>)}
            aria-controls={mobileMenuId}
            aria-label="Open navigation menu"
          >
            <Menu size={16} strokeWidth={2} aria-hidden="true" />
            <span>Menu</span>
          </button>

          <div
            id={mobileMenuId}
            className="pf-nav-popover pf-nav-popover-mobile"
            {...({ popover: 'auto' } as Record<string, string>)}
          >
            <div className="pf-nav-popover-group-label">Library &amp; Tools</div>
            <div className="pf-nav-popover-list">
              {HOME_PRIMARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  className="pf-nav-popover-link"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="pf-nav-popover-divider" />
            <div className="pf-nav-popover-group-label">More Resources</div>
            <div className="pf-nav-popover-list">
              {HOME_MORE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  lang={item.lang}
                  className="pf-nav-popover-link"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href="https://github.com/SamoTech/PolicyForge"
                target="_blank"
                rel="noopener noreferrer"
                className="pf-nav-popover-link"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </div>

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
