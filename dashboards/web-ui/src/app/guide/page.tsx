import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'How to Harden Windows with PolicyForge — Deployment Guide',
  description:
    'Step-by-step Windows hardening guide: audit a PC read-only, build a baseline, pilot with -WhatIf rollback safety, and deploy via PowerShell, .reg, LGPO.exe, Group Policy, or Intune.',
  openGraph: policyForgeOpenGraph('/guide/'),
  alternates: { canonical: '/guide/' },
};

const HOWTO_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to Harden Windows Endpoints Using PolicyForge',
  description:
    'Audit a Windows endpoint read-only, select prioritized security policies, pilot in a staging OU with rollback safety, and deploy via PowerShell, LGPO.exe, Group Policy, or Microsoft Intune.',
  step: [
    {
      '@type': 'HowToStep',
      position: 1,
      name: 'Audit where you stand',
      text: 'Run the read-only PolicyForge Windows Audit Tool (/tool/) or upload a .reg / gpresult /h export to /compare/ to identify Critical and High gaps.',
      url: 'https://ossama-hashim.cv/tools/policyforge/tool/',
    },
    {
      '@type': 'HowToStep',
      position: 2,
      name: 'Find and prioritize policies',
      text: 'Search the PolicyForge library by policy name, registry key, Intune OMA-URI, compliance framework (/compliance/), or MITRE ATT&CK tactic (/mitre/).',
      url: 'https://ossama-hashim.cv/tools/policyforge/',
    },
    {
      '@type': 'HowToStep',
      position: 3,
      name: 'Build and export your baseline',
      text: 'Add policies or pick a Quick Pack and export PowerShell (.ps1), Registry (.reg), LGPO.exe (.lgpo.txt), Intune OMA-URI (.csv), and a Safe Rollback Script (.rollback.ps1).',
      url: 'https://ossama-hashim.cv/tools/policyforge/',
    },
    {
      '@type': 'HowToStep',
      position: 4,
      name: 'Pilot in a test VM or staging OU',
      text: 'Apply the baseline to a pilot ring first, validate behavior using each policy Verify snippet, and preview rollback anytime with -WhatIf.',
    },
    {
      '@type': 'HowToStep',
      position: 5,
      name: 'Roll out and re-audit',
      text: 'Deploy via elevated PowerShell, LGPO.exe /t, Active Directory Group Policy Management, or Intune custom profiles, then re-run PolicyForge-Audit.ps1 to confirm compliance.',
    },
  ],
};

export default function GuidePage() {
  return (
    <SiteChrome title="Guide" lead="From “what should I harden?” to a tested rollout in five steps.">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOWTO_JSONLD) }}
      />
      <ol className="pf-steps">
        <li><h2>1. Audit where you stand</h2><p>Run the <Link href="/tool/">Windows Audit Tool</Link> (read-only) or drop a <code>.reg</code> / <code>gpresult /h</code> export into <Link href="/compare/">Config Compare</Link>. It scores the PC and lists Critical/High gaps.</p></li>
        <li><h2>2. Find policies</h2><p>On the <Link href="/">policies page</Link> search by name, registry key, OMA-URI or MITRE ATT&amp;CK ID, or browse by <Link href="/compliance/">Compliance Framework</Link> and <Link href="/mitre/">MITRE ATT&amp;CK Matrix</Link>.</p></li>
        <li><h2>3. Build a baseline</h2><p>Add policies or pick a Quick Pack. The Baseline Exporter generates <code>.ps1</code>, <code>.reg</code>, <code>LGPO.exe (.txt)</code>, Intune OMA-URI <code>.csv</code>, and a <code>.rollback.ps1</code> script with <code>-WhatIf</code> preview and automatic <code>.reg</code> backups.</p></li>
        <li><h2>4. Pilot first</h2><p>Apply to a test VM or a pilot staging OU. Each policy has Enforce and Verify tabs so you can confirm the effect and roll back cleanly.</p></li>
        <li><h2>5. Roll out</h2>
          <ul>
            <li><strong>Local / standalone:</strong> run the <code>.ps1</code> from an elevated PowerShell, or apply via <code>LGPO.exe /t</code>.</li>
            <li><strong>Active Directory:</strong> use the policy path shown in the policy detail with Group Policy Management.</li>
            <li><strong>Intune:</strong> import the OMA-URI CSV (or copy JSON from <Link href="/translate/">Translate</Link>) into a custom configuration profile.</li>
            <li><strong>Re-audit</strong> with the tool to verify compliance and export a 1-page PDF executive summary.</li>
          </ul>
        </li>
      </ol>
      <section style={{ marginTop: 24 }}>
        <h2>Deep-dive hardening guides</h2>
        <ul>
          <li>
            <Link href="/guides/windows-11-26h2-intune-baseline/">
              Windows 11 (24H2–26H2) &amp; Server Intune OMA-URI Baseline Guide
            </Link>{' '}
            — map GPOs to Intune CSPs, pilot with rollback safety, and verify with Offline Read-Only Audit.
          </li>
          <li>
            <Link href="/ar/windows-hardening-guide/" lang="ar">
              دليل تأمين Windows 11 وWindows Server بالعربي
            </Link>{' '}
            — Arabic RTL hardening workflow.
          </li>
        </ul>
      </section>
      <p>Questions? See the <Link href="/faq/">FAQ</Link>.</p>
    </SiteChrome>
  );
}
