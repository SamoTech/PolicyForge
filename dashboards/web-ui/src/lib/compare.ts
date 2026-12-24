import {
  parseRegEntries,
  RISK_ORDER,
  type Policy,
  type RiskLevel,
} from './policy-types';
import { normalizeRegistryPath } from './lookup';

export interface BaselineCheck {
  policyId: string;
  policyName: string;
  category: string;
  risk: RiskLevel;
  registryPath: string;
  normalizedPath: string;
  valueName: string;
  expected: string;
  valueType: 'DWord' | 'String';
}

export type FindingStatus = 'NonCompliant' | 'Missing' | 'Compliant';

export interface DiffFinding {
  check: BaselineCheck;
  status: FindingStatus;
  actual: string | null;
}

export interface CompareResult {
  sourceName: string;
  sourceKind: 'reg' | 'gpresult' | 'audit-csv';
  machineName: string;
  totalChecks: number;
  compliantCount: number;
  nonCompliantCount: number;
  missingCount: number;
  score: number;
  findings: DiffFinding[]; // Only NonCompliant + Missing, sorted by risk
}

/** Build machine-checkable registry baseline checks strictly from policies/. */
export function buildBaselineChecks(policies: Policy[]): BaselineCheck[] {
  // Sort by risk priority first so canonical/highest-risk policy owns any shared registry key+value
  const ordered = [...policies].sort(
    (a, b) => RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] || a.id.localeCompare(b.id),
  );
  const checks: BaselineCheck[] = [];
  const seenKeyVal = new Set<string>();

  for (const p of ordered) {
    const entries = parseRegEntries(p);
    if (entries.length === 0) continue;
    const cleanPath = p.registry_path.trim().replace(/^\[+|\]+$/g, '');
    const normPath = normalizeRegistryPath(cleanPath);
    if (!normPath || /[<>]/.test(normPath)) continue;

    for (const e of entries) {
      const cleanName = e.name.trim().replace(/^["'`]+|["'`]+$/g, '');
      if (!cleanName) continue;

      let expected = '';
      let valueType: 'DWord' | 'String' = 'String';

      const dw = e.regLine.match(/=dword:([0-9a-f]{8})$/i);
      const sz = e.regLine.match(/="([^"]*)"$/);
      if (dw) {
        valueType = 'DWord';
        expected = String(Number.parseInt(dw[1], 16));
      } else if (sz) {
        const inner = sz[1].replace(/\\\\/g, '\\').replace(/\\"/g, '"').trim();
        const innerDw = inner.match(/^dword:([0-9a-f]{1,8})$/i);
        if (innerDw) {
          valueType = 'DWord';
          expected = String(Number.parseInt(innerDw[1], 16));
        } else {
          valueType = 'String';
          expected = inner;
          // Skip template placeholders or prose comments (e.g., "<server>", "1 ; comment")
          if (!expected || /[<>]|;|^\s*$|(?:\s{2,})/.test(expected)) continue;
        }
      } else {
        continue;
      }

      const key = `${normPath}\0${cleanName.toLowerCase()}`;
      if (seenKeyVal.has(key)) continue;
      seenKeyVal.add(key);

      checks.push({
        policyId: p.id,
        policyName: p.name,
        category: p.category,
        risk: p.risk_level,
        registryPath: cleanPath,
        normalizedPath: normPath,
        valueName: cleanName,
        expected,
        valueType,
      });
    }
  }

  return checks;
}

/** Decode ArrayBuffer from FileReader supporting Windows UTF-16LE BOM and UTF-8. */
export function decodeRegOrHtmlBytes(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  }
  return new TextDecoder('utf-8').decode(bytes);
}

