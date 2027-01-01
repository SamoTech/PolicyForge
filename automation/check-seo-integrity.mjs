#!/usr/bin/env node
/**
 * PolicyForge automated SEO, AEO, GEO, bundle-size, and internal-link integrity checker.
 * Runs after `npm run build` in dashboards/web-ui/ (locally and in web-ui-ci.yml).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(REPO_ROOT, 'dashboards', 'web-ui', 'out');
const SITE = 'https://ossama-hashim.cv/tools/policyforge';

const errors = [];

function fail(msg) {
  errors.push(msg);
}

if (!fs.existsSync(OUT_DIR)) {
  console.error('FAIL: dashboards/web-ui/out does not exist. Run `npm run build` first.');
  process.exit(1);
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(abs, out);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(abs);
    }
  }
  return out;
}

function resolveOutTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return path.join(OUT_DIR, 'index.html');
  const trimmed = clean.replace(/^\/+/, '').replace(/\/+$/, '');
  const exact = path.join(OUT_DIR, trimmed);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return exact;
  const idx = path.join(OUT_DIR, trimmed, 'index.html');
  if (fs.existsSync(idx) && fs.statSync(idx).isFile()) return idx;
  const html = path.join(OUT_DIR, `${trimmed}.html`);
  if (fs.existsSync(html) && fs.statSync(html).isFile()) return html;
  return null;
}

// 1. Bundle budget: / HTML < 150 KB
const indexPath = path.join(OUT_DIR, 'index.html');
const indexBytes = fs.statSync(indexPath).size;
if (indexBytes >= 153600) {
  fail(`out/index.html is ${indexBytes} bytes (must be < 153,600 bytes / 150 KB).`);
}

// 2. robots.txt
const robotsPath = path.join(OUT_DIR, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  fail('out/robots.txt is missing.');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) {
    fail('out/robots.txt does not reference Sitemap URL.');
  }
}

// 3. GEO llms.txt & llms-full.txt
for (const geoFile of ['llms.txt', 'llms-full.txt']) {
  const p = path.join(OUT_DIR, geoFile);
  if (!fs.existsSync(p)) {
    fail(`out/${geoFile} is missing.`);
  } else {
    const content = fs.readFileSync(p, 'utf8');
    if (content.length < 500 || !content.includes('# PolicyForge')) {
      fail(`out/${geoFile} appears malformed or too short (${content.length} bytes).`);
    }
  }
}

// 4. Audit script SHA-256 matches /tool/ page
const auditPath = path.join(OUT_DIR, 'downloads', 'PolicyForge-Audit.ps1');
const toolHtmlPath = path.join(OUT_DIR, 'tool', 'index.html');
if (!fs.existsSync(auditPath) || !fs.existsSync(toolHtmlPath)) {
  fail('Missing out/downloads/PolicyForge-Audit.ps1 or out/tool/index.html.');
} else {
  const sha = crypto.createHash('sha256').update(fs.readFileSync(auditPath)).digest('hex');
  const toolHtml = fs.readFileSync(toolHtmlPath, 'utf8');
  if (!toolHtml.includes(sha)) {
    fail(`out/tool/index.html does not contain SHA-256 ${sha} of PolicyForge-Audit.ps1.`);
  }
}

// 5. sitemap.xml integrity: every <loc> exists in out/
const sitemapPath = path.join(OUT_DIR, 'sitemap.xml');
let sitemapUrls = [];
if (!fs.existsSync(sitemapPath)) {
  fail('out/sitemap.xml is missing.');
} else {
  const sm = fs.readFileSync(sitemapPath, 'utf8');
  sitemapUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (sitemapUrls.length < 250) {
    fail(`out/sitemap.xml has only ${sitemapUrls.length} URLs (expected >= 250).`);
  }
  for (const loc of sitemapUrls) {
    if (!loc.startsWith(SITE)) {
      fail(`Sitemap URL outside canonical origin: ${loc}`);
      continue;
    }
    const rel = loc.slice(SITE.length) || '/';
    if (!resolveOutTarget(rel)) {
      fail(`Sitemap URL does not exist in out/: ${loc}`);
    }
  }
}

// 6. Walk every HTML page: title, description, canonical, valid JSON-LD, internal links
const htmlFiles = walkHtml(OUT_DIR).filter((f) => {
  const base = path.basename(f);
  return (
    base !== '404.html' &&
    base !== '_not-found.html' &&
    !f.includes('/_not-found/') &&
    !f.endsWith('/404/index.html')
  );
});

let jsonLdBlocks = 0;
let checkedLinks = 0;
const brokenLinks = new Set();

for (const file of htmlFiles) {
  const relFile = path.relative(OUT_DIR, file);
  const html = fs.readFileSync(file, 'utf8');

  if (!/<title>[^<]+<\/title>/i.test(html)) {
    fail(`${relFile}: missing <title>`);
  }
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) {
    fail(`${relFile}: missing <meta name="description">`);
  }
  if (!/<link[^>]+rel="canonical"[^>]+href="https:\/\/ossama-hashim\.cv\/tools\/policyforge\/[^"]*"/i.test(html)) {
    fail(`${relFile}: missing canonical <link>`);
  }

  // Every indexable route must advertise its own canonical URL when shared.
  const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1];
  const ogUrls = [...html.matchAll(/<meta[^>]+property="og:url"[^>]+content="([^"]+)"/gi)].map((m) => m[1]);
  if (canonical && (ogUrls.length !== 1 || ogUrls[0] !== canonical)) {
    fail(`${relFile}: expected exactly one og:url matching canonical (${canonical}); got ${ogUrls.join(', ') || 'none'}`);
  }

  for (const m of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    jsonLdBlocks++;
    try {
      JSON.parse(m[1]);
    } catch (err) {
      fail(`${relFile}: invalid JSON-LD (${err.message})`);
    }
  }

  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    const href = m[1];
    if (href.startsWith('//') || href.startsWith('/_next/')) continue;
    checkedLinks++;
    if (!resolveOutTarget(href)) {
      brokenLinks.add(`${relFile} -> ${href}`);
    }
  }
}

for (const b of brokenLinks) {
  fail(`Broken internal link: ${b}`);
}

// 7. Reciprocal hreflang check on EN <-> AR top policy + llms.txt discovery link on /
const homeHtml = fs.readFileSync(indexPath, 'utf8');
if (!homeHtml.includes('/llms.txt')) {
  fail('out/index.html is missing <link rel="alternate" ... href=".../llms.txt"> discovery tag.');
}
const enCred = fs.readFileSync(path.join(OUT_DIR, 'policies', 'CRED-001', 'index.html'), 'utf8');
const arCred = fs.readFileSync(path.join(OUT_DIR, 'ar', 'policies', 'CRED-001', 'index.html'), 'utf8');
if (!enCred.includes('hrefLang="ar"') && !enCred.includes('hreflang="ar"')) {
  fail('EN policy /policies/CRED-001/ is missing reciprocal hreflang="ar"');
}
if (!arCred.includes('hrefLang="en"') && !arCred.includes('hreflang="en"')) {
  fail('AR policy /ar/policies/CRED-001/ is missing reciprocal hreflang="en"');
}

if (errors.length > 0) {
  console.error(`FAIL: SEO/GEO integrity found ${errors.length} issue(s):`);
  for (const e of errors.slice(0, 40)) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `PASS: SEO/AEO/GEO integrity verified (${htmlFiles.length} HTML pages, ${sitemapUrls.length} sitemap URLs, ${jsonLdBlocks} valid JSON-LD blocks, ${checkedLinks} internal links checked / 0 broken, index.html=${indexBytes} bytes).`,
);
