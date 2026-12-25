import matter from 'gray-matter';
import type { Policy, RiskLevel } from './policy-types';

const TOP_CAT: Record<string, string> = {
  edge: 'Microsoft Edge',
  defender: 'Microsoft Defender',
  office: 'Microsoft Office',
  server: 'Windows Server',
  windows: 'Windows Security',
};

const SUB_CAT: Record<string, string> = {
  'account-policies': 'Account Policies',
  'active-directory': 'Active Directory',
  applocker: 'AppLocker',
  asr: 'Attack Surface Reduction',
  audit: 'Audit Policy',
  bitlocker: 'BitLocker',
  credentials: 'Credential Protection',
  defender: 'Microsoft Defender',
  firewall: 'Windows Firewall',
  'local-security-options': 'Local Security Options',
  network: 'Network Security',
  powershell: 'PowerShell & Scripting',
  printing: 'Print Security',
  privacy: 'Privacy',
  'remote-access': 'Remote Access (RDP & WinRM)',
  'removable-storage': 'Removable Media & USB',
  security: 'Security Settings',
  smb: 'SMB Security',
  'tls-crypto': 'TLS & Cryptography',
  update: 'Windows Update',
  'user-rights': 'User Rights Assignment',
  wdac: 'WDAC',
};

const RISK_EMOJI: Record<string, RiskLevel> = {
  '\u{1F534}': 'Critical',
  '\u{1F7E0}': 'High',
  '\u{1F7E1}': 'Medium',
  '\u{1F7E2}': 'Low',
};

function normalizeRisk(value: unknown): RiskLevel | null {
  if (typeof value !== 'string') return null;
  const lower = value.toLowerCase();
  if (lower.includes('critical')) return 'Critical';
  if (lower.includes('high')) return 'High';
  if (lower.includes('medium')) return 'Medium';
  if (lower.includes('low')) return 'Low';
  return null;
}

function extractSection(content: string, headingPattern: string): string {
  const re = new RegExp(
    `##\\s+(?:${headingPattern})[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)`,
    'i',
  );
  return content.match(re)?.[1]?.trim() ?? '';
}

function extractCodeBlock(section: string): string {
  return section.match(/```[\w-]*\n([\s\S]*?)```/)?.[1]?.trim() ?? section.trim();
}

