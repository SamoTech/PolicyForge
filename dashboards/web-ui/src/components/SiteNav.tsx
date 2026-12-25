'use client';

import { useId } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export interface NavLinkItem {
  href: string;
  label: string;
  lang?: string;
  external?: boolean;
}

const PRIMARY_EN: NavLinkItem[] = [
  { href: '/', label: 'Policies' },
  { href: '/lookup/', label: 'Lookup' },
  { href: '/translate/', label: 'Translate' },
  { href: '/compare/', label: 'Compare' },
  { href: '/compliance/', label: 'Compliance' },
  { href: '/tool/', label: 'Audit Tool' },
];

const MORE_EN: NavLinkItem[] = [
  { href: '/mitre/', label: 'MITRE ATT&CK Matrix' },
  { href: '/weekly/', label: 'Policy of the Week' },
  { href: '/guide/', label: 'Deployment Guide' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/about/', label: 'About' },
  { href: '/ar/', label: 'العربية', lang: 'ar' },
  { href: 'https://github.com/SamoTech/PolicyForge', label: 'GitHub ↗', external: true },
];

const PRIMARY_AR: NavLinkItem[] = [
  { href: '/ar/', label: 'المكتبة العربية' },
  { href: '/', label: 'كل السياسات (EN)' },
  { href: '/lookup/', label: 'البحث العكسي' },
  { href: '/compare/', label: 'مقارنة الإعدادات' },
  { href: '/tool/', label: 'أداة الفحص' },
];

const MORE_AR: NavLinkItem[] = [
  { href: '/mitre/', label: 'مصفوفة MITRE ATT&CK' },
  { href: '/translate/', label: 'مترجم Intune' },
  { href: '/compliance/', label: 'أطر الامتثال' },
  { href: '/weekly/', label: 'سياسة الأسبوع' },
  { href: '/guide/', label: 'دليل التطبيق' },
  { href: '/about/', label: 'عن المشروع' },
  { href: 'https://github.com/SamoTech/PolicyForge', label: 'GitHub ↗', external: true },
];

function normalizePath(p: string): string {
  if (!p) return '/';
  return p.endsWith('/') ? p : `${p}/`;
}

export default function SiteNav({ locale = 'en' }: { locale?: 'en' | 'ar' }) {
  const pathname = normalizePath(usePathname() || '/');
  const rawId = useId().replace(/:/g, '');
  const moreMenuId = `pf-more-${rawId}`;
  const mobileMenuId = `pf-mobile-${rawId}`;

  const primary = locale === 'ar' ? PRIMARY_AR : PRIMARY_EN;
  const more = locale === 'ar' ? MORE_AR : MORE_EN;
  const isMoreActive = more.some((item) => !item.external && normalizePath(item.href) === pathname);

  const renderLink = (item: NavLinkItem, className?: string) => {
    const isCurrent =
      !item.external &&
      (normalizePath(item.href) === pathname ||
        (item.href === '/ar/' && pathname.startsWith('/ar/policies/')) ||
        (item.href === '/' && pathname.startsWith('/policies/')));

    if (item.external) {
      return (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {item.label}
        </a>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        lang={item.lang}
        aria-current={isCurrent ? 'page' : undefined}
        className={className}
      >
        {item.label}
      </Link>
    );
  };

  return (
    <div className="pf-sitenav-wrap">
      <nav
        aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Primary'}
        className="pf-sitenav-desktop"
      >
        {primary.map((item) => renderLink(item, 'pf-nav-link'))}

        <div className="pf-popover-host">
          <button
            type="button"
            className={`pf-nav-link pf-nav-more-btn${isMoreActive ? ' is-current' : ''}`}
            {...({ popovertarget: moreMenuId, popovertargetaction: 'toggle' } as Record<string, string>)}
            aria-controls={moreMenuId}
          >
            <span>{locale === 'ar' ? 'المزيد' : 'More'}</span>
            <ChevronDown size={14} strokeWidth={2} aria-hidden="true" />
          </button>

          <div
            id={moreMenuId}
            className="pf-nav-popover"
            {...({ popover: 'auto' } as Record<string, string>)}
          >
            <div className="pf-nav-popover-list">
              {more.map((item) => renderLink(item, 'pf-nav-popover-link'))}
            </div>
          </div>
        </div>
      </nav>

      <div className="pf-sitenav-actions">
        <ThemeToggle label={locale === 'ar' ? 'تبديل المظهر الفاتح/الداكن' : 'Toggle color theme'} />

        <div className="pf-sitenav-mobile-only pf-popover-host">
          <button
            type="button"
            className="pf-menu-pill-btn"
            {...({ popovertarget: mobileMenuId, popovertargetaction: 'toggle' } as Record<string, string>)}
            aria-controls={mobileMenuId}
            aria-label={locale === 'ar' ? 'فتح قائمة التنقل' : 'Open navigation menu'}
          >
            <Menu size={16} strokeWidth={2} aria-hidden="true" />
            <span>{locale === 'ar' ? 'القائمة' : 'Menu'}</span>
          </button>

          <div
            id={mobileMenuId}
            className="pf-nav-popover pf-nav-popover-mobile"
            {...({ popover: 'auto' } as Record<string, string>)}
          >
            <div className="pf-nav-popover-group-label">
              {locale === 'ar' ? 'الأدوات والمكتبة' : 'Library & Tools'}
            </div>
            <div className="pf-nav-popover-list">
              {primary.map((item) => renderLink(item, 'pf-nav-popover-link'))}
            </div>
            <div className="pf-nav-popover-divider" />
            <div className="pf-nav-popover-group-label">
              {locale === 'ar' ? 'موارد إضافية' : 'More Resources'}
            </div>
            <div className="pf-nav-popover-list">
              {more.map((item) => renderLink(item, 'pf-nav-popover-link'))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
