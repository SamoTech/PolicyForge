#!/usr/bin/env node
/**
 * PolicyForge Windows Hardening Starter Pack builder (P2-7).
 *
 * Packages:
 *  - templates/enterprise-hardening/* (deploy.ps1, verify.ps1, rollback.ps1, gpo-settings.csv, README.md)
 *  - HARDENING_CHECKLIST.md (generated from PolicyForge Critical & High policies)
 *  - PolicyForge-Audit.ps1 + PolicyForge-Audit.ps1.sha256 (generated deterministically from policy data)
 *  - LICENSE (MIT)
 *  - README.md (manifest listing every included file and its exact license)
 *
 * Output: exports/policyforge-starter-pack.zip (must be < 5 MB).
 */
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WEB_UI = path.join(REPO_ROOT, 'dashboards', 'web-ui');
const EXPORTS_DIR = path.join(REPO_ROOT, 'exports');
const OUTPUT_ZIP = path.join(EXPORTS_DIR, 'policyforge-starter-pack.zip');
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

registerHooks({
  resolve(specifier, context, next) {
    if (
      specifier.startsWith('.') &&
      !specifier.endsWith('.ts') &&
      !specifier.endsWith('.js') &&
      !specifier.endsWith('.json') &&
      context.parentURL
    ) {
      const candidate = path.resolve(
        path.dirname(fileURLToPath(context.parentURL)),
        `${specifier}.ts`,
      );
      if (fs.existsSync(candidate)) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }
    return next(specifier, context);
  },
});

// Change cwd to web-ui so fetchAllPolicies resolves repo root correctly
process.chdir(WEB_UI);

const { fetchAllPolicies } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/github.ts')).href
);
const {
  AUDIT_TOOL_VERSION,
  computeAuditSha256,
  extractAuditChecks,
  generateAuditScript,
} = await import(pathToFileURL(path.join(WEB_UI, 'src/lib/audit.ts')).href);

const policies = await fetchAllPolicies();
const auditScript = generateAuditScript(policies);
const auditSha256 = computeAuditSha256(auditScript);
const auditChecks = extractAuditChecks(policies);
const auditPolicyCount = new Set(auditChecks.map((c) => c.id)).size;

const criticalPolicies = policies
  .filter((p) => p.risk_level === 'Critical')
  .sort((a, b) => a.id.localeCompare(b.id));
const highPolicies = policies
  .filter((p) => p.risk_level === 'High')
  .sort((a, b) => a.id.localeCompare(b.id));

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-starter-pack-'));
const packRoot = path.join(tmpDir, 'policyforge-starter-pack');
const enterpriseDst = path.join(packRoot, 'enterprise-hardening');
fs.mkdirSync(enterpriseDst, { recursive: true });

// 1. Copy enterprise-hardening template
const enterpriseSrc = path.join(REPO_ROOT, 'templates', 'enterprise-hardening');
const enterpriseFiles = fs
  .readdirSync(enterpriseSrc)
  .filter((f) => fs.statSync(path.join(enterpriseSrc, f)).isFile())
  .sort();
for (const file of enterpriseFiles) {
  fs.copyFileSync(path.join(enterpriseSrc, file), path.join(enterpriseDst, file));
}

// 2. Write deterministic PolicyForge-Audit.ps1 + SHA256 file
fs.writeFileSync(path.join(packRoot, 'PolicyForge-Audit.ps1'), auditScript, 'utf8');
fs.writeFileSync(
  path.join(packRoot, 'PolicyForge-Audit.ps1.sha256'),
  `${auditSha256}  PolicyForge-Audit.ps1\n`,
  'utf8',
);

// 3. Copy LICENSE
fs.copyFileSync(path.join(REPO_ROOT, 'LICENSE'), path.join(packRoot, 'LICENSE'));

// 4. Generate HARDENING_CHECKLIST.md from real PolicyForge policy data
const checklistLines = [
  '# PolicyForge — Windows Hardening Checklist',
  '',
  'Generated directly from the open-source PolicyForge library (`https://ossama-hashim.cv/tools/policyforge/`).',
  'Always test in a pilot OU/ring before deploying fleet-wide. Not affiliated with Microsoft.',
  '',
  '## Rollout Workflow',
  '',
  '1. **Verify SHA-256** of `PolicyForge-Audit.ps1` against `PolicyForge-Audit.ps1.sha256`.',
  `2. **Run a read-only baseline audit** (\`${auditPolicyCount}\` policies / \`${auditChecks.length}\` registry checks):`,
  '   ```powershell',
  '   powershell -ExecutionPolicy Bypass -File .\\PolicyForge-Audit.ps1',
  '   ```',
  '3. **Review gaps** using the Desktop HTML/CSV report or upload the CSV / `.reg` / `gpresult /h` export to `https://ossama-hashim.cv/tools/policyforge/compare/` (runs 100% in your browser, nothing uploaded) to generate a 1-page PDF hardening summary.',
  '4. **Pilot the enterprise template** in `enterprise-hardening/` on a non-production test ring before broad rollout.',
  '5. **Re-run `PolicyForge-Audit.ps1`** to verify compliance score improvement.',
  '',
  `## Priority 1 — Critical Policies (${criticalPolicies.length})`,
  '',
  '| Done | Policy ID | Title | Category | Direct Link |',
  '| :---: | :--- | :--- | :--- | :--- |',
  ...criticalPolicies.map(
    (p) =>
      `| [ ] | \`${p.id}\` | ${p.name.replace(/\|/g, '\\|')} | ${p.category} | https://ossama-hashim.cv/tools/policyforge/policies/${encodeURIComponent(p.id)}/ |`,
  ),
  '',
  `## Priority 2 — High-Impact Policies (${highPolicies.length})`,
  '',
  '| Done | Policy ID | Title | Category | Direct Link |',
  '| :---: | :--- | :--- | :--- | :--- |',
  ...highPolicies.map(
    (p) =>
      `| [ ] | \`${p.id}\` | ${p.name.replace(/\|/g, '\\|')} | ${p.category} | https://ossama-hashim.cv/tools/policyforge/policies/${encodeURIComponent(p.id)}/ |`,
  ),
  '',
];
fs.writeFileSync(
  path.join(packRoot, 'HARDENING_CHECKLIST.md'),
  checklistLines.join('\n'),
  'utf8',
);

