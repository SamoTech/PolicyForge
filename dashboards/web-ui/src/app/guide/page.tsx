import type { Metadata } from 'next';
import Link from 'next/link';
import SiteChrome from '@/components/SiteChrome';

export const metadata: Metadata = {
  title: 'How to use PolicyForge — Guide',
  description: 'Step-by-step: find policies, build a baseline, audit a PC, and deploy with PowerShell, .reg, Group Policy or Intune.',
  alternates: { canonical: '/guide/' },
};

export default function GuidePage() {
  return (
    <SiteChrome title="Guide" lead="From “what should I harden?” to a tested rollout in five steps.">
      <ol className="pf-steps">
        <li><h2>1. Audit where you stand</h2><p>Run the <Link href="/tool/">Windows Audit Tool</Link>. It scores the PC and lists Critical/High gaps.</p></li>
        <li><h2>2. Find policies</h2><p>On the <Link href="/">policies page</Link> search by name, registry key, OMA-URI or MITRE ATT&amp;CK ID, and filter by category or risk.</p></li>
        <li><h2>3. Build a baseline</h2><p>Add policies to the basket (checkbox on each card). The Baseline Exporter generates a <code>.ps1</code>, a <code>.reg</code> file and an Intune OMA-URI <code>.csv</code>.</p></li>
        <li><h2>4. Pilot first</h2><p>Apply to a test VM or a pilot group. Each policy has Enforce and Verify tabs so you can confirm the effect and roll back.</p></li>
        <li><h2>5. Roll out</h2>
          <ul>
            <li><strong>Local / standalone:</strong> run the <code>.ps1</code> from an elevated PowerShell.</li>
            <li><strong>Active Directory:</strong> use the policy path shown in the policy detail with Group Policy Management.</li>
            <li><strong>Intune:</strong> import the OMA-URI CSV into a custom configuration profile.</li>
            <li><strong>Re-audit</strong> with the tool to verify compliance.</li>
          </ul>
        </li>
      </ol>
      <p>Questions? See the <Link href="/faq/">FAQ</Link>.</p>
    </SiteChrome>
  );
}
