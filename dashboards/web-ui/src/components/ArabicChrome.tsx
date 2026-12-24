import Link from 'next/link';
import type { ReactNode } from 'react';
import BrandLogo from './BrandLogo';
import SiteNav from './SiteNav';
import { PORTFOLIO_URL, REPO_URL } from './SiteChrome';

export default function ArabicChrome({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <div className="pf-page pf-rtl" dir="rtl" lang="ar">
      <a href="#main-content" className="pf-skip-link">
        الانتقال إلى المحتوى الرئيسي
      </a>
      <header className="pf-page-header">
        <div className="pf-page-header-inner">
          <Link href="/ar/" className="pf-page-brand">
            <BrandLogo size={20} />
            <span>PolicyForge</span>
            <span className="pf-ar-badge">عربي</span>
          </Link>
          <SiteNav locale="ar" />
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
            تطوير{' '}
            <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">
              أسامة هاشم (Ossama Hashim)
            </a>{' '}
            ·{' '}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              مفتوح المصدر (MIT)
            </a>{' '}
            · <Link href="/privacy/">الخصوصية</Link>
          </span>
          <span>
            جرّب السياسات دائماً على مجموعة اختبار (Pilot Ring) قبل التعميم. مشروع مستقل غير تابع لشركة Microsoft.
          </span>
        </div>
      </footer>
    </div>
  );
}
