'use client';

import { hasDirectOmaUri, type Policy } from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

interface PolicyRowProps {
  policy: Policy;
  onOpen: (policy: Policy) => void;
}

export default function PolicyRow({ policy, onOpen }: PolicyRowProps) {
  const hasOma = hasDirectOmaUri(policy.oma_uri);

  return (
    <button
      type="button"
      className="pf-list-row"
      onClick={() => onOpen(policy)}
    >
      <span className="pf-policy-id">{policy.id}</span>
      <span className="pf-list-name">{policy.name}</span>
      <span className="pf-list-cat pf-list-col-hide-md">{policy.category}</span>
      <span className="pf-list-col-hide-md" style={{ fontSize: 12, color: hasOma ? 'var(--risk-low)' : 'var(--text-muted)', fontWeight: hasOma ? 600 : 400 }}>
        {hasOma ? 'Intune ✓' : '—'}
      </span>
      <RiskBadge risk={policy.risk_level} />
    </button>
  );
}
