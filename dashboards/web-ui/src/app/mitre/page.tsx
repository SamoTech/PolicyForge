import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import MitreClient from '@/components/MitreClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildMitreMatrix } from '@/lib/mitre';

export const metadata: Metadata = {
  title: 'MITRE ATT&CK® Defense Matrix — PolicyForge',
  description:
    'Map Windows Group Policy, Registry, and Intune hardening controls directly to MITRE ATT&CK Enterprise tactics and techniques, and load defenses into the Baseline Exporter in one click.',
  openGraph: policyForgeOpenGraph('/mitre/'),
  alternates: { canonical: '/mitre/' },
};

export default async function MitrePage() {
  const policies = await fetchAllPolicies();
  const matrix = buildMitreMatrix(policies);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'PolicyForge MITRE ATT&CK Defense Matrix',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'All',
        url: 'https://ossama-hashim.cv/tools/policyforge/mitre/',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: `Interactive matrix mapping ${matrix.mappedPolicyCount} Windows security policies across ${matrix.uniqueTechniqueCount} MITRE ATT&CK Enterprise techniques and ${matrix.tactics.length} tactics.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Policies', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          { '@type': 'ListItem', position: 2, name: 'MITRE ATT&CK Matrix', item: 'https://ossama-hashim.cv/tools/policyforge/mitre/' },
        ],
      },
    ],
  };

  return (
    <SiteChrome
      title="MITRE ATT&CK® Defense Matrix"
      lead={`Explore ${matrix.mappedPolicyCount} Windows security policies mapped across ${matrix.uniqueTechniqueCount} Enterprise ATT&CK techniques and ${matrix.tactics.length} kill-chain tactics — and export defensive baselines in one click.`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MitreClient data={matrix} />
    </SiteChrome>
  );
}
