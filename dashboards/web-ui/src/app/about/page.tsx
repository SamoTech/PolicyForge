import type { Metadata } from 'next';
import { policyForgeOpenGraph } from '@/lib/open-graph';
import Link from 'next/link';
import SiteChrome, { PORTFOLIO_URL, REPO_URL } from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'About — PolicyForge',
  description:
    'Why PolicyForge exists, how it helps Windows and Active Directory admins harden fleets, and who builds it.',
  openGraph: policyForgeOpenGraph('/about/'),
  alternates: { canonical: '/about/' },
};

const ABOUT_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About PolicyForge',
  url: 'https://ossama-hashim.cv/tools/policyforge/about/',
  mainEntity: {
    '@type': 'Person',
    name: 'Ossama Hashim',
    url: PORTFOLIO_URL,
    sameAs: [PORTFOLIO_URL, REPO_URL],
  },
};

export default function AboutPage() {
  return (
    <SiteChrome title="About PolicyForge" lead="A practical, free, open-source reference and toolkit for hardening Windows.">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_JSONLD) }}
      />
      <section>
        <h2>Why it is useful</h2>
        <ul>
          <li><strong>One place</strong> for GPO path, registry key, Intune OMA-URI, and PowerShell enforce/verify commands instead of five scattered docs sites.</li>
          <li><strong>Actionable &amp; reversible:</strong> build a baseline (or load a Quick Pack) and export <code>.ps1</code>, <code>.reg</code>, Microsoft <code>LGPO.exe</code> (<code>.lgpo.txt</code>), Intune OMA-URI CSV, and a Safe Rollback script (<code>.rollback.ps1</code> with <code>-WhatIf</code> and auto <code>.reg</code> backups).</li>
          <li><strong>Measurable:</strong> run the offline, read-only <Link href="/tool/">Windows Audit Tool</Link> or drop a <code>.reg</code> / <code>gpresult /h</code> report into <Link href="/compare/">Config Compare</Link> for a 1-page PDF hardening summary.</li>
          <li><strong>Framework &amp; threat mapped:</strong> filter by <Link href="/compliance/">CIS, DISA STIG, Microsoft Baselines &amp; NIST</Link> or explore adversary defenses on the <Link href="/mitre/">MITRE ATT&amp;CK Matrix</Link>.</li>
          <li><strong>Open and validated:</strong> MIT license, schema-checked in CI, bilingual (<Link href="/ar/" lang="ar">العربية</Link> &amp; English), with zero paywalls or accounts.</li>
        </ul>
      </section>
      <section>
        <h2>Who builds it</h2>
        <p>PolicyForge is created and maintained by <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">Ossama Hashim</a>. See more projects at <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">ossama-hashim.web.app</a>.</p>
        <p><a className="pf-btn" href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer">View portfolio</a>{' '}
        <a className="pf-btn" href={REPO_URL} target="_blank" rel="noopener noreferrer">Star on GitHub</a></p>
      </section>
    </SiteChrome>
  );
}
