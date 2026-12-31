#!/usr/bin/env node
/**
 * PolicyForge README count generator & drift checker (P0-4).
 *
 * Usage:
 *   node automation/check-readme-counts.mjs          # Verify README matches policies/ (CI mode)
 *   node automation/check-readme-counts.mjs --write  # Rewrite Policy Index block in README.md
 */
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WEB_UI = path.join(REPO_ROOT, 'dashboards', 'web-ui');
const README_PATH = path.join(REPO_ROOT, 'README.md');
const WRITE_MODE = process.argv.includes('--write');

registerHooks({
  resolve(specifier, context, next) {
    if (
      specifier.startsWith('.') &&
      !specifier.endsWith('.ts') &&
      !specifier.endsWith('.js') &&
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

const DIR_LABELS = {
  'policies/windows/security/': 'Windows Security Settings',
  'policies/windows/asr/': 'Attack Surface Reduction (ASR)',
  'policies/windows/audit/': 'Audit Policy',
  'policies/windows/defender/': 'Windows Defender (Windows Dir)',
  'policies/windows/local-security-options/': 'Local Security Options',
  'policies/edge/': 'Microsoft Edge',
  'policies/windows/account-policies/': 'Account Policies',
  'policies/windows/bitlocker/': 'BitLocker',
  'policies/windows/firewall/': 'Windows Firewall',
  'policies/windows/user-rights/': 'User Rights Assignment',
  'policies/windows/update/': 'Windows Update',
  'policies/defender/': 'Microsoft Defender (Core)',
  'policies/windows/credentials/': 'Credential Protection',
  'policies/windows/printing/': 'Print Security',
  'policies/windows/applocker/': 'AppLocker',
  'policies/office/': 'Microsoft Office',
  'policies/windows/smb/': 'SMB Security',
  'policies/windows/network/': 'Network Security',
  'policies/windows/wdac/': 'Windows Defender Application Control (WDAC)',
  'policies/windows/privacy/': 'Windows Privacy',
  'policies/windows/active-directory/': 'Active Directory & Kerberos',
  'policies/windows/remote-access/': 'Remote Access (RDP & WinRM)',
  'policies/windows/powershell/': 'PowerShell & Scripting',
  'policies/windows/removable-storage/': 'Removable Media & USB',
  'policies/windows/tls-crypto/': 'TLS & Cryptography (SCHANNEL)',
};

function collectPolicyFiles(dir, relBase = 'policies') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = `${relBase}/${entry.name}`;
    if (entry.isDirectory()) {
      out.push(...collectPolicyFiles(abs, rel));
    } else if (
      entry.isFile() &&
      entry.name.endsWith('.md') &&
      entry.name !== 'README.md' &&
      entry.name !== '_TEMPLATE.md'
    ) {
      out.push({ abs, rel, dir: `${relBase}/` });
    }
  }
  return out;
}

const files = collectPolicyFiles(path.join(REPO_ROOT, 'policies'));
const dirCounts = new Map();
for (const f of files) {
  dirCounts.set(f.dir, (dirCounts.get(f.dir) ?? 0) + 1);
}

const sortedDirs = [...dirCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
const totalFiles = files.length;

process.chdir(WEB_UI);
const { fetchAllPolicies } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/github.ts')).href
);
const { hasDirectOmaUri } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/policy-types.ts')).href
);
const { extractAuditChecks } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/audit.ts')).href
);

const policies = await fetchAllPolicies();
const omaCount = policies.filter((p) => hasDirectOmaUri(p.oma_uri)).length;
const auditChecks = extractAuditChecks(policies);
const auditPolicyCount = new Set(auditChecks.map((c) => c.id)).size;

const rows = [
  '| Category | Count | Directory |',
  '|---|---:|---|',
  ...sortedDirs.map(([dir, count]) => {
    const label = DIR_LABELS[dir] ?? dir;
    return `| ${label} | ${count} | \`${dir}\` |`;
  }),
  `| **Total** | **${totalFiles}** | |`,
];

const summaryLine =
  `> **Coverage summary:** **${totalFiles}** policies total · **${omaCount}** with direct Intune OMA-URI mappings · **${auditPolicyCount}** policies (**${auditChecks.length}** registry & read-only secedit checks) audited automatically by the [Windows Audit Tool](https://ossama-hashim.cv/tools/policyforge/tool/).`;

const generatedBlock = `<!-- POLICY_INDEX:START -->\n${rows.join('\n')}\n\n${summaryLine}\n<!-- POLICY_INDEX:END -->`;

const readme = fs.readFileSync(README_PATH, 'utf8');
const blockRe = /<!-- POLICY_INDEX:START -->[\s\S]*?<!-- POLICY_INDEX:END -->/;

if (!blockRe.test(readme)) {
  console.error('FAIL: README.md is missing POLICY_INDEX markers.');
  process.exit(1);
}

if (WRITE_MODE) {
  const updated = readme.replace(blockRe, generatedBlock);
  fs.writeFileSync(README_PATH, updated, 'utf8');
  console.log(
    `UPDATED README.md Policy Index: total=${totalFiles}, oma=${omaCount}, audit=${auditPolicyCount} policies / ${auditChecks.length} checks.`,
  );
  process.exit(0);
}

const currentBlock = readme.match(blockRe)?.[0] ?? '';
const errors = [];

if (currentBlock !== generatedBlock) {
  errors.push('README.md Policy Index table/summary is out of date. Run: node automation/check-readme-counts.mjs --write');
}
if (!readme.includes(`policies-${totalFiles}-`)) {
  errors.push(`README.md badge does not match total policy count (${totalFiles}).`);
}
if (/\b80\+\s+policies\b/i.test(readme)) {
  errors.push('README.md still contains stale "80+ policies" text.');
}
if (!readme.includes(`**${auditPolicyCount}** policies`) || !readme.includes(`**${auditChecks.length}** registry & read-only secedit checks`)) {
  errors.push(`README.md is missing accurate Windows Audit Tool coverage (${auditPolicyCount} policies / ${auditChecks.length} checks).`);
}
if (!readme.includes(`${omaCount}`) || !readme.includes('direct Intune OMA-URI')) {
  errors.push(`README.md is missing accurate direct Intune OMA-URI count (${omaCount}).`);
}

if (errors.length > 0) {
  for (const err of errors) console.error('FAIL:', err);
  process.exit(1);
}

console.log(
  `PASS: README.md matches policies/ (total=${totalFiles}, categories=${sortedDirs.length}, oma=${omaCount}, audit=${auditPolicyCount} policies / ${auditChecks.length} checks).`,
);
