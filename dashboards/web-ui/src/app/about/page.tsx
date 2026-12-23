import type { Metadata } from 'next';
import Link from 'next/link';
import SiteChrome, { PORTFOLIO_URL, REPO_URL } from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'About — PolicyForge',
  description: 'Why PolicyForge exists, what makes it useful for IT admins, and who builds it.',
  alternates: { canonical: '/about/' },
};

export default function AboutPage() {
  return (
    <SiteChrome title="About PolicyForge" lead="A practical, free reference and toolkit for hardening Windows.">
      <section>
        <h2>Why it is useful</h2>
        <ul>
          <li><strong>One place</strong> for GPO path, registry, Intune OMA-URI and PowerShell, instead of five docs sites.</li>
          <li><strong>Actionable</strong>: build a baseline and export <code>.ps1</code>, <code>.reg</code> or Intune CSV in a click.</li>
          <li><strong>Measurable</strong>: the <Link href="/tool/">Windows Audit Tool</Link> scores a PC before and after.</li>
          <li><strong>Risk-aware</strong>: every policy has a risk level, MITRE ATT&amp;CK mapping and compliance tags.</li>
          <li><strong>Open and validated</strong>: MIT license, schema-checked in CI, kept current by Dependabot.</li>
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
