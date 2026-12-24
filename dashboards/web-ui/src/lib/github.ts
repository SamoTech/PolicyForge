// Server-only — never import this in 'use client' components.
import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Policy } from './policy-types';
import { parsePolicyMarkdown } from './parser';
import fallbackPolicyDates from './policy-dates.json' with { type: 'json' };

const OWNER = 'SamoTech';
const REPO = 'PolicyForge';
const BRANCH = 'main';
const BASE = `https://api.github.com/repos/${OWNER}/${REPO}/contents`;
const HTML_BASE = `https://github.com/${OWNER}/${REPO}/blob/${BRANCH}`;

const ghHeaders = (): HeadersInit => ({
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
});

interface GhEntry {
  type: 'file' | 'dir';
  name: string;
  path: string;
  download_url: string | null;
  html_url: string;
}

async function collectLocalMdFiles(dir: string, relBase = 'policies'): Promise<Array<{ absPath: string; relPath: string; name: string }>> {
  const entries = await readdir(dir, { withFileTypes: true });
  const results: Array<{ absPath: string; relPath: string; name: string }> = [];

  for (const entry of entries) {
    const absPath = path.join(dir, entry.name);
    const relPath = `${relBase}/${entry.name}`;
    if (entry.isDirectory()) {
      const nested = await collectLocalMdFiles(absPath, relPath);
      results.push(...nested);
    } else if (
      entry.isFile() &&
      entry.name.endsWith('.md') &&
      entry.name !== 'README.md' &&
      entry.name !== '_TEMPLATE.md'
    ) {
      results.push({ absPath, relPath, name: entry.name });
    }
  }

  return results;
}

async function fetchLocalPolicies(): Promise<Policy[] | null> {
  const candidates = [
    path.resolve(process.cwd(), '../../policies'),
    path.resolve(process.cwd(), 'policies'),
  ];

  for (const root of candidates) {
    try {
      const files = await collectLocalMdFiles(root);
      if (files.length === 0) continue;

      const parsed = await Promise.all(
        files.map(async (f) => {
          const content = await readFile(f.absPath, 'utf-8');
          const sourceUrl = `${HTML_BASE}/${f.relPath}`;
          return parsePolicyMarkdown(content, f.relPath, f.name, sourceUrl);
        }),
      );

      return parsed
        .filter((p): p is Policy => p !== null)
        .sort((a, b) => a.id.localeCompare(b.id));
    } catch {
      // Directory missing or unreadable; try next candidate or GitHub API fallback.
    }
  }

  return null;
}

async function listDir(dirPath: string): Promise<GhEntry[]> {
  const url = `${BASE}/${dirPath}?ref=${BRANCH}`;
  const res = await fetch(url, {
    headers: ghHeaders(),
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];
  return res.json();
}

async function fetchRaw(downloadUrl: string): Promise<string> {
  const res = await fetch(downloadUrl, { next: { revalidate: 300 } });
  if (!res.ok) return '';
  return res.text();
}

async function collectGhMdFiles(dirPath: string): Promise<GhEntry[]> {
  const entries = await listDir(dirPath);
  const files: GhEntry[] = [];
  await Promise.all(
    entries.map(async (e) => {
      if (e.type === 'dir') {
        files.push(...(await collectGhMdFiles(e.path)));
      } else if (
        e.type === 'file' &&
        e.name.endsWith('.md') &&
        e.name !== 'README.md' &&
        e.name !== '_TEMPLATE.md'
      ) {
        files.push(e);
      }
    }),
  );
  return files;
}

export async function fetchAllPolicies(): Promise<Policy[]> {
  // Prefer local repository markdown files during static export builds (avoids GitHub API rate limits)
  const local = await fetchLocalPolicies();
  if (local && local.length > 0) {
    return local;
  }

  // Fallback to GitHub Contents API if deployed without the parent repo directory
  const mdFiles = await collectGhMdFiles('policies');
  const policies = await Promise.all(
    mdFiles.map(async (entry): Promise<Policy | null> => {
      if (!entry.download_url) return null;
      const content = await fetchRaw(entry.download_url);
      return parsePolicyMarkdown(content, entry.path, entry.name, entry.html_url);
    }),
  );

  return policies
    .filter((p): p is Policy => p !== null)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export async function getCategories(policies: Policy[]): Promise<string[]> {
  return [...new Set(policies.map((p) => p.category))].sort();
}

let cachedGitDates: Record<string, string> | null = null;

function readLiveGitPolicyDates(): Record<string, string> {
  if (cachedGitDates) return cachedGitDates;
  const map: Record<string, string> = {};
  const repoRoots = [path.resolve(process.cwd(), '../..'), process.cwd()];
  for (const cwd of repoRoots) {
    try {
      const out = execFileSync(
        'git',
        ['log', '--format=COMMIT %cI', '--name-only', '--', 'policies/'],
        { cwd, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] },
      );
      let current = '';
      for (const line of out.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        if (trimmed.startsWith('COMMIT ')) {
          current = trimmed.slice(7).trim();
          continue;
        }
        if (trimmed.startsWith('policies/') && trimmed.endsWith('.md') && !map[trimmed] && current) {
          map[trimmed] = current;
        }
      }
      if (Object.keys(map).length > 0) break;
    } catch {
      // Git unavailable or shallow clone without history; fallback map will cover missing paths.
    }
  }
  cachedGitDates = map;
  return map;
}

/** Return the real git last-modified ISO timestamp for each policy (keyed by policy ID). */
export function getPolicyLastModifiedMap(policies: Policy[]): Map<string, string> {
  const liveDates = readLiveGitPolicyDates();
  const fallbackDates = fallbackPolicyDates as Record<string, string>;
  const result = new Map<string, string>();
  const prefix = `${HTML_BASE}/`;

  for (const p of policies) {
    const relPath = p.source_url.startsWith(prefix) ? p.source_url.slice(prefix.length) : '';
    const date = (relPath && (liveDates[relPath] || fallbackDates[relPath])) || '2026-04-18T00:00:00Z';
    result.set(p.id, date);
  }
  return result;
}

