'use client';

import { Check, Plus } from 'lucide-react';
import {
  hasDirectOmaUri,
  hasMachineMapping,
  NO_MAPPING_REASON,
  type Policy,
} from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

interface PolicyCardProps {
  policy: Policy;
  onOpen: (policy: Policy) => void;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export default function PolicyCard({
  policy,
  onOpen,
  selected = false,
  onToggleSelect,
}: PolicyCardProps) {
  const hasOma = hasDirectOmaUri(policy.oma_uri);
  const canExport = hasMachineMapping(policy);

  return (
    <article className={`pf-card${selected ? ' pf-card-selected' : ''}`}>
      <div className="pf-card-top">
        <span className="pf-policy-id">{policy.id}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <RiskBadge risk={policy.risk_level} />
          {onToggleSelect && (
            <button
              type="button"
              className={`pf-basket-btn${selected ? ' is-selected' : ''}${!canExport && !selected ? ' is-disabled' : ''}`}
              aria-pressed={canExport || selected ? selected : undefined}
              aria-disabled={!canExport && !selected ? 'true' : undefined}
              data-tooltip={!canExport && !selected ? NO_MAPPING_REASON : undefined}
              aria-label={
                !canExport && !selected
                  ? `${policy.id}: ${NO_MAPPING_REASON}`
                  : selected
                    ? `Remove ${policy.id} from baseline`
                    : `Add ${policy.id} to baseline`
              }
              title={
                !canExport && !selected
                  ? NO_MAPPING_REASON
                  : selected
                    ? 'In baseline basket'
                    : 'Add to baseline basket'
              }
              onClick={() => {
                if (!canExport && !selected) return;
                onToggleSelect(policy.id);
              }}
            >
              {selected ? <Check size={13} strokeWidth={2.5} /> : <Plus size={13} strokeWidth={2.3} />}
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        className="pf-card-body-btn"
        onClick={() => onOpen(policy)}
      >
        <h3 className="pf-card-title">{policy.name}</h3>
        <p className="pf-card-desc">
          {policy.description || 'Open policy details for Group Policy path, registry configuration, and PowerShell enforcement commands.'}
        </p>
      </button>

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
    </article>
  );
}
