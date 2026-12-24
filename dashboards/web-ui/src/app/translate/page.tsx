import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';
import TranslateClient from '@/components/TranslateClient';
import { fetchAllPolicies } from '@/lib/github';
import { buildTranslationRecords } from '@/lib/intune-translations';

export const metadata: Metadata = {
  title: 'GPO to Intune Translator (OMA-URI) — PolicyForge',
  description:
    'Translate Windows Group Policy settings and registry paths into Microsoft Intune CSP OMA-URIs, value types, and copyable Custom Configuration Profile JSON.',
  alternates: { canonical: '/translate/' },
};

export default async function TranslatePage() {
  const policies = await fetchAllPolicies();
  const records = await buildTranslationRecords(policies);
  const mappedCount = records.filter((r) => r.has_csp).length;

  return (
    <SiteChrome
      title="GPO → Intune Translator"
      lead={`Look up any Windows policy name or registry path to get its Microsoft Intune OMA-URI, data type, and copyable Custom Profile JSON (${mappedCount} of ${records.length} policies have a direct CSP mapping).`}
    >
      <TranslateClient records={records} />
    </SiteChrome>
  );
}
