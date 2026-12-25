'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, PackageCheck, Search, ShieldAlert } from 'lucide-react';
import type { MitreMatrixData } from '@/lib/mitre';
import type { RiskLevel } from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

export default function MitreClient({ data }: { data: MitreMatrixData }) {
  const [activeTacticId, setActiveTacticId] = useState(
    data.tactics.find((t) => t.id === 'TA0006')?.id ?? data.tactics[0]?.id ?? 'TA0001',
  );
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const [query, setQuery] = useState('');

  const active = useMemo(
    () => data.tactics.find((t) => t.id === activeTacticId) ?? data.tactics[0],
    [data.tactics, activeTacticId],
  );

  const visiblePolicies = useMemo(() => {
    if (!active) return [];
    const needle = query.trim().toLowerCase();
    return active.policies.filter((p) => {
      if (selectedTech && !p.techniques.includes(selectedTech)) return false;
      if (riskFilter !== 'all' && p.risk !== riskFilter) return false;
      if (!needle) return true;
      return (
        p.id.toLowerCase().includes(needle) ||
        p.name.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle) ||
        p.techniques.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [active, selectedTech, riskFilter, query]);

  if (!active) return null;

  const activeExportIds = (
    selectedTech
      ? visiblePolicies.filter((p) => p.exportable).map((p) => p.id)
      : active.exportableIds
  ).slice(0, 40);

  const exporterHref = `/?basket=${encodeURIComponent(activeExportIds.join(','))}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="pf-meta-grid">
        <div className="pf-meta-box">
          <div className="pf-meta-label">Mapped Policies</div>
          <div className="pf-meta-value" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
            {data.mappedPolicyCount} of {data.totalPolicies}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Carrying verified ATT&amp;CK IDs
          </div>
        </div>
        <div className="pf-meta-box">
          <div className="pf-meta-label">Unique Techniques</div>
          <div className="pf-meta-value" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
            {data.uniqueTechniqueCount}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Enterprise ATT&amp;CK IDs &amp; sub-techniques
          </div>
        </div>
        <div className="pf-meta-box">
          <div className="pf-meta-label">Tactics Covered</div>
          <div className="pf-meta-value" style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>
            {data.tactics.length} kill-chain phases
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            Initial Access through Impact
          </div>
        </div>
      </div>

      <div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: 'var(--text-muted)',
            marginBottom: 8,
          }}
        >
          Select an ATT&amp;CK Tactic
        </div>
        <div className="pf-meta-grid" role="tablist" aria-label="MITRE ATT&CK tactics">
          {data.tactics.map((tactic) => {
            const isSelected = tactic.id === active.id;
            return (
              <button
                key={tactic.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className="pf-meta-box"
                onClick={() => {
                  setActiveTacticId(tactic.id);
                  setSelectedTech(null);
                  setRiskFilter('all');
                }}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  borderColor: isSelected ? 'var(--primary)' : undefined,
                  background: isSelected ? 'var(--primary-soft)' : undefined,
                }}
              >
                <div
                  className="pf-meta-label"
                  style={{
                    color: isSelected ? 'var(--primary-text)' : undefined,
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 6,
                  }}
                >
                  <span>{tactic.shortName}</span>
                  <code style={{ fontSize: 10.5, opacity: 0.8 }}>{tactic.id}</code>
                </div>
                <div className="pf-meta-value" style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>
                  {tactic.totalPolicies} policies
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {tactic.techniques.length} techniques · {tactic.criticalCount} Critical
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <section className="pf-lookup-box" aria-label={`${active.name} defensive coverage`}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ maxWidth: 660 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <ShieldAlert size={17} style={{ color: 'var(--primary-text)' }} aria-hidden="true" />
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                {active.name} ({active.id})
              </h2>
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {active.description}
            </p>
          </div>
          {activeExportIds.length > 0 && (
            <Link
              href={exporterHref}
              className="pf-btn pf-btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}
            >
              <PackageCheck size={14} aria-hidden="true" />
              Load {selectedTech ? `${selectedTech} (` : 'top '}
              {activeExportIds.length}
              {selectedTech ? ')' : ''} into Exporter
            </Link>
          )}
        </div>

        <div style={{ marginTop: 14 }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--text-muted)',
              marginBottom: 8,
            }}
          >
            Filter by Technique ({active.techniques.length}):
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="pf-chip-btn"
              aria-pressed={selectedTech === null}
              style={
                selectedTech === null
                  ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' }
                  : undefined
              }
              onClick={() => setSelectedTech(null)}
            >
              All techniques ({active.totalPolicies})
            </button>
            {active.techniques.map((tech) => {
              const activeChip = selectedTech === tech.id;
              return (
                <button
                  key={tech.id}
                  type="button"
                  className="pf-chip-btn"
                  aria-pressed={activeChip}
                  title={`${tech.id} — ${tech.name}`}
                  style={
                    activeChip
                      ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' }
                      : undefined
                  }
                  onClick={() => setSelectedTech(activeChip ? null : tech.id)}
                >
                  <code>{tech.id}</code> {tech.name} ({tech.policyCount})
                </button>
              );
            })}
          </div>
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
              placeholder={`Search within ${active.shortName} by policy ID, title, or T-code…`}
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
                {r === 'all' ? 'All risks' : r}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
        Showing <strong>{visiblePolicies.length}</strong> defensive{' '}
        {visiblePolicies.length === 1 ? 'policy' : 'policies'} for{' '}
        <strong>{selectedTech ? `${selectedTech}` : active.name}</strong>.
      </div>

      <div className="pf-result-stack" data-testid="mitre-list">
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
              {p.techniques.map((tid) => {
                const tech = active.techniques.find((t) => t.id === tid);
                return (
                  <a
                    key={tid}
                    href={tech?.url ?? `https://attack.mitre.org/techniques/${tid.replace('.', '/')}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pf-tag pf-tag-mitre"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}
                    title={`View ${tid} on MITRE ATT&CK`}
                  >
                    <span>{tid}</span>
                    {tech && <span style={{ opacity: 0.85 }}>· {tech.name}</span>}
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
