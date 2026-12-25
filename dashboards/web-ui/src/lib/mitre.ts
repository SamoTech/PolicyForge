import {
  getPolicySummary,
  hasDirectOmaUri,
  hasMachineMapping,
  RISK_ORDER,
  type Policy,
  type RiskLevel,
} from './policy-types';

export interface MitrePolicyEntry {
  id: string;
  name: string;
  category: string;
  risk: RiskLevel;
  summary: string;
  techniques: string[];
  hasOma: boolean;
  exportable: boolean;
}

export interface MitreTechniqueGroup {
  id: string;
  name: string;
  url: string;
  policyCount: number;
  criticalCount: number;
}

export interface MitreTacticSummary {
  id: string;
  name: string;
  shortName: string;
  description: string;
  totalPolicies: number;
  criticalCount: number;
  highCount: number;
  exportableIds: string[];
  techniques: MitreTechniqueGroup[];
  policies: MitrePolicyEntry[];
}

interface TacticDef {
  id: string;
  name: string;
  shortName: string;
  description: string;
}

const TACTICS: TacticDef[] = [
  {
    id: 'TA0001',
    name: 'Initial Access',
    shortName: 'Initial Access',
    description:
      'Prevent adversaries from gaining their initial foothold via phishing attachments, drive-by compromises, removable media, or exposed services.',
  },
  {
    id: 'TA0002',
    name: 'Execution',
    shortName: 'Execution',
    description:
      'Block unauthorized script interpreters, PowerShell downgrade attacks, Office macros, WSH, and untrusted binaries.',
  },
  {
    id: 'TA0003',
    name: 'Persistence',
    shortName: 'Persistence',
    description:
      'Harden logon scripts, services, scheduled tasks, browser extensions, and account creation paths attackers use to maintain access.',
  },
  {
    id: 'TA0004',
    name: 'Privilege Escalation',
    shortName: 'Priv Escalation',
    description:
      'Close local privilege escalation paths including UAC bypasses, token manipulation, DLL hijacking, and printer/driver abuse.',
  },
  {
    id: 'TA0005',
    name: 'Defense Evasion',
    shortName: 'Defense Evasion',
    description:
      'Protect Defender tamper controls, event logging, firewall profiles, WDAC/AppLocker enforcement, and signed binary execution.',
  },
  {
    id: 'TA0006',
    name: 'Credential Access',
    shortName: 'Credential Access',
    description:
      'Defend LSASS memory, Kerberos tickets, NTLM hashes, LDAP channel binding, password stores, and certificate templates.',
  },
  {
    id: 'TA0007',
    name: 'Discovery',
    shortName: 'Discovery',
    description:
      'Restrict anonymous SAM/AD enumeration, network share discovery, and local reconnaissance by unprivileged users.',
  },
  {
    id: 'TA0008',
    name: 'Lateral Movement',
    shortName: 'Lateral Movement',
    description:
      'Lock down RDP, WinRM, SMB signing, pass-the-hash/ticket reuse, and removable-media propagation across endpoints.',
  },
  {
    id: 'TA0009',
    name: 'Collection & Exfiltration',
    shortName: 'Collection / Exfil',
    description:
      'Limit clipboard/drive redirection, removable-storage data transfer, browser telemetry leaks, and unauthorized remote transfers.',
  },
  {
    id: 'TA0011',
    name: 'Command & Control',
    shortName: 'Command & Control',
    description:
      'Inspect or restrict covert C2 channels, remote access tools, DNS tunneling, and unencrypted transport protocols.',
  },
  {
    id: 'TA0040',
    name: 'Impact',
    shortName: 'Impact',
    description:
      'Defend against ransomware encryption, Volume Shadow Copy deletion, BitLocker bypass, and destructive system tampering.',
  },
];

interface TechniqueMeta {
  name: string;
  tactics: string[];
}

/**
 * Official MITRE ATT&CK Enterprise technique titles & primary tactic IDs
 * for every technique referenced across PolicyForge's policy library.
 */
