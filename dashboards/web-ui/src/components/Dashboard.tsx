'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import type Fuse from 'fuse.js';
import { PackageCheck, Search, X } from 'lucide-react';
import {
  getPolicySummary,
  hasDirectOmaUri,
  hasMachineMapping,
  RISK_ORDER,
  type InitialDashboardStats,
  type Policy,
  type PolicyCardData,
  type RiskLevel,
} from '@/lib/policy-types';
import { BASELINE_PACKS, resolvePackPolicyIds } from '@/lib/packs';
import PolicyHeader from './PolicyHeader';
import PolicySidebar from './PolicySidebar';
import StatsBar from './StatsBar';
import PolicyCard from './PolicyCard';
import PolicyRow from './PolicyRow';

const PolicyModal = dynamic(() => import('./PolicyModal'), { ssr: false });
const BaselineDrawer = dynamic(() => import('./BaselineDrawer'), { ssr: false });

type SortKey = 'risk' | 'id' | 'name';

const PAGE_SIZE = 40;
const BASKET_KEY = 'policyforge-baseline-ids';

interface DashboardProps {
  initialCards: PolicyCardData[];
  initialStats: InitialDashboardStats;
}

function toCardData(p: Policy): PolicyCardData {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    risk_level: p.risk_level,
    mitre: p.mitre,
    oma_uri: p.oma_uri,
    summary: getPolicySummary(p),
    can_export: hasMachineMapping(p),
  };
}

