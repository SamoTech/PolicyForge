'use client';

import { useCallback } from 'react';
import { Moon, Sun } from 'lucide-react';

export function toggleSiteColorScheme(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) return;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const currentRenderedDark =
    meta.content === 'dark' || (meta.content !== 'light' && systemDark);
  const target = currentRenderedDark ? 'light' : 'dark';
  const matchesSystem = (target === 'dark') === systemDark;

  try {
    if (matchesSystem) {
      localStorage.removeItem('color-scheme');
      meta.content = 'light dark';
    } else {
      localStorage.setItem('color-scheme', target);
      meta.content = target;
    }
  } catch {
    meta.content = matchesSystem ? 'light dark' : target;
  }
}

export default function ThemeToggle({
  label = 'Toggle color theme',
  onToggle,
}: {
  label?: string;
  onToggle?: () => void;
}) {
  const handleClick = useCallback(() => {
    if (onToggle) {
      onToggle();
    } else {
      toggleSiteColorScheme();
    }
  }, [onToggle]);

  return (
    <button
      type="button"
      className="pf-icon-btn"
      onClick={handleClick}
      aria-label={label}
      title={label}
    >
      <span className="pf-theme-icon-dark" aria-hidden="true">
        <Sun size={16} strokeWidth={1.9} />
      </span>
      <span className="pf-theme-icon-light" aria-hidden="true">
        <Moon size={16} strokeWidth={1.9} />
      </span>
    </button>
  );
}
