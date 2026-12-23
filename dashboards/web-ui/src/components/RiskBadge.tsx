import type { RiskLevel } from '@/lib/policy-types';

export const RISK_DOT_COLOR: Record<RiskLevel, string> = {
  Critical: 'var(--risk-critical-dot)',
  High: 'var(--risk-high-dot)',
  Medium: 'var(--risk-medium-dot)',
  Low: 'var(--risk-low-dot)',
};

export default function RiskBadge({ risk }: { risk: RiskLevel }) {
  const cls = `pf-risk-badge pf-risk-${risk.toLowerCase()}`;
  return (
    <span className={cls}>
      <span
        className="pf-risk-dot"
        style={{ background: RISK_DOT_COLOR[risk] }}
        aria-hidden="true"
      />
      {risk}
    </span>
  );
}
