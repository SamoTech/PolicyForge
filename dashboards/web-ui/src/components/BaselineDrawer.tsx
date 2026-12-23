'use client';

import { useEffect, useRef } from 'react';
import { Download, FileCode2, FileSpreadsheet, FileText, Trash2, X } from 'lucide-react';
import { hasDirectOmaUri, type Policy } from '@/lib/policy-types';
import {
  downloadTextFile,
  generateIntuneCsv,
  generatePowerShellBundle,
  generateRegBundle,
} from '@/lib/exporter';
import RiskBadge from './RiskBadge';

interface BaselineDrawerProps {
  policies: Policy[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

export default function BaselineDrawer({
  policies,
  onClose,
  onRemove,
  onClear,
}: BaselineDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);

    let cleanupFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => { pressedOutside = outside(e); };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback();
      if (dialog.open) dialog.close();
    };
  }, [onClose]);

  const intuneCount = policies.filter((p) => hasDirectOmaUri(p.oma_uri)).length;
  const regCount = policies.filter((p) => p.registry_path && /^HK/i.test(p.registry_path)).length;
  const psCount = policies.filter((p) => Boolean(p.powershell)).length;

  return (
    <dialog
      ref={dialogRef}
      className="pf-dialog"
      aria-labelledby="pf-basket-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="pf-dialog-header">
        <div>
          <h1 id="pf-basket-title" className="pf-dialog-title">
            Baseline Exporter ({policies.length})
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            Download your selected policies as a single ready-to-review deployment bundle.
          </p>
        </div>
        <button
          type="button"
          className="pf-icon-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close baseline exporter"
          autoFocus
        >
          <X size={18} />
        </button>
      </div>

      <div className="pf-dialog-body">
        <div className="pf-export-grid">
          <button
            type="button"
            className="pf-export-card"
            onClick={() =>
              downloadTextFile(
                'policyforge-baseline.ps1',
                generatePowerShellBundle(policies),
                'text/plain;charset=utf-8',
              )
            }
          >
            <div className="pf-export-head">
              <FileCode2 size={18} />
              <strong>PowerShell (.ps1)</strong>
              <Download size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <span>{psCount} of {policies.length} include enforcement scripts</span>
          </button>

          <button
            type="button"
            className="pf-export-card"
            disabled={regCount === 0}
            onClick={() =>
              downloadTextFile(
                'policyforge-baseline.reg',
                generateRegBundle(policies),
                'text/plain;charset=utf-8',
              )
            }
          >
            <div className="pf-export-head">
              <FileText size={18} />
              <strong>Registry (.reg)</strong>
              <Download size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <span>{regCount} with HKLM/HKCU registry entries</span>
          </button>

          <button
            type="button"
            className="pf-export-card"
            disabled={intuneCount === 0}
            onClick={() =>
              downloadTextFile(
                'policyforge-intune.csv',
                generateIntuneCsv(policies),
                'text/csv;charset=utf-8',
              )
            }
          >
            <div className="pf-export-head">
              <FileSpreadsheet size={18} />
              <strong>Intune CSV (.csv)</strong>
              <Download size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <span>{intuneCount} with direct OMA-URI mappings</span>
          </button>
        </div>

        <p className="pf-staging-note">
          Always review exported scripts and validate them in a staging OU or pilot ring before deploying to production endpoints.
        </p>

        <div className="pf-basket-list">
          {policies.map((p) => (
            <div key={p.id} className="pf-basket-item">
              <span className="pf-policy-id" style={{ minWidth: 76 }}>{p.id}</span>
              <span className="pf-list-name" style={{ flex: 1 }}>{p.name}</span>
              <RiskBadge risk={p.risk_level} />
              <button
                type="button"
                className="pf-icon-btn"
                onClick={() => onRemove(p.id)}
                aria-label={`Remove ${p.id} from baseline`}
                style={{ width: 28, height: 28 }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pf-dialog-footer">
        <button
          type="button"
          className="pf-secondary-btn"
          onClick={() => {
            onClear();
            dialogRef.current?.close();
          }}
        >
          Clear basket
        </button>
        <button
          type="button"
          className="pf-primary-btn"
          onClick={() => dialogRef.current?.close()}
        >
          Done
        </button>
      </div>
    </dialog>
  );
}