export default function Dashboard({ initialCards, initialStats }: DashboardProps) {
  const [fullPolicies, setFullPolicies] = useState<Policy[] | null>(null);
  const [FuseCtor, setFuseCtor] = useState<typeof Fuse | null>(null);
  const [query, setQuery] = useState('');
  const [selectedRisks, setSelectedRisks] = useState<RiskLevel[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [onlyIntune, setOnlyIntune] = useState(false);
  const [onlyMitre, setOnlyMitre] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('risk');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null);
  const [basketIds, setBasketIds] = useState<string[]>([]);
  const [basketOpen, setBasketOpen] = useState(false);
  const [basketCompact, setBasketCompact] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Collapse the floating basket bar into a compact pill when scrolling up
  useEffect(() => {
    if (basketIds.length === 0) {
      setBasketCompact(false);
      return;
    }
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
      if (atBottom || y < 60) {
        setBasketCompact(false);
      } else if (y < lastY - 8) {
        setBasketCompact(true);
      } else if (y > lastY + 8) {
        setBasketCompact(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [basketIds.length]);

  // Fetch full 207-policy JSON after first paint so initial HTML stays < 150 KB
  useEffect(() => {
    let cancelled = false;
    fetch('/tools/policyforge/data/policies.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Policy[] | null) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setFullPolicies(data);
        }
      })
      .catch(() => {
        // Initial 40 cards remain usable if fetch fails offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Lazy-load Fuse.js once search is used (or right after full policies finish loading)
  useEffect(() => {
    if (FuseCtor) return;
    if (!query.trim() && !fullPolicies) return;
    let cancelled = false;
    import('fuse.js').then((mod) => {
      if (!cancelled) setFuseCtor(() => mod.default);
    });
    return () => {
      cancelled = true;
    };
  }, [query, fullPolicies, FuseCtor]);

  const policyMap = useMemo(
    () => new Map((fullPolicies ?? []).map((p) => [p.id, p])),
    [fullPolicies],
  );

  const cardMap = useMemo(() => {
    const map = new Map<string, PolicyCardData>();
    if (fullPolicies) {
      for (const p of fullPolicies) map.set(p.id, toCardData(p));
    } else {
      for (const c of initialCards) map.set(c.id, c);
    }
    return map;
  }, [fullPolicies, initialCards]);

  // Restore baseline basket from localStorage once full policies arrive
  useEffect(() => {
    try {
      const raw = localStorage.getItem(BASKET_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const ids = parsed.filter((id): id is string => typeof id === 'string');
        if (fullPolicies) {
          setBasketIds((prev) => {
            const source = prev.length > 0 ? prev : ids;
            return source.filter((id) => policyMap.has(id));
          });
        } else if (ids.length > 0) {
          setBasketIds(ids);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [fullPolicies, policyMap]);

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

  const toggleBasket = useCallback(
    (id: string) => {
      setBasketIds((prev) => {
        if (prev.includes(id)) return prev.filter((item) => item !== id);
        const card = cardMap.get(id);
        if (!card || !card.can_export) return prev;
        return [...prev, id];
      });
    },
    [cardMap],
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

  const selectedPolicy = useMemo(
    () => (selectedPolicyId ? policyMap.get(selectedPolicyId) ?? null : null),
    [selectedPolicyId, policyMap],
  );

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
  const restoredUrlRef = useRef(false);
  useEffect(() => {
    if (restoredUrlRef.current) return;
    restoredUrlRef.current = true;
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
    if (pol) setSelectedPolicyId(pol.trim().toUpperCase());
    if (basket) {
      const ids = basket
        .split(',')
        .map((id) => id.trim().toUpperCase())
        .filter(Boolean);
      if (ids.length > 0) setBasketIds([...new Set(ids)]);
    }
  }, []);

  // Keep URL query params in sync for shareable searches & filters
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedRisks.length > 0) params.set('risk', selectedRisks.join(','));
    if (selectedCategories.length > 0) params.set('cat', selectedCategories.join(','));
    if (selectedPolicyId) params.set('policy', selectedPolicyId);
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [query, selectedRisks, selectedCategories, selectedPolicyId]);

  // Global keyboard shortcut: `/` focuses search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape' && isMobile && navOpen && !selectedPolicyId && !basketOpen) {
        setNavOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isMobile, navOpen, selectedPolicyId, basketOpen]);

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

  const totalCount = fullPolicies ? fullPolicies.length : initialStats.total;
  const categories = initialStats.categories;
  const riskCounts = initialStats.riskCounts;
  const intuneCount = initialStats.intuneCount;
  const mitreCount = initialStats.mitreCount;

  const fuse = useMemo(() => {
    if (!FuseCtor || !fullPolicies) return null;
    return new FuseCtor(fullPolicies, {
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
    });
  }, [FuseCtor, fullPolicies]);

  const results: PolicyCardData[] = useMemo(() => {
    let list: PolicyCardData[];

    if (query.trim()) {
      if (fuse) {
        list = fuse.search(query.trim()).map((r) => toCardData(r.item));
      } else {
        const needle = query.trim().toLowerCase();
        const source = fullPolicies ? fullPolicies.map(toCardData) : initialCards;
        list = source.filter(
          (p) =>
            p.id.toLowerCase().includes(needle) ||
            p.name.toLowerCase().includes(needle) ||
            p.category.toLowerCase().includes(needle) ||
            p.summary.toLowerCase().includes(needle) ||
            p.oma_uri.toLowerCase().includes(needle) ||
            p.mitre.some((m) => m.toLowerCase().includes(needle)),
        );
      }
    } else {
      list = fullPolicies ? fullPolicies.map(toCardData) : [...initialCards];
    }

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
  }, [
    query,
    selectedRisks,
    selectedCategories,
    onlyIntune,
    onlyMitre,
    sortBy,
    fuse,
    fullPolicies,
    initialCards,
  ]);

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

  const loadPack = useCallback(
    (packId: string) => {
      if (!fullPolicies) return;
      const ids = resolvePackPolicyIds(packId, fullPolicies);
      if (ids.length === 0) return;
      setBasketIds(ids);
      setBasketOpen(true);
    },
    [fullPolicies],
  );

  const hasFilters =
    Boolean(query.trim()) ||
    selectedRisks.length > 0 ||
    selectedCategories.length > 0 ||
    onlyIntune ||
    onlyMitre;

  const shownCount = !hasFilters && !fullPolicies ? totalCount : results.length;
  const visibleResults = results.slice(0, visibleCount);
  const remaining = Math.max(0, shownCount - visibleResults.length);

  return (
    <div className="pf-shell">
      <a href="#main-content" className="pf-skip-link">
        Skip to policies
      </a>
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
          setSelectedPolicyId(null);
        }}
      />

      <StatsBar
        total={totalCount}
        shown={shownCount}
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

        <main id="main-content" className={`pf-main${basketIds.length > 0 ? ' has-basket' : ''}`}>
          <div className="pf-toolbar">
            <div>
              <h1 className="pf-toolbar-title">
                {shownCount === totalCount
                  ? `Windows Security Policy Library (${totalCount})`
                  : `${shownCount} matching ${shownCount === 1 ? 'policy' : 'policies'}`}
              </h1>
              <p className="pf-toolbar-sub">
                {query.trim() ? (
                  `Ranked by fuzzy relevance for "${query.trim()}"`
                ) : (
                  <>
                    {totalCount} policies documented —{' '}
                    <Link href="/tool/" style={{ color: 'var(--primary-text)', fontWeight: 500 }}>
                      the free Windows audit checks {initialStats.auditPolicyCount} of them automatically
                    </Link>
                    .
                  </>
                )}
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

          {!query.trim() && (
            <div className="pf-packs-bar" aria-label="One-click baseline packs" data-testid="baseline-packs">
              <span className="pf-packs-label">Quick Packs:</span>
              {BASELINE_PACKS.map((pack) => (
                <button
                  key={pack.id}
                  type="button"
                  className="pf-pack-btn"
                  title={pack.description}
                  disabled={!fullPolicies}
                  onClick={() => loadPack(pack.id)}
                >
                  <PackageCheck size={13} aria-hidden="true" />
                  {pack.label}
                </button>
              ))}
            </div>
          )}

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

          {shownCount === 0 ? (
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
                  onOpen={setSelectedPolicyId}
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
                  onOpen={setSelectedPolicyId}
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
        <div
          className={`pf-basket-bar${basketCompact ? ' is-compact' : ''}`}
          role="region"
          aria-label="Baseline basket"
        >
          {basketCompact ? (
            <button
              type="button"
              className="pf-basket-pill-btn"
              onClick={() => {
                setBasketCompact(false);
                setBasketOpen(true);
              }}
              aria-label={`Open baseline exporter (${basketIds.length} selected)`}
            >
              <PackageCheck size={16} aria-hidden="true" />
              <span>
                <strong>{basketIds.length}</strong> selected · Export
              </span>
            </button>
          ) : (
            <>
              <div className="pf-basket-bar-info">
                <PackageCheck size={18} aria-hidden="true" />
                <span>
                  <strong>{basketIds.length}</strong> {basketIds.length === 1 ? 'policy' : 'policies'} selected
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="pf-secondary-btn"
                  onClick={() => setBasketIds([])}
                  style={{ padding: '6px 12px', fontSize: 12.5, minHeight: 38 }}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="pf-primary-btn"
                  onClick={() => setBasketOpen(true)}
                  style={{ padding: '7px 14px', fontSize: 12.5, minHeight: 38 }}
                >
                  Export Baseline
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {selectedPolicy && (
        <PolicyModal
          policy={selectedPolicy}
          onClose={() => setSelectedPolicyId(null)}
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
