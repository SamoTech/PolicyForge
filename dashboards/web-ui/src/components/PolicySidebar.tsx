'use client';

import Link from 'next/link';
import { RISK_LEVELS, type RiskLevel } from '@/lib/policy-types';
import { RISK_DOT_COLOR } from './RiskBadge';
import { ShieldCheck, X } from 'lucide-react';

interface PolicySidebarProps {
  open: boolean;
  isMobile: boolean;
  onClose: () => void;
  riskCounts: Record<RiskLevel, number>;
  selectedRisks: RiskLevel[];
  onToggleRisk: (risk: RiskLevel) => void;
  categories: Array<{ name: string; count: number }>;
  selectedCategories: string[];
  onToggleCategory: (category: string) => void;
  onlyIntune: boolean;
  onToggleIntune: () => void;
  intuneCount: number;
  onlyMitre: boolean;
  onToggleMitre: () => void;
  mitreCount: number;
}

export default function PolicySidebar({
  open,
  isMobile,
  onClose,
  riskCounts,
  selectedRisks,
  onToggleRisk,
  categories,
  selectedCategories,
  onToggleCategory,
  onlyIntune,
  onToggleIntune,
  intuneCount,
  onlyMitre,
  onToggleMitre,
  mitreCount,
}: PolicySidebarProps) {
  if (!open) return null;

  return (
    <>
      {isMobile && (
        <div
          className="pf-sidebar-backdrop"
          role="presentation"
          onClick={onClose}
        />
      )}

      <aside
        className={`pf-sidebar${isMobile ? ' pf-sidebar-mobile' : ''}`}
        aria-label="Filter policies"
      >
        {isMobile && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Filters</span>
            <button type="button" className="pf-icon-btn" onClick={onClose} aria-label="Close filters">
              <X size={16} />
            </button>
          </div>
        )}

        <section>
          <h2 className="pf-nav-heading">Risk Level</h2>
          <div className="pf-nav-list">
            {RISK_LEVELS.map((risk) => (
              <button
                key={risk}
                type="button"
                className="pf-nav-item"
                aria-pressed={selectedRisks.includes(risk)}
                onClick={() => onToggleRisk(risk)}
              >
                <span
                  className="pf-risk-dot"
                  style={{ background: RISK_DOT_COLOR[risk] }}
                  aria-hidden="true"
                />
                <span className="pf-nav-label">{risk}</span>
                <span className="pf-nav-count">{riskCounts[risk] ?? 0}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="pf-nav-heading">Coverage</h2>
          <div className="pf-nav-list">
            <button
              type="button"
              className="pf-nav-item"
              aria-pressed={onlyIntune}
              onClick={onToggleIntune}
            >
              <ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />
              <span className="pf-nav-label">Has Intune OMA-URI</span>
              <span className="pf-nav-count">{intuneCount}</span>
            </button>
            <button
              type="button"
              className="pf-nav-item"
              aria-pressed={onlyMitre}
              onClick={onToggleMitre}
            >
              <ShieldCheck size={14} strokeWidth={2} aria-hidden="true" />
              <span className="pf-nav-label">Has MITRE ATT&amp;CK</span>
              <span className="pf-nav-count">{mitreCount}</span>
            </button>
          </div>
        </section>

        <section style={{ flex: 1 }}>
          <h2 className="pf-nav-heading">Categories</h2>
          <div className="pf-nav-list">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                className="pf-nav-item"
                aria-pressed={selectedCategories.includes(cat.name)}
                onClick={() => onToggleCategory(cat.name)}
              >
                <span className="pf-nav-label" title={cat.name}>
                  {cat.name}
                </span>
                <span className="pf-nav-count">{cat.count}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="pf-sidebar-tools">
          <h2 className="pf-nav-heading">Tools &amp; Pages</h2>
          <div className="pf-nav-list">
            <Link className="pf-nav-item" href="/lookup/">Registry Lookup</Link>
            <Link className="pf-nav-item" href="/translate/">Intune Translator</Link>
            <Link className="pf-nav-item" href="/compare/">Config Compare</Link>
            <Link className="pf-nav-item" href="/compliance/">Compliance Matrix</Link>
            <Link className="pf-nav-item" href="/mitre/">MITRE ATT&amp;CK Matrix</Link>
            <Link className="pf-nav-item" href="/weekly/">Policy of the Week</Link>
            <Link className="pf-nav-item" href="/tool/">Windows Audit Tool</Link>
            <Link className="pf-nav-item" href="/ar/" lang="ar">المكتبة العربية (عربي)</Link>
          </div>
        </section>
      </aside>
    </>
  );
}
