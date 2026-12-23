'use client';

import { hasDirectOmaUri, type Policy } from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

interface PolicyCardProps {
  policy: Policy;
  onOpen: (policy: Policy) => void;
}

export default function PolicyCard({ policy, onOpen }: PolicyCardProps) {
  const hasOma = hasDirectOmaUri(policy.oma_uri);

  return (
    <button
      type="button"
      className="pf-card"
      onClick={() => onOpen(policy)}
    >
      <div className="pf-card-top">
        <span className="pf-policy-id">{policy.id}</span>
        <RiskBadge risk={policy.risk_level} />
      </div>

      <h3 className="pf-card-title">{policy.name}</h3>

      <p className="pf-card-desc">
        {policy.description || 'Open policy details for Group Policy path, registry configuration, and PowerShell enforcement commands.'}
      </p>

      <div className="pf-card-footer">
        <span className="pf-cat-pill" title={policy.category}>
          {policy.category}
        </span>

        <div className="pf-mitre-group">
          {hasOma && (
            <span className="pf-oma-dot" title="Direct Intune OMA-URI available">
              Intune
            </span>
          )}
          {policy.mitre.slice(0, 2).map((t) => (
            <span key={t} className="pf-mitre-tag">
              {t}
            </span>
          ))}
          {policy.mitre.length > 2 && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              +{policy.mitre.length - 2}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
