'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, Search, X } from 'lucide-react';
import { lookupPolicies, type LookupRecord } from '@/lib/lookup';
import RiskBadge from './RiskBadge';

const EXAMPLES = [
  'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon',
  'CachedLogonsCount',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows Defender\\Real-Time Protection',
  './Device/Vendor/MSFT/Policy/Config/Defender/AllowRealtimeMonitoring',
  'EnableMulticast',
];

export default function LookupClient({ records }: { records: LookupRecord[] }) {
  const [query, setQuery] = useState('');

  const { hits, ambiguousValueOnly } = useMemo(
    () => lookupPolicies(query, records),
    [query, records],
  );

  return (
    <div className="pf-tool-panel">
      <div className="pf-lookup-box" role="search">
        <label htmlFor="lookup-input" className="pf-meta-label" style={{ display: 'block', marginBottom: 8 }}>
          Paste a Registry key/value, GPO path, or Intune OMA-URI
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
            id="lookup-input"
            type="search"
            className="pf-search-input"
            style={{ height: 46, paddingLeft: 38, paddingRight: 40, fontSize: 14 }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              className="pf-search-clear"
              style={{ width: 32, height: 32 }}
              onClick={() => setQuery('')}
              aria-label="Clear lookup input"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="pf-example-chips" aria-label="Example lookups">
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="pf-chip-btn"
              onClick={() => setQuery(ex)}
            >
              {ex.length > 48 ? `${ex.slice(0, 46)}…` : ex}
            </button>
          ))}
        </div>
      </div>

      {ambiguousValueOnly && (
        <div className="pf-warn-banner" role="status">
          <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Matched by value name alone.</strong> Multiple Windows registry keys can share the same value name. Paste the full registry path (for example <code>HKLM\...</code>) to confirm an exact match.
          </div>
        </div>
      )}

      {!query.trim() ? (
        <div className="pf-meta-box" style={{ marginTop: 18 }}>
          <strong>How normalization works</strong>
          <p style={{ margin: '6px 0 0', fontSize: 13.5, color: 'var(--text-secondary)' }}>
            Case, forward/back slashes (<code>/</code> or <code>\</code>), PowerShell hive colons (<code>HKLM:\</code>), and long hive names (<code>HKEY_LOCAL_MACHINE</code> ↔ <code>HKLM</code>) are normalized automatically across all {records.length} PolicyForge policies.
          </p>
        </div>
      ) : hits.length === 0 ? (
        <div className="pf-empty-box" role="status">
          <h2 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>No policy covers this key yet</h2>
          <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)', fontSize: 14 }}>
            PolicyForge does not currently index <code>{query.trim()}</code>. If this is an important Windows security setting, you can request or contribute it on GitHub.
          </p>
          <a
            className="pf-btn pf-btn-sm"
            href={`https://github.com/SamoTech/PolicyForge/issues/new?title=${encodeURIComponent(`Policy request: ${query.trim()}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Request this policy on GitHub
          </a>
        </div>
      ) : (
        <div className="pf-result-stack" aria-live="polite">
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '14px 0 8px' }}>
            Found <strong>{hits.length}</strong> matching {hits.length === 1 ? 'policy' : 'policies'}
          </p>
          {hits.map(({ record, matchKind, matchedValue }) => (
            <article key={record.id} className="pf-result-card">
              <div className="pf-result-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <code className="pf-policy-id">{record.id}</code>
                  <RiskBadge risk={record.risk_level} />
                  <span className="pf-match-pill">
                    {matchKind}
                    {matchedValue ? `: ${matchedValue}` : ''}
                  </span>
                </div>
                <Link href={`/policies/${encodeURIComponent(record.id)}/`} className="pf-result-link">
                  Open policy <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <h2 style={{ margin: '8px 0 4px', fontSize: '1.05rem' }}>
                <Link href={`/policies/${encodeURIComponent(record.id)}/`} style={{ color: 'var(--text)', textDecoration: 'none' }}>
                  {record.name}
                </Link>
              </h2>
              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
                {record.summary}
              </p>

              {record.registry_path && (
                <div className="pf-kv-block">
                  <div className="pf-meta-label">Recommended Registry Setting</div>
                  <pre className="pf-mini-pre">
                    <code>
                      {[record.registry_path, record.registry_value].filter(Boolean).join('\n')}
                    </code>
                  </pre>
                </div>
              )}

              {!record.registry_path && record.policy_path && (
                <div className="pf-kv-block">
                  <div className="pf-meta-label">Group Policy Path</div>
                  <pre className="pf-mini-pre">
                    <code>{record.policy_path}</code>
                  </pre>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
