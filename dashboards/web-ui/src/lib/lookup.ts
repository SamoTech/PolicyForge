import {
  getPolicySummary,
  hasDirectOmaUri,
  parseRegEntries,
  RISK_ORDER,
  type Policy,
  type RiskLevel,
} from './policy-types';

export interface LookupRecord {
  id: string;
  name: string;
  category: string;
  risk_level: RiskLevel;
  summary: string;
  registry_path: string;
  registry_value: string;
  value_names: string[];
  policy_path: string;
  oma_uri: string;
  mitre: string[];
}

export type MatchKind =
  | 'Exact Registry Key'
  | 'Registry Key + Value'
  | 'Registry Path Prefix'
  | 'Intune OMA-URI'
  | 'Group Policy Path'
  | 'Registry Value Name';

export interface LookupHit {
  record: LookupRecord;
  matchKind: MatchKind;
  score: number;
  matchedValue?: string;
}

export interface LookupResponse {
  hits: LookupHit[];
  ambiguousValueOnly: boolean;
  normalizedQuery: string;
}

/** Normalize hive aliases, slash direction, quotes/brackets, and casing. */
export function normalizeRegistryPath(input: string): string {
  let s = input.trim().replace(/^[\["'`]+|[\]"'`]+$/g, '').trim();
  s = s.replace(/\//g, '\\').replace(/\\{2,}/g, '\\');
  s = s.replace(/^HKEY_LOCAL_MACHINE(?=\\|$)/i, 'HKLM');
  s = s.replace(/^HKEY_CURRENT_USER(?=\\|$)/i, 'HKCU');
  s = s.replace(/^HKEY_CLASSES_ROOT(?=\\|$)/i, 'HKCR');
  s = s.replace(/^HKEY_USERS(?=\\|$)/i, 'HKU');
  s = s.replace(/^(HKLM|HKCU|HKCR|HKU):(?=\\|$)/i, '$1');
  s = s.replace(/\\+$/, '');
  return s.toLowerCase();
}

export function normalizeOmaUri(input: string): string {
  return input.trim().replace(/^["'`]+|["'`]+$/g, '').replace(/\\/g, '/').toLowerCase();
}

export function toLookupRecord(p: Policy): LookupRecord {
  const parsedNames = parseRegEntries(p).map((e) => e.name);
  // Also catch any Name = Val lines that aren't strict DWORD/SZ
  const extraNames = (p.registry_value ?? '')
    .split('\n')
    .map((l) => l.trim())
    .map((l) => {
      const vm = l.match(/^Value:\s*(.+)$/i);
      if (vm) return vm[1].trim();
      const em = l.match(/^([^=]+?)\s*=/);
      return em ? em[1].trim().replace(/^`|`$/g, '') : '';
    })
    .filter((n) => n && !/^(?:Key|Type|Data)$/i.test(n) && n.length <= 80);

  return {
    id: p.id,
    name: p.name,
    category: p.category,
    risk_level: p.risk_level,
    summary: getPolicySummary(p),
    registry_path: p.registry_path,
    registry_value: p.registry_value,
    value_names: [...new Set([...parsedNames, ...extraNames])],
    policy_path: p.policy_path,
    oma_uri: p.oma_uri,
    mitre: p.mitre,
  };
}

export function lookupPolicies(rawInput: string, records: LookupRecord[]): LookupResponse {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { hits: [], ambiguousValueOnly: false, normalizedQuery: '' };
  }

  const normPath = normalizeRegistryPath(trimmed);
  const normOma = normalizeOmaUri(trimmed);
  const lowerRaw = trimmed.toLowerCase();

  // Detect if user entered a path with a trailing value name, e.g. HKLM\...\Winlogon\CachedLogonsCount
  const lastSlash = normPath.lastIndexOf('\\');
  const parentPath = lastSlash > 0 ? normPath.slice(0, lastSlash) : '';
  const tailSegment = lastSlash > 0 ? normPath.slice(lastSlash + 1) : normPath;

  const looksLikePath =
    normPath.includes('\\') ||
    normOma.includes('./device/') ||
    normOma.includes('./user/') ||
    lowerRaw.includes('>') ||
    lowerRaw.includes('computer configuration') ||
    lowerRaw.includes('user configuration');

  const hits: LookupHit[] = [];

  for (const rec of records) {
    const recReg = rec.registry_path ? normalizeRegistryPath(rec.registry_path) : '';
    const recOma = hasDirectOmaUri(rec.oma_uri) ? normalizeOmaUri(rec.oma_uri) : '';
    const recGpo = (rec.policy_path ?? '').toLowerCase().replace(/[│├└─\s]+/g, ' ').trim();
    const gpoCleanQuery = lowerRaw.replace(/[>│├└─\s]+/g, ' ').trim();
    const recValLower = rec.value_names.map((v) => v.toLowerCase());

    let bestScore = 0;
    let bestKind: MatchKind | null = null;
    let matchedValue: string | undefined;

    // 1. Exact registry path + exact value name (e.g., HKLM\...\Winlogon\CachedLogonsCount)
    if (recReg && parentPath && recReg === parentPath && recValLower.includes(tailSegment)) {
      bestScore = 130;
      bestKind = 'Registry Key + Value';
      matchedValue = rec.value_names[recValLower.indexOf(tailSegment)];
    }
    // 2. Exact registry path match (e.g., HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon)
    else if (recReg && recReg === normPath) {
      bestScore = 115;
      bestKind = 'Exact Registry Key';
    }
    // 3. Exact OMA-URI match
    else if (recOma && recOma === normOma) {
      bestScore = 115;
      bestKind = 'Intune OMA-URI';
    }
    // 4. OMA-URI substring match (for ./Device/... or CSP segment queries)
    else if (recOma && normOma.length >= 4 && (recOma.includes(normOma) || normOma.includes(recOma))) {
      bestScore = 95;
      bestKind = 'Intune OMA-URI';
    }
    // 5. Registry path prefix / containment (subkey or partial HKLM path)
    else if (
      recReg &&
      normPath.length >= 6 &&
      (recReg.startsWith(normPath + '\\') ||
        normPath.startsWith(recReg + '\\') ||
        (looksLikePath && recReg.includes(normPath)))
    ) {
      bestScore = 85;
      bestKind = 'Registry Path Prefix';
    }
    // 6. Value name match (exact or substring)
    else if (recValLower.includes(lowerRaw)) {
      bestScore = 70;
      bestKind = 'Registry Value Name';
      matchedValue = rec.value_names[recValLower.indexOf(lowerRaw)];
    } else if (!looksLikePath && lowerRaw.length >= 3) {
      const partialVal = rec.value_names.find((v) => v.toLowerCase().includes(lowerRaw));
      if (partialVal) {
        bestScore = 55;
        bestKind = 'Registry Value Name';
        matchedValue = partialVal;
      }
    }

    // 7. GPO path match
    if (!bestKind && recGpo && gpoCleanQuery.length >= 5 && recGpo.includes(gpoCleanQuery)) {
      bestScore = 65;
      bestKind = 'Group Policy Path';
    }

    if (bestKind) {
      // Deterministic tie-breaker: prefer complete GPO+Registry entries (policy_path present), then higher risk
      const completenessBonus = rec.policy_path ? 3 : 0;
      const categoryBonus = rec.category === 'Local Security Options' ? 1 : 0;
      hits.push({
        record: rec,
        matchKind: bestKind,
        score: bestScore + completenessBonus + categoryBonus,
        matchedValue,
      });
    }
  }

  hits.sort(
    (a, b) =>
      b.score - a.score ||
      RISK_ORDER[a.record.risk_level] - RISK_ORDER[b.record.risk_level] ||
      a.record.id.localeCompare(b.record.id),
  );

  const ambiguousValueOnly =
    hits.length > 0 &&
    !looksLikePath &&
    hits.every((h) => h.matchKind === 'Registry Value Name');

  return {
    hits,
    ambiguousValueOnly,
    normalizedQuery: looksLikePath ? normPath : trimmed,
  };
}
