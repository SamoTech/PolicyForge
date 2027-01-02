import type { Metadata } from 'next';
import Link from 'next/link';
import ArabicChrome from '@/components/ArabicChrome';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import { fetchAllPolicies } from '@/lib/github';
import { getArabicTopPolicies, RISK_AR } from '@/lib/arabic';

const CANONICAL = 'https://ossama-hashim.cv/tools/policyforge/ar/windows-hardening-guide/';

export const metadata: Metadata = {
  title: 'دليل تأمين Windows 11 (24H2–26H2) وWindows Server وIntune بالعربي — PolicyForge',
  description:
    'دليل عملي باللغة العربية لتأمين أنظمة Windows 11 (24H2–26H2) وWindows Server عبر Group Policy وMicrosoft Intune OMA-URI وأداة الفحص غير المتصلة للقراءة فقط (Offline Read-Only Audit).',
  openGraph: policyForgeOpenGraph('/ar/windows-hardening-guide/'),
  alternates: {
    canonical: CANONICAL,
    languages: {
      ar: CANONICAL,
      en: 'https://ossama-hashim.cv/tools/policyforge/guides/windows-11-26h2-intune-baseline/',
      'x-default': 'https://ossama-hashim.cv/tools/policyforge/guides/windows-11-26h2-intune-baseline/',
    },
  },
};

export default async function ArabicWindowsHardeningGuidePage() {
  const policies = await fetchAllPolicies();
  const topArabic = getArabicTopPolicies(policies).slice(0, 10);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: 'دليل تأمين Windows 11 (24H2–26H2) وWindows Server وIntune بالعربي',
        description:
          'منهجية عملية لتأمين أجهزة Windows 11 وWindows Server عبر الفحص غير المتصل للقراءة فقط، ترجمة سياسات GPO إلى Intune OMA-URI، والتجربة الآمنة قبل التعميم.',
        url: CANONICAL,
        inLanguage: 'ar',
        author: {
          '@type': 'Person',
          name: 'Ossama Hashim',
          url: 'https://ossama-hashim.cv/',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PolicyForge بالعربي', item: 'https://ossama-hashim.cv/tools/policyforge/ar/' },
          { '@type': 'ListItem', position: 2, name: 'دليل تأمين Windows', item: CANONICAL },
        ],
      },
    ],
  };

  return (
    <ArabicChrome
      title="دليل تأمين Windows 11 (24H2–26H2) وWindows Server بالعربي"
      lead="منهجية عملية من 4 خطوات لفحص وتأمين أجهزة Windows وActive Directory وMicrosoft Intune باستخدام أداة الفحص غير المتصلة للقراءة فقط (Offline Read-Only Audit) مع الحفاظ على جميع مسارات Registry وOMA-URI بالإنجليزية."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="pf-staging-note" style={{ marginBottom: 20 }}>
        <strong>ملخص سريع:</strong> ابدأ بتشغيل{' '}
        <Link href="/tool/">أداة الفحص لنظام Windows (PolicyForge-Audit.ps1)</Link> للقراءة فقط، ثم راجع{' '}
        <Link href="/ar/">أهم 20 سياسة حرجة بالعربي</Link> أو ترجم السياسات مباشرة إلى{' '}
        <Link href="/translate/">Microsoft Intune OMA-URI</Link>. النسخة الإنجليزية:{' '}
        <Link href="/guides/windows-11-26h2-intune-baseline/" dir="ltr">
          Windows 11 26H2 Intune Baseline Guide
        </Link>
        .
      </div>

      <section>
        <h2>1. خطوات التأمين الآمن لأجهزة Windows 11 وWindows Server</h2>
        <ol className="pf-steps">
          <li>
            <h3>الفحص المبدئي دون تعديل (Offline Read-Only Audit)</h3>
            <p>
              شغّل سكربت <code dir="ltr">PolicyForge-Audit.ps1</code> من صفحة{' '}
              <Link href="/tool/">أداة الفحص</Link> بعد التحقق من بصمة <code dir="ltr">SHA-256</code>. السكربت يعمل محلياً بالكامل دون إنترنت ولا يغيّر أي قيمة في النظام، وينشئ تقرير HTML وملف CSV.
            </p>
          </li>
          <li>
            <h3>مقارنة الإعدادات الحالية محلياً داخل المتصفح</h3>
            <p>
              ارفع ملف <code dir="ltr">.reg</code> أو تقرير <code dir="ltr">gpresult /h</code> أو ملف CSV الناتج من الفحص في صفحة{' '}
              <Link href="/compare/">مقارنة الإعدادات (Config Compare)</Link> لاكتشاف الثغرات الحرجة مرتبة حسب الخطورة دون إرسال أي بيانات لخادم خارجي.
            </p>
          </li>
          <li>
            <h3>التطبيق عبر Group Policy أو Microsoft Intune OMA-URI</h3>
            <p>
              للأجهزة المدارة عبر Intune، استخدم{' '}
              <Link href="/translate/">مترجم GPO إلى Intune OMA-URI</Link> لنسخ مسار CSP الصحيح وقيمته مباشرة. وللأجهزة المستقلة أو الخوادم، صدّر حزمة PowerShell و<code dir="ltr">LGPO.exe</code> مع سكربت التراجع الآمن <code dir="ltr">.rollback.ps1</code>.
            </p>
          </li>
          <li>
            <h3>التجربة على مجموعة اختبار (Pilot Ring) وإعادة الفحص</h3>
            <p>
              طبّق خط الأساس أولاً على مجموعة اختبار صغيرة وتأكد من توافق التطبيقات باستخدام وضع المعاينة <code dir="ltr">-WhatIf</code>، ثم أعد تشغيل أداة الفحص للتأكد من إغلاق الثغرات الحرجة.
            </p>
          </li>
        </ol>
      </section>

      <section>
        <h2>2. أبرز السياسات الحرجة للبدء بها ({topArabic.length} سياسات مختارة)</h2>
        <div className="pf-result-stack">
          {topArabic.map(({ translation, policy }, idx) => (
            <article key={policy.id} className="pf-result-card">
              <div className="pf-result-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="pf-ar-index">#{idx + 1}</span>
                  <code className="pf-policy-id" dir="ltr">{policy.id}</code>
                  <span className="pf-risk-badge is-critical">
                    {RISK_AR[policy.risk_level] ?? policy.risk_level}
                  </span>
                </div>
                <Link href={`/ar/policies/${encodeURIComponent(policy.id)}/`} className="pf-result-link">
                  عرض التفاصيل ←
                </Link>
              </div>
              <h3 style={{ margin: '8px 0 4px', fontSize: '1.05rem' }}>
                <Link
                  href={`/ar/policies/${encodeURIComponent(policy.id)}/`}
                  style={{ color: 'var(--text)', textDecoration: 'none' }}
                >
                  {translation.titleAr}
                </Link>
              </h3>
              <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--text-secondary)' }}>
                {translation.summaryAr}
              </p>
              {policy.registry_path && (
                <div className="pf-ltr-snippet" dir="ltr">
                  <code>{policy.registry_path}</code>
                </div>
              )}
            </article>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          <Link className="pf-btn" href="/ar/">
            استعراض جميع السياسات العربية
          </Link>
        </p>
      </section>
    </ArabicChrome>
  );
}
