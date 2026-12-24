'use client';

import { useState, type DragEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, FileDown, FileUp, ShieldCheck } from 'lucide-react';
import {
  decodeRegOrHtmlBytes,
  diffRegistryAgainstBaseline,
  generateSampleRegMissingThree,
  parseAuditCsv,
  parseGpresultHtml,
  parseRegText,
  type BaselineCheck,
  type CompareResult,
} from '@/lib/compare';
import { downloadOnePagePdf } from '@/lib/pdf-report';
import RiskBadge from './RiskBadge';
import ConsultingCta from './ConsultingCta';

export default function CompareClient({ checks }: { checks: BaselineCheck[] }) {
  const [result, setResult] = useState<CompareResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'NonCompliant' | 'Missing'>('all');

  const uniquePolicies = new Set(checks.map((c) => c.policyId)).size;

  const processFile = async (file: File) => {
    setError(null);
    try {
      const buf = await file.arrayBuffer();
      const text = decodeRegOrHtmlBytes(buf);
      const lowerName = file.name.toLowerCase();

      if (lowerName.endsWith('.csv')) {
        setResult(parseAuditCsv(text, file.name, checks));
        return;
      }

      if (lowerName.endsWith('.html') || lowerName.endsWith('.htm') || /<html/i.test(text.slice(0, 500))) {
        const { machineName, entries } = parseGpresultHtml(text);
        setResult(
          diffRegistryAgainstBaseline(entries, checks, file.name, 'gpresult', machineName),
        );
        return;
      }

      const entries = parseRegText(text);
      if (entries.size === 0) {
        setError('Could not find any [HKEY_...] registry entries in that file. Export with regedit /e or upload a PolicyForge-Audit CSV.');
        return;
      }
      setResult(
        diffRegistryAgainstBaseline(
          entries,
          checks,
          file.name,
          'reg',
          file.name.replace(/\.reg$/i, ''),
        ),
      );
    } catch {
      setError('Unable to read that file in your browser.');
    }
  };

  const handleLoadSample = () => {
    setError(null);
    const sample = generateSampleRegMissingThree(checks);
    const entries = parseRegText(sample.content);
    setResult(
      diffRegistryAgainstBaseline(entries, checks, sample.filename, 'reg', 'WORKSTATION-PILOT-01'),
    );
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  const visibleFindings = result
    ? result.findings.filter((f) => statusFilter === 'all' || f.status === statusFilter)
    : [];

  return (
    <div className="pf-tool-panel">
      <div className="pf-staging-note" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ShieldCheck size={16} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--primary-text)' }} />
        <span>
          <strong>100% client-side:</strong> your file is parsed locally in your browser and <strong>never uploaded</strong>. No network request carries file contents.
        </span>
      </div>

      <div
        className={`pf-dropzone${dragging ? ' is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <FileUp size={26} aria-hidden="true" style={{ color: 'var(--primary-text)', margin: '0 auto 8px' }} />
        <p style={{ margin: '0 0 6px', fontWeight: 600 }}>
          Drop a Windows <code>.reg</code> export, <code>gpresult /h</code> HTML report, or <code>PolicyForge-Audit.csv</code>
        </p>
        <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--text-secondary)' }}>
          Compares against {checks.length} baseline checks across {uniquePolicies} documented policies (UTF-16LE and UTF-8 supported).
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <label className="pf-btn" style={{ cursor: 'pointer' }}>
            Choose file
            <input
              type="file"
              accept=".reg,.html,.htm,.csv,text/plain,text/html,text/csv"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            className="pf-secondary-btn"
            style={{ padding: '8px 14px', fontSize: 14 }}
            onClick={handleLoadSample}
          >
            Try sample .reg (3 gaps)
          </button>
        </div>
      </div>

      {error && (
        <div className="pf-export-alert" role="alert">
          {error}
        </div>
      )}

      {result && (
        <section aria-label="Comparison results" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="pf-meta-grid">
            <div className="pf-meta-box">
              <div className="pf-meta-label">Baseline Score</div>
              <div className="pf-meta-value" style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary-text)' }}>
                {result.score}%
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {result.compliantCount} of {result.totalChecks} checks match
              </div>
            </div>
            <div className="pf-meta-box">
              <div className="pf-meta-label">Non-Compliant (Different)</div>
              <div className="pf-meta-value" style={{ fontSize: 20, fontWeight: 700, color: 'var(--risk-critical)' }}>
                {result.nonCompliantCount}
              </div>
            </div>
            <div className="pf-meta-box">
              <div className="pf-meta-label">Missing (Not Configured)</div>
              <div className="pf-meta-value" style={{ fontSize: 20, fontWeight: 700 }}>
                {result.missingCount}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="pf-chip-btn"
                aria-pressed={statusFilter === 'all'}
                style={statusFilter === 'all' ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' } : undefined}
                onClick={() => setStatusFilter('all')}
              >
                All findings ({result.findings.length})
              </button>
              <button
                type="button"
                className="pf-chip-btn"
                aria-pressed={statusFilter === 'NonCompliant'}
                style={statusFilter === 'NonCompliant' ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' } : undefined}
                onClick={() => setStatusFilter('NonCompliant')}
              >
                Different ({result.nonCompliantCount})
              </button>
              <button
                type="button"
                className="pf-chip-btn"
                aria-pressed={statusFilter === 'Missing'}
                style={statusFilter === 'Missing' ? { borderColor: 'var(--primary)', color: 'var(--primary-text)', background: 'var(--primary-soft)' } : undefined}
                onClick={() => setStatusFilter('Missing')}
              >
                Missing ({result.missingCount})
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Source: <code>{result.sourceName}</code>
              </span>
              <button
                type="button"
                className="pf-btn pf-btn-sm"
                onClick={() => downloadOnePagePdf(result)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <FileDown size={14} aria-hidden="true" />
                Download 1-Page PDF Report
              </button>
            </div>
          </div>

          {visibleFindings.length === 0 ? (
            <div className="pf-empty-box" role="status">
              <strong>No gaps in this filter.</strong> All checked settings match the PolicyForge baseline.
            </div>
          ) : (
            <div className="pf-result-stack" data-testid="compare-findings">
              {visibleFindings.map((f) => (
                <article
                  key={`${f.check.policyId}-${f.check.valueName}`}
                  className="pf-result-card"
                >
                  <div className="pf-result-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <code className="pf-policy-id">{f.check.policyId}</code>
                      <RiskBadge risk={f.check.risk} />
                      <span className="pf-match-pill">
                        {f.status === 'NonCompliant' ? 'Different value' : 'Missing'}
                      </span>
                    </div>
                    <Link
                      href={`/policies/${encodeURIComponent(f.check.policyId)}/`}
                      className="pf-result-link"
                    >
                      Fix guide <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                  <h3 style={{ margin: '8px 0 4px', fontSize: '1rem' }}>{f.check.policyName}</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                    <code>{f.check.registryPath}</code> → <code>{f.check.valueName}</code>
                  </div>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8, fontSize: 13 }}>
                    <span>
                      Expected: <code>{f.check.expected}</code>
                    </span>
                    <span>
                      Actual: <code>{f.actual ?? 'Not configured'}</code>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}

          <ConsultingCta />
        </section>
      )}
    </div>
  );
}
