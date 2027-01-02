import type { MetadataRoute } from 'next';
import { fetchAllPolicies, getPolicyLastModifiedMap } from '@/lib/github';
import { ARABIC_TOP_20 } from '@/lib/arabic';

export const dynamic = 'force-static';

const SITE = 'https://ossama-hashim.cv/tools/policyforge';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const policies = await fetchAllPolicies();
  const gitDates = getPolicyLastModifiedMap(policies);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE}/`,
      lastModified: new Date('2026-12-29T00:00:00Z'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...(['lookup', 'translate', 'compare', 'compliance', 'mitre', 'weekly', 'ar', 'tool', 'guide', 'faq', 'about', 'privacy'] as const).map((slug) => ({
      url: `${SITE}/${slug}/`,
      lastModified: new Date('2026-12-29T00:00:00Z'),
      changeFrequency: slug === 'weekly' ? ('weekly' as const) : ('monthly' as const),
      priority: slug === 'tool' || slug === 'lookup' || slug === 'translate' || slug === 'compare' || slug === 'compliance' || slug === 'mitre' || slug === 'weekly' || slug === 'ar' ? 0.9 : 0.6,
    })),
    {
      url: `${SITE}/guides/windows-11-26h2-intune-baseline/`,
      lastModified: new Date('2027-01-02T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${SITE}/ar/windows-hardening-guide/`,
      lastModified: new Date('2027-01-02T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];

  const policyPages: MetadataRoute.Sitemap = policies.map((p) => ({
    url: `${SITE}/policies/${encodeURIComponent(p.id)}/`,
    lastModified: new Date(gitDates.get(p.id) ?? '2026-04-18T00:00:00Z'),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const arabicPolicyPages: MetadataRoute.Sitemap = ARABIC_TOP_20.map((item) => ({
    url: `${SITE}/ar/policies/${encodeURIComponent(item.id)}/`,
    lastModified: new Date(gitDates.get(item.id) ?? '2026-12-24T00:00:00Z'),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [...staticPages, ...policyPages, ...arabicPolicyPages];
}
