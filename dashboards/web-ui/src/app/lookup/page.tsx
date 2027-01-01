import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import LookupClient from '@/components/LookupClient';
import { fetchAllPolicies } from '@/lib/github';
import { toLookupRecord } from '@/lib/lookup';

export const metadata: Metadata = {
  title: 'Reverse Registry & GPO Lookup — PolicyForge',
  description:
    'Paste any Windows registry path, value name, Group Policy path, or Intune OMA-URI to see what policy controls it, its risk level, and recommended value.',
  openGraph: policyForgeOpenGraph('/lookup/'),
  alternates: { canonical: '/lookup/' },
};

export default async function LookupPage() {
  const policies = await fetchAllPolicies();
  const records = policies.map(toLookupRecord);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'PolicyForge Reverse Registry & GPO Lookup',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'All',
        url: 'https://ossama-hashim.cv/tools/policyforge/lookup/',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: `Reverse lookup across ${policies.length} Windows security policies by registry key, value name, Group Policy path, or Microsoft Intune OMA-URI.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Policies', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          { '@type': 'ListItem', position: 2, name: 'Reverse Lookup', item: 'https://ossama-hashim.cv/tools/policyforge/lookup/' },
        ],
      },
    ],
  };

  return (
    <SiteChrome
      title="What is this registry key?"
      lead={`Reverse lookup across all ${policies.length} PolicyForge policies by registry path, value name, Group Policy path, or Intune OMA-URI.`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LookupClient records={records} />
    </SiteChrome>
  );
}
