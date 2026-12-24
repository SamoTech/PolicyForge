#!/usr/bin/env node
/**
 * PolicyForge CI check (P1-2):
 * Fails if any policy renders an empty summary or the banned boilerplate string
 * "Open policy details for", or if that string exists anywhere in web-ui/src/.
 */
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const WEB_UI = path.join(REPO_ROOT, 'dashboards', 'web-ui');
const BANNED = 'Open policy details for';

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

// 1. Scan web-ui/src for banned boilerplate
function scanSource(dir) {
  const hits = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) hits.push(...scanSource(abs));
    else if (/\.(tsx?|jsx?|css)$/.test(entry.name)) {
      const content = fs.readFileSync(abs, 'utf8');
      if (content.includes(BANNED)) hits.push(path.relative(REPO_ROOT, abs));
    }
  }
  return hits;
}

const sourceHits = scanSource(path.join(WEB_UI, 'src'));
if (sourceHits.length > 0) {
  console.error(`FAIL: Banned boilerplate "${BANNED}" found in:`, sourceHits);
  process.exit(1);
}

// 2. Verify every policy renders a non-empty factual summary
process.chdir(WEB_UI);
const { fetchAllPolicies } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/github.ts')).href
);
const { getPolicySummary } = await import(
  pathToFileURL(path.join(WEB_UI, 'src/lib/policy-types.ts')).href
);

const policies = await fetchAllPolicies();
const bad = [];
for (const p of policies) {
  const s = getPolicySummary(p).trim();
  if (!s || s.includes(BANNED)) {
    bad.push({ id: p.id, summary: s });
  }
}

if (bad.length > 0) {
  console.error('FAIL: Policies with missing or boilerplate summaries:', bad);
  process.exit(1);
}

console.log(`PASS: All ${policies.length} policies render non-empty factual summaries with zero boilerplate.`);
