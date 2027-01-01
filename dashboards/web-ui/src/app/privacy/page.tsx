import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'Privacy — PolicyForge',
  description:
    'PolicyForge privacy policy: no accounts, zero file uploads, offline Windows audit tool, and aggregate analytics disclosure (Vercel Web Analytics and Google Analytics 4).',
  alternates: { canonical: '/privacy/' },
};

export default function PrivacyPage() {
  return (
    <SiteChrome title="Privacy" lead="Short version: no accounts, no paywalls, and your files or registry data never leave your device.">
      <ul>
        <li><strong>No accounts or forms:</strong> PolicyForge has no sign-up, login, or backend database.</li>
        <li><strong>Aggregate traffic analytics:</strong> We use <strong>Vercel Web Analytics</strong> and <strong>Google Analytics 4 (GA4, Consent Mode)</strong> — in this site's own property and the shared Ossama Hashim Hub property — to measure aggregate page views, popular policies, and search referrals. Analytics cookies are off by default: without your consent, only anonymous aggregate visit pings are counted and no analytics cookies are set. Allowing cookies with the Hub checkbox on this site enables fuller measurement; unchecking withdraws consent.</li>
        <li><strong>Browser-only preferences:</strong> Your baseline basket and light/dark theme are stored locally in your browser (<code>localStorage</code>).</li>
        <li><strong>100% local Config Compare &amp; PDF export:</strong> Files dropped into <code>/compare/</code> (<code>.reg</code>, <code>gpresult /h</code> HTML, or Audit CSV) are parsed strictly inside your browser — nothing is uploaded to any server.</li>
        <li><strong>Offline Windows Audit Tool:</strong> <code>PolicyForge-Audit.ps1</code> runs locally, makes zero system modifications, and sends zero telemetry.</li>
        <li><strong>Questions or privacy requests:</strong> Open an issue on <a href="https://github.com/SamoTech/PolicyForge/issues" target="_blank" rel="noopener noreferrer">GitHub</a> or email <code>support@ossama-hashim.cv</code>.</li>
      </ul>
    </SiteChrome>
  );
}
