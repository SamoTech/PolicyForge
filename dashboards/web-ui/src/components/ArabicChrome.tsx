import Link from 'next/link';
import type { ReactNode } from 'react';
import { PORTFOLIO_URL, REPO_URL } from './SiteChrome';

const AR_NAV = [
  { href: '/ar/', label: 'المكتبة العربية' },
  { href: '/', label: 'كل السياسات (EN)' },
  { href: '/lookup/', label: 'البحث العكسي' },
  { href: '/translate/', label: 'مترجم Intune' },
  { href: '/compare/', label: 'مقارنة الإعدادات' },
  { href: '/tool/', label: 'أداة الفحص' },
];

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
      <header className="pf-page-header">
        <Link href="/ar/" className="pf-page-brand">
          PolicyForge <span className="pf-ar-badge">عربي</span>
        </Link>
        <nav aria-label="التنقل الرئيسي" className="pf-page-nav">
          {AR_NAV.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </nav>
      </header>
      <main className="pf-page-main">
        <h1>{title}</h1>
        {lead ? <p className="pf-page-lead">{lead}</p> : null}
        {children}
      </main>
      <footer className="pf-page-footer">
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
      </footer>
    </div>
  );
}