/** Parse a Windows .reg export into a map of `normalizedPath\0lowercaseName -> stringValue`. */
export function parseRegText(text: string): Map<string, string> {
  const map = new Map<string, string>();
  const joined = text.replace(/\r\n/g, '\n').replace(/\\\n[ \t]*/g, '');
  let curPath = '';

  for (const rawLine of joined.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith(';') || /^Windows Registry Editor/i.test(line)) continue;

    const sec = line.match(/^\[([^\]]+)\]$/);
    if (sec) {
      const inner = sec[1].trim();
      curPath = inner.startsWith('-') ? '' : normalizeRegistryPath(inner);
      continue;
    }

    if (!curPath) continue;

    const kv = line.match(/^"((?:[^"\\]|\\.)+)"\s*=\s*(.+)$/);
    if (!kv) continue;
    const name = kv[1].replace(/\\"/g, '"').replace(/\\\\/g, '\\').toLowerCase();
    const rhs = kv[2].trim();

    let val: string;
    const dw = rhs.match(/^dword:([0-9a-f]{1,8})$/i);
    if (dw) {
      val = String(Number.parseInt(dw[1], 16));
    } else if (rhs.startsWith('"') && rhs.endsWith('"')) {
      val = rhs.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    } else {
      val = rhs;
    }

    map.set(`${curPath}\0${name}`, val);
  }

  return map;
}

/** Parse a gpresult /h HTML report (client-side) extracting computer name and registry/setting pairs. */
export function parseGpresultHtml(html: string): {
  machineName: string;
  entries: Map<string, string>;
} {
  const entries = new Map<string, string>();
  let machineName = 'Windows Endpoint';

  const compMatch = html.match(/Computer Name<\/t[dh]>\s*<td[^>]*>([^<]+)</i);
  if (compMatch) {
    machineName = compMatch[1].trim() || machineName;
  }

  // Extract inline registry key/value pairs from gpresult HTML tables
  const textOnly = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<\/t[dh]>/gi, '\t')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&amp;/gi, '&');

  for (const line of textOnly.split('\n')) {
    const m = line.match(
      /((?:HKEY_LOCAL_MACHINE|HKEY_CURRENT_USER|HKLM|HKCU|SOFTWARE)\\[^\t]+?)\s*(?:\t|\\)([A-Za-z0-9_.\-]{2,80})\s*\t+\s*(?:REG_[A-Z_]+\s*\t+\s*)?([^\t\n]+)/i,
    );
    if (m) {
      let keyPath = m[1].trim();
      if (/^SOFTWARE\\/i.test(keyPath)) keyPath = `HKLM\\${keyPath}`;
      const norm = normalizeRegistryPath(keyPath);
      const name = m[2].trim().toLowerCase();
      const val = m[3].trim();
      if (norm && name && val) {
        entries.set(`${norm}\0${name}`, val);
      }
    }
  }

  return { machineName, entries };
}

/** Parse a PolicyForge-Audit-*.csv file so audit outputs can also generate a 1-page PDF. */
export function parseAuditCsv(
  csvText: string,
  filename: string,
  checks: BaselineCheck[],
): CompareResult {
  const lines = csvText.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim());
  const checkByKey = new Map(
    checks.map((c) => [`${c.policyId}::${c.valueName.toLowerCase()}`, c]),
  );

  const findings: DiffFinding[] = [];
  let compliantCount = 0;
  let nonCompliantCount = 0;
  let missingCount = 0;

  for (const line of lines.slice(1)) {
    const cols: string[] = [];
    let cur = '';
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQ = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ',') {
        cols.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    cols.push(cur);
    if (cols.length < 8) continue;

    const [pid, pname, riskRaw, statusRaw, regPath, valName, expected, actual] = cols;
    const risk: RiskLevel =
      riskRaw === 'Critical' || riskRaw === 'High' || riskRaw === 'Medium' || riskRaw === 'Low'
        ? riskRaw
        : 'Medium';

    const matched = checkByKey.get(`${pid}::${valName.toLowerCase()}`);
    const check: BaselineCheck = matched ?? {
      policyId: pid,
      policyName: pname,
      category: 'Windows Security',
      risk,
      registryPath: regPath,
      normalizedPath: normalizeRegistryPath(regPath),
      valueName: valName,
      expected,
      valueType: /^\d+$/.test(expected) ? 'DWord' : 'String',
    };

    if (statusRaw === 'Compliant') {
      compliantCount++;
    } else if (statusRaw === 'NonCompliant') {
      nonCompliantCount++;
      findings.push({ check, status: 'NonCompliant', actual: actual || null });
    } else {
      missingCount++;
      findings.push({ check, status: 'Missing', actual: null });
    }
  }

  findings.sort(
    (a, b) =>
      RISK_ORDER[a.check.risk] - RISK_ORDER[b.check.risk] ||
      (a.status === 'NonCompliant' ? 0 : 1) - (b.status === 'NonCompliant' ? 0 : 1) ||
      a.check.policyId.localeCompare(b.check.policyId),
  );

  const totalChecks = compliantCount + nonCompliantCount + missingCount;
  const score = totalChecks > 0 ? Math.round((100 * compliantCount) / totalChecks) : 0;

  return {
    sourceName: filename,
    sourceKind: 'audit-csv',
    machineName: filename.replace(/\.csv$/i, ''),
    totalChecks,
    compliantCount,
    nonCompliantCount,
    missingCount,
    score,
    findings,
  };
}