const TECHNIQUE_META: Record<string, TechniqueMeta> = {
  // Initial Access
  T1189: { name: 'Drive-by Compromise', tactics: ['TA0001'] },
  T1190: { name: 'Exploit Public-Facing Application', tactics: ['TA0001'] },
  T1133: { name: 'External Remote Services', tactics: ['TA0001', 'TA0003'] },
  T1200: { name: 'Hardware Additions', tactics: ['TA0001'] },
  T1091: { name: 'Replication Through Removable Media', tactics: ['TA0001', 'TA0008'] },
  T1566: { name: 'Phishing', tactics: ['TA0001'] },
  'T1566.001': { name: 'Phishing: Spearphishing Attachment', tactics: ['TA0001'] },
  'T1566.002': { name: 'Phishing: Spearphishing Link', tactics: ['TA0001'] },
  'T1566.003': { name: 'Phishing: Spearphishing via Service', tactics: ['TA0001'] },
  T1078: { name: 'Valid Accounts', tactics: ['TA0001', 'TA0003', 'TA0004'] },
  'T1078.001': { name: 'Valid Accounts: Default Accounts', tactics: ['TA0001', 'TA0003'] },
  'T1078.002': { name: 'Valid Accounts: Domain Accounts', tactics: ['TA0001', 'TA0003'] },
  'T1078.003': { name: 'Valid Accounts: Local Accounts', tactics: ['TA0001', 'TA0003'] },

  // Execution
  T1059: { name: 'Command and Scripting Interpreter', tactics: ['TA0002'] },
  'T1059.001': { name: 'PowerShell', tactics: ['TA0002'] },
  'T1059.005': { name: 'Visual Basic', tactics: ['TA0002'] },
  'T1059.007': { name: 'JavaScript', tactics: ['TA0002'] },
  T1203: { name: 'Exploitation for Client Execution', tactics: ['TA0002'] },
  'T1559.001': { name: 'Inter-Process Communication: COM', tactics: ['TA0002'] },
  'T1569.002': { name: 'System Services: Service Execution', tactics: ['TA0002'] },
  T1204: { name: 'User Execution', tactics: ['TA0002'] },
  'T1204.001': { name: 'User Execution: Malicious Link', tactics: ['TA0002'] },
  'T1204.002': { name: 'User Execution: Malicious File', tactics: ['TA0002'] },
  T1047: { name: 'Windows Management Instrumentation', tactics: ['TA0002'] },

  // Persistence
  T1098: { name: 'Account Manipulation', tactics: ['TA0003'] },
  T1547: { name: 'Boot or Logon Autostart Execution', tactics: ['TA0003', 'TA0004'] },
  T1176: { name: 'Browser Extensions', tactics: ['TA0003'] },
  'T1136.001': { name: 'Create Account: Local Account', tactics: ['TA0003'] },
  'T1136.002': { name: 'Create Account: Domain Account', tactics: ['TA0003'] },
  'T1543.003': { name: 'Create or Modify System Process: Windows Service', tactics: ['TA0003', 'TA0004'] },
  T1546: { name: 'Event Triggered Execution', tactics: ['TA0003', 'TA0004'] },
  'T1546.003': { name: 'WMI Event Subscription', tactics: ['TA0003', 'TA0004'] },
  T1574: { name: 'Hijack Execution Flow', tactics: ['TA0003', 'TA0004', 'TA0005'] },
  'T1574.002': { name: 'DLL Side-Loading', tactics: ['TA0003', 'TA0004', 'TA0005'] },
  'T1574.012': { name: 'COR_PROFILER', tactics: ['TA0003', 'TA0004', 'TA0005'] },

  // Privilege Escalation
  'T1548.002': { name: 'Bypass User Account Control', tactics: ['TA0004', 'TA0005'] },
  T1134: { name: 'Access Token Manipulation', tactics: ['TA0004', 'TA0005'] },
  'T1134.001': { name: 'Token Impersonation/Theft', tactics: ['TA0004', 'TA0005'] },
  'T1134.002': { name: 'Create Process with Token', tactics: ['TA0004', 'TA0005'] },
  T1068: { name: 'Exploitation for Privilege Escalation', tactics: ['TA0004'] },
  T1055: { name: 'Process Injection', tactics: ['TA0004', 'TA0005'] },
  'T1055.001': { name: 'Dynamic-link Library Injection', tactics: ['TA0004', 'TA0005'] },
  T1088: { name: 'Bypass User Account Control (Legacy ID)', tactics: ['TA0004', 'TA0005'] },

  // Defense Evasion
  T1140: { name: 'Deobfuscate/Decode Files or Information', tactics: ['TA0005'] },
  T1222: { name: 'File and Directory Permissions Modification', tactics: ['TA0005'] },
  'T1562.001': { name: 'Impair Defenses: Disable or Modify Tools', tactics: ['TA0005'] },
  'T1562.002': { name: 'Impair Defenses: Disable Windows Event Logging', tactics: ['TA0005'] },
  'T1562.004': { name: 'Impair Defenses: Disable or Modify System Firewall', tactics: ['TA0005'] },
  'T1562.010': { name: 'Impair Defenses: Downgrade Attack', tactics: ['TA0005'] },
  T1089: { name: 'Disabling Security Tools (Legacy ID)', tactics: ['TA0005'] },
  'T1070.001': { name: 'Indicator Removal: Clear Windows Event Logs', tactics: ['TA0005'] },
  T1036: { name: 'Masquerading', tactics: ['TA0005'] },
  T1112: { name: 'Modify Registry', tactics: ['TA0005'] },
  T1027: { name: 'Obfuscated Files or Information', tactics: ['TA0005'] },
  T1014: { name: 'Rootkit', tactics: ['TA0005'] },
  'T1553.006': { name: 'Subvert Trust Controls: Code Signing Policy Modification', tactics: ['TA0005'] },
  T1218: { name: 'System Binary Proxy Execution', tactics: ['TA0005'] },
  T1600: { name: 'Weaken Encryption', tactics: ['TA0005'] },
  'T1600.001': { name: 'Weaken Encryption: Reduce Key Space', tactics: ['TA0005'] },
  'T1608.006': { name: 'Stage Capabilities: SEO Poisoning', tactics: ['TA0005'] },

  // Credential Access
  T1557: { name: 'Adversary-in-the-Middle', tactics: ['TA0006', 'TA0009'] },
  'T1557.001': { name: 'LLMNR/NBT-NS Poisoning and SMB Relay', tactics: ['TA0006', 'TA0009'] },
  'T1557.002': { name: 'ARP Cache Poisoning', tactics: ['TA0006', 'TA0009'] },
  T1110: { name: 'Brute Force', tactics: ['TA0006'] },
  'T1110.001': { name: 'Brute Force: Password Guessing', tactics: ['TA0006'] },
  'T1110.002': { name: 'Brute Force: Password Cracking', tactics: ['TA0006'] },
  'T1110.003': { name: 'Brute Force: Password Spraying', tactics: ['TA0006'] },
  T1555: { name: 'Credentials from Password Stores', tactics: ['TA0006'] },
  'T1555.003': { name: 'Credentials from Web Browsers', tactics: ['TA0006'] },
  'T1555.004': { name: 'Windows Credential Manager', tactics: ['TA0006'] },
  T1212: { name: 'Exploitation for Credential Access', tactics: ['TA0006'] },
  T1187: { name: 'Forced Authentication', tactics: ['TA0006'] },
  'T1056.001': { name: 'Input Capture: Keylogging', tactics: ['TA0006', 'TA0009'] },
  'T1056.003': { name: 'Input Capture: Web Portal Capture', tactics: ['TA0006', 'TA0009'] },
  T1040: { name: 'Network Sniffing', tactics: ['TA0006', 'TA0007'] },
  T1003: { name: 'OS Credential Dumping', tactics: ['TA0006'] },
  'T1003.001': { name: 'LSASS Memory', tactics: ['TA0006'] },
  'T1003.002': { name: 'Security Account Manager (SAM)', tactics: ['TA0006'] },
  'T1003.005': { name: 'Cached Domain Credentials', tactics: ['TA0006'] },
  'T1003.006': { name: 'DCSync', tactics: ['TA0006'] },
  T1649: { name: 'Steal or Forge Authentication Certificates (AD CS)', tactics: ['TA0006'] },
  T1558: { name: 'Steal or Forge Kerberos Tickets', tactics: ['TA0006'] },
  'T1558.001': { name: 'Golden Ticket', tactics: ['TA0006'] },
  'T1558.002': { name: 'Silver Ticket', tactics: ['TA0006'] },
  'T1558.003': { name: 'Kerberoasting', tactics: ['TA0006'] },
  'T1558.004': { name: 'AS-REP Roasting', tactics: ['TA0006'] },
  T1539: { name: 'Steal Web Session Cookie', tactics: ['TA0006'] },
  T1552: { name: 'Unsecured Credentials', tactics: ['TA0006'] },
  'T1552.001': { name: 'Credentials In Files', tactics: ['TA0006'] },

  // Discovery
  T1087: { name: 'Account Discovery', tactics: ['TA0007'] },
  'T1087.001': { name: 'Account Discovery: Local Account', tactics: ['TA0007'] },
  'T1087.002': { name: 'Account Discovery: Domain Account', tactics: ['TA0007'] },
  T1083: { name: 'File and Directory Discovery', tactics: ['TA0007'] },
  T1046: { name: 'Network Service Discovery', tactics: ['TA0007'] },
  T1135: { name: 'Network Share Discovery', tactics: ['TA0007'] },
  T1069: { name: 'Permission Groups Discovery', tactics: ['TA0007'] },
  'T1069.001': { name: 'Permission Groups Discovery: Local Groups', tactics: ['TA0007'] },
  T1012: { name: 'Query Registry', tactics: ['TA0007'] },
  T1018: { name: 'Remote System Discovery', tactics: ['TA0007'] },

  // Lateral Movement
  T1210: { name: 'Exploitation of Remote Services', tactics: ['TA0008'] },
  T1570: { name: 'Lateral Tool Transfer', tactics: ['TA0008'] },
  T1021: { name: 'Remote Services', tactics: ['TA0008'] },
  'T1021.001': { name: 'Remote Desktop Protocol (RDP)', tactics: ['TA0008'] },
  'T1021.002': { name: 'SMB/Windows Admin Shares', tactics: ['TA0008'] },
  'T1021.006': { name: 'Windows Remote Management (WinRM)', tactics: ['TA0008'] },
  T1028: { name: 'Windows Remote Management (Legacy ID)', tactics: ['TA0008'] },
  T1550: { name: 'Use Alternate Authentication Material', tactics: ['TA0008', 'TA0005'] },
  'T1550.002': { name: 'Pass the Hash', tactics: ['TA0008', 'TA0005'] },
  'T1550.003': { name: 'Pass the Ticket', tactics: ['TA0008', 'TA0005'] },

  // Collection & Exfiltration
  T1119: { name: 'Automated Collection', tactics: ['TA0009'] },
  T1020: { name: 'Automated Exfiltration', tactics: ['TA0009'] },
  T1005: { name: 'Data from Local System', tactics: ['TA0009'] },
  T1025: { name: 'Data from Removable Media', tactics: ['TA0009'] },
  T1074: { name: 'Data Staged', tactics: ['TA0009'] },
  T1048: { name: 'Exfiltration Over Alternative Protocol', tactics: ['TA0009'] },
  T1041: { name: 'Exfiltration Over C2 Channel', tactics: ['TA0009'] },
  T1052: { name: 'Exfiltration Over Physical Medium', tactics: ['TA0009'] },
  'T1052.001': { name: 'Exfiltration over USB', tactics: ['TA0009'] },
  T1567: { name: 'Exfiltration Over Web Service', tactics: ['TA0009'] },
  'T1567.002': { name: 'Exfiltration to Cloud Storage', tactics: ['TA0009'] },

  // Command & Control
  T1071: { name: 'Application Layer Protocol', tactics: ['TA0011'] },
  'T1071.004': { name: 'DNS Protocol', tactics: ['TA0011'] },
  T1105: { name: 'Ingress Tool Transfer', tactics: ['TA0011'] },
  T1571: { name: 'Non-Standard Port', tactics: ['TA0011'] },
  T1090: { name: 'Proxy', tactics: ['TA0011'] },
  T1219: { name: 'Remote Access Software', tactics: ['TA0011'] },

  // Impact
  T1485: { name: 'Data Destruction', tactics: ['TA0040'] },
  T1486: { name: 'Data Encrypted for Impact (Ransomware)', tactics: ['TA0040'] },
  'T1565.001': { name: 'Stored Data Manipulation', tactics: ['TA0040'] },
  T1490: { name: 'Inhibit System Recovery', tactics: ['TA0040'] },
  T1496: { name: 'Resource Hijacking', tactics: ['TA0040'] },
};

