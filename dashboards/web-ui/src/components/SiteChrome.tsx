import Link from 'next/link';
import type { ReactNode } from 'react';

const NAV = [
  { href: '/', label: 'Policies' },
  { href: '/lookup/', label: 'Lookup' },
  { href: '/translate/', label: 'Translate' },
  { href: '/compare/', label: 'Compare' },
  { href: '/compliance/', label: 'Compliance' },
  { href: '/weekly/', label: 'Weekly' },
  { href: '/tool/', label: 'Windows Tool' },
  { href: '/guide/', label: 'Guide' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/about/', label: 'About' },
  { href: '/ar/', label: 'العربية' },
];

export const PORTFOLIO_URL = 'https://ossama-hashim.web.app';
export const REPO_URL = 'https://github.com/SamoTech/PolicyForge';

export default function SiteChrome({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="pf-page">
      <header className="pf-page-header">
        <Link href="/" className="pf-page-brand">PolicyForge</Link>
        <nav aria-label="Primary" className="pf-page-nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </header>
      <main className="pf-page-main">
        <h1>{title}</h1>
        {lead ? <p className="pf-page-lead">{lead}</p> : null}
        {children}
      </main>
      <footer className="pf-page-footer">
        <span>
          Built by <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">Ossama Hashim</a> ·{' '}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">Open source (MIT)</a> ·{' '}
          <Link href="/privacy/">Privacy</Link>
        </span>
        <span>Always test policies in a pilot ring before production. Not affiliated with Microsoft.</span>
      </footer>
    </div>
  );
}
