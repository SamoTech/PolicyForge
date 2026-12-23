'use client';

import { RISK_LEVELS, type RiskLevel } from '@/lib/policy-types';
import { RISK_DOT_COLOR } from './RiskBadge';

interface StatsBarProps {
  total: number;
  shown: number;
  riskCounts: Record<RiskLevel, number>;
  selectedRisks: RiskLevel[];
  onToggleRisk: (risk: RiskLevel) => void;
  hasFilters: boolean;
  onClearFilters: () => void;
}

export default function StatsBar({
  total,
  shown,
  riskCounts,
  selectedRisks,
  onToggleRisk,
  hasFilters,
  onClearFilters,
}: StatsBarProps) {
  return (
    <div className="pf-stats" role="region" aria-label="Policy summary">
      <span className="pf-stats-total">
        <strong>{shown}</strong>
        {shown !== total && <> of <strong>{total}</strong></>} policies
      </span>

      <div className="pf-risk-chips">
        {RISK_LEVELS.map((risk) => (
          <button
            key={risk}
            type="button"
            className="pf-risk-chip"
            aria-pressed={selectedRisks.includes(risk)}
            onClick={() => onToggleRisk(risk)}
          >
            <span
              className="pf-risk-dot"
              style={{ background: RISK_DOT_COLOR[risk] }}
              aria-hidden="true"
            />
            <span>{risk}</span>
            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>
              {riskCounts[risk] ?? 0}
            </strong>
          </button>
        ))}
      </div>

      <div className="pf-stats-meta">
        {hasFilters ? (
          <button type="button" className="pf-clear-btn" onClick={onClearFilters}>
            Clear filters
          </button>
        ) : (
          <span>Windows 10/11 · Server · Edge · Office · MIT License</span>
        )}
      </div>
    </div>
  );
}
