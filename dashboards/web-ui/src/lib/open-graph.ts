import type { Metadata } from 'next';

/** Keep inherited social fields intact while setting the exact route identity. */
export function policyForgeOpenGraph(path: string): NonNullable<Metadata['openGraph']> {
  return {
    title: 'PolicyForge — Windows Security Policy Intelligence',
    description:
      'Search 232 Windows security baselines and export ready-to-run PowerShell, Registry, LGPO.exe, rollback, and Intune OMA-URI baselines.',
    url: `https://ossama-hashim.cv/tools/policyforge${path}`,
    siteName: 'PolicyForge',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1280,
        height: 720,
        alt: 'PolicyForge — 232 Windows Security Policies for GPO, PowerShell, Intune, and MITRE ATT&CK',
      },
    ],
  };
}
