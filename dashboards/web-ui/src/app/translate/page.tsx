import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import TranslateClient from '@/components/TranslateClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildTranslationRecords } from '@/lib/intune-translations';

export const metadata: Metadata = {
  title: 'GPO to Intune OMA-URI Translator for Windows 11 (24H2–26H2) & Server — PolicyForge',
  description:
    'Translate Windows 11 (24H2–26H2) & Server Group Policy settings and registry keys into Microsoft Intune OMA-URI CSP paths and Custom Profile JSON, paired with Offline Read-Only Audit verification.',
  openGraph: policyForgeOpenGraph('/translate/'),
  alternates: { canonical: '/translate/' },
};

export default async function TranslatePage() {
  const policies = await fetchAllPolicies();
  const records = await buildTranslationRecords(policies);
  const mappedCount = records.filter((r) => r.has_csp).length;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'PolicyForge GPO to Intune OMA-URI Translator',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'All',
        url: 'https://ossama-hashim.cv/tools/policyforge/translate/',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: `Translate Windows Group Policy settings and registry paths into Microsoft Intune CSP OMA-URIs and copyable custom-profile JSON (${mappedCount} verified direct CSP mappings).`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Policies', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          { '@type': 'ListItem', position: 2, name: 'GPO to Intune Translator', item: 'https://ossama-hashim.cv/tools/policyforge/translate/' },
        ],
      },
    ],
  };

  return (
    <SiteChrome
      title="GPO → Intune Translator"
      lead={`Look up any Windows policy name or registry path to get its Microsoft Intune OMA-URI, data type, and copyable Custom Profile JSON (${mappedCount} of ${records.length} policies have a direct CSP mapping).`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TranslateClient records={records} />
    </SiteChrome>
  );
}
