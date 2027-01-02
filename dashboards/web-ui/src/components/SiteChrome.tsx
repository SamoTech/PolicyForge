import Link from 'next/link';
import type { ReactNode } from 'react';
import BrandLogo from './BrandLogo';
import SiteNav from './SiteNav';

export const PORTFOLIO_URL = 'https://ossama-hashim.cv/';
export const REPO_URL = 'https://github.com/SamoTech/PolicyForge';

export default function SiteChrome({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <div className="pf-page">
      <a href="#main-content" className="pf-skip-link">
        Skip to main content
      </a>
      <header className="pf-page-header">
        <div className="pf-page-header-inner">
          <Link href="/" className="pf-page-brand">
            <BrandLogo size={20} />
            <span>PolicyForge</span>
          </Link>
          <SiteNav locale="en" />
        </div>
      </header>
      <main id="main-content" className="pf-page-main">
        <div className="pf-page-hero">
          <h1>{title}</h1>
          {lead ? <p className="pf-page-lead">{lead}</p> : null}
        </div>
        {children}
      </main>
      <footer className="pf-page-footer">
        <div className="pf-page-footer-inner">
          <span>
            Built by{' '}
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
              Ossama Hashim
            </a>{' '}
            ·{' '}
            <a href="https://ossama-hashim.cv/books/claude-skills-for-small-business/">
              60 Free Claude Skills Book
            </a>{' '}
            ·{' '}
            <a href="https://ossama-hashim.cv/tools/repo-registry/">
              RepoSource Registry
            </a>{' '}
            ·{' '}
            <a href="https://ossama-hashim.cv/tools/radio/">
              Radio Atlas
            </a>{' '}
            ·{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              Open source (MIT)
            </a>{' '}
            · <Link href="/privacy/">Privacy</Link> ·{' '}
            <Link href="/ar/" lang="ar">
              العربية
            </Link>
          </span>
          <span>Always test policies in a pilot ring before production. Not affiliated with Microsoft.</span>
        </div>
      </footer>
    </div>
  );
}
