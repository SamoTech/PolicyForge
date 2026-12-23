import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['tool', 'guide', 'faq', 'about', 'privacy'].map((p) => ({
    url: `https://ms-gpo.vercel.app/${p}/`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: p === 'tool' ? 0.9 : 0.6,
  }));
  return [
    ...pages,
    {
      url: 'https://ms-gpo.vercel.app/',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
