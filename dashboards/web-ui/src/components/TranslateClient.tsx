'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Search, X } from 'lucide-react';
import { normalizeRegistryPath } from '@/lib/lookup';
import type { IntuneTranslationRecord } from '@/lib/intune-translations';
import { RISK_ORDER } from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

function buildIntuneProfileJson(rec: IntuneTranslationRecord): string {
  let setting: Record<string, unknown>;
  if (rec.value_type === 'Integer' && rec.recommended_value !== null) {
    setting = {
      '@odata.type': '#microsoft.graph.omaSettingInteger',
      displayName: `${rec.id} - ${rec.name}`,
      description: rec.summary.slice(0, 200),
      omaUri: rec.oma_uri,
      value: Number.parseInt(rec.recommended_value, 10),
    };
  } else if (rec.value_type === 'Boolean' && rec.recommended_value !== null) {
    setting = {
      '@odata.type': '#microsoft.graph.omaSettingBoolean',
      displayName: `${rec.id} - ${rec.name}`,
      description: rec.summary.slice(0, 200),
      omaUri: rec.oma_uri,
      value: rec.recommended_value.toLowerCase() === 'true',
    };
  } else {
    setting = {
      '@odata.type': '#microsoft.graph.omaSettingString',
      displayName: `${rec.id} - ${rec.name}`,
      description: rec.summary.slice(0, 200),
      omaUri: rec.oma_uri,
      value: rec.recommended_value ?? '',
    };
  }

  return JSON.stringify(
    {
      '@odata.type': '#microsoft.graph.windows10CustomConfiguration',
      displayName: `PolicyForge - ${rec.id}`,
      description: `Generated from https://ossama-hashim.cv/tools/policyforge/policies/${rec.id}/`,
      omaSettings: [setting],
    },
    null,
    2,
  );
}

const EXAMPLES = [
  'Real-Time Protection',
  'LAPS',
  'Credential Guard',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\FVE',
  'SmartScreen',
  'Minimum Password Length',
];

