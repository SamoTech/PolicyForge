import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import Link from 'next/link';
import ArabicChrome from '@/components/ArabicChrome';
import { fetchAllPolicies } from '@/lib/github';
import { getArabicTopPolicies, RISK_AR } from '@/lib/arabic';

export const metadata: Metadata = {
  title: 'مكتبة سياسات أمان Windows بالعربي — PolicyForge',
  description:
    'أهم 20 سياسة أمان حرجة (Critical) لأنظمة Windows وActive Directory وIntune باللغة العربية، مع حفظ جميع مسارات Registry وأوامر PowerShell وقيم OMA-URI بالإنجليزية.',
  openGraph: policyForgeOpenGraph('/ar/'),
  alternates: {
    canonical: '/ar/',
    languages: {
      ar: '/ar/',
      en: '/',
      'x-default': '/',
    },
  },
};

export default async function ArabicIndexPage() {
  const policies = await fetchAllPolicies();
  const top20 = getArabicTopPolicies(policies);

  return (
    <ArabicChrome
      title="مكتبة سياسات أمان Windows — PolicyForge بالعربي"
      lead={`دليل عملي مفتوح المصدر لأهم ${top20.length} سياسة حرجة (Critical) لتأمين أنظمة Windows وActive Directory وMicrosoft Intune. جميع المعرّفات التقنية ومسارات Registry وأوامر PowerShell محفوظة بالإنجليزية لسهولة النسخ والتطبيق المباشر.`}
    >
      <div className="pf-staging-note" style={{ marginBottom: 20 }}>
        <strong>تغطية القسم العربي:</strong> يضم هذا القسم أهم {top20.length} سياسة ذات خطورة حرجة من أصل{' '}
        <span dir="ltr">{policies.length}</span> سياسة موثقة في{' '}
        <Link href="/">المكتبة الإنجليزية الكاملة</Link>. اقرأ أيضاً{' '}
        <Link href="/ar/windows-hardening-guide/">دليل تأمين Windows 11 وWindows Server بالعربي</Link> أو افحص جهازك مجاناً عبر{' '}
        <Link href="/tool/">أداة الفحص لنظام Windows</Link> (للقراءة فقط).
      </div>

      <div className="pf-result-stack" data-testid="ar-policy-list">
        {top20.map(({ translation, policy }, idx) => (
          <article key={policy.id} className="pf-result-card">
            <div className="pf-result-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="pf-ar-index">#{idx + 1}</span>
                <code className="pf-policy-id" dir="ltr">
                  {policy.id}
                </code>
                <span className="pf-risk-badge is-critical">
                  {RISK_AR[policy.risk_level] ?? policy.risk_level}
                </span>
                <span className="pf-cat-pill">{translation.categoryAr}</span>
              </div>
              <Link
                href={`/ar/policies/${encodeURIComponent(policy.id)}/`}
                className="pf-result-link"
              >
                عرض التفاصيل ←
              </Link>
            </div>

            <h2 style={{ margin: '10px 0 4px', fontSize: '1.12rem' }}>
              <Link
                href={`/ar/policies/${encodeURIComponent(policy.id)}/`}
                style={{ color: 'var(--text)', textDecoration: 'none' }}
              >
                {translation.titleAr}
              </Link>
            </h2>
            <p
              dir="ltr"
              style={{
                margin: '0 0 8px',
                fontSize: 12.5,
                color: 'var(--text-muted)',
                textAlign: 'right',
              }}
            >
              {policy.name}
            </p>
            <p style={{ margin: '0 0 10px', fontSize: 14, color: 'var(--text-secondary)' }}>
              {translation.summaryAr}
            </p>

            {policy.registry_path && (
              <div className="pf-ltr-snippet" dir="ltr">
                <code>{policy.registry_path}</code>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10, alignItems: 'center' }}>
              <Link
                className="pf-btn pf-btn-sm"
                href={`/ar/policies/${encodeURIComponent(policy.id)}/`}
              >
                فتح السياسة ({policy.id})
              </Link>
              <Link
                className="pf-secondary-btn"
                href={`/policies/${encodeURIComponent(policy.id)}/`}
                style={{ textDecoration: 'none', padding: '5px 10px', fontSize: 12.5 }}
              >
                English page
              </Link>
              {policy.mitre.slice(0, 3).map((t) => (
                <span key={t} className="pf-mitre-tag" dir="ltr">
                  {t}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </ArabicChrome>
  );
}
