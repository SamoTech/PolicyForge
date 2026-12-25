'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, Download, FileCode2, FileSpreadsheet, FileText, RotateCcw, Shield, Trash2, X } from 'lucide-react';
import {
  hasDirectOmaUri,
  hasExportableRegistry,
  hasMachineMapping,
  hasPowerShellEnforcement,
  NO_MAPPING_REASON,
  type Policy,
} from '@/lib/policy-types';
import {
  downloadTextFile,
  generateIntuneCsv,
  generateLgpoBundle,
  generatePowerShellBundle,
  generateRegBundle,
  generateRollbackScript,
} from '@/lib/exporter';
import RiskBadge from './RiskBadge';

interface BaselineDrawerProps {
  policies: Policy[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onKeepUsable?: () => void;
  onClear: () => void;
}

export default function BaselineDrawer({
  policies,
  onClose,
  onRemove,
  onKeepUsable,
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

  const psCount = policies.filter((p) => hasPowerShellEnforcement(p)).length;
  const regCount = policies.filter((p) => hasExportableRegistry(p)).length;
  const intuneCount = policies.filter((p) => hasDirectOmaUri(p.oma_uri)).length;
  const unmappable = policies.filter((p) => !hasMachineMapping(p));
  const usableCount = policies.length - unmappable.length;

  const handleDownload = (
    filename: string,
    content: string | null,
    mimeType: string,
  ) => {
    if (!content) return;
    downloadTextFile(filename, content, mimeType);
  };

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
        {unmappable.length > 0 && (
          <div className="pf-export-alert" role="alert">
            <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1 }}>
              <strong>
                {usableCount === 0
                  ? 'Export blocked: no selected policies have machine-applicable mappings.'
                  : 'Some selected policies have no machine-applicable mapping and will be skipped:'}
              </strong>{' '}
              <span>
                {unmappable.map((p) => p.id).join(', ')} ({NO_MAPPING_REASON}).
              </span>
              {usableCount > 0 && onKeepUsable && (
                <div style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="pf-secondary-btn"
                    onClick={onKeepUsable}
                    style={{ padding: '4px 10px', fontSize: 12 }}
                  >
                    Export only the usable ones ({usableCount})
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="pf-export-grid">
          <button
            type="button"
            className="pf-export-card"
            disabled={psCount === 0}
            aria-disabled={psCount === 0}
            title={psCount === 0 ? 'No selected policies include PowerShell enforcement scripts' : undefined}
            onClick={() =>
              handleDownload(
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
            <span>
              {psCount === 0
                ? '0 of ' + policies.length + ' — unavailable'
                : `${psCount} of ${policies.length} include enforcement scripts`}
            </span>
          </button>

          <button
            type="button"
            className="pf-export-card"
            disabled={regCount === 0}
            aria-disabled={regCount === 0}
            title={regCount === 0 ? 'No selected policies have exportable HKLM/HKCU registry entries' : undefined}
            onClick={() =>
              handleDownload(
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
            <span>
              {regCount === 0
                ? '0 of ' + policies.length + ' — unavailable'
                : `${regCount} with HKLM/HKCU registry entries`}
            </span>
          </button>

          <button
            type="button"
            className="pf-export-card"
            disabled={intuneCount === 0}
            aria-disabled={intuneCount === 0}
            title={intuneCount === 0 ? 'No selected policies have direct Intune OMA-URI mappings' : undefined}
            onClick={() =>
              handleDownload(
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
            <span>
              {intuneCount === 0
                ? '0 of ' + policies.length + ' — unavailable'
                : `${intuneCount} with direct OMA-URI mappings`}
            </span>
          </button>

          <button
            type="button"
            className="pf-export-card"
            disabled={regCount === 0}
            aria-disabled={regCount === 0}
            title={regCount === 0 ? 'No selected policies have exportable HKLM/HKCU registry entries for LGPO.exe' : undefined}
            onClick={() =>
              handleDownload(
                'policyforge-baseline.lgpo.txt',
                generateLgpoBundle(policies),
                'text/plain;charset=utf-8',
              )
            }
          >
            <div className="pf-export-head">
              <Shield size={18} />
              <strong>LGPO.exe (.txt)</strong>
              <Download size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <span>
              {regCount === 0
                ? '0 of ' + policies.length + ' — unavailable'
                : `${regCount} ready for LGPO.exe /t`}
            </span>
          </button>

          <button
            type="button"
            className="pf-export-card"
            style={{ gridColumn: '1 / -1' }}
            disabled={regCount === 0}
            aria-disabled={regCount === 0}
            title={
              regCount === 0
                ? 'No selected policies have HKLM/HKCU registry values to roll back'
                : 'Generate a safe rollback script with -WhatIf dry-run preview and automatic pre-rollback .reg backup'
            }
            onClick={() =>
              handleDownload(
                'policyforge-rollback.ps1',
                generateRollbackScript(policies),
                'text/plain;charset=utf-8',
              )
            }
          >
            <div className="pf-export-head">
              <RotateCcw size={18} />
              <strong>Safe Rollback Script (.rollback.ps1)</strong>
              <Download size={14} style={{ marginLeft: 'auto' }} />
            </div>
            <span>
              {regCount === 0
                ? '0 of ' + policies.length + ' — unavailable'
                : `${regCount} reversible registry policies · supports -WhatIf dry-run & auto .reg backup`}
            </span>
          </button>
        </div>

        <p className="pf-staging-note">
          Always review exported scripts and validate them in a staging OU or pilot ring before deploying to production endpoints.
        </p>

        <div className="pf-basket-list">
          {policies.map((p) => {
            const mappable = hasMachineMapping(p);
            return (
              <div key={p.id} className="pf-basket-item">
                <span className="pf-policy-id" style={{ minWidth: 76 }}>{p.id}</span>
                <span className="pf-list-name" style={{ flex: 1 }}>
                  {p.name}
                  {!mappable && (
                    <span className="pf-unmappable-note"> — security-template only</span>
                  )}
                </span>
                <RiskBadge risk={p.risk_level} />
                <button
                  type="button"
                  className="pf-icon-btn"
                  onClick={() => onRemove(p.id)}
                  aria-label={`Remove ${p.id} from baseline`}
                  style={{ width: 32, height: 32 }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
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