function extractId(frontmatter: Record<string, unknown>, content: string, filename: string): string {
  if (typeof frontmatter.id === 'string' && frontmatter.id.trim()) {
    return frontmatter.id.trim().toUpperCase();
  }
  const m = content.match(/\*\*ID:\*\*\s*([A-Z0-9\-]+)/i);
  if (m) return m[1].trim().toUpperCase();
  const h1 = content.match(/^#\s+([A-Z]{2,}-\d{3})\b/m);
  if (h1) return h1[1].trim().toUpperCase();

  const stem = filename.replace(/\.md$/, '');
  const parts = stem.split('-');
  const idParts: string[] = [];
  for (const p of parts) {
    idParts.push(p);
    if (/^\d{3}$/.test(p)) break;
  }
  return idParts.join('-').toUpperCase();
}

function extractName(frontmatter: Record<string, unknown>, content: string, filename: string): string {
  if (typeof frontmatter.name === 'string' && frontmatter.name.trim()) {
    return frontmatter.name.trim();
  }
  const m = content.match(/^#\s+(?:[A-Z0-9\-]+\s+[—–-]\s+)?(.+)$/m);
  if (m) return m[1].trim();
  const stem = filename.replace(/\.md$/, '');
  const parts = stem.split('-');
  const nameParts: string[] = [];
  let skip = true;
  for (const p of parts) {
    if (skip && (p === p.toUpperCase() || /^\d+$/.test(p))) continue;
    skip = false;
    nameParts.push(p.charAt(0).toUpperCase() + p.slice(1));
  }
  return nameParts.length ? nameParts.join(' ') : stem;
}

function extractRisk(frontmatter: Record<string, unknown>, content: string): RiskLevel {
  // 1. Explicit YAML frontmatter
  const fmRisk = normalizeRisk(frontmatter.risk_level);
  if (fmRisk) return fmRisk;

  // 2. Explicit bold metadata header, markdown table row, or plain risk line
  const headerMatch =
    content.match(/\*\*Risk Level:\*\*\s*(?:[🔴🟠🟡🟢]\s*)?(Critical|High|Medium|Low)/iu) ??
    content.match(/\|\s*\*\*Risk Level\*\*\s*\|\s*(?:[🔴🟠🟡🟢]\s*)?(Critical|High|Medium|Low)/iu) ??
    content.match(/Risk Level:\s*(?:[🔴🟠🟡🟢]\s*)?(Critical|High|Medium|Low)/iu);
  if (headerMatch) {
    const parsed = normalizeRisk(headerMatch[1]);
    if (parsed) return parsed;
  }

  // 3. Emoji fallback on the header area only (avoid body emojis triggering false positives)
  const head = content.slice(0, 600);
  for (const [emoji, level] of Object.entries(RISK_EMOJI)) {
    if (head.includes(emoji)) return level;
  }

  return 'Medium';
}

function extractMitre(content: string): string[] {
  const withoutUrls = content.replace(/https?:\/\/[^\s)]+/g, ' ');
  return [...new Set(withoutUrls.match(/\bT\d{4}(?:\.\d{3})?\b/g) ?? [])].sort();
}

function extractRegistry(content: string): { path: string; value: string } {
  const sec = extractSection(content, 'Registry(?:\\s*/\\s*secedit)?');
  if (!sec) return { path: '', value: '' };

  // Markdown table rows: | `HKLM\...` | `ValueName` | `0` | REG_DWORD |
  const tableRows = sec
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('|') && !line.includes('---') && !/^\|\s*Key\s*\|/i.test(line));

  if (tableRows.length > 0) {
    const parsed = tableRows
      .map((row) =>
        row
          .split('|')
          .slice(1, -1)
          .map((cell) => cell.trim().replace(/^`|`$/g, '')),
      )
      .filter((cols) => cols.length >= 2 && cols[0]);

    if (parsed.length > 0) {
      const firstKey = parsed[0][0];
      const formattedValues = parsed
        .slice(0, 6)
        .map((cols) => {
          const [, name = '', data = '', type = ''] = cols;
          const suffix = type ? ` (${type})` : '';
          return data !== '' ? `${name} = ${data}${suffix}` : name;
        })
        .filter(Boolean)
        .join('\n');

      return { path: firstKey, value: formattedValues };
    }
  }

  // Fallback: code block (secedit/ini/.reg) or plain path match
  const pathMatch = sec.match(/(HK(?:LM|CU|EY_[A-Z_]+)\\[^\n`"']+)/);
  const code = extractCodeBlock(sec);
  const lines = code
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith(';') && !l.startsWith('HK'));

  return {
    path: pathMatch?.[1]?.trim() ?? '',
    value: lines.slice(0, 6).join('\n'),
  };
}

function extractPolicyPath(content: string): string {
  const sec = extractSection(content, 'Policy Path');
  if (!sec) return '';
  return extractCodeBlock(sec);
}

function extractOmaUri(content: string): string {
  return (
    content.match(/`(\.\/Device\/Vendor\/MSFT[^`]+)`/)?.[1]?.trim() ??
    content.match(/(\.\/Device\/Vendor\/MSFT[^\s|\n`]+)/)?.[1]?.trim() ??
    'No direct OMA-URI'
  );
}

function extractPowershell(content: string): string {
  const sec = extractSection(content, 'PowerShell');
  if (!sec) return '';
  return extractCodeBlock(sec);
}

function extractDescription(content: string): string {
  const sec = extractSection(content, 'Description');
  if (!sec) return '';
  const clean = sec.replace(/###.*/g, '').trim();
  const para = clean
    .split(/\n\n+/)
    .map((p) => p.replace(/\n/g, ' ').trim())
    .find((p) => p && !p.startsWith('```') && !p.startsWith('|'));
  return para ? para.replace(/\*\*/g, '') : '';
}

function extractAppliesTo(frontmatter: Record<string, unknown>, content: string): string {
  if (Array.isArray(frontmatter.applies_to) && frontmatter.applies_to.length > 0) {
    return frontmatter.applies_to.map(String).join(', ');
  }
  if (typeof frontmatter.applies_to === 'string' && frontmatter.applies_to.trim()) {
    return frontmatter.applies_to.trim();
  }
  const osMatch = content.match(/\*\*(?:OS|Applies To):\*\*\s*([^\n]+)/i);
  if (osMatch) return osMatch[1].trim();
  return 'Windows 10+ / Server 2016+';
}

function extractTestStatus(frontmatter: Record<string, unknown>, content: string): string {
  if (typeof frontmatter.test_status === 'string' && frontmatter.test_status.trim()) {
    return frontmatter.test_status.trim();
  }
  const sec = extractSection(content, 'Test Status');
  if (sec) return sec.split('\n')[0].trim();
  return 'Not documented';
}

function extractCompliance(content: string): string[] {
  const sec = extractSection(content, 'Compliance(?:\\s+References)?');
  const source = (sec || content).replace(/\*\*/g, '');
  const labels: string[] = [];
  const patterns: RegExp[] = [
    /CIS(?:\s+Microsoft\s+\w+)?(?:\s+Benchmark)?[^|\n,;)]*?(?:\d[\w.\-]*)?/gi,
    /DISA\s+STIG[:\s]*([A-Z0-9\-]+)?/gi,
    /NIST(?:\s+SP)?\s+800-\d+[A-Z]?(?:[^\n,;)]*)/gi,
    /(?:Microsoft|MS)\s+Security\s+Baseline/gi,
    /(?:ACSC\s+)?Essential\s+Eight/gi,
    /PCI[\s-]DSS(?:\s+[\d.]+)?/gi,
    /HIPAA/gi,
    /GDPR/gi,
    /CISA/gi,
    /ISO\s*27001/gi,
  ];

  for (const re of patterns) {
    for (const m of source.matchAll(re)) {
      const cleaned = m[0]
        .replace(/[.:]+$/, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned.length >= 3 && cleaned.length <= 56 && !labels.includes(cleaned)) {
        labels.push(cleaned);
      }
      if (labels.length >= 8) return labels;
    }
  }
  return labels;
}

export function deriveCategory(filePath: string): { category: string; group: string } {
  const normalized = filePath.replace(/\\/g, '/');
  const parts = normalized.split('/');
  const top = parts[1];
  const group = TOP_CAT[top] ?? 'Windows Security';

  if (top === 'windows' && parts.length >= 4) {
    return {
      group,
      category: SUB_CAT[parts[2]] ?? group,
    };
  }
  return { group, category: group };
}

function extractSeceditSystemAccess(content: string): Array<{ key: string; value: string }> {
  const match = content.match(/\[System Access\]\s*\r?\n([\s\S]*?)(?:\r?\n\s*(?:\[|```)|\s*$)/i);
  if (!match) return [];
  const entries: Array<{ key: string; value: string }> = [];
  const seen = new Set<string>();
  for (const rawLine of match[1].split(/\r?\n/)) {
    const cleaned = rawLine.replace(/;.*$/, '').trim();
    const m = cleaned.match(/^([A-Za-z][A-Za-z0-9_]+)\s*=\s*(\d+)$/);
    if (!m) continue;
    const lower = m[1].toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    entries.push({ key: m[1], value: m[2] });
  }
  return entries;
}

export function parsePolicyMarkdown(
  rawFile: string,
  filePath: string,
  filename: string,
  sourceUrl: string,
): Policy | null {
  if (!rawFile.trim()) return null;

  let frontmatter: Record<string, unknown> = {};
  let body = rawFile;
  try {
    const parsed = matter(rawFile);
    frontmatter = (parsed.data ?? {}) as Record<string, unknown>;
    body = parsed.content ?? rawFile;
  } catch {
    body = rawFile;
  }

  const id = extractId(frontmatter, body, filename);
  const name = extractName(frontmatter, body, filename);
  const { category, group } = deriveCategory(filePath);
  const risk_level = extractRisk(frontmatter, body);
  const mitre = extractMitre(body);
  const policy_path = extractPolicyPath(body);
  const registry = extractRegistry(body);
  const oma_uri = extractOmaUri(body);
  const powershell = extractPowershell(body);
  const description = extractDescription(body);
  const compliance = extractCompliance(body);
  const applies_to = extractAppliesTo(frontmatter, body);
  const test_status = extractTestStatus(frontmatter, body);
  const secedit = extractSeceditSystemAccess(body);

  const raw = [
    id,
    name,
    category,
    group,
    ...mitre,
    ...compliance,
    registry.path,
    registry.value,
    oma_uri,
    description,
  ]
    .join(' ')
    .slice(0, 600);

  return {
    id,
    name,
    category,
    group,
    risk_level,
    mitre,
    policy_path,
    registry_path: registry.path,
    registry_value: registry.value,
    oma_uri,
    powershell,
    description,
    compliance,
    applies_to,
    test_status,
    ...(secedit.length > 0 ? { secedit } : {}),
    raw,
    source_url: sourceUrl,
  };
}
