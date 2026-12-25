import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';
import LookupClient from '@/components/LookupClient';
import { fetchAllPolicies } from '@/lib/github';
import { toLookupRecord } from '@/lib/lookup';

export const metadata: Metadata = {
  title: 'Reverse Registry & GPO Lookup — PolicyForge',
  description:
    'Paste any Windows registry path, value name, Group Policy path, or Intune OMA-URI to see what policy controls it, its risk level, and recommended value.',
  alternates: { canonical: '/lookup/' },
};

export default async function LookupPage() {
  const policies = await fetchAllPolicies();
  const records = policies.map(toLookupRecord);

  return (
    <SiteChrome
      title="What is this registry key?"
      lead={`Reverse lookup across all ${policies.length} PolicyForge policies by registry path, value name, Group Policy path, or Intune OMA-URI.`}
    >
      <LookupClient records={records} />
    </SiteChrome>
  );
}
