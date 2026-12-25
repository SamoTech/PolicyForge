import { hasDirectOmaUri, hasMachineMapping, type Policy } from './policy-types';

export interface BaselinePack {
  id: string;
  label: string;
  description: string;
  match: (p: Policy) => boolean;
}

const RANSOMWARE_CATS = new Set([
  'Credential Protection',
  'Attack Surface Reduction',
  'SMB Security',
  'Microsoft Office',
  'Microsoft Defender',
  'Print Security',
]);

const AD_SERVER_CATS = new Set([
  'Active Directory',
  'Remote Access (RDP & WinRM)',
  'TLS & Cryptography',
  'SMB Security',
  'Print Security',
  'PowerShell & Scripting',
]);

export const BASELINE_PACKS: BaselinePack[] = [
  {
    id: 'critical',
    label: 'Critical Starter',
    description: 'All exportable Critical-risk hardening policies',
    match: (p) => p.risk_level === 'Critical' && hasMachineMapping(p),
  },
  {
    id: 'ad-server',
    label: 'AD & Server Hardening',
    description: 'Active Directory, RDP/WinRM, TLS/SCHANNEL, PowerShell, SMB & Print controls',
    match: (p) => hasMachineMapping(p) && AD_SERVER_CATS.has(p.category),
  },
  {
    id: 'ransomware',
    label: 'Ransomware Defense',
    description: 'Critical credential, ASR, SMB, Office MOTW, Defender & print defenses',
    match: (p) =>
      hasMachineMapping(p) &&
      (p.risk_level === 'Critical' && (RANSOMWARE_CATS.has(p.category) || p.id === 'WIN-SECURITY-002')),
  },
  {
    id: 'intune',
    label: 'Intune OMA-URI',
    description: 'Critical & High policies with direct Intune CSP mappings (100% CSV-ready)',
    match: (p) =>
      (p.risk_level === 'Critical' || p.risk_level === 'High') && hasDirectOmaUri(p.oma_uri),
  },
  {
    id: 'defender-asr',
    label: 'Defender & ASR',
    description: 'All exportable Microsoft Defender & Attack Surface Reduction rules',
    match: (p) =>
      hasMachineMapping(p) &&
      (p.category === 'Microsoft Defender' || p.category === 'Attack Surface Reduction'),
  },
  {
    id: 'privacy-edge',
    label: 'Privacy & Edge',
    description: 'All exportable Windows Privacy & Microsoft Edge hardening policies',
    match: (p) =>
      hasMachineMapping(p) &&
      (p.category === 'Privacy' || p.category === 'Windows Privacy' || p.category === 'Microsoft Edge'),
  },
];

export function resolvePackPolicyIds(packId: string, policies: Policy[]): string[] {
  const pack = BASELINE_PACKS.find((b) => b.id === packId);
  if (!pack) return [];
  return policies
    .filter((p) => pack.match(p))
    .map((p) => p.id)
    .sort((a, b) => a.localeCompare(b));
}
