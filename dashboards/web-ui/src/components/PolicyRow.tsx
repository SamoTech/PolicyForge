'use client';

import { Check, Plus } from 'lucide-react';
import {
  hasDirectOmaUri,
  hasMachineMapping,
  NO_MAPPING_REASON,
  type Policy,
} from '@/lib/policy-types';
import RiskBadge from './RiskBadge';

interface PolicyRowProps {
  policy: Policy;
  onOpen: (policy: Policy) => void;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export default function PolicyRow({
  policy,
  onOpen,
  selected = false,
  onToggleSelect,
}: PolicyRowProps) {
  const hasOma = hasDirectOmaUri(policy.oma_uri);
  const canExport = hasMachineMapping(policy);

  return (
    <div className={`pf-list-row${selected ? ' pf-row-selected' : ''}`}>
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
          onToggleSelect?.(policy.id);
        }}
      >
        {selected ? <Check size={13} strokeWidth={2.5} /> : <Plus size={13} strokeWidth={2.3} />}
      </button>
      <button
        type="button"
        className="pf-list-row-btn"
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
    </div>
  );
}
