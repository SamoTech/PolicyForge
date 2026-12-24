// Server-side builder for /translate/ reusing policies/ and translations/gpo-to-intune/windows-security.md.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  getPolicySummary,
  hasDirectOmaUri,
  parseRegEntries,
  type Policy,
  type RiskLevel,
} from './policy-types';

export interface IntuneTranslationRecord {
  id: string;
  name: string;
  category: string;
  risk_level: RiskLevel;
  summary: string;
  gpo_path: string;
  registry_path: string;
  has_csp: boolean;
  oma_uri: string;
  value_type: 'Integer' | 'String' | 'Boolean' | null;
  recommended_value: string | null;
  csp_note: string | null;
}

interface CuratedRow {
  oma_uri: string;
  value: string;
  type: 'Integer' | 'String' | 'Boolean' | null;
  note: string | null;
}

async function loadCuratedIntuneRows(): Promise<Map<string, CuratedRow>> {
  const map = new Map<string, CuratedRow>();
  const candidates = [
    path.resolve(process.cwd(), '../../translations/gpo-to-intune/windows-security.md'),
    path.resolve(process.cwd(), 'translations/gpo-to-intune/windows-security.md'),
  ];

  for (const file of candidates) {
    try {
      const text = await readFile(file, 'utf8');
      for (const line of text.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('|') || trimmed.includes('---')) continue;
        const cols = trimmed
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim().replace(/^`|`$/g, ''));
        if (cols.length < 7 || !/^\d+$/.test(cols[0])) continue;
        const oma = cols[4].trim();
        const val = cols[5].trim();
        const rawType = cols[6].trim();
        if (!hasDirectOmaUri(oma)) continue;
        const type =
          rawType === 'Integer' || rawType === 'String' || rawType === 'Boolean'
            ? rawType
            : null;
        if (val && val !== '—' && type) {
          map.set(oma.toLowerCase(), {
            oma_uri: oma,
            value: val,
            type,
            note: null,
          });
        }
      }
      if (map.size > 0) break;
    } catch {
      // Try next candidate
    }
  }

  return map;
}

function inferFromPolicy(policy: Policy): {
  value_type: 'Integer' | 'String' | 'Boolean' | null;
  recommended_value: string | null;
} {
  // Derive strictly from the policy's own parsed registry entry when unambiguous
  const entries = parseRegEntries(policy);
  if (entries.length > 0) {
    const first = entries[0].regLine;
    const dwordMatch = first.match(/=dword:([0-9a-f]{8})$/i);
    if (dwordMatch) {
      return {
        value_type: 'Integer',
        recommended_value: String(Number.parseInt(dwordMatch[1], 16)),
      };
    }
    const strMatch = first.match(/="([^"]*)"$/);
    if (strMatch) {
      return {
        value_type: 'String',
        recommended_value: strMatch[1],
      };
    }
  }
  return { value_type: null, recommended_value: null };
}

export async function buildTranslationRecords(
  policies: Policy[],
): Promise<IntuneTranslationRecord[]> {
  const curated = await loadCuratedIntuneRows();

  return policies.map((p) => {
    const mapped = hasDirectOmaUri(p.oma_uri);
    if (!mapped) {
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        risk_level: p.risk_level,
        summary: getPolicySummary(p),
        gpo_path: p.policy_path,
        registry_path: p.registry_path,
        has_csp: false,
        oma_uri: '',
        value_type: null,
        recommended_value: null,
        csp_note: 'No direct CSP equivalent documented in PolicyForge.',
      };
    }

    const hit = curated.get(p.oma_uri.trim().toLowerCase());
    if (hit) {
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        risk_level: p.risk_level,
        summary: getPolicySummary(p),
        gpo_path: p.policy_path,
        registry_path: p.registry_path,
        has_csp: true,
        oma_uri: p.oma_uri,
        value_type: hit.type,
        recommended_value: hit.value,
        csp_note: null,
      };
    }

    const inferred = inferFromPolicy(p);
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      risk_level: p.risk_level,
      summary: getPolicySummary(p),
      gpo_path: p.policy_path,
      registry_path: p.registry_path,
      has_csp: true,
      oma_uri: p.oma_uri,
      value_type: inferred.value_type,
      recommended_value: inferred.recommended_value,
      csp_note: inferred.recommended_value
        ? null
        : 'Direct OMA-URI documented; verify exact XML/value format on the policy page.',
    };
  });
}
