import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import SiteChrome from '@/components/SiteChrome';
import ComplianceClient from '@/components/ComplianceClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildComplianceMatrix } from '@/lib/compliance';

export const metadata: Metadata = {
  title: 'Compliance Frameworks (CIS, DISA STIG, NIST, Essential Eight) — PolicyForge',
  description:
    'Browse Windows security policies mapped to CIS Benchmarks, DISA STIG, Microsoft Security Baselines, NIST SP 800-53/800-171, ACSC Essential Eight, PCI-DSS, and HIPAA.',
  openGraph: policyForgeOpenGraph('/compliance/'),
  alternates: { canonical: '/compliance/' },
};

export default async function CompliancePage() {
  const policies = await fetchAllPolicies();
  const frameworks = buildComplianceMatrix(policies);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'PolicyForge Compliance Framework Matrix',
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'All',
        url: 'https://ossama-hashim.cv/tools/policyforge/compliance/',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: `Browse ${policies.length} Windows security policies mapped to CIS Benchmarks, DISA STIG, Microsoft Security Baselines, NIST SP 800, Essential Eight, PCI-DSS, and HIPAA.`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Policies', item: 'https://ossama-hashim.cv/tools/policyforge/' },
          { '@type': 'ListItem', position: 2, name: 'Compliance Matrix', item: 'https://ossama-hashim.cv/tools/policyforge/compliance/' },
        ],
      },
    ],
  };

  return (
    <SiteChrome
      title="Compliance Framework Matrix"
      lead={`Filter PolicyForge's ${policies.length} documented Windows policies by CIS Benchmark, DISA STIG, Microsoft Security Baseline, NIST SP 800, Essential Eight, PCI-DSS, or HIPAA — and load exportable baselines in one click.`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ComplianceClient frameworks={frameworks} />
    </SiteChrome>
  );
}
