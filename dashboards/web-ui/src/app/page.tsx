// Server Component — passes only the first 40 lightweight policy cards + precomputed stats
// so initial HTML stays well under 150 KB; Dashboard fetches /data/policies.json after first paint.
import type { Metadata } from 'next';
import { fetchAllPolicies } from '@/lib/github';
import { extractAuditChecks } from '@/lib/audit';
import {
  getPolicySummary,
  hasDirectOmaUri,
  hasMachineMapping,
  RISK_ORDER,
  type InitialDashboardStats,
  type PolicyCardData,
  type RiskLevel,
} from '@/lib/policy-types';
import Dashboard from '@/components/Dashboard';

export const metadata: Metadata = {
  title: 'PolicyForge — Windows 11 (24H2–26H2) & Server Hardening, Intune OMA-URI & Offline Read-Only Audit',
  description:
    'Open-source Windows 11 (24H2–26H2) & Server security baseline library with Group Policy, Registry, PowerShell, Intune OMA-URI mappings, MITRE ATT&CK coverage, and an Offline Read-Only Audit script.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      ar: '/ar/',
      'x-default': '/',
    },
  },
};

const INITIAL_CARD_COUNT = 40;

export default async function Home() {
  const policies = await fetchAllPolicies();
  const auditChecks = extractAuditChecks(policies);

  const riskCounts: Record<RiskLevel, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const catMap = new Map<string, number>();
  let intuneCount = 0;
  let mitreCount = 0;

  for (const p of policies) {
    riskCounts[p.risk_level] = (riskCounts[p.risk_level] ?? 0) + 1;
    catMap.set(p.category, (catMap.get(p.category) ?? 0) + 1);
    if (hasDirectOmaUri(p.oma_uri)) intuneCount++;
    if (p.mitre.length > 0) mitreCount++;
  }

  const initialStats: InitialDashboardStats = {
    total: policies.length,
    riskCounts,
    categories: [...catMap.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    intuneCount,
    mitreCount,
    auditPolicyCount: new Set(auditChecks.map((c) => c.id)).size,
    auditCheckCount: auditChecks.length,
  };

  const sorted = [...policies].sort(
    (a, b) => RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] || a.id.localeCompare(b.id),
  );

  const initialCards: PolicyCardData[] = sorted.slice(0, INITIAL_CARD_COUNT).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    risk_level: p.risk_level,
    mitre: p.mitre,
    oma_uri: p.oma_uri,
    summary: getPolicySummary(p),
    can_export: hasMachineMapping(p),
  }));

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://ossama-hashim.cv/tools/policyforge/#website',
        name: 'PolicyForge',
        url: 'https://ossama-hashim.cv/tools/policyforge/',
        description: `Open-source Windows security policy library (${policies.length} policies) with Group Policy paths, registry keys, Intune OMA-URIs, MITRE ATT&CK mappings, and a read-only Windows audit tool.`,
        inLanguage: ['en', 'ar'],
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://ossama-hashim.cv/tools/policyforge/?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Dataset',
        '@id': 'https://ossama-hashim.cv/tools/policyforge/#dataset',
        name: 'PolicyForge Windows Security Policy Dataset',
        description: `${policies.length} Windows 10, Windows 11, Windows Server, Defender, Edge, and Office security policies mapped to Group Policy, Registry, PowerShell, Intune OMA-URI (${intuneCount} direct), and MITRE ATT&CK (${mitreCount} mapped).`,
        url: 'https://ossama-hashim.cv/tools/policyforge/',
        license: 'https://github.com/SamoTech/PolicyForge/blob/main/LICENSE',
        isAccessibleForFree: true,
        creator: {
          '@type': 'Person',
          name: 'Ossama Hashim',
          url: 'https://ossama-hashim.cv',
          sameAs: ['https://github.com/SamoTech/PolicyForge', 'https://ossama-hashim.cv'],
        },
        distribution: [
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: 'https://ossama-hashim.cv/tools/policyforge/data/policies.json',
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'text/plain',
            contentUrl: 'https://ossama-hashim.cv/tools/policyforge/llms-full.txt',
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <Dashboard initialCards={initialCards} initialStats={initialStats} />
    </>
  );
}