/** Diff parsed registry key/value pairs against PolicyForge baseline checks. */
export function diffRegistryAgainstBaseline(
  parsed: Map<string, string>,
  checks: BaselineCheck[],
  sourceName: string,
  sourceKind: 'reg' | 'gpresult',
  machineName = 'Windows Endpoint',
): CompareResult {
  const findings: DiffFinding[] = [];
  let compliantCount = 0;
  let nonCompliantCount = 0;
  let missingCount = 0;

  for (const check of checks) {
    const key = `${check.normalizedPath}\0${check.valueName.toLowerCase()}`;
    const actual = parsed.get(key);
    if (actual === undefined) {
      missingCount++;
      findings.push({ check, status: 'Missing', actual: null });
    } else if (actual.trim().toLowerCase() === check.expected.trim().toLowerCase()) {
      compliantCount++;
    } else {
      nonCompliantCount++;
      findings.push({ check, status: 'NonCompliant', actual });
    }
  }

  findings.sort(
    (a, b) =>
      RISK_ORDER[a.check.risk] - RISK_ORDER[b.check.risk] ||
      (a.status === 'NonCompliant' ? 0 : 1) - (b.status === 'NonCompliant' ? 0 : 1) ||
      a.check.policyId.localeCompare(b.check.policyId),
  );

  const totalChecks = checks.length;
  const score = totalChecks > 0 ? Math.round((100 * compliantCount) / totalChecks) : 0;

  return {
    sourceName,
    sourceKind,
    machineName,
    totalChecks,
    compliantCount,
    nonCompliantCount,
    missingCount,
    score,
    findings,
  };
}

/** Build a realistic sample .reg file containing every baseline setting EXCEPT 3 specified checks. */
export function generateSampleRegMissingThree(
  checks: BaselineCheck[],
  omitIds: string[] = ['CRED-002', 'WIN-SECURITY-002', 'AUDIT-004'],
): { filename: string; content: string; omittedPolicyIds: string[] } {
  const omitKeys = new Set<string>();
  const omittedPolicies: string[] = [];

  for (const pid of omitIds) {
    const found = checks.find((c) => c.policyId === pid);
    if (found) {
      omitKeys.add(`${found.normalizedPath}\0${found.valueName.toLowerCase()}`);
      omittedPolicies.push(found.policyId);
    }
  }

  const byPath = new Map<string, string[]>();
  for (const c of checks) {
    const lookupKey = `${c.normalizedPath}\0${c.valueName.toLowerCase()}`;
    if (omitKeys.has(lookupKey)) continue;

    const fullHive = c.registryPath
      .replace(/^HKLM\\/i, 'HKEY_LOCAL_MACHINE\\')
      .replace(/^HKCU\\/i, 'HKEY_CURRENT_USER\\')
      .replace(/^HKCR\\/i, 'HKEY_CLASSES_ROOT\\')
      .replace(/^HKU\\/i, 'HKEY_USERS\\');

    const line =
      c.valueType === 'DWord'
        ? `"${c.valueName}"=dword:${(Number.parseInt(c.expected, 10) >>> 0).toString(16).padStart(8, '0')}`
        : `"${c.valueName}"="${c.expected.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

    const arr = byPath.get(fullHive) ?? [];
    if (!arr.includes(line)) arr.push(line);
    byPath.set(fullHive, arr);
  }

  const lines = [
    'Windows Registry Editor Version 5.00',
    '; Sample workstation export for PolicyForge /compare/ (3 baseline settings omitted)',
    '',
  ];
  for (const [hive, vals] of byPath.entries()) {
    lines.push(`[${hive}]`);
    lines.push(...vals);
    lines.push('');
  }

  return {
    filename: 'sample-workstation.reg',
    content: lines.join('\n'),
    omittedPolicyIds: omittedPolicies,
  };
}
