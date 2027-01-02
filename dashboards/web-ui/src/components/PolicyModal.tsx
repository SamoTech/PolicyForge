'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, ExternalLink, Link2, Plus, X } from 'lucide-react';
import {
  hasDirectOmaUri,
  hasMachineMapping,
  NO_MAPPING_REASON,
  type Policy,
} from '@/lib/policy-types';
import { splitPowerShell } from '@/lib/exporter';
import RiskBadge from './RiskBadge';

type TabKey = 'powershell' | 'verify' | 'registry' | 'intune' | 'path';

interface PolicyModalProps {
  policy: Policy;
  onClose: () => void;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export default function PolicyModal({
  policy,
  onClose,
  selected = false,
  onToggleSelect,
}: PolicyModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const tabs = useMemo(() => {
    const items: Array<{ key: TabKey; label: string; content: string }> = [];
    if (policy.powershell) {
      const { enforce, verify } = splitPowerShell(policy.powershell);
      items.push({ key: 'powershell', label: verify ? 'Enforce (PS1)' : 'PowerShell', content: enforce });
      if (verify) {
        items.push({ key: 'verify', label: 'Verify (Audit)', content: verify });
      }
    }
    if (policy.registry_path || policy.registry_value) {
      const regText = [policy.registry_path, policy.registry_value].filter(Boolean).join('\n');
      items.push({ key: 'registry', label: 'Registry', content: regText });
    }
    if (hasDirectOmaUri(policy.oma_uri)) {
      items.push({ key: 'intune', label: 'Intune OMA-URI', content: policy.oma_uri });
    }
    if (policy.policy_path) {
      items.push({ key: 'path', label: 'GPO Path', content: policy.policy_path });
    }
    if (items.length === 0) {
      items.push({
        key: 'registry',
        label: 'Details',
        content: 'See the full Markdown specification on GitHub for implementation details.',
      });
    }
    return items;
  }, [policy]);

  const [activeTab, setActiveTab] = useState<TabKey>(tabs[0].key);

  useEffect(() => {
    setActiveTab(tabs[0].key);
  }, [policy.id, tabs]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const handleClose = () => {
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback();
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [onClose]);

  const activeContent = tabs.find((t) => t.key === activeTab) ?? tabs[0];

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  const policyPagePath = `/policies/${encodeURIComponent(policy.id)}/`;
  const shareUrl = `https://ossama-hashim.cv/tools/policyforge${policyPagePath}`;

  return (
    <dialog
      ref={dialogRef}
      className="pf-dialog"
      aria-labelledby="pf-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="pf-dialog-header">
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="pf-dialog-meta">
            <code
              className="pf-policy-id"
              style={{
                background: 'var(--primary-soft)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              {policy.id}
            </code>
            <RiskBadge risk={policy.risk_level} />
            <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              {policy.category}
            </span>
          </div>
          <h1 id="pf-dialog-title" className="pf-dialog-title">
            {policy.name}
          </h1>
        </div>

        <button
          type="button"
          className="pf-icon-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close policy details"
          autoFocus
        >
          <X size={18} strokeWidth={2} />
        </button>
      </div>

      <div className="pf-dialog-body">
        {policy.description && (
          <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--text-secondary)' }}>
            {policy.description}
          </p>
        )}

        <div className="pf-meta-grid">
          <div className="pf-meta-box">
            <div className="pf-meta-label">Applies To</div>
            <div className="pf-meta-value">{policy.applies_to}</div>
          </div>
          <div className="pf-meta-box">
            <div className="pf-meta-label">Compliance</div>
            <div className="pf-meta-value">
              {policy.compliance.length > 0 ? policy.compliance.join(' · ') : 'Not mapped yet'}
            </div>
          </div>
          <div className="pf-meta-box">
            <div className="pf-meta-label">Test Status</div>
            <div className="pf-meta-value">{policy.test_status}</div>
          </div>
        </div>

        {policy.mitre.length > 0 && (
          <div>
            <div className="pf-meta-label" style={{ marginBottom: 8 }}>
              MITRE ATT&amp;CK Techniques
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {policy.mitre.map((t) => (
                <a
                  key={t}
                  className="pf-mitre-tag"
                  href={`https://attack.mitre.org/techniques/${t.replace('.', '/')}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', fontSize: 12 }}
                >
                  {t}
                  <ExternalLink size={11} strokeWidth={2} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="pf-tabs" role="tablist" aria-label="Implementation details">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                className="pf-tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="pf-code-panel" role="tabpanel" style={{ marginTop: 10 }}>
            <pre className="pf-code-pre">
              <code>{activeContent.content}</code>
            </pre>
            <button
              type="button"
              className="pf-copy-btn"
              data-copied={copiedKey === activeContent.key}
              onClick={() => handleCopy(activeContent.content, activeContent.key)}
            >
              {copiedKey === activeContent.key ? (
                <>
                  <Check size={13} strokeWidth={2.5} />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={13} strokeWidth={2} />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        <p className="pf-staging-note">
          Always test policy changes in a staging OU or pilot ring before deploying to production endpoints.
        </p>
      </div>

      <div className="pf-dialog-footer" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {onToggleSelect && (() => {
            const canExport = hasMachineMapping(policy);
            const isDisabled = !canExport && !selected;
            return (
              <button
                type="button"
                className={`pf-secondary-btn${isDisabled ? ' is-disabled' : ''}`}
                aria-disabled={isDisabled ? 'true' : undefined}
                data-tooltip={isDisabled ? NO_MAPPING_REASON : undefined}
                title={isDisabled ? NO_MAPPING_REASON : undefined}
                onClick={() => {
                  if (isDisabled) return;
                  onToggleSelect(policy.id);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  fontSize: 12.5,
                  borderColor: selected ? 'var(--primary-border)' : undefined,
                  color: selected ? 'var(--primary-text)' : undefined,
                  background: selected ? 'var(--primary-soft)' : undefined,
                }}
              >
                {selected ? <Check size={13} /> : <Plus size={13} />}
                {selected ? 'In Baseline' : isDisabled ? 'Not Exportable' : 'Add to Baseline'}
              </button>
            );
          })()}
          <button
            type="button"
            className="pf-secondary-btn"
            onClick={() => handleCopy(shareUrl, 'link')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', fontSize: 12.5 }}
          >
            {copiedKey === 'link' ? <Check size={13} /> : <Link2 size={13} />}
            {copiedKey === 'link' ? 'Link Copied' : 'Copy Link'}
          </button>
          <Link
            href={policyPagePath}
            target="_blank"
            rel="noopener noreferrer"
            className="pf-secondary-btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', fontSize: 12.5, textDecoration: 'none' }}
          >
            Open Page
            <ExternalLink size={12} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        <a
          href={policy.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className="pf-primary-btn"
          style={{ textDecoration: 'none', padding: '7px 14px', fontSize: 12.5 }}
        >
          View on GitHub
          <ExternalLink size={13} strokeWidth={2} />
        </a>
      </div>
    </dialog>
  );
}
