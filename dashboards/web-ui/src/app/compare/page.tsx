import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import CompareClient from '@/components/CompareClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildBaselineChecks } from '@/lib/compare';

export const metadata: Metadata = {
  title: 'Browser Baseline Config Diff — PolicyForge',
  description:
    'Drop a Windows .reg export, gpresult /h HTML report, or PolicyForge-Audit CSV to diff your configuration against PolicyForge baselines locally in your browser. Nothing is uploaded.',
  openGraph: policyForgeOpenGraph('/compare/'),
  alternates: { canonical: '/compare/' },
};

export default async function ComparePage() {
  const policies = await fetchAllPolicies();
  const checks = buildBaselineChecks(policies);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'PolicyForge Browser Baseline Config Diff & PDF Reporter',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Windows 10, Windows 11 (24H2-26H2), Windows Server, Web Browser',
        url: 'https://ossama-hashim.cv/tools/policyforge/compare/',
        license: 'https://github.com/SamoTech/PolicyForge/blob/main/LICENSE',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: {
          '@type': 'Person',
          name: 'Ossama Hashim',
          url: 'https://ossama-hashim.cv',
        },
        description:
          'Compare a Windows .reg export, gpresult /h HTML report, or PolicyForge Offline Read-Only Audit CSV against Windows 11 (24H2–26H2) & Server security baselines 100% locally in the browser and generate a 1-page PDF hardening report.',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Policies', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          { '@type': 'ListItem', position: 2, name: 'Config Compare', item: 'https://ossama-hashim.cv/tools/policyforge/compare/' },
        ],
      },
    ],
  };

  return (
    <SiteChrome
      title="Compare Config Against Baseline"
      lead="Drop a .reg export, gpresult /h HTML report, or PolicyForge-Audit CSV to spot missing or non-compliant settings sorted by risk. Runs 100% in your browser."
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <CompareClient checks={checks} />
    </SiteChrome>
  );
}