export function getMitreAttackUrl(techniqueId: string): string {
  const parts = techniqueId.toUpperCase().split('.');
  if (parts.length === 2) {
    return `https://attack.mitre.org/techniques/${parts[0]}/${parts[1]}/`;
  }
  return `https://attack.mitre.org/techniques/${parts[0]}/`;
}

function resolveTechnique(rawId: string): TechniqueMeta {
  const id = rawId.toUpperCase();
  if (TECHNIQUE_META[id]) return TECHNIQUE_META[id];
  const parent = id.split('.')[0];
  if (TECHNIQUE_META[parent]) {
    return { name: `${TECHNIQUE_META[parent].name} (${id})`, tactics: TECHNIQUE_META[parent].tactics };
  }
  return { name: `ATT&CK Technique ${id}`, tactics: ['TA0005'] };
}

export interface MitreMatrixData {
  totalPolicies: number;
  mappedPolicyCount: number;
  uniqueTechniqueCount: number;
  tactics: MitreTacticSummary[];
}

export function buildMitreMatrix(policies: Policy[]): MitreMatrixData {
  const mappedPolicies = policies.filter((p) => p.mitre && p.mitre.length > 0);
  const allUniqueTechniques = new Set<string>();
  for (const p of mappedPolicies) {
    for (const tid of p.mitre) allUniqueTechniques.add(tid.toUpperCase());
  }

  const tactics: MitreTacticSummary[] = TACTICS.map((tactic) => {
    const policyMap = new Map<string, MitrePolicyEntry>();
    const techCounts = new Map<string, { policyIds: Set<string>; criticalCount: number }>();

    for (const p of mappedPolicies) {
      const matchedTechs: string[] = [];
      for (const rawTid of p.mitre) {
        const tid = rawTid.toUpperCase();
        const meta = resolveTechnique(tid);
        if (meta.tactics.includes(tactic.id)) {
          matchedTechs.push(tid);
        }
      }
      if (matchedTechs.length === 0) continue;

      const uniqueTechs = [...new Set(matchedTechs)];
      policyMap.set(p.id, {
        id: p.id,
        name: p.name,
        category: p.category,
        risk: p.risk_level,
        summary: getPolicySummary(p),
        techniques: uniqueTechs,
        hasOma: hasDirectOmaUri(p.oma_uri),
        exportable: hasMachineMapping(p),
      });

      for (const tid of uniqueTechs) {
        let bucket = techCounts.get(tid);
        if (!bucket) {
          bucket = { policyIds: new Set(), criticalCount: 0 };
          techCounts.set(tid, bucket);
        }
        if (!bucket.policyIds.has(p.id)) {
          bucket.policyIds.add(p.id);
          if (p.risk_level === 'Critical') bucket.criticalCount++;
        }
      }
    }

    const sortedPolicies = [...policyMap.values()].sort(
      (a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk] || a.id.localeCompare(b.id),
    );

    const techniques: MitreTechniqueGroup[] = [...techCounts.entries()]
      .map(([tid, info]) => ({
        id: tid,
        name: resolveTechnique(tid).name,
        url: getMitreAttackUrl(tid),
        policyCount: info.policyIds.size,
        criticalCount: info.criticalCount,
      }))
      .sort((a, b) => b.policyCount - a.policyCount || a.id.localeCompare(b.id));

    return {
      id: tactic.id,
      name: tactic.name,
      shortName: tactic.shortName,
      description: tactic.description,
      totalPolicies: sortedPolicies.length,
      criticalCount: sortedPolicies.filter((p) => p.risk === 'Critical').length,
      highCount: sortedPolicies.filter((p) => p.risk === 'High').length,
      exportableIds: sortedPolicies.filter((p) => p.exportable).map((p) => p.id),
      techniques,
      policies: sortedPolicies,
    };
  }).filter((t) => t.totalPolicies > 0);

  return {
    totalPolicies: policies.length,
    mappedPolicyCount: mappedPolicies.length,
    uniqueTechniqueCount: allUniqueTechniques.size,
    tactics,
  };
}
