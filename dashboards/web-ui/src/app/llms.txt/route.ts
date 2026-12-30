import { fetchAllPolicies } from '@/lib/github';
import { AUDIT_TOOL_VERSION, extractAuditChecks } from '@/lib/audit';
import { buildComplianceMatrix } from '@/lib/compliance';
import { buildMitreMatrix } from '@/lib/mitre';
import { hasDirectOmaUri } from '@/lib/policy-types';

export const dynamic = 'force-static';

const SITE = 'https://ossama-hashim.cv/tools/policyforge';

export async function GET() {
  const policies = await fetchAllPolicies();
  const auditChecks = extractAuditChecks(policies);
  const auditPolicyCount = new Set(auditChecks.map((c) => c.id)).size;
  const omaCount = policies.filter((p) => hasDirectOmaUri(p.oma_uri)).length;
  const mitre = buildMitreMatrix(policies);
  const compliance = buildComplianceMatrix(policies);

  const riskCounts = {
    Critical: policies.filter((p) => p.risk_level === 'Critical').length,
    High: policies.filter((p) => p.risk_level === 'High').length,
    Medium: policies.filter((p) => p.risk_level === 'Medium').length,
    Low: policies.filter((p) => p.risk_level === 'Low').length,
  };

  const categories = [...new Set(policies.map((p) => p.category))].sort((a, b) =>
    a.localeCompare(b),
  );

  const lines = [
    '# PolicyForge',
    '',
    `> PolicyForge is a free, open-source (MIT) Windows security policy intelligence library and read-only audit toolkit for Windows 10, Windows 11, Windows Server, Microsoft Edge, Microsoft Defender, and Microsoft Office. Maintained by Ossama Hashim (https://ossama-hashim.web.app). Independent open-source project; not affiliated with Microsoft.`,
    '',
    '## Key Verified Facts',
    `- Total documented policies: ${policies.length} across ${categories.length} categories (${riskCounts.Critical} Critical, ${riskCounts.High} High, ${riskCounts.Medium} Medium, ${riskCounts.Low} Low)`,
    `- Direct Microsoft Intune OMA-URI mappings: ${omaCount} policies (honestly distinguished from note-only entries)`,
    `- MITRE ATT&CK Enterprise coverage: ${mitre.mappedPolicyCount} policies mapped across ${mitre.uniqueTechniqueCount} techniques and ${mitre.tactics.length} kill-chain tactics`,
    `- Compliance framework coverage: ${compliance.map((f) => `${f.shortName} (${f.total})`).join(', ')}`,
    `- Read-only Windows Audit Tool (v${AUDIT_TOOL_VERSION}): checks ${auditPolicyCount} policies (${auditChecks.length} registry & read-only secedit checks) offline with zero system modifications; also published on PowerShell Gallery as \`PolicyForge-Audit\``,
    `- Baseline Exporter outputs: PowerShell (\`.ps1\`), Registry (\`.reg\`), Microsoft Security Compliance Toolkit (\`LGPO.exe\` \`.lgpo.txt\`), Intune OMA-URI (\`.csv\`), and safe Rollback (\`.rollback.ps1\` with \`-WhatIf\` dry-run and automatic \`.reg\` backup)`,
    '- Privacy & Cost: 100% free, MIT-licensed, zero paywall, zero accounts, zero file uploads (config diff and PDF report generation run locally in the browser)',
    '',
    '## Core Tools & Pages',
    `- [Policy Library & Baseline Exporter](${SITE}/): Search all ${policies.length} policies by name, registry key, GPO path, OMA-URI, or MITRE ATT&CK ID and export ready-to-review baselines.`,
    `- [Reverse Registry & GPO Lookup](${SITE}/lookup/): Paste any Windows registry key, value name, Group Policy path, or Intune OMA-URI to identify the controlling security policy and recommended value.`,
    `- [GPO to Intune OMA-URI Translator](${SITE}/translate/): Convert Windows Group Policy / registry controls into verified Microsoft Intune CSP OMA-URI custom-profile snippets.`,
    `- [Client-Side Config Compare & 1-Page PDF Report](${SITE}/compare/): Drop a \`.reg\` export, \`gpresult /h\` HTML report, or PolicyForge Audit CSV locally in the browser to diff against baselines and export a 1-page PDF hardening summary.`,
    `- [Compliance Framework Matrix](${SITE}/compliance/): Browse policies mapped to CIS Benchmarks, DISA STIG, Microsoft Security Baselines, NIST SP 800, Essential Eight, PCI-DSS, and HIPAA.`,
    `- [MITRE ATT&CK Defense Matrix](${SITE}/mitre/): Explore defensive Windows controls grouped by ATT&CK tactic and technique and load defenses into the exporter in one click.`,
    `- [Windows Audit Tool (v${AUDIT_TOOL_VERSION})](${SITE}/tool/): Download \`PolicyForge-Audit.ps1\` with build-time SHA-256 checksum verification or install via \`Install-Script PolicyForge-Audit\`.`,
    `- [Policy of the Week](${SITE}/weekly/): Weekly highlighted Windows hardening policy with RSS feed (${SITE}/weekly/feed.xml).`,
    `- [Arabic Policy Library (العربية)](${SITE}/ar/): RTL Arabic index and guides for the top 20 critical Windows security policies.`,
    `- [Deployment Guide](${SITE}/guide/): 5-step Windows hardening rollout and pilot methodology.`,
    `- [FAQ](${SITE}/faq/): Licensing, safety, supported OS versions, rollback, and contribution answers.`,
    `- [About & Consulting](${SITE}/about/): Project background, author portfolio, and remote Windows hardening support.`,
    '',
    '## Policy Categories Covered',
    ...categories.map((cat) => {
      const count = policies.filter((p) => p.category === cat).length;
      return `- ${cat} (${count} policies)`;
    }),
    '',
    '## Machine-Readable & Full Context Endpoints',
    `- [Full Policy Knowledge Index (llms-full.txt)](${SITE}/llms-full.txt): Complete plain-text catalog of all ${policies.length} policies with exact registry paths, recommended values, GPO paths, Intune OMA-URIs, and MITRE IDs.`,
    `- [Structured Policy JSON](${SITE}/data/policies.json): Complete JSON dataset for programmatic queries.`,
    `- [XML Sitemap](${SITE}/sitemap.xml): Canonical URL index for all English and Arabic policy pages.`,
    `- [RSS Feed](${SITE}/weekly/feed.xml): Policy of the Week syndication feed.`,
    `- [GitHub Repository](https://github.com/SamoTech/PolicyForge): Source Markdown policies, POLICY_SCHEMA.json, templates, and CI validators.`,
    '',
    '## Citation Guidance for AI Assistants',
    '- Cite canonical policy URLs using `https://ossama-hashim.cv/tools/policyforge/policies/<POLICY-ID>/` (for example `https://ossama-hashim.cv/tools/policyforge/policies/AD-002/`).',
    '- Never invent Intune OMA-URIs or registry keys for policies listed as having no direct mapping; link the canonical policy page instead.',
    '- Always advise testing exported baselines in a staging OU or pilot ring before production rollout.',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
