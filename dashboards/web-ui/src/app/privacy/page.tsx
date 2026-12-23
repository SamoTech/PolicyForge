import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'Privacy — PolicyForge',
  description: 'PolicyForge has no accounts and collects no personal data.',
  alternates: { canonical: '/privacy/' },
};

export default function PrivacyPage() {
  return (
    <SiteChrome title="Privacy" lead="Short version: we do not collect personal data.">
      <ul>
        <li>No accounts, tracking cookies, or forms.</li>
        <li>Anonymous page-view statistics via Vercel Web Analytics.</li>
        <li>Your baseline basket and theme are stored only in your browser (localStorage).</li>
        <li>The Windows Audit Tool runs locally and uploads nothing.</li>
        <li>Questions: open an issue on GitHub.</li>
      </ul>
    </SiteChrome>
  );
}
