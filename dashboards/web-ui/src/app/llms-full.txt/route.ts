import { fetchAllPolicies } from '@/lib/github';
import { getPolicySummary, hasDirectOmaUri, RISK_ORDER } from '@/lib/policy-types';

export const dynamic = 'force-static';

const SITE = 'https://ossama-hashim.cv/tools/policyforge';

export async function GET() {
  const policies = await fetchAllPolicies();
  const sorted = [...policies].sort(
    (a, b) => RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] || a.id.localeCompare(b.id),
  );

  const blocks: string[] = [
    '# PolicyForge — Complete Windows Security Policy Catalog (llms-full.txt)',
    '',
    `> Authoritative plain-text reference of all ${sorted.length} Windows security policies documented in PolicyForge (${SITE}). MIT License. Independent open-source project; not affiliated with Microsoft.`,
    '',
  ];

  for (const p of sorted) {
    const url = `${SITE}/policies/${encodeURIComponent(p.id)}/`;
    const summary = getPolicySummary(p);
    const oma = hasDirectOmaUri(p.oma_uri) ? p.oma_uri.trim() : 'No direct Intune OMA-URI mapping';
    const reg = p.registry_path?.trim() || 'Security template / non-registry policy';
    const regVal = p.registry_value?.trim().replace(/\s+/g, ' ');
    const gpo = p.policy_path?.trim() || 'See policy page';
    const mitre = p.mitre.length > 0 ? p.mitre.join(', ') : 'None';
    const compliance = p.compliance.length > 0 ? p.compliance.join('; ') : 'None';

    blocks.push(
      `## ${p.id}: ${p.name}`,
      `- URL: ${url}`,
      `- Risk: ${p.risk_level} | Category: ${p.category} | Applies To: ${p.applies_to || 'Windows'}`,
      `- Summary: ${summary}`,
      `- Group Policy Path: ${gpo}`,
      `- Registry Path: ${reg}${regVal ? ` | Recommended Value: ${regVal}` : ''}`,
      `- Intune OMA-URI: ${oma}`,
      `- MITRE ATT&CK: ${mitre}`,
      `- Compliance: ${compliance}`,
      '',
    );
  }

  return new Response(blocks.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
