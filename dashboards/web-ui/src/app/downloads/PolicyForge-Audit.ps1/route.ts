import { fetchAllPolicies } from '@/lib/github';
import { generateAuditScript } from '@/lib/audit';

export const dynamic = 'force-static';

export async function GET() {
  const script = generateAuditScript(await fetchAllPolicies());
  return new Response(script, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
