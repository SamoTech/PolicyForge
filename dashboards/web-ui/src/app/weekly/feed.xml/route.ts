import { fetchAllPolicies } from '@/lib/github';
import { buildWeeklyEntries } from '@/lib/weekly';

export const dynamic = 'force-static';

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const policies = await fetchAllPolicies();
  const entries = buildWeeklyEntries(policies);

  const items = entries
    .map(
      (e) => `    <item>
      <title>${escapeXml(`${e.week}: ${e.policy.id} — ${e.policy.name}`)}</title>
      <link>${escapeXml(e.anchorUrl)}</link>
      <guid isPermaLink="true">${escapeXml(e.anchorUrl)}</guid>
      <pubDate>${new Date(`${e.date}T09:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(`${e.whyNow} Full details: ${e.policyUrl}`)}</description>
      <category>${escapeXml(e.policy.category)}</category>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>PolicyForge — Policy of the Week</title>
    <link>https://ossama-hashim.cv/tools/policyforge/weekly/</link>
    <description>One high-impact Windows security baseline policy every week from PolicyForge.</description>
    <language>en-us</language>
    <atom:link href="https://ossama-hashim.cv/tools/policyforge/weekly/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
