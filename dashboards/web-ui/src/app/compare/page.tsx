import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';
import CompareClient from '@/components/CompareClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildBaselineChecks } from '@/lib/compare';

export const metadata: Metadata = {
  title: 'Browser Baseline Config Diff — PolicyForge',
  description:
    'Drop a Windows .reg export, gpresult /h HTML report, or PolicyForge-Audit CSV to diff your configuration against PolicyForge baselines locally in your browser. Nothing is uploaded.',
  alternates: { canonical: '/compare/' },
};

export default async function ComparePage() {
  const policies = await fetchAllPolicies();
  const checks = buildBaselineChecks(policies);

  return (
    <SiteChrome
      title="Compare Config Against Baseline"
      lead="Drop a .reg export, gpresult /h HTML report, or PolicyForge-Audit CSV to spot missing or non-compliant settings sorted by risk. Runs 100% in your browser."
    >
      <CompareClient checks={checks} />
    </SiteChrome>
  );
}
