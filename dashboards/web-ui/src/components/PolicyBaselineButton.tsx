'use client';

import { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { NO_MAPPING_REASON } from '@/lib/policy-types';

const BASKET_KEY = 'policyforge-baseline-ids';

interface PolicyBaselineButtonProps {
  policyId: string;
  canExport: boolean;
}

export default function PolicyBaselineButton({
  policyId,
  canExport,
}: PolicyBaselineButtonProps) {
  const [selected, setSelected] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BASKET_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.includes(policyId)) {
        setSelected(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, [policyId]);

  const toggle = () => {
    if (!canExport && !selected) return;
    try {
      const raw = localStorage.getItem(BASKET_KEY);
      const current: string[] = raw && Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : [];
      const next = current.includes(policyId)
        ? current.filter((id) => id !== policyId)
        : [...current, policyId];
      if (next.length > 0) {
        localStorage.setItem(BASKET_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(BASKET_KEY);
      }
      setSelected(next.includes(policyId));
    } catch {
      setSelected((s) => !s);
    }
  };

  const isDisabled = !canExport && !selected;

  return (
    <button
      type="button"
      className={`pf-btn pf-btn-inline${selected ? ' is-selected' : ''}${isDisabled ? ' is-disabled' : ''}`}
      aria-pressed={canExport || selected ? selected : undefined}
      aria-disabled={isDisabled ? 'true' : undefined}
      data-tooltip={isDisabled ? NO_MAPPING_REASON : undefined}
      title={isDisabled ? NO_MAPPING_REASON : selected ? 'Remove from baseline basket' : 'Add to baseline basket'}
      onClick={toggle}
    >
      {selected ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <Plus size={14} strokeWidth={2.3} aria-hidden="true" />}
      <span>{selected ? 'In Baseline Basket' : isDisabled ? 'Not Exportable' : 'Add to Baseline'}</span>
    </button>
  );
}
