// Server Component — passes only the first 40 lightweight policy cards + precomputed stats
// so initial HTML stays well under 150 KB; Dashboard fetches /data/policies.json after first paint.
import { fetchAllPolicies } from '@/lib/github';
import { extractAuditChecks } from '@/lib/audit';
import {
  getPolicySummary,
  hasDirectOmaUri,
  hasMachineMapping,
  RISK_ORDER,
  type InitialDashboardStats,
  type PolicyCardData,
  type RiskLevel,
} from '@/lib/policy-types';
import Dashboard from '@/components/Dashboard';

const INITIAL_CARD_COUNT = 40;

export default async function Home() {
  const policies = await fetchAllPolicies();
  const auditChecks = extractAuditChecks(policies);

  const riskCounts: Record<RiskLevel, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
  const catMap = new Map<string, number>();
  let intuneCount = 0;
  let mitreCount = 0;

  for (const p of policies) {
    riskCounts[p.risk_level] = (riskCounts[p.risk_level] ?? 0) + 1;
    catMap.set(p.category, (catMap.get(p.category) ?? 0) + 1);
    if (hasDirectOmaUri(p.oma_uri)) intuneCount++;
    if (p.mitre.length > 0) mitreCount++;
  }

  const initialStats: InitialDashboardStats = {
    total: policies.length,
    riskCounts,
    categories: [...catMap.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    intuneCount,
    mitreCount,
    auditPolicyCount: new Set(auditChecks.map((c) => c.id)).size,
    auditCheckCount: auditChecks.length,
  };

  const sorted = [...policies].sort(
    (a, b) => RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] || a.id.localeCompare(b.id),
  );

  const initialCards: PolicyCardData[] = sorted.slice(0, INITIAL_CARD_COUNT).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    risk_level: p.risk_level,
    mitre: p.mitre,
    oma_uri: p.oma_uri,
    summary: getPolicySummary(p),
    can_export: hasMachineMapping(p),
  }));

  return <Dashboard initialCards={initialCards} initialStats={initialStats} />;
}
