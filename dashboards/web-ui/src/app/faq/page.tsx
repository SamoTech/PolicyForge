import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import { fetchAllPolicies } from '@/lib/github';
import { extractAuditChecks } from '@/lib/audit';
import { hasDirectOmaUri } from '@/lib/policy-types';

export const metadata: Metadata = {
  title: 'FAQ — PolicyForge',
  description:
    'Common questions about PolicyForge: Windows audit safety, GPO to Intune OMA-URI conversion, safe PowerShell rollback, CIS/DISA STIG/MITRE ATT&CK coverage, and MIT licensing.',
  openGraph: policyForgeOpenGraph('/faq/'),
  alternates: { canonical: '/faq/' },
};

export default async function FaqPage() {
  const policies = await fetchAllPolicies();
  const auditChecks = extractAuditChecks(policies);
  const auditPolicies = new Set(auditChecks.map((c) => c.id)).size;
  const omaCount = policies.filter((p) => hasDirectOmaUri(p.oma_uri)).length;

  const FAQ: [string, string][] = [
    [
      'What is PolicyForge?',
      `PolicyForge is a free, open-source (MIT) library of ${policies.length} Windows security policies across 25 categories. Each policy documents the Group Policy path, registry key, direct Microsoft Intune OMA-URI where available (${omaCount} policies), PowerShell enforce/verify snippets, compliance references, MITRE ATT&CK mapping, and calibrated risk level.`,
    ],
    [
      'Is it safe to run the PolicyForge Windows Audit Tool?',
      `Yes. PolicyForge-Audit.ps1 is strictly read-only and runs offline. It checks ${auditPolicies} policies (${auditChecks.length} registry and read-only secedit checks) without modifying Windows, writes an HTML report and CSV to your Desktop, and publishes a build-time SHA-256 hash on /tool/ as well as verified releases on GitHub and PowerShell Gallery.`,
    ],
    [
      'How do I convert a Windows Group Policy (GPO) to a Microsoft Intune OMA-URI?',
      `Open the GPO to Intune Translator (/translate/), search by policy name or registry path, and copy the verified OMA-URI, data type, and custom-profile JSON snippet. PolicyForge honestly flags policies with no direct CSP equivalent instead of inventing mappings.`,
    ],
    [
      'How do I safely roll back hardened Windows registry settings?',
      'In the Baseline Exporter, download the Safe Rollback Script (.rollback.ps1). It supports PowerShell -WhatIf dry-run previews and automatically runs reg.exe export to back up every touched key into $env:TEMP before removing enforced registry values.',
    ],
    [
      'How can I audit or compare policies against CIS Benchmarks, DISA STIG, or MITRE ATT&CK?',
      'Use the Compliance Framework Matrix (/compliance/) to filter by CIS, DISA STIG, Microsoft Security Baseline, NIST SP 800, Essential Eight, PCI-DSS, or HIPAA, or open the MITRE ATT&CK Defense Matrix (/mitre/) to map controls by adversary tactic and technique. You can also drop a .reg export, gpresult /h HTML report, or Audit CSV into /compare/ locally in your browser to generate a 1-page PDF report.',
    ],
    [
      'Will applying policies break legacy applications?',
      'Some strict controls (such as disabling TLS 1.0/1.1, SMBv1, PowerShell v2, or RC4 Kerberos) can impact legacy services. Always pilot in a staging OU or test VM first, review the Verify tab, and keep the generated .rollback.ps1 handy.',
    ],
    [
      'Which Windows versions are covered?',
      'Windows 10, Windows 11, and Windows Server (plus Microsoft Defender, Microsoft Edge, Microsoft Office, and Active Directory Domain Controllers). The "Applies to" field on each policy page lists exact OS scope.',
    ],
    [
      'Do you collect or upload my files or registry data?',
      'No accounts, no backend database, and zero file uploads. The Config Compare tool (/compare/), PDF report generator, and offline Windows Audit Tool run 100% locally on your machine. The website uses Vercel Web Analytics and Google Analytics 4 (GA4) for aggregate traffic and search analytics only — see /privacy/ for details.',
    ],
    [
      'How do I contribute a policy and what license is it under?',
      'PolicyForge is 100% free for personal and commercial use under the MIT License. Open a pull request on GitHub following POLICY_SCHEMA.json and CONTRIBUTING.md — automated CI validates every policy file.',
    ],
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };

  return (
    <SiteChrome title="Frequently asked questions">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {FAQ.map(([q, a]) => (
        <details key={q} className="pf-faq">
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </SiteChrome>
  );
}
