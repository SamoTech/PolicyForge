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

export interface RegEntry {
  name: string;
  regLine: string;
}

export const RISK_LEVELS: RiskLevel[] = ['Critical', 'High', 'Medium', 'Low'];

export const RISK_ORDER: Record<RiskLevel, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

export const NO_MAPPING_REASON =
  'No machine-applicable mapping yet - security-template only';

/** Single source of truth for whether a policy has a direct Intune OMA-URI mapping. */
export function hasDirectOmaUri(omaUri: string): boolean {
  const trimmed = (omaUri ?? '').trim();
  return /^\.\/(?:Device|User)\/Vendor\/MSFT\//i.test(trimmed);
}

/** Whether a policy includes a runnable PowerShell enforcement snippet. */
export function hasPowerShellEnforcement(policy: Pick<Policy, 'powershell'>): boolean {
  return Boolean(policy.powershell && policy.powershell.trim().length > 0);
}

function formatRegLine(name: string, rawVal: string, explicitType: string): string | null {
  const cleanName = name.trim().replace(/^`|`$/g, '').replace(/"/g, '\\"');
  if (!cleanName || /\s{2,}|[|<>]/.test(cleanName)) return null;

  const cleanedVal = rawVal
    .trim()
    .replace(/^`|`$/g, '')
    .replace(/\s+\([^)]*\)\s*$/, '')
    .trim();
  if (!cleanedVal) return null;

  const type = explicitType.toUpperCase();
  const isDword =
    type === 'REG_DWORD' ||
    type === 'DWORD' ||
    (!type && /^(?:0x[0-9a-f]+|\d+)$/i.test(cleanedVal));

  if (isDword) {
    const num = /^0x/i.test(cleanedVal)
      ? Number.parseInt(cleanedVal, 16)
      : Number.parseInt(cleanedVal, 10);
    if (!Number.isNaN(num) && num >= 0) {
      return `"${cleanName}"=dword:${(num >>> 0).toString(16).padStart(8, '0')}`;
    }
  }

  const escaped = cleanedVal.replace(/^"|"$/g, '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `"${cleanName}"="${escaped}"`;
}

/** Parse machine-exportable HKLM/HKCU/HKCR/HKU registry entries for a policy. */
export function parseRegEntries(policy: Pick<Policy, 'registry_path' | 'registry_value'>): RegEntry[] {
  if (!policy.registry_path || !/^HK(?:LM|CU|CR|U|EY_)/i.test(policy.registry_path.trim())) {
    return [];
  }

  const lines = (policy.registry_value ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const entries: RegEntry[] = [];

  // Format 1: Name = Value (REG_DWORD)
  for (const line of lines) {
    if (/^(?:Key|Value|Type|Data):/i.test(line)) continue;
    const m = line.match(/^([^=]+?)\s*=\s*(.+?)(?:\s*\((REG_[A-Z_]+)\))?$/);
    if (!m) continue;
    const regLine = formatRegLine(m[1], m[2], m[3] ?? '');
    if (regLine) entries.push({ name: m[1].trim(), regLine });
  }

  if (entries.length > 0) return entries;

  // Format 2: Value: <name> / Type: <type> / Data: <val>
  let curName = '';
  let curType = '';
  for (const line of lines) {
    const valMatch = line.match(/^Value:\s*(.+)$/i);
    if (valMatch) {
      curName = valMatch[1].trim();
      curType = '';
      continue;
    }
    const typeMatch = line.match(/^Type:\s*(.+)$/i);
    if (typeMatch) {
      curType = typeMatch[1].trim();
      continue;
    }
    const dataMatch = line.match(/^Data:\s*(.+)$/i);
    if (dataMatch && curName) {
      const regLine = formatRegLine(curName, dataMatch[1], curType);
      if (regLine) entries.push({ name: curName, regLine });
      curName = '';
      curType = '';
    }
  }

  return entries;
}

/** Whether a policy produces at least one valid .reg entry. */
export function hasExportableRegistry(policy: Pick<Policy, 'registry_path' | 'registry_value'>): boolean {
  return parseRegEntries(policy).length > 0;
}

/** Whether a policy has any machine-applicable mapping (PowerShell, Registry, or Intune OMA-URI). */
export function hasMachineMapping(
  policy: Pick<Policy, 'powershell' | 'registry_path' | 'registry_value' | 'oma_uri'>,
): boolean {
  return (
    hasPowerShellEnforcement(policy) ||
    hasExportableRegistry(policy) ||
    hasDirectOmaUri(policy.oma_uri)
  );
}