// 5. Write pack README.md listing every included file and its exact license
const manifestRows = [
  ['`README.md`', 'Overview, quick start, and per-file license table', 'MIT License'],
  ['`LICENSE`', 'Full MIT License text', 'MIT License'],
  [
    '`PolicyForge-Audit.ps1`',
    `Read-only Windows audit script v${AUDIT_TOOL_VERSION} (${auditPolicyCount} policies / ${auditChecks.length} checks)`,
    'MIT License',
  ],
  [
    '`PolicyForge-Audit.ps1.sha256`',
    `SHA-256 checksum (\`${auditSha256}\`)`,
    'MIT License',
  ],
  [
    '`HARDENING_CHECKLIST.md`',
    `Prioritized checklist of ${criticalPolicies.length} Critical and ${highPolicies.length} High policies`,
    'MIT License',
  ],
  ...enterpriseFiles.map((f) => [
    `\`enterprise-hardening/${f}\``,
    'PolicyForge Enterprise Hardening template asset',
    'MIT License',
  ]),
];

const readmeLines = [
  '# PolicyForge — Windows Hardening Starter Pack',
  '',
  'A compact, offline-ready bundle containing the PolicyForge Enterprise Hardening template, a prioritized Critical/High hardening checklist, and the read-only PowerShell audit script.',
  '',
  '- **Web Library & Tools:** https://ossama-hashim.cv/tools/policyforge/',
  '- **Source Repository:** https://github.com/SamoTech/PolicyForge',
  '- **Author:** Ossama Hashim (https://ossama-hashim.cv)',
  '- **Remote Hardening Support:** support@ossama-hashim.cv (500 EGP Egypt · $25 USD international)',
  '- **Disclaimer:** Independent open-source project. Not affiliated with Microsoft.',
  '',
  '## Open-Source License Notice',
  '',
  'Every file in this starter pack is released under the **MIT License** (see `LICENSE`) and is also freely available without charge in the public GitHub repository. Paying on Gumroad is 100% optional (pay-what-you-want starting at $0) to support ongoing maintenance of PolicyForge.',
  '',
  '## Included Files & Licenses',
  '',
  '| File | Purpose | License |',
  '| :--- | :--- | :--- |',
  ...manifestRows.map(([file, purpose, lic]) => `| ${file} | ${purpose} | ${lic} |`),
  '',
  '## Verify Before Running',
  '',
  '```powershell',
  `(Get-FileHash .\\PolicyForge-Audit.ps1 -Algorithm SHA256).Hash -eq '${auditSha256.toUpperCase()}'`,
  'powershell -ExecutionPolicy Bypass -File .\\PolicyForge-Audit.ps1',
  '```',
  '',
];
fs.writeFileSync(path.join(packRoot, 'README.md'), readmeLines.join('\n'), 'utf8');

// 6. Build zip archive
fs.mkdirSync(EXPORTS_DIR, { recursive: true });
if (fs.existsSync(OUTPUT_ZIP)) {
  fs.unlinkSync(OUTPUT_ZIP);
}

execFileSync('zip', ['-r', '-q', '-X', OUTPUT_ZIP, 'policyforge-starter-pack'], {
  cwd: tmpDir,
  stdio: 'inherit',
});

fs.rmSync(tmpDir, { recursive: true, force: true });

const stats = fs.statSync(OUTPUT_ZIP);
if (stats.size > MAX_BYTES) {
  console.error(`ERROR: Archive size ${stats.size} exceeds 5 MB limit (${MAX_BYTES}).`);
  process.exit(1);
}

console.log(
  `Built ${path.relative(REPO_ROOT, OUTPUT_ZIP)} (${stats.size.toLocaleString()} bytes, ${(
    stats.size / 1024
  ).toFixed(1)} KB; limit 5 MB)`,
);
console.log(`Audit script v${AUDIT_TOOL_VERSION} SHA-256: ${auditSha256}`);
console.log(
  `Checklist policies: ${criticalPolicies.length} Critical + ${highPolicies.length} High`,
);
