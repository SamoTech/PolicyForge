import type { Metadata } from 'next';
import SiteChrome from '@/components/SiteChrome';
import CopyBlock from '@/components/CopyBlock';
import { fetchAllPolicies } from '@/lib/github';
import { extractAuditChecks } from '@/lib/audit';

export const metadata: Metadata = {
  title: 'Windows Audit Tool — PolicyForge',
  description: 'Read-only PowerShell tool that scores your Windows PC against the PolicyForge security baseline. No install, no changes, no data leaves your machine.',
  alternates: { canonical: '/tool/' },
};

export default async function ToolPage() {
  const checks = extractAuditChecks(await fetchAllPolicies());
  const policyCount = new Set(checks.map((c) => c.id)).size;
  const url = 'https://ms-gpo.vercel.app/downloads/PolicyForge-Audit.ps1';
  return (
    <SiteChrome
      title="PolicyForge Audit for Windows"
      lead={`Check this PC against ${policyCount} PolicyForge policies (${checks.length} registry checks) in about 10 seconds. Read-only: it never changes your system.`}
    >
      <section>
        <h2>Run it now</h2>
        <p>Open <strong>Windows PowerShell</strong> (admin is optional, but gives full HKLM visibility) and paste:</p>
        <CopyBlock text={`irm ${url} | iex`} />
        <p>Prefer to read the script first? Download it, review it, then run it:</p>
        <p><a className="pf-btn" href="/downloads/PolicyForge-Audit.ps1" download="PolicyForge-Audit.ps1">Download PolicyForge-Audit.ps1</a></p>
        <CopyBlock text={`powershell -ExecutionPolicy Bypass -File .\\PolicyForge-Audit.ps1`} />
      </section>
      <section>
        <h2>What you get</h2>
        <ul>
          <li>A compliance score and a list of the top Critical/High gaps in the console.</li>
          <li>An HTML report and a CSV saved on your Desktop (open or share with your team).</li>
          <li>Each row shows the policy ID, registry key, expected value and actual value, so you can fix it with the Baseline Exporter on the policies page.</li>
        </ul>
      </section>
      <section>
        <h2>Safety</h2>
        <ul>
          <li><strong>Read-only</strong>: it only calls <code>Get-ItemProperty</code> on registry keys.</li>
          <li><strong>Offline</strong>: nothing is uploaded; results stay on your PC.</li>
          <li>Policies with no registry mapping (for example security-template-only settings) are not covered. Use the full exporter for those.</li>
          <li>Works on Windows 10/11 and Windows Server with Windows PowerShell 5.1 or PowerShell 7.</li>
        </ul>
      </section>
    </SiteChrome>
  );
}
