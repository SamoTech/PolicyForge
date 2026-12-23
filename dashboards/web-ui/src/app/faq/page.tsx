import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'FAQ — PolicyForge',
  description: 'Common questions about PolicyForge: safety, licensing, supported Windows versions, and contributing.',
  alternates: { canonical: '/faq/' },
};

const FAQ: [string, string][] = [
  ['What is PolicyForge?', 'A searchable, open-source library of 200+ Windows security policies. Each one lists the Group Policy path, registry key, Intune OMA-URI, PowerShell enforce/verify snippets, MITRE ATT&CK mapping and risk level.'],
  ['Is it safe to run the audit tool?', 'Yes. It is read-only and offline. It only reads registry values and writes a report to your Desktop. You can read the full script before running it.'],
  ['Will applying policies break things?', 'Some can (for example blocking legacy protocols). Always pilot on a test machine or group first. Each policy page notes risk and has a Verify command.'],
  ['Which Windows versions are covered?', 'Windows 10, Windows 11 and Windows Server. The “Applies to” field on each policy gives specifics.'],
  ['Do you collect my data?', 'No accounts and no uploads. The site uses privacy-friendly Vercel Analytics for anonymous page views. See the Privacy page.'],
  ['How do I contribute a policy?', 'Open a pull request on GitHub following POLICY_SCHEMA.json and CONTRIBUTING.md. CI validates every policy file.'],
  ['What license is it under?', 'MIT. Free for personal and commercial use.'],
];

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  return (
    <SiteChrome title="Frequently asked questions">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {FAQ.map(([q, a]) => (
        <details key={q} className="pf-faq">
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </SiteChrome>
  );
}
