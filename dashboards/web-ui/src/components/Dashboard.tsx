'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Fuse from 'fuse.js';
import { PackageCheck, Search, X } from 'lucide-react';
import {
  hasDirectOmaUri,
  hasMachineMapping,
  RISK_ORDER,
  type Policy,
  type RiskLevel,
} from '@/lib/policy-types';
import PolicyHeader from './PolicyHeader';
import PolicySidebar from './PolicySidebar';
import StatsBar from './StatsBar';
import PolicyCard from './PolicyCard';
import PolicyRow from './PolicyRow';
import PolicyModal from './PolicyModal';
import BaselineDrawer from './BaselineDrawer';

type SortKey = 'risk' | 'id' | 'name';

const PAGE_SIZE = 48;
const BASKET_KEY = 'policyforge-baseline-ids';

export default function Dashboard({ policies }: { policies: Policy[] }) {
  const [query, setQuery] = useState('');
  const [selectedRisks, setSelectedRisks] = useState<RiskLevel[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [onlyIntune, setOnlyIntune] = useState(false);
  const [onlyMitre, setOnlyMitre] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('risk');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [basketIds, setBasketIds] = useState<string[]>([]);
  const [basketOpen, setBasketOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Restore baseline basket from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BASKET_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const validSet = new Set(policies.map((p) => p.id));
        setBasketIds(parsed.filter((id): id is string => typeof id === 'string' && validSet.has(id)));
      }
    } catch {
      // Ignore storage errors
    }
  }, [policies]);

  useEffect(() => {
    try {
      if (basketIds.length > 0) {
        localStorage.setItem(BASKET_KEY, JSON.stringify(basketIds));
      } else {
        localStorage.removeItem(BASKET_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [basketIds]);

  const policyMap = useMemo(
    () => new Map(policies.map((p) => [p.id, p])),
    [policies],
  );

  const toggleBasket = useCallback(
    (id: string) => {
      setBasketIds((prev) => {
        if (prev.includes(id)) return prev.filter((item) => item !== id);
        const target = policyMap.get(id);
        if (!target || !hasMachineMapping(target)) return prev;
        return [...prev, id];
      });
    },
    [policyMap],
  );

  const keepUsableBasket = useCallback(() => {
    setBasketIds((prev) =>
      prev.filter((id) => {
        const p = policyMap.get(id);
        return Boolean(p && hasMachineMapping(p));
      }),
    );
  }, [policyMap]);

  const basketPolicies = useMemo(() => {
    return basketIds.map((id) => policyMap.get(id)).filter((p): p is Policy => Boolean(p));
  }, [basketIds, policyMap]);

  // Sync sidebar open state with viewport breakpoint (SSR-safe)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const apply = (mobile: boolean) => {
      setIsMobile(mobile);
      setNavOpen(!mobile);
    };
    apply(mq.matches);
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Restore initial filter/policy/basket state from URL query params once on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const risk = params.get('risk');
    const cat = params.get('cat');
    const pol = params.get('policy');
    const basket = params.get('basket');
    if (q) setQuery(q);
    if (risk) {
      const valid = risk
        .split(',')
        .filter((r): r is RiskLevel => r === 'Critical' || r === 'High' || r === 'Medium' || r === 'Low');
      if (valid.length > 0) setSelectedRisks(valid);
    }
    if (cat) setSelectedCategories(cat.split(',').filter(Boolean));
    if (pol) {
      const found = policies.find((p) => p.id.toLowerCase() === pol.toLowerCase());
      if (found) setSelectedPolicy(found);
    }
    if (basket) {
      const validIds = basket
        .split(',')
        .map((id) => id.trim().toUpperCase())
        .filter((id) => policyMap.has(id));
      if (validIds.length > 0) {
        setBasketIds([...new Set(validIds)]);
      }
    }
  }, [policies, policyMap]);

  // Keep URL query params in sync for shareable searches & policies
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedRisks.length > 0) params.set('risk', selectedRisks.join(','));
    if (selectedCategories.length > 0) params.set('cat', selectedCategories.join(','));
    if (selectedPolicy) params.set('policy', selectedPolicy.id);
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [query, selectedRisks, selectedCategories, selectedPolicy]);

  // Global keyboard shortcut: `/` focuses search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape' && isMobile && navOpen && !selectedPolicy && !basketOpen) {
        setNavOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isMobile, navOpen, selectedPolicy, basketOpen]);

  const toggleTheme = useCallback(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) return;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const currentRenderedDark =
      meta.content === 'dark' || (meta.content !== 'light' && systemDark);
    const target = currentRenderedDark ? 'light' : 'dark';
    const matchesSystem = (target === 'dark') === systemDark;

    try {
      if (matchesSystem) {
        localStorage.removeItem('color-scheme');
        meta.content = 'light dark';
      } else {
        localStorage.setItem('color-scheme', target);
        meta.content = target;
      }
    } catch {
      meta.content = matchesSystem ? 'light dark' : target;
    }
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, selectedRisks, selectedCategories, onlyIntune, onlyMitre, sortBy]);

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of policies) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [policies]);

  const riskCounts = useMemo<Record<RiskLevel, number>>(() => {
    const counts: Record<RiskLevel, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    for (const p of policies) {
      counts[p.risk_level] = (counts[p.risk_level] ?? 0) + 1;
    }
    return counts;
  }, [policies]);

  const intuneCount = useMemo(
    () => policies.filter((p) => hasDirectOmaUri(p.oma_uri)).length,
    [policies],
  );
  const mitreCount = useMemo(
    () => policies.filter((p) => p.mitre.length > 0).length,
    [policies],
  );

  const fuse = useMemo(
    () =>
      new Fuse(policies, {
        keys: [
          { name: 'id', weight: 0.35 },
          { name: 'name', weight: 0.3 },
          { name: 'category', weight: 0.1 },
          { name: 'description', weight: 0.1 },
          { name: 'registry_path', weight: 0.06 },
          { name: 'oma_uri', weight: 0.05 },
          { name: 'raw', weight: 0.04 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [policies],
  );

  const results = useMemo(() => {
    let list = query.trim() ? fuse.search(query.trim()).map((r) => r.item) : [...policies];

    if (selectedRisks.length > 0) {
      list = list.filter((p) => selectedRisks.includes(p.risk_level));
    }
    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }
    if (onlyIntune) {
      list = list.filter((p) => hasDirectOmaUri(p.oma_uri));
    }
    if (onlyMitre) {
      list = list.filter((p) => p.mitre.length > 0);
    }

    if (!query.trim()) {
      if (sortBy === 'risk') {
        list.sort(
          (a, b) => RISK_ORDER[a.risk_level] - RISK_ORDER[b.risk_level] || a.id.localeCompare(b.id),
        );
      } else if (sortBy === 'id') {
        list.sort((a, b) => a.id.localeCompare(b.id));
      } else {
        list.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    return list;
  }, [query, selectedRisks, selectedCategories, onlyIntune, onlyMitre, sortBy, fuse, policies]);

  const toggleRisk = useCallback((risk: RiskLevel) => {
    setSelectedRisks((prev) =>
      prev.includes(risk) ? prev.filter((r) => r !== risk) : [...prev, risk],
    );
  }, []);

  const toggleCategory = useCallback(
    (category: string) => {
      setSelectedCategories((prev) =>
        prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
      );
      if (isMobile) setNavOpen(false);
    },
    [isMobile],
  );

  const clearFilters = useCallback(() => {
    setQuery('');
    setSelectedRisks([]);
    setSelectedCategories([]);
    setOnlyIntune(false);
    setOnlyMitre(false);
  }, []);

  const hasFilters =
    Boolean(query.trim()) ||
    selectedRisks.length > 0 ||
    selectedCategories.length > 0 ||
    onlyIntune ||
    onlyMitre;

  const visibleResults = results.slice(0, visibleCount);
  const remaining = results.length - visibleResults.length;

  return (
    <div className="pf-shell">
      <PolicyHeader
        query={query}
        onQueryChange={setQuery}
        searchRef={searchRef}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((o) => !o)}
        onToggleTheme={toggleTheme}
        onResetHome={() => {
          clearFilters();
          setSelectedPolicy(null);
        }}
      />

      <StatsBar
        total={policies.length}
        shown={results.length}
        riskCounts={riskCounts}
        selectedRisks={selectedRisks}
        onToggleRisk={toggleRisk}
        hasFilters={hasFilters}
        onClearFilters={clearFilters}
      />

      <div className="pf-body">
        <PolicySidebar
          open={navOpen}
          isMobile={isMobile}
          onClose={() => setNavOpen(false)}
          riskCounts={riskCounts}
          selectedRisks={selectedRisks}
          onToggleRisk={toggleRisk}
          categories={categories}
          selectedCategories={selectedCategories}
          onToggleCategory={toggleCategory}
          onlyIntune={onlyIntune}
          onToggleIntune={() => setOnlyIntune((v) => !v)}
          intuneCount={intuneCount}
          onlyMitre={onlyMitre}
          onToggleMitre={() => setOnlyMitre((v) => !v)}
          mitreCount={mitreCount}
        />

        <main className="pf-main" style={{ paddingBottom: basketIds.length > 0 ? 96 : undefined }}>
          <div className="pf-toolbar">
            <div>
              <h1 className="pf-toolbar-title">
                {results.length === policies.length
                  ? `Windows Security Policy Library (${policies.length})`
                  : `${results.length} matching ${results.length === 1 ? 'policy' : 'policies'}`}
              </h1>
              <p className="pf-toolbar-sub">
                {query.trim()
                  ? `Ranked by fuzzy relevance for "${query.trim()}"`
                  : 'Click + on any policy to build and export a .ps1, .reg, or Intune CSV baseline'}
              </p>
            </div>

            {!query.trim() && (
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                <span>Sort</span>
                <select
                  className="pf-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  aria-label="Sort policies"
                >
                  <option value="risk">Risk Level</option>
                  <option value="id">Policy ID</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </label>
            )}
          </div>

          {hasFilters && (
            <div className="pf-active-pills" aria-label="Active filters">
              {selectedRisks.map((r) => (
                <button
                  key={r}
                  type="button"
                  className="pf-active-pill"
                  onClick={() => toggleRisk(r)}
                  aria-label={`Remove ${r} risk filter`}
                >
                  {r}
                  <X size={12} />
                </button>
              ))}
              {selectedCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="pf-active-pill"
                  onClick={() => toggleCategory(c)}
                  aria-label={`Remove ${c} category filter`}
                >
                  {c}
                  <X size={12} />
                </button>
              ))}
              {onlyIntune && (
                <button
                  type="button"
                  className="pf-active-pill"
                  onClick={() => setOnlyIntune(false)}
                >
                  Has Intune OMA-URI
                  <X size={12} />
                </button>
              )}
              {onlyMitre && (
                <button
                  type="button"
                  className="pf-active-pill"
                  onClick={() => setOnlyMitre(false)}
                >
                  Has MITRE ATT&amp;CK
                  <X size={12} />
                </button>
              )}
              <button type="button" className="pf-clear-btn" onClick={clearFilters}>
                Clear all
              </button>
            </div>
          )}

          {results.length === 0 ? (
            <div className="pf-empty">
              <Search size={36} strokeWidth={1.5} style={{ margin: '0 auto', color: 'var(--text-muted)' }} />
              <h3>No policies match your filters</h3>
              <p>Try searching a registry path, MITRE technique ID (e.g. T1562), or clearing active filters.</p>
              {hasFilters && (
                <button type="button" className="pf-primary-btn" onClick={clearFilters}>
                  Clear all filters
                </button>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="pf-grid">
              {visibleResults.map((policy) => (
                <PolicyCard
                  key={policy.id}
                  policy={policy}
                  onOpen={setSelectedPolicy}
                  selected={basketIds.includes(policy.id)}
                  onToggleSelect={toggleBasket}
                />
              ))}
            </div>
          ) : (
            <div className="pf-list-wrap" role="region" aria-label="Policies table">
              <div className="pf-list-row pf-list-head" aria-hidden="true">
                <span />
                <div className="pf-list-row-btn" style={{ pointerEvents: 'none' }}>
                  <span>ID</span>
                  <span>Policy</span>
                  <span className="pf-list-col-hide-md">Category</span>
                  <span className="pf-list-col-hide-md">Intune</span>
                  <span>Risk</span>
                </div>
              </div>
              {visibleResults.map((policy) => (
                <PolicyRow
                  key={policy.id}
                  policy={policy}
                  onOpen={setSelectedPolicy}
                  selected={basketIds.includes(policy.id)}
                  onToggleSelect={toggleBasket}
                />
              ))}
            </div>
          )}

          {remaining > 0 && (
            <div className="pf-load-more">
              <button
                type="button"
                className="pf-secondary-btn"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Show {Math.min(remaining, PAGE_SIZE)} more ({remaining} remaining)
              </button>
            </div>
          )}
        </main>
      </div>

      {basketIds.length > 0 && (
        <div className="pf-basket-bar" role="region" aria-label="Baseline basket">
          <div className="pf-basket-bar-info">
            <PackageCheck size={18} />
            <span>
              <strong>{basketIds.length}</strong> {basketIds.length === 1 ? 'policy' : 'policies'} selected for export
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="pf-secondary-btn"
              onClick={() => setBasketIds([])}
              style={{ padding: '6px 12px', fontSize: 12.5 }}
            >
              Clear
            </button>
            <button
              type="button"
              className="pf-primary-btn"
              onClick={() => setBasketOpen(true)}
              style={{ padding: '7px 14px', fontSize: 12.5 }}
            >
              Export Baseline
            </button>
          </div>
        </div>
      )}

      {selectedPolicy && (
        <PolicyModal
          policy={selectedPolicy}
          onClose={() => setSelectedPolicy(null)}
          selected={basketIds.includes(selectedPolicy.id)}
          onToggleSelect={toggleBasket}
        />
      )}

      {basketOpen && (
        <BaselineDrawer
          policies={basketPolicies}
          onClose={() => setBasketOpen(false)}
          onRemove={toggleBasket}
          onKeepUsable={keepUsableBasket}
          onClear={() => setBasketIds([])}
        />
      )}
    </div>
  );
}
