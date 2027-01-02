import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import CopyBlock from '@/components/CopyBlock';
import ConsultingCta from '@/components/ConsultingCta';
import { fetchAllPolicies } from '@/lib/github';
import {
  AUDIT_RELEASE_TAG,
  AUDIT_TOOL_VERSION,
  computeAuditSha256,
  extractAuditChecks,
  generateAuditScript,
} from '@/lib/audit';

export const metadata: Metadata = {
  title: 'Windows Audit Tool (PolicyForge-Audit.ps1) — PolicyForge',
  description:
    'Free, strictly read-only PowerShell security audit script checking 123+ Windows policies (249 registry & read-only secedit checks). Verify SHA-256 or install from PowerShell Gallery.',
  openGraph: policyForgeOpenGraph('/tool/'),
  alternates: { canonical: '/tool/' },
};

export default async function ToolPage() {
  const policies = await fetchAllPolicies();
  const checks = extractAuditChecks(policies);
  const policyCount = new Set(checks.map((c) => c.id)).size;
  const regCount = checks.filter((c) => c.source === 'Registry').length;
  const secCount = checks.filter((c) => c.source === 'Secedit').length;
  const script = generateAuditScript(policies);
  const sha256 = computeAuditSha256(script);
  const url = 'https://ossama-hashim.cv/tools/policyforge/downloads/PolicyForge-Audit.ps1';
  const releaseUrl = `https://github.com/SamoTech/PolicyForge/releases/tag/${AUDIT_RELEASE_TAG}`;

  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PolicyForge Offline Read-Only Audit for Windows',
    alternateName: 'PolicyForge-Audit.ps1',
    applicationCategory: 'SecurityApplication',
    operatingSystem: 'Windows 10, Windows 11 (24H2-26H2), Windows Server',
    softwareVersion: AUDIT_TOOL_VERSION,
    url: 'https://ossama-hashim.cv/tools/policyforge/tool/',
    downloadUrl: url,
    license: 'https://github.com/SamoTech/PolicyForge/blob/main/LICENSE',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@type': 'Person',
      name: 'Ossama Hashim',
      url: 'https://ossama-hashim.cv',
    },
    description: `Free Offline Read-Only Audit PowerShell script for Windows 11 (24H2–26H2) & Server checking ${policyCount} security policies (${checks.length} automated registry and read-only secedit checks) with SHA-256 verification.`,
  };

  return (
    <SiteChrome
      title={`PolicyForge Audit for Windows (v${AUDIT_TOOL_VERSION})`}
      lead={`Checks ${policyCount} policies (${checks.length} automated checks) out of ${policies.length} documented policies in about 10 seconds. Strictly read-only: it never changes your system.`}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <p className="pf-staging-note" style={{ marginBottom: 18 }}>
        <strong>Coverage:</strong> {policyCount} of {policies.length} documented policies ({regCount} registry checks + {secCount} read-only <code>secedit /export</code> Account Policy checks). Run PowerShell as Administrator to include the <code>secedit</code> checks and full HKLM visibility.
      </p>

      <section>
        <h2>1. Download, verify, and read it first (recommended)</h2>
        <p>Download the plain-text PowerShell script, check its SHA-256 hash, inspect the code, then run it locally:</p>
        <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <a className="pf-btn" href="/tools/policyforge/downloads/PolicyForge-Audit.ps1" download="PolicyForge-Audit.ps1">
            Download PolicyForge-Audit.ps1
          </a>
          <a
            className="pf-secondary-btn"
            href={releaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', padding: '8px 14px', fontSize: 14 }}
          >
            GitHub Release ({AUDIT_RELEASE_TAG})
          </a>
        </p>

        <div className="pf-meta-box" style={{ margin: '12px 0' }}>
          <div className="pf-meta-label">SHA-256 (computed at build time from the exact served file)</div>
          <code style={{ display: 'block', marginTop: 4, wordBreak: 'break-all', fontSize: '0.84rem' }} data-testid="audit-sha256">
            {sha256}
          </code>
        </div>

        <p>Verify the downloaded file and run it in <strong>Windows PowerShell</strong> (admin is optional, but gives full HKLM visibility):</p>
        <CopyBlock text={`(Get-FileHash .\\PolicyForge-Audit.ps1 -Algorithm SHA256).Hash -eq '${sha256.toUpperCase()}'`} />
        <CopyBlock text={`powershell -ExecutionPolicy Bypass -File .\\PolicyForge-Audit.ps1`} />
      </section>

      <section>
        <h2>2. Or install from PowerShell Gallery</h2>
        <p>
          Install the exact same read-only script from the official{' '}
          <a
            href="https://www.powershellgallery.com/packages/PolicyForge-Audit"
            target="_blank"
            rel="noopener noreferrer"
          >
            PowerShell Gallery (PolicyForge-Audit)
          </a>
          :
        </p>
        <CopyBlock text="Install-Script -Name PolicyForge-Audit -Scope CurrentUser" />
        <CopyBlock text="PolicyForge-Audit.ps1" />
      </section>

      <section>
        <h2>3. Or run directly (one-liner)</h2>
        <p>
          If you have already reviewed the script and prefer a one-liner, this runs the exact same file served above (identical SHA-256):
        </p>
        <CopyBlock text={`irm ${url} | iex`} />
      </section>

      <section>
        <h2>What you get</h2>
        <ul>
          <li>A compliance score and a list of the top Critical/High gaps in the console.</li>
          <li>An HTML report and a CSV saved on your Desktop (open or share with your team).</li>
          <li>Each row shows the policy ID, registry key, expected value and actual value, so you can fix gaps using the Baseline Exporter on the policies page.</li>
        </ul>
      </section>

      <section>
        <h2>Safety</h2>
        <ul>
          <li><strong>Read-only</strong>: it only calls <code>Get-ItemProperty</code> on registry keys and never writes to the registry.</li>
          <li><strong>Offline</strong>: nothing is uploaded; reports stay on your PC.</li>
          <li>Works on Windows 10/11 and Windows Server with Windows PowerShell 5.1 or PowerShell 7.</li>
        </ul>
      </section>

      <ConsultingCta />
    </SiteChrome>
  );
}