export default function TranslateClient({
  records,
}: {
  records: IntuneTranslationRecord[];
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'mapped' | 'unmapped'>('mapped');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const mappedCount = useMemo(() => records.filter((r) => r.has_csp).length, [records]);
  const unmappedCount = records.length - mappedCount;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qNormReg = q ? normalizeRegistryPath(q) : '';

    let list = records;
    if (filter === 'mapped' && !q) list = list.filter((r) => r.has_csp);
    else if (filter === 'unmapped' && !q) list = list.filter((r) => !r.has_csp);

    if (q) {
      list = records.filter((r) => {
        if (filter === 'mapped' && !r.has_csp) return false;
        if (filter === 'unmapped' && r.has_csp) return false;
        const regNorm = r.registry_path ? normalizeRegistryPath(r.registry_path) : '';
        return (
          r.id.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.oma_uri.toLowerCase().includes(q) ||
          r.gpo_path.toLowerCase().includes(q) ||
          (qNormReg.length >= 4 && regNorm.includes(qNormReg))
        );
      });
    }

    return [...list].sort(
      (a, b) =>
        Number(b.has_csp) - Number(a.has_csp) ||
        RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] ||
        a.id.localeCompare(b.id),
    );
  }, [query, filter, records]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="pf-tool-panel">
      <div className="pf-lookup-box" role="search">
        <label htmlFor="translate-input" className="pf-meta-label" style={{ display: 'block', marginBottom: 8 }}>
          Search by GPO policy name, Policy ID, or Registry path
        </label>
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            id="translate-input"
            type="search"
            className="pf-search-input"
            style={{ height: 46, paddingLeft: 38, paddingRight: 40, fontSize: 14 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Enable Microsoft LAPS, DEF-001, or HKLM\SOFTWARE\Policies\Microsoft\FVE"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="pf-search-clear"
              style={{ width: 32, height: 32 }}
              onClick={() => setQuery('')}
              aria-label="Clear translator search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="pf-example-chips">
          <button
            type="button"
            className="pf-chip-btn"
            aria-pressed={filter === 'mapped'}
            style={filter === 'mapped' ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' } : undefined}
            onClick={() => setFilter('mapped')}
          >
            Direct OMA-URI ({mappedCount})
          </button>
          <button
            type="button"
            className="pf-chip-btn"
            aria-pressed={filter === 'all'}
            style={filter === 'all' ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' } : undefined}
            onClick={() => setFilter('all')}
          >
            All Policies ({records.length})
          </button>
          <button
            type="button"
            className="pf-chip-btn"
            aria-pressed={filter === 'unmapped'}
            style={filter === 'unmapped' ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' } : undefined}
            onClick={() => setFilter('unmapped')}
          >
            No direct CSP ({unmappedCount})
          </button>
        </div>

        <div className="pf-example-chips">
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="pf-chip-btn"
              onClick={() => {
                setFilter('all');
                setQuery(ex);
              }}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '4px 0 0' }}>
        Showing <strong>{Math.min(filtered.length, 60)}</strong> of <strong>{filtered.length}</strong> matching {filtered.length === 1 ? 'policy' : 'policies'}. Every mapping is sourced strictly from PolicyForge&apos;s documented policy library — unmapped policies are never guessed.
      </p>

      {filtered.length === 0 ? (
        <div className="pf-empty-box" role="status">
          <h2 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>No matching policies</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14 }}>
            Try switching the filter to <strong>All Policies</strong> or searching by registry path or policy ID.
          </p>
        </div>
      ) : (
        <div className="pf-result-stack">
          {filtered.slice(0, 60).map((rec) => {
            const jsonSnippet = rec.has_csp ? buildIntuneProfileJson(rec) : '';
            return (
              <article key={rec.id} className="pf-result-card">
                <div className="pf-result-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <code className="pf-policy-id">{rec.id}</code>
                    <RiskBadge risk={rec.risk_level} />
                    <span className="pf-cat-pill">{rec.category}</span>
                  </div>
                  <Link href={`/policies/${encodeURIComponent(rec.id)}/`} className="pf-result-link">
                    Policy page <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>

                <h2 style={{ margin: '8px 0 4px', fontSize: '1.05rem' }}>{rec.name}</h2>

                {rec.has_csp ? (
                  <>
                    <div className="pf-meta-grid" style={{ marginTop: 10 }}>
                      <div className="pf-meta-box" style={{ gridColumn: '1 / -1' }}>
                        <div className="pf-meta-label">Intune OMA-URI</div>
                        <code style={{ display: 'block', marginTop: 4, wordBreak: 'break-all' }}>{rec.oma_uri}</code>
                      </div>
                      <div className="pf-meta-box">
                        <div className="pf-meta-label">Data Type</div>
                        <div className="pf-meta-value">{rec.value_type ?? 'See policy page'}</div>
                      </div>
                      <div className="pf-meta-box">
                        <div className="pf-meta-label">Recommended Value</div>
                        <div className="pf-meta-value">
                          {rec.recommended_value !== null ? <code>{rec.recommended_value}</code> : 'See policy page'}
                        </div>
                      </div>
                    </div>

                    <div className="pf-kv-block">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span className="pf-meta-label">Intune Custom Profile JSON (Microsoft Graph)</span>
                        <button
                          type="button"
                          className="pf-btn pf-btn-sm"
                          onClick={() => handleCopy(jsonSnippet, rec.id)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                        >
                          {copiedId === rec.id ? <Check size={13} /> : <Copy size={13} />}
                          {copiedId === rec.id ? 'Copied JSON' : 'Copy JSON'}
                        </button>
                      </div>
                      <pre className="pf-mini-pre">
                        <code>{jsonSnippet}</code>
                      </pre>
                    </div>
                  </>
                ) : (
                  <div className="pf-staging-note" style={{ marginTop: 10 }}>
                    <strong>No direct CSP equivalent</strong> documented in PolicyForge for this policy. Use a PowerShell remediation script or check{' '}
                    <Link href={`/policies/${encodeURIComponent(rec.id)}/`}>
                      {rec.id} details
                    </Link>{' '}
                    for Group Policy and PowerShell options.
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
