import type { MetadataRoute } from 'next';
import { fetchAllPolicies, getPolicyLastModifiedMap } from '@/lib/github';

export const dynamic = 'force-static';

const SITE = 'https://ms-gpo.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const policies = await fetchAllPolicies();
  const gitDates = getPolicyLastModifiedMap(policies);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE}/`,
      lastModified: new Date('2026-12-24T00:00:00Z'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...(['lookup', 'translate', 'compare', 'weekly', 'tool', 'guide', 'faq', 'about', 'privacy'] as const).map((slug) => ({
      url: `${SITE}/${slug}/`,
      lastModified: new Date('2026-12-24T00:00:00Z'),
      changeFrequency: slug === 'weekly' ? ('weekly' as const) : ('monthly' as const),
      priority: slug === 'tool' || slug === 'lookup' || slug === 'translate' || slug === 'compare' || slug === 'weekly' ? 0.9 : 0.6,
    })),
  ];

  const policyPages: MetadataRoute.Sitemap = policies.map((p) => ({
    url: `${SITE}/policies/${encodeURIComponent(p.id)}/`,
    lastModified: new Date(gitDates.get(p.id) ?? '2026-04-18T00:00:00Z'),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  return [...staticPages, ...policyPages];
}
