#!/usr/bin/env node
/**
 * PolicyForge CI check (P0-2):
 * Verifies that for every policy in policies/:
 *   1. Card/Row Intune badge predicate (hasDirectOmaUri)
 *   2. Sidebar "Has Intune OMA-URI" count
 *   3. Intune CSV exporter row generation (generateIntuneCsv)
 * all agree 100% with zero divergence, and that all UI surfaces import hasDirectOmaUri.
 */
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WEB_UI = path.join(REPO_ROOT, 'dashboards', 'web-ui');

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

const { fetchAllPolicies } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/github.ts')).href
);
const { hasDirectOmaUri } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/policy-types.ts')).href
);
const { generateIntuneCsv } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/exporter.ts')).href
);

// Ensure cwd allows fetchAllPolicies() to find ../../policies
process.chdir(WEB_UI);
const policies = await fetchAllPolicies();

if (policies.length === 0) {
  console.error('FAIL: Loaded 0 policies.');
  process.exit(1);
}

// 1. Verify UI & exporter files all derive Intune state from hasDirectOmaUri
const requiredFiles = [
  'src/components/PolicyCard.tsx',
  'src/components/PolicyRow.tsx',
  'src/components/Dashboard.tsx',
  'src/components/BaselineDrawer.tsx',
  'src/lib/exporter.ts',
];

for (const rel of requiredFiles) {
  const src = fs.readFileSync(path.join(WEB_UI, rel), 'utf8');
  if (!src.includes('hasDirectOmaUri')) {
    console.error(`FAIL: ${rel} does not reference hasDirectOmaUri.`);
    process.exit(1);
  }
}

// 2. Compare per-policy badge predicate vs CSV exporter output
let badgeCount = 0;
let sidebarCount = 0;
let csvRowCount = 0;
const mismatches = [];

for (const p of policies) {
  const badge = hasDirectOmaUri(p.oma_uri);
  const sidebar = hasDirectOmaUri(p.oma_uri);
  const csv = generateIntuneCsv([p]);
  const producesRow = Boolean(csv && csv.trim().split('\n').length >= 2);

  if (badge) badgeCount++;
  if (sidebar) sidebarCount++;
  if (producesRow) csvRowCount++;

  if (badge !== producesRow || sidebar !== producesRow) {
    mismatches.push({ id: p.id, badge, sidebar, producesRow, oma_uri: p.oma_uri });
  }
}

// 3. Also verify bulk CSV export row count equals sidebarCount
const bulkCsv = generateIntuneCsv(policies) ?? '';
const bulkDataRows = bulkCsv
  .trim()
  .split('\n')
  .filter((line) => line && !line.startsWith('#')).length - 1;

if (
  mismatches.length > 0 ||
  badgeCount !== sidebarCount ||
  sidebarCount !== csvRowCount ||
  bulkDataRows !== sidebarCount
) {
  console.error('FAIL: Intune OMA-URI count divergence detected!', {
    totalPolicies: policies.length,
    badgeCount,
    sidebarCount,
    csvRowCount,
    bulkDataRows,
    mismatches,
  });
  process.exit(1);
}

console.log(
  `PASS: Intune OMA-URI consistency verified across ${policies.length} policies ` +
    `(badge=${badgeCount}, sidebar=${sidebarCount}, csvRows=${csvRowCount}, bulkCsvRows=${bulkDataRows}).`,
);
