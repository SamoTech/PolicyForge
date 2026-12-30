import { getPolicySummary, type Policy } from './policy-types';

export interface WeeklyScheduleItem {
  week: string;
  date: string; // YYYY-MM-DD
  policyId: string;
  whyNow: string;
}

export interface WeeklyEntry {
  slug: string;
  week: string;
  date: string;
  whyNow: string;
  policy: Policy;
  summary: string;
  anchorUrl: string;
  policyUrl: string;
}

const SITE = 'https://ossama-hashim.cv/tools/policyforge';

/** Dated weekly spotlight schedule derived from real PolicyForge Critical policies. */
export const WEEKLY_SCHEDULE: WeeklyScheduleItem[] = [
  {
    week: '2026-W53',
    date: '2026-12-29',
    policyId: 'AD-002',
    whyNow:
      'NTLM relay to LDAPS (AD CS ESC8 and RBCD takeover) still works even when LDAP signing is enabled if Channel Binding Tokens (CBT) are not enforced. Setting LdapEnforceChannelBinding=2 on Domain Controllers closes the relay gap without breaking modern Windows clients.',
  },
  {
    week: '2026-W52',
    date: '2026-12-24',
    policyId: 'CRED-001',
    whyNow:
      'Shared local Administrator passwords remain one of the fastest paths from a single compromised laptop to fleet-wide lateral movement. Windows LAPS is built natively into Windows 11 22H2+ and rotates each machine automatically.',
  },
  {
    week: '2026-W51',
    date: '2026-12-17',
    policyId: 'ASR-009',
    whyNow:
      'Dumping credentials from LSASS is still a default post-exploitation step in ransomware playbooks. Enabling this Attack Surface Reduction rule blocks unauthorized process access to LSASS memory.',
  },
  {
    week: '2026-W50',
    date: '2026-12-10',
    policyId: 'WIN-SECURITY-002',
    whyNow:
      'Legacy SMBv1 has no modern cryptographic protections and enables wormable lateral movement. Verifying SMBv1 is disabled across workstations and servers removes an entire class of legacy exploits.',
  },
  {
    week: '2026-W49',
    date: '2026-12-03',
    policyId: 'OFFICE-002',
    whyNow:
      'Internet-originated Office attachments with VBA macros remain a primary initial-access vector in phishing campaigns. Blocking Mark-of-the-Web macros stops payload execution before it runs.',
  },
  {
    week: '2026-W48',
    date: '2026-11-26',
    policyId: 'PRINT-001',
    whyNow:
      'The Print Spooler service runs as SYSTEM and is enabled by default even on servers that never print. Disabling it where unused eliminates remote spooler attack surface immediately.',
  },
  {
    week: '2026-W47',
    date: '2026-11-19',
    policyId: 'SMB-004',
    whyNow:
      'Unsigned SMB server sessions allow NTLM relay attacks on internal networks. Requiring SMB server signing prevents attackers from relaying captured authentication to other endpoints.',
  },
];

export function buildWeeklyEntries(policies: Policy[]): WeeklyEntry[] {
  const byId = new Map(policies.map((p) => [p.id, p]));
  const entries: WeeklyEntry[] = [];

  for (const item of WEEKLY_SCHEDULE) {
    const policy = byId.get(item.policyId);
    if (!policy) continue;
    const slug = `${item.week}-${policy.id}`;
    entries.push({
      slug,
      week: item.week,
      date: item.date,
      whyNow: item.whyNow,
      policy,
      summary: getPolicySummary(policy),
      anchorUrl: `${SITE}/weekly/#${slug}`,
      policyUrl: `${SITE}/policies/${encodeURIComponent(policy.id)}/`,
    });
  }

  return entries;
}
