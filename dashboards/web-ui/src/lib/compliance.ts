import {
  getPolicySummary,
  hasDirectOmaUri,
  hasMachineMapping,
  RISK_ORDER,
  type Policy,
  type RiskLevel,
} from './policy-types';

export interface ComplianceFramework {
  id: string;
  name: string;
  shortName: string;
  description: string;
  match: (tag: string) => boolean;
}

export interface CompliancePolicyRow {
  id: string;
  name: string;
  category: string;
  risk: RiskLevel;
  summary: string;
  matchedTags: string[];
  canExport: boolean;
  hasOma: boolean;
}

export interface ComplianceFrameworkSummary {
  id: string;
  name: string;
  shortName: string;
  description: string;
  total: number;
  criticalCount: number;
  highCount: number;
  exportableIds: string[];
  policies: CompliancePolicyRow[];
}

export const COMPLIANCE_FRAMEWORKS: ComplianceFramework[] = [
  {
    id: 'cis',
    name: 'CIS Microsoft Windows & Office Benchmarks',
    shortName: 'CIS Benchmark',
    description:
      'Center for Internet Security Level 1 & Level 2 hardening controls for Windows 10/11, Server, Edge, and Microsoft Office.',
    match: (t) => /\bCIS\b/i.test(t),
  },
  {
    id: 'stig',
    name: 'DISA STIG (Security Technical Implementation Guides)',
    shortName: 'DISA STIG',
    description:
      'U.S. Defense Information Systems Agency technical hardening requirements for high-assurance Windows environments.',
    match: (t) => /STIG/i.test(t),
  },
  {
    id: 'ms-baseline',
    name: 'Microsoft Security Baselines',
    shortName: 'Microsoft Baseline',
    description:
      'Microsoft-recommended enterprise security configurations for Windows 11, Windows Server, Defender, Edge, and M365 Apps.',
    match: (t) => /Security Baseline/i.test(t),
  },
  {
    id: 'nist',
    name: 'NIST SP 800-53 / 800-171 / 800-63B',
    shortName: 'NIST SP 800',
    description:
      'National Institute of Standards and Technology security controls for federal and regulated systems.',
    match: (t) => /\bNIST\b/i.test(t),
  },
  {
    id: 'essential-eight',
    name: 'ACSC Essential Eight',
    shortName: 'Essential Eight',
    description:
      'Australian Cyber Security Centre mitigation strategies including application control, macro blocking, and admin restriction.',
    match: (t) => /Essential Eight/i.test(t),
  },
  {
    id: 'pci-dss',
    name: 'PCI-DSS (Payment Card Industry)',
    shortName: 'PCI-DSS',
    description:
      'Controls relevant to systems storing, processing, or transmitting cardholder data.',
    match: (t) => /PCI[\s-]DSS/i.test(t),
  },
  {
    id: 'hipaa',
    name: 'HIPAA & Healthcare Security Controls',
    shortName: 'HIPAA',
    description:
      'Technical safeguards supporting electronic protected health information (ePHI) protection.',
    match: (t) => /\bHIPAA\b/i.test(t),
  },
];

export function buildComplianceMatrix(policies: Policy[]): ComplianceFrameworkSummary[] {
  return COMPLIANCE_FRAMEWORKS.map((fw) => {
    const matched: CompliancePolicyRow[] = [];

    for (const p of policies) {
      const matchedTags = p.compliance.filter((tag) => fw.match(tag));
      if (matchedTags.length === 0) continue;
      matched.push({
        id: p.id,
        name: p.name,
        category: p.category,
        risk: p.risk_level,
        summary: getPolicySummary(p),
        matchedTags,
        canExport: hasMachineMapping(p),
        hasOma: hasDirectOmaUri(p.oma_uri),
      });
    }

    matched.sort((a, b) => RISK_ORDER[a.risk] - RISK_ORDER[b.risk] || a.id.localeCompare(b.id));

    return {
      id: fw.id,
      name: fw.name,
      shortName: fw.shortName,
      description: fw.description,
      total: matched.length,
      criticalCount: matched.filter((m) => m.risk === 'Critical').length,
      highCount: matched.filter((m) => m.risk === 'High').length,
      exportableIds: matched.filter((m) => m.canExport).map((m) => m.id),
      policies: matched,
    };
  });
}
