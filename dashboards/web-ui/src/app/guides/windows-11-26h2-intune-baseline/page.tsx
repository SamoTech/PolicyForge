import type { Metadata } from 'next';
import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import { fetchAllPolicies } from '@/lib/github';
import { hasDirectOmaUri, RISK_ORDER } from '@/lib/policy-types';

const CANONICAL = 'https://ossama-hashim.cv/tools/policyforge/guides/windows-11-26h2-intune-baseline/';

export const metadata: Metadata = {
  title: 'Windows 11 (24H2–26H2) & Server Intune OMA-URI Security Baseline Guide — PolicyForge',
  description:
    'Practical hardening guide for Windows 11 (24H2–26H2) and Windows Server: map Group Policy to Microsoft Intune OMA-URI CSPs, pilot safely with rollback, and verify compliance via Offline Read-Only Audit.',
  openGraph: policyForgeOpenGraph('/guides/windows-11-26h2-intune-baseline/'),
  alternates: {
    canonical: CANONICAL,
    languages: {
      en: CANONICAL,
      ar: 'https://ossama-hashim.cv/tools/policyforge/ar/windows-hardening-guide/',
      'x-default': CANONICAL,
    },
  },
};

export default async function Windows11IntuneBaselineGuidePage() {
  const policies = await fetchAllPolicies();
  const intunePolicies = policies
    .filter((p) => hasDirectOmaUri(p.oma_uri))
    .sort((a, b) => RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] || a.id.localeCompare(b.id));

  const featured = intunePolicies.slice(0, 12);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: 'Windows 11 (24H2–26H2) & Server Intune OMA-URI Security Baseline Guide',
        description:
          'Step-by-step hardening workflow covering Microsoft Intune OMA-URI CSP mappings, Group Policy parity, staged pilot rings, and Offline Read-Only Audit verification.',
        url: CANONICAL,
        inLanguage: 'en',
        author: {
          '@type': 'Person',
          name: 'Ossama Hashim',
          url: 'https://ossama-hashim.cv/',
        },
        publisher: {
          '@type': 'Person',
          name: 'Ossama Hashim',
          url: 'https://ossama-hashim.cv/',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PolicyForge', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          { '@type': 'ListItem', position: 2, name: 'Guide', item: 'https://ossama-hashim.cv/tools/policyforge/guide/' },
          { '@type': 'ListItem', position: 3, name: 'Windows 11 26H2 Intune Baseline', item: CANONICAL },
        ],
      },
    ],
  };

  return (
    <SiteChrome
      title="Windows 11 (24H2–26H2) & Server Intune OMA-URI Baseline Guide"
      lead={`Build, translate, pilot, and verify a modern Windows 11 (24H2–26H2) & Server hardening baseline using ${intunePolicies.length} direct Microsoft Intune CSP OMA-URI mappings and an Offline Read-Only Audit workflow.`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <p className="pf-staging-note" style={{ marginBottom: 18 }}>
        <strong>Workflow summary:</strong> Start with an{' '}
        <Link href="/tool/">Offline Read-Only Audit</Link> (<code>PolicyForge-Audit.ps1</code>), translate legacy Group Policy keys in the{' '}
        <Link href="/translate/">GPO → Intune OMA-URI Translator</Link>, pilot in a staging ring with <code>-WhatIf</code> rollback safety, and verify drift locally in{' '}
        <Link href="/compare/">Config Compare</Link>. Also available in{' '}
        <Link href="/ar/windows-hardening-guide/" lang="ar">العربية (دليل تأمين ويندوز)</Link>.
      </p>

      <section>
        <h2>1. Why modernize from legacy GPOs to Intune OMA-URI on Windows 11 (24H2–26H2)</h2>
        <p>
          Hybrid-joined and Entra-joined Windows 11 (24H2–26H2) endpoints increasingly rely on Microsoft Intune Settings Catalog and Policy CSP OMA-URIs rather than domain-only Group Policy Objects. PolicyForge maps {intunePolicies.length} of its {policies.length} documented Windows security controls directly to verified CSP OMA-URI paths alongside their classic Registry, PowerShell, LGPO.exe, and MITRE ATT&amp;CK references.
        </p>
      </section>

      <section>
        <h2>2. Four-stage deployment architecture</h2>
        <ol className="pf-steps">
          <li>
            <h3>Stage 1 — Baseline discovery (Offline Read-Only Audit)</h3>
            <p>
              Run <Link href="/tool/">PolicyForge-Audit.ps1</Link> on a representative Windows 11 (24H2–26H2) or Windows Server host. The script is strictly read-only, runs offline with SHA-256 verification, and outputs both an HTML summary and a CSV you can drop into <Link href="/compare/">Config Compare</Link>.
            </p>
          </li>
          <li>
            <h3>Stage 2 — Translate GPO &amp; Registry keys to Intune OMA-URI</h3>
            <p>
              Open the <Link href="/translate/">GPO → Intune Translator</Link> to copy exact <code>./Device/Vendor/MSFT/Policy/Config/...</code> OMA-URI paths, integer/string data types, and ready-to-import Custom Configuration Profile JSON.
            </p>
          </li>
          <li>
            <h3>Stage 3 — Pilot ring &amp; rollback readiness</h3>
            <p>
              Assign the baseline to a 5–10 device pilot ring first. For standalone or server builds where Intune is not used, export a PolicyForge Quick Pack with <code>.ps1</code>, <code>LGPO.exe</code>, and <code>.rollback.ps1</code> (supports <code>-WhatIf</code> preview and automatic registry backups).
            </p>
          </li>
          <li>
            <h3>Stage 4 — Re-audit &amp; continuous compliance</h3>
            <p>
              Re-run <code>PolicyForge-Audit.ps1</code> after pilot sign-off to confirm zero Critical/High regressions and map remaining controls against <Link href="/compliance/">CIS / NIST / ISO 27001</Link> and <Link href="/mitre/">MITRE ATT&amp;CK</Link>.
            </p>
          </li>
        </ol>
      </section>

      <section>
        <h2>3. Priority Critical &amp; High Intune OMA-URI controls ({featured.length} featured)</h2>
        <p>
          Each policy below includes a direct Microsoft Intune OMA-URI mapping verified in the PolicyForge dataset:
        </p>
        <div className="pf-result-stack">
          {featured.map((p) => (
            <article key={p.id} className="pf-result-card">
              <div className="pf-result-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <code className="pf-policy-id">{p.id}</code>
                  <span className={`pf-risk-badge is-${p.risk_level.toLowerCase()}`}>{p.risk_level}</span>
                  <span className="pf-cat-pill">{p.category}</span>
                </div>
                <Link href={`/policies/${encodeURIComponent(p.id)}/`} className="pf-result-link">
                  Inspect policy →
                </Link>
              </div>
              <h3 style={{ margin: '8px 0 4px', fontSize: '1.05rem' }}>
                <Link href={`/policies/${encodeURIComponent(p.id)}/`} style={{ color: 'var(--text)', textDecoration: 'none' }}>
                  {p.name}
                </Link>
              </h3>
              {p.oma_uri && (
                <div className="pf-ltr-snippet">
                  <code>{p.oma_uri}</code>
                </div>
              )}
            </article>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          <Link className="pf-btn" href="/translate/">
            Open full GPO → Intune OMA-URI Translator ({intunePolicies.length} mapped)
          </Link>
        </p>
      </section>
    </SiteChrome>
  );
}
