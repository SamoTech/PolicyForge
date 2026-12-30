import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteChrome from '@/components/SiteChrome';
import CopyBlock from '@/components/CopyBlock';
import RiskBadge from '@/components/RiskBadge';
import PolicyBaselineButton from '@/components/PolicyBaselineButton';
import { fetchAllPolicies, getPolicyLastModifiedMap } from '@/lib/github';
import { splitPowerShell } from '@/lib/exporter';
import {
  getPolicySummary,
  hasDirectOmaUri,
  hasMachineMapping,
  NO_MAPPING_REASON,
} from '@/lib/policy-types';
import { ARABIC_TOP_20_IDS } from '@/lib/arabic';

export const dynamicParams = false;

export async function generateStaticParams() {
  const policies = await fetchAllPolicies();
  return policies.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const policies = await fetchAllPolicies();
  const policy = policies.find((p) => p.id === id);
  if (!policy) return { title: 'Policy Not Found — PolicyForge' };

  const desc = getPolicySummary(policy);
  const enPath = `/policies/${encodeURIComponent(policy.id)}/`;
  const hasArabic = ARABIC_TOP_20_IDS.has(policy.id);

  return {
    title: `${policy.id}: ${policy.name} — PolicyForge`,
    description: desc.slice(0, 160),
    alternates: {
      canonical: enPath,
      ...(hasArabic
        ? {
            languages: {
              en: enPath,
              ar: `/ar/policies/${encodeURIComponent(policy.id)}/`,
              'x-default': enPath,
            },
          }
        : {}),
    },
    openGraph: {
      title: `${policy.id}: ${policy.name} — PolicyForge`,
      description: desc.slice(0, 160),
      url: `https://ossama-hashim.cv/tools/policyforge${enPath}`,
      type: 'article',
    },
  };
}

