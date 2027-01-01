import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArabicChrome from '@/components/ArabicChrome';
import CopyBlock from '@/components/CopyBlock';
import { fetchAllPolicies } from '@/lib/github';
import { ARABIC_TOP_20, getArabicTopPolicies, RISK_AR } from '@/lib/arabic';
import { hasDirectOmaUri } from '@/lib/policy-types';

const SITE = 'https://ossama-hashim.cv/tools/policyforge';

export const dynamicParams = false;

export async function generateStaticParams() {
  return ARABIC_TOP_20.map((item) => ({ id: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const policies = await fetchAllPolicies();
  const top20 = getArabicTopPolicies(policies);
  const entry = top20.find((e) => e.policy.id.toLowerCase() === id.toLowerCase());
  if (!entry) return { title: 'السياسة غير موجودة — PolicyForge' };

  const canonical = `/ar/policies/${encodeURIComponent(entry.policy.id)}/`;
  return {
    title: `${entry.policy.id}: ${entry.translation.titleAr} — PolicyForge بالعربي`,
    description: entry.translation.summaryAr,
    openGraph: policyForgeOpenGraph(canonical),
    alternates: {
      canonical,
      languages: {
        ar: canonical,
        en: `/policies/${encodeURIComponent(entry.policy.id)}/`,
        'x-default': `/policies/${encodeURIComponent(entry.policy.id)}/`,
      },
    },
  };
}

export default async function ArabicPolicyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const policies = await fetchAllPolicies();
  const top20 = getArabicTopPolicies(policies);
  const index = top20.findIndex((e) => e.policy.id.toLowerCase() === id.toLowerCase());
  if (index === -1) notFound();

  const { translation, policy } = top20[index];
  const prev = index > 0 ? top20[index - 1] : null;
  const next = index < top20.length - 1 ? top20[index + 1] : null;
  const pageUrl = `${SITE}/ar/policies/${encodeURIComponent(policy.id)}/`;
  const directOma = hasDirectOmaUri(policy.oma_uri);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    inLanguage: 'ar',
    identifier: policy.id,
    headline: `${policy.id}: ${translation.titleAr}`,
    alternativeHeadline: policy.name,
    description: translation.summaryAr,
    url: pageUrl,
    author: {
      '@type': 'Person',
      name: 'Ossama Hashim',
      url: 'https://ossama-hashim.cv',
    },
    publisher: {
      '@type': 'Organization',
      name: 'PolicyForge',
      url: SITE,
    },
  };

  return (
    <ArabicChrome title={`${policy.id}: ${translation.titleAr}`} lead={policy.name}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 16 }}>
        <code className="pf-policy-id" dir="ltr">
          {policy.id}
        </code>
        <span className="pf-risk-badge is-critical">
          {RISK_AR[policy.risk_level] ?? policy.risk_level}
        </span>
        <span className="pf-cat-pill">{translation.categoryAr}</span>
        {directOma && (
          <span className="pf-match-pill" dir="ltr">
            Intune OMA-URI
          </span>
        )}
        <Link
          href={`/policies/${encodeURIComponent(policy.id)}/`}
          className="pf-secondary-btn"
          style={{ textDecoration: 'none', padding: '5px 10px', fontSize: 12.5, marginInlineStart: 'auto' }}
        >
          النسخة الإنجليزية (EN)
        </Link>
      </div>

      <section>
        <h2>الوصف والتوضيح</h2>
        <p>{translation.summaryAr}</p>
      </section>

      <section>
        <h2>الأثر التشغيلي والتوافق</h2>
        <ul>
          <li>
            <strong>الأثر الأمني:</strong> {translation.impactAr}
          </li>
          <li>
            <strong>ملاحظة التوافق:</strong> {translation.compatibilityNoteAr}
          </li>
          {policy.applies_to && (
            <li>
              <strong>الأنظمة المدعومة:</strong>{' '}
              <span dir="ltr">{policy.applies_to}</span>
            </li>
          )}
          {policy.test_status && (
            <li>
              <strong>حالة الاختبار:</strong>{' '}
              <span dir="ltr">{policy.test_status}</span>
            </li>
          )}
        </ul>
      </section>

      {policy.policy_path && (
        <section>
          <h2>مسار نهج المجموعة (Group Policy Path)</h2>
          <div dir="ltr">
            <CopyBlock text={policy.policy_path} />
          </div>
        </section>
      )}

      {(policy.registry_path || policy.registry_value) && (
        <section>
          <h2>إعدادات السجل (Registry)</h2>
          <div dir="ltr">
            <CopyBlock
              text={[policy.registry_path, policy.registry_value].filter(Boolean).join('\n')}
            />
          </div>
        </section>
      )}

      {policy.powershell && (
        <section>
          <h2>أوامر التطبيق والتحقق عبر PowerShell</h2>
          <div dir="ltr">
            <CopyBlock text={policy.powershell} />
          </div>
        </section>
      )}

      {directOma && policy.oma_uri && (
        <section>
          <h2>إعداد Microsoft Intune (OMA-URI)</h2>
          <div dir="ltr">
            <CopyBlock text={policy.oma_uri} />
          </div>
        </section>
      )}

      {policy.mitre.length > 0 && (
        <section>
          <h2>ربط تقنيات MITRE ATT&amp;CK</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} dir="ltr">
            {policy.mitre.map((tech) => {
              const urlPath = tech.replace('.', '/');
              return (
                <a
                  key={tech}
                  href={`https://attack.mitre.org/techniques/${urlPath}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pf-mitre-tag"
                  style={{ textDecoration: 'none' }}
                >
                  {tech} ↗
                </a>
              );
            })}
          </div>
        </section>
      )}

      {policy.compliance.length > 0 && (
        <section>
          <h2>معايير الامتثال (Compliance)</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} dir="ltr">
            {policy.compliance.map((c) => (
              <span key={c} className="pf-cat-pill">
                {c}
              </span>
            ))}
          </div>
        </section>
      )}

      <section style={{ marginTop: 22 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="pf-btn pf-btn-sm" href="/ar/">
            العودة إلى المكتبة العربية
          </Link>
          <a
            className="pf-secondary-btn"
            href={policy.source_url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', padding: '6px 12px', fontSize: 13 }}
          >
            المصدر على GitHub ↗
          </a>
        </div>
      </section>

      <nav
        aria-label="التنقل بين السياسات"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginTop: 24,
          paddingTop: 16,
          borderTop: '1px solid var(--border)',
          fontSize: 13.5,
        }}
      >
        <div>
          {prev ? (
            <Link href={`/ar/policies/${encodeURIComponent(prev.policy.id)}/`}>
              → السابق: {prev.policy.id} ({prev.translation.titleAr})
            </Link>
          ) : (
            <span />
          )}
        </div>
        <div>
          {next ? (
            <Link href={`/ar/policies/${encodeURIComponent(next.policy.id)}/`}>
              التالي: {next.policy.id} ({next.translation.titleAr}) ←
            </Link>
          ) : (
            <span />
          )}
        </div>
      </nav>
    </ArabicChrome>
  );
}
