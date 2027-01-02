import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';
import RiskBadge from '@/components/RiskBadge';
import CopyBlock from '@/components/CopyBlock';
import { fetchAllPolicies } from '@/lib/github';
import { buildWeeklyEntries } from '@/lib/weekly';

export const metadata: Metadata = {
  title: 'Policy of the Week — PolicyForge',
  description:
    'One high-impact Windows security policy every week: why it matters now, registry/GPO details, and direct links to enforce and verify.',
  openGraph: policyForgeOpenGraph('/weekly/'),
  alternates: {
    canonical: '/weekly/',
    types: {
      'application/rss+xml': '/weekly/feed.xml',
    },
  },
};

export default async function WeeklyPage() {
  const policies = await fetchAllPolicies();
  const entries = buildWeeklyEntries(policies);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'PolicyForge — Policy of the Week',
    url: 'https://ossama-hashim.cv/tools/policyforge/weekly/',
    description:
      'Weekly spotlight on high-impact Windows security policies with registry values, MITRE ATT&CK context, and direct links.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: entries.map((e, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${e.week}: ${e.policy.id} — ${e.policy.name}`,
        url: e.anchorUrl,
      })),
    },
  };

  return (
    <SiteChrome
      title="Policy of the Week"
      lead="One high-impact Windows security baseline policy every week — practical context, recommended values, and a direct permalink you can share."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginBottom: 18 }}>
        <a className="pf-btn pf-btn-sm" href="/tools/policyforge/weekly/feed.xml">
          Subscribe via RSS (feed.xml)
        </a>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {entries.length} weekly editions published · Generated from PolicyForge policy data
        </span>
      </p>

      <div className="pf-result-stack">
        {entries.map((entry) => (
          <article key={entry.slug} id={entry.slug} className="pf-result-card">
            <div className="pf-result-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <time dateTime={entry.date} style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-muted)' }}>
                  {entry.date} ({entry.week})
                </time>
                <code className="pf-policy-id">{entry.policy.id}</code>
                <RiskBadge risk={entry.policy.risk_level} />
                <span className="pf-cat-pill">{entry.policy.category}</span>
              </div>
              <a href={`#${entry.slug}`} style={{ fontSize: 12.5 }}>
                #{entry.slug}
              </a>
            </div>

            <h2 style={{ margin: '10px 0 6px', fontSize: '1.15rem' }}>
              <Link
                href={`/policies/${encodeURIComponent(entry.policy.id)}/`}
                style={{ color: 'var(--text)', textDecoration: 'none' }}
              >
                {entry.policy.id}: {entry.policy.name}
              </Link>
            </h2>

            <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--text)' }}>
              <strong>Why it matters now:</strong> {entry.whyNow}
            </p>
            <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {entry.summary}
            </p>

            {entry.policy.registry_path && (
              <div className="pf-kv-block" style={{ marginBottom: 12 }}>
                <div className="pf-meta-label">Registry Setting</div>
                <pre className="pf-mini-pre">
                  <code>
                    {[entry.policy.registry_path, entry.policy.registry_value]
                      .filter(Boolean)
                      .join('\n')}
                  </code>
                </pre>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
              <Link
                className="pf-btn pf-btn-sm"
                href={`/policies/${encodeURIComponent(entry.policy.id)}/`}
              >
                View full policy ({entry.policy.id})
              </Link>
              {entry.policy.mitre.slice(0, 3).map((t) => (
                <span key={t} className="pf-mitre-tag">
                  {t}
                </span>
              ))}
            </div>

            <CopyBlock text={entry.anchorUrl} />
          </article>
        ))}
      </div>
    </SiteChrome>
  );
}
