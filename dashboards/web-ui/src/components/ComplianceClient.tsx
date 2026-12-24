'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, PackageCheck, Search } from 'lucide-react';
import type { ComplianceFrameworkSummary } from '@/lib/compliance';
import type { RiskLevel } from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

export default function ComplianceClient({
  frameworks,
}: {
  frameworks: ComplianceFrameworkSummary[];
}) {
  const [activeId, setActiveId] = useState(frameworks[0]?.id ?? 'cis');
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [query, setQuery] = useState('');

  const active = useMemo(
    () => frameworks.find((f) => f.id === activeId) ?? frameworks[0],
    [frameworks, activeId],
  );

  const visiblePolicies = useMemo(() => {
    if (!active) return [];
    const needle = query.trim().toLowerCase();
    return active.policies.filter((p) => {
      if (riskFilter !== 'all' && p.risk !== riskFilter) return false;
      if (!needle) return true;
      return (
        p.id.toLowerCase().includes(needle) ||
        p.name.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        p.matchedTags.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [active, riskFilter, query]);

  if (!active) return null;

  // Cap URL basket link to top 40 exportable (Critical/High first) so query string stays compact & fast
  const exportBasketIds = active.exportableIds.slice(0, 40);
  const exporterHref = `/?basket=${encodeURIComponent(exportBasketIds.join(','))}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="pf-meta-grid" role="tablist" aria-label="Compliance frameworks">
        {frameworks.map((fw) => {
          const isSelected = fw.id === active.id;
          return (
            <button
              key={fw.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className="pf-meta-box"
              onClick={() => {
                setActiveId(fw.id);
                setRiskFilter('all');
              }}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: isSelected ? 'var(--primary)' : undefined,
                background: isSelected ? 'var(--primary-soft)' : undefined,
              }}
            >
              <div className="pf-meta-label" style={{ color: isSelected ? 'var(--primary-text)' : undefined }}>
                {fw.shortName}
              </div>
              <div className="pf-meta-value" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
                {fw.total} policies
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {fw.criticalCount} Critical · {fw.highCount} High
              </div>
            </button>
          );
        })}
      </div>

      <section className="pf-lookup-box" aria-label={`${active.shortName} details`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{ maxWidth: 640 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: '1.15rem' }}>{active.name}</h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {active.description}
            </p>
          </div>
          {exportBasketIds.length > 0 && (
            <Link
              href={exporterHref}
              className="pf-btn pf-btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
            >
              <PackageCheck size={14} aria-hidden="true" />
              Load top {exportBasketIds.length} into Exporter
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 14 }}>
          <div className="pf-search-wrap" style={{ flex: '1 1 260px', maxWidth: 'none' }}>
            <span className="pf-search-icon" aria-hidden="true">
              <Search size={15} strokeWidth={2} />
            </span>
            <input
              type="search"
              className="pf-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Filter ${active.shortName} policies by ID, title, or control reference…`}
              aria-label={`Filter ${active.shortName} policies`}
            />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['all', 'Critical', 'High', 'Medium', 'Low'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className="pf-chip-btn"
                aria-pressed={riskFilter === r}
                style={
                  riskFilter === r
                    ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' }
                    : undefined
                }
                onClick={() => setRiskFilter(r)}
              >
                {r === 'all' ? `All (${active.total})` : r}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
        Showing <strong>{visiblePolicies.length}</strong> of {active.total} documented{' '}
        <strong>{active.shortName}</strong> policies (sourced strictly from each policy&apos;s Compliance References).
      </div>

      <div className="pf-result-stack" data-testid="compliance-list">
        {visiblePolicies.map((p) => (
          <article key={p.id} className="pf-result-card">
            <div className="pf-result-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <code className="pf-policy-id">{p.id}</code>
                <RiskBadge risk={p.risk} />
                <span className="pf-cat-pill">{p.category}</span>
                {p.hasOma && <span className="pf-match-pill">Intune OMA-URI</span>}
              </div>
              <Link href={`/policies/${encodeURIComponent(p.id)}/`} className="pf-result-link">
                Open policy <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <h3 style={{ margin: '8px 0 4px', fontSize: '1rem' }}>{p.name}</h3>
            <p style={{ margin: '0 0 8px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {p.summary}
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {p.matchedTags.map((tag) => (
                <span key={tag} className="pf-mitre-tag">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
