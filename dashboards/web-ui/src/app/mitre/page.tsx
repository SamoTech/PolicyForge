import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';
import MitreClient from '@/components/MitreClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildMitreMatrix } from '@/lib/mitre';

export const metadata: Metadata = {
  title: 'MITRE ATT&CK® Defense Matrix — PolicyForge',
  description:
    'Map Windows Group Policy, Registry, and Intune hardening controls directly to MITRE ATT&CK Enterprise tactics and techniques, and load defenses into the Baseline Exporter in one click.',
  alternates: { canonical: '/mitre/' },
};

export default async function MitrePage() {
  const policies = await fetchAllPolicies();
  const matrix = buildMitreMatrix(policies);

  return (
    <SiteChrome
      title="MITRE ATT&CK® Defense Matrix"
      lead={`Explore ${matrix.mappedPolicyCount} Windows security policies mapped across ${matrix.uniqueTechniqueCount} Enterprise ATT&CK techniques and ${matrix.tactics.length} kill-chain tactics — and export defensive baselines in one click.`}
    >
      <MitreClient data={matrix} />
    </SiteChrome>
  );
}