export default async function PolicyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const policies = await fetchAllPolicies();
  const policy = policies.find((p) => p.id === id);
  if (!policy) notFound();

  const lastModMap = getPolicyLastModifiedMap(policies);
  const dateModified = lastModMap.get(policy.id) ?? '2026-04-18T00:00:00Z';

  const sameCategory = policies
    .filter((p) => p.category === policy.category)
    .sort((a, b) => a.id.localeCompare(b.id));
  const idx = sameCategory.findIndex((p) => p.id === policy.id);
  const prevPolicy = idx > 0 ? sameCategory[idx - 1] : null;
  const nextPolicy = idx >= 0 && idx < sameCategory.length - 1 ? sameCategory[idx + 1] : null;

  const { enforce, verify } = splitPowerShell(policy.powershell);
  const hasOma = hasDirectOmaUri(policy.oma_uri);
  const canExport = hasMachineMapping(policy);
  const summary = getPolicySummary(policy);
  const canonicalUrl = `https://ossama-hashim.cv/tools/policyforge/policies/${encodeURIComponent(policy.id)}/`;

  // Related policies by shared MITRE ATT&CK techniques or category (excluding self & direct neighbors)
  const excludeIds = new Set([policy.id, prevPolicy?.id, nextPolicy?.id].filter(Boolean));
  const mitreSet = new Set(policy.mitre.map((m) => m.toUpperCase()));
  const relatedPolicies = policies
    .filter((p) => !excludeIds.has(p.id))
    .map((p) => {
      const sharedMitre = p.mitre.filter((m) => mitreSet.has(m.toUpperCase())).length;
      const sameCat = p.category === policy.category ? 1 : 0;
      return { policy: p, score: sharedMitre * 3 + sameCat };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.policy.id.localeCompare(b.policy.id))
    .slice(0, 4)
    .map((item) => item.policy);

  // Factual AEO Q&A derived strictly from this policy's verified fields
  const faqEntities: Array<{ '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }> = [];
  if (policy.registry_path || policy.policy_path) {
    const parts: string[] = [];
    if (policy.policy_path) parts.push(`Group Policy path: ${policy.policy_path}.`);
    if (policy.registry_path) {
      const val = policy.registry_value ? ` (${policy.registry_value.replace(/\s+/g, ' ').trim()})` : '';
      parts.push(`Registry key: ${policy.registry_path}${val}.`);
    }
    faqEntities.push({
      '@type': 'Question',
      name: `How do you configure ${policy.name} (${policy.id}) in Windows?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: parts.join(' '),
      },
    });
  }
  faqEntities.push({
    '@type': 'Question',
    name: `Does ${policy.id} (${policy.name}) have a Microsoft Intune OMA-URI?`,
    acceptedAnswer: {
      '@type': 'Answer',
      text: hasOma
        ? `Yes. The documented Microsoft Intune OMA-URI is ${policy.oma_uri.trim()}.`
        : `No direct Microsoft Intune OMA-URI mapping is documented for ${policy.id} in PolicyForge yet; configure it via Group Policy, PowerShell, or LGPO.exe.`,
    },
  });
  if (policy.mitre.length > 0) {
    faqEntities.push({
      '@type': 'Question',
      name: `Which MITRE ATT&CK techniques does ${policy.id} help mitigate?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${policy.id} (${policy.name}) is mapped to MITRE ATT&CK ${policy.mitre.join(', ')} and carries a ${policy.risk_level} risk rating in PolicyForge.`,
      },
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        identifier: policy.id,
        headline: `${policy.id}: ${policy.name}`,
        description: summary,
        url: canonicalUrl,
        dateModified,
        articleSection: policy.category,
        keywords: [policy.id, policy.category, `${policy.risk_level} Risk`, 'Windows Group Policy', ...policy.mitre, ...policy.compliance].join(', '),
        isPartOf: { '@id': 'https://ossama-hashim.cv/tools/policyforge/#website' },
        author: {
          '@type': 'Person',
          name: 'Ossama Hashim',
          url: 'https://ossama-hashim.web.app',
        },
        publisher: {
          '@type': 'Organization',
          name: 'PolicyForge',
          url: 'https://ossama-hashim.cv/tools/policyforge',
        },
        license: 'https://github.com/SamoTech/PolicyForge/blob/main/LICENSE',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Policies', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          {
            '@type': 'ListItem',
            position: 2,
            name: policy.category,
            item: `https://ossama-hashim.cv/tools/policyforge/?cat=${encodeURIComponent(policy.category)}`,
          },
          { '@type': 'ListItem', position: 3, name: policy.id, item: canonicalUrl },
        ],
      },
      ...(faqEntities.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqEntities,
            },
          ]
        : []),
    ],
  };

  return (
    <SiteChrome title={`${policy.id} — ${policy.name}`} lead={summary}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="pf-breadcrumb">
        <Link href="/">Policies</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/?cat=${encodeURIComponent(policy.category)}`}>{policy.category}</Link>
        <span aria-hidden="true">/</span>
        <span>{policy.id}</span>
      </nav>

      <div className="pf-policy-page-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <code className="pf-policy-id">{policy.id}</code>
          <RiskBadge risk={policy.risk_level} />
          <span className="pf-cat-pill">{policy.category}</span>
          {hasOma && (
            <span className="pf-oma-dot" title="Direct Intune OMA-URI (exportable to CSV)">
              Intune
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <PolicyBaselineButton policyId={policy.id} canExport={canExport} />
          {ARABIC_TOP_20_IDS.has(policy.id) && (
            <Link
              href={`/ar/policies/${encodeURIComponent(policy.id)}/`}
              lang="ar"
              className="pf-secondary-btn"
              style={{ textDecoration: 'none', padding: '8px 12px', fontSize: 13 }}
            >
              عرض بالعربية
            </Link>
          )}
          <a
            href={policy.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="pf-secondary-btn"
            style={{ textDecoration: 'none', padding: '8px 12px', fontSize: 13 }}
          >
            View on GitHub
          </a>
        </div>
      </div>

      {!canExport && (
        <p className="pf-staging-note" style={{ marginTop: 12 }}>
          {NO_MAPPING_REASON}. Apply this setting through Group Policy Management or a security template (`secedit`).
        </p>
      )}

      <div className="pf-meta-grid" style={{ marginTop: 18 }}>
        <div className="pf-meta-box">
          <div className="pf-meta-label">Applies To</div>
          <div className="pf-meta-value">{policy.applies_to}</div>
        </div>
        <div className="pf-meta-box">
          <div className="pf-meta-label">Compliance</div>
          <div className="pf-meta-value">
            {policy.compliance.length > 0 ? policy.compliance.join(' · ') : 'Not mapped yet'}
          </div>
        </div>
        <div className="pf-meta-box">
          <div className="pf-meta-label">Test Status</div>
          <div className="pf-meta-value">{policy.test_status}</div>
        </div>
      </div>

      {policy.mitre.length > 0 && (
        <section>
          <h2>MITRE ATT&amp;CK Techniques</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {policy.mitre.map((t) => (
              <a
                key={t}
                className="pf-mitre-tag"
                href={`https://attack.mitre.org/techniques/${t.replace('.', '/')}/`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ padding: '4px 10px', fontSize: 12.5, textDecoration: 'none' }}
              >
                {t}
              </a>
            ))}
          </div>
        </section>
      )}

      {policy.policy_path && (
        <section>
          <h2>Group Policy Path</h2>
          <CopyBlock text={policy.policy_path} />
        </section>
      )}

      {(policy.registry_path || policy.registry_value) && (
        <section>
          <h2>Registry Key &amp; Value</h2>
          <CopyBlock text={[policy.registry_path, policy.registry_value].filter(Boolean).join('\n')} />
        </section>
      )}

      {enforce && (
        <section>
          <h2>{verify ? 'PowerShell Enforce' : 'PowerShell'}</h2>
          <CopyBlock text={enforce} />
        </section>
      )}

      {verify && (
        <section>
          <h2>PowerShell Verify (Audit)</h2>
          <CopyBlock text={verify} />
        </section>
      )}

      <section>
        <h2>Intune OMA-URI</h2>
        {hasOma ? (
          <CopyBlock text={policy.oma_uri} />
        ) : (
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            No direct OMA-URI mapping documented for this policy yet.
          </p>
        )}
      </section>

      <p className="pf-staging-note" style={{ marginTop: 20 }}>
        Always test policy changes in a staging OU or pilot ring before deploying to production endpoints.
      </p>

      {relatedPolicies.length > 0 && (
        <section aria-label="Related security policies" style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Related Security Policies</h2>
          <div className="pf-meta-grid">
            {relatedPolicies.map((rp) => (
              <Link
                key={rp.id}
                href={`/policies/${encodeURIComponent(rp.id)}/`}
                className="pf-meta-box"
                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <code className="pf-policy-id" style={{ fontSize: 11 }}>{rp.id}</code>
                  <RiskBadge risk={rp.risk_level} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 13.5, lineHeight: 1.35 }}>{rp.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{rp.category}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Category pagination" className="pf-policy-pager">
        <div>
          {prevPolicy && (
            <Link href={`/policies/${encodeURIComponent(prevPolicy.id)}/`} className="pf-pager-link">
              <span className="pf-pager-dir">← Previous in {policy.category}</span>
              <strong>{prevPolicy.id}: {prevPolicy.name}</strong>
            </Link>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          {nextPolicy && (
            <Link href={`/policies/${encodeURIComponent(nextPolicy.id)}/`} className="pf-pager-link">
              <span className="pf-pager-dir">Next in {policy.category} →</span>
              <strong>{nextPolicy.id}: {nextPolicy.name}</strong>
            </Link>
          )}
        </div>
      </nav>
    </SiteChrome>
  );
}
