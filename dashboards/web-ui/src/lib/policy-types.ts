// Shared dashboard types and helpers (kept separate from generated policies.ts).

export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface Policy {
  id: string;
  name: string;
  category: string;
  group: string;
  risk_level: RiskLevel;
  mitre: string[];
  policy_path: string;
  registry_path: string;
  registry_value: string;
  oma_uri: string;
  powershell: string;
  description: string;
  compliance: string[];
  applies_to: string;
  test_status: string;
  raw: string;
  source_url: string;
}

export const RISK_LEVELS: RiskLevel[] = ['Critical', 'High', 'Medium', 'Low'];

export const RISK_ORDER: Record<RiskLevel, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

export function hasDirectOmaUri(omaUri: string): boolean {
  return Boolean(omaUri && omaUri !== 'No direct OMA-URI');
}
