import { fetchAllPolicies } from '@/lib/github';

export const dynamic = 'force-static';

export async function GET() {
  const policies = await fetchAllPolicies();
  return new Response(JSON.stringify(policies), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  });
}
