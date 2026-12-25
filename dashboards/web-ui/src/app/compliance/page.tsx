import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';
import ComplianceClient from '@/components/ComplianceClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildComplianceMatrix } from '@/lib/compliance';

export const metadata: Metadata = {
  title: 'Compliance Frameworks (CIS, DISA STIG, NIST, Essential Eight) — PolicyForge',
  description:
    'Browse Windows security policies mapped to CIS Benchmarks, DISA STIG, Microsoft Security Baselines, NIST SP 800-53/800-171, ACSC Essential Eight, PCI-DSS, and HIPAA.',
  alternates: { canonical: '/compliance/' },
};

export default async function CompliancePage() {
  const policies = await fetchAllPolicies();
  const frameworks = buildComplianceMatrix(policies);

  return (
    <SiteChrome
      title="Compliance Framework Matrix"
      lead={`Filter PolicyForge's ${policies.length} documented Windows policies by CIS Benchmark, DISA STIG, Microsoft Security Baseline, NIST SP 800, Essential Eight, PCI-DSS, or HIPAA — and load exportable baselines in one click.`}
    >
      <ComplianceClient frameworks={frameworks} />
    </SiteChrome>
  );
}
