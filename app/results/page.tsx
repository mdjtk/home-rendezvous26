'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Search, Trophy } from '@/components/icons';
import { AppShell } from '@/components/AppShell';
import { dataAPI, type CampusPoints } from '@/lib/data-api';

type Tab = 'Leaderboard' | 'Event results';
type LoadState = 'loading' | 'ready' | 'error';

const tabs: Tab[] = ['Leaderboard', 'Event results'];
const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5038]';

export default function ResultsPage() {
  const [tab, setTab] = useState<Tab>('Leaderboard');
  const [query, setQuery] = useState('');
  const [loadState, setLoadState] = useState<LoadState>('loading');
  const [campus, setCampus] = useState<CampusPoints['campuses']>([]);
  const [programs, setPrograms] = useState<{ id: string; name: string; category: string }[]>([]);
  const [resultsMap, setResultsMap] = useState<Record<string, { id: string; rank: number; student: string; campus: string }[]>>({});
  const [errorMsg, setErrorMsg] = useState('');

  const load = useCallback(async () => {
    setLoadState('loading');
    setErrorMsg('');
    try {
      const [cp, legacy] = await Promise.all([
        dataAPI.getCampusPoints(),
        dataAPI.getLegacyPrograms(),
      ]);
      const campuses = cp.success && cp.data?.campuses ? cp.data.campuses : [];
      const progs = legacy.success && Array.isArray(legacy.data) ? legacy.data : [];
      setCampus(campuses.slice().sort((a, b) => b.points - a.points));
      setPrograms(progs);

      const winnerResults = await Promise.all(
        progs.map(async (p) => {
          try {
            const r = await dataAPI.getProgramResults(p.id);
            return { id: p.id, data: r.success && Array.isArray(r.data) ? r.data : [] };
          } catch {
            return { id: p.id, data: [] };
          }
        }),
      );
      const map: Record<string, { id: string; rank: number; student: string; campus: string }[]> = {};
      winnerResults.forEach((wr) => {
        map[wr.id] = wr.data;
      });
      setResultsMap(map);
      setLoadState('ready');
    } catch (caught) {
      setErrorMsg(caught instanceof Error ? caught.message : 'Failed to load results.');
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const filteredPrograms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return programs;
    return programs.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(q));
  }, [programs, query]);

  return (
    <AppShell showBottomNav>
      <div className="ar-page">
        <div className="px-4 pt-[max(17px,env(safe-area-inset-top))]">
          <section className="res-header-card">
            <div className="res-heading-row">
              <h1 className="ar-heading">Results</h1>
              <div className="flex items-center gap-2">
                <span className="ar-live">Live</span>
                <button type="button" onClick={() => void load()} aria-label="Refresh results" className={`ar-icon-button ${focusRing}`}>
                  <RefreshCw size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="res-tabs ar-tabs" role="tablist" aria-label="Results sections">
              {tabs.map((item) => (
                <button key={item} type="button" role="tab" aria-selected={tab === item} data-active={tab === item} onClick={() => setTab(item)} className={`ar-tab ${focusRing}`}>
                  {item}
                </button>
              ))}
            </div>
          </section>
        </div>

        {loadState === 'loading' ? (
          <div className="px-4 pt-6" role="status" aria-label="Loading results">
            <span className="sr-only">Loading results…</span>
            <div className="skeleton h-[150px] rounded-[27px]" />
            <div className="mt-4 space-y-2">
              <div className="skeleton h-[62px] rounded-[14px]" />
              <div className="skeleton h-[62px] rounded-[14px]" />
            </div>
          </div>
        ) : loadState === 'error' ? (
          <div className="px-4 pt-6" role="alert">
            <div className="ar-card px-6 py-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fdecec] text-[#b64235]">
                <AlertCircle size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-[14px] font-extrabold text-[#14241d]">Couldn&apos;t load results</h2>
              <p className="mx-auto mt-2 max-w-[260px] text-[11px] leading-relaxed text-[#61716a]">{errorMsg || 'Try again.'}</p>
              <button type="button" onClick={() => void load()} className={`mx-auto mt-5 flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#08754b] px-6 text-[11px] font-bold text-white transition-colors hover:bg-[#0b5038] ${focusRing}`}>
                <RefreshCw size={14} aria-hidden="true" /> Retry
              </button>
            </div>
          </div>
        ) : tab === 'Leaderboard' ? (
          <div className="res-content px-4" role="tabpanel">
            <section className="res-feature-card">
              <div className="res-feature-orb" aria-hidden="true" />
              <div className="res-feature-body">
                <p className="ar-eyebrow flex items-center gap-2">
                  <span className="grid h-[25px] w-[25px] place-items-center rounded-full bg-[#d7efdf]">
                    <Trophy size={13} aria-hidden="true" />
                  </span>
                  Currently leading
                </p>
                <h2>{campus[0]?.shortName ?? campus[0]?.campus ?? '—'}</h2>
                <strong className="res-feature-points">{campus[0]?.points?.toLocaleString('en-US') ?? '0'}</strong>
                <p className="res-feature-caption">points</p>
              </div>
            </section>

            <p className="res-update">Campus standings</p>

            <div className="flex flex-col gap-[7px]">
              {campus.map((row, index) => (
                <div key={row.campusNo} className="res-rank" data-place={index + 1}>
                  <span className="res-rank-num">{index + 1}</span>
                  <div className="res-rank-body">
                    <div className="res-rank-line">
                      <span className="res-rank-name">{row.campus}</span>
                      <strong>{row.points.toLocaleString('en-US')}</strong>
                    </div>
                    <div className="res-rank-track">
                      <i className="res-rank-fill" style={{ width: `${campus[0]?.points ? Math.round((row.points / campus[0].points) * 100) : 0}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="res-content px-4" role="tabpanel">
            <label className="ar-search">
              <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="sr-only">Search programs</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search programs" />
            </label>

            <p className="ar-muted-caption ml-1 mt-3">{filteredPrograms.length} programs</p>

            {filteredPrograms.length === 0 ? (
              <div className="ar-empty" role="status">
                <strong>No programs found</strong>
                <p>Try another search term.</p>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-[9px] sm:grid-cols-2">
                {filteredPrograms.map((p) => {
                  const winners = resultsMap[p.id] ?? [];
                  const top = winners[0];
                  return (
                    <article key={p.id} className="rounded-[16px] border border-[#dbe6df] bg-white p-[13px]">
                      <strong className="block text-[12px] font-bold text-[#14241d]">{p.name}</strong>
                      <small className="mt-[3px] block text-[9px] text-[#829087]">{p.category}</small>
                      {top ? (
                        <span className="mt-2 block text-[10px] font-bold text-[#15814b]">1st: {top.student} ({top.campus})</span>
                      ) : (
                        <span className="mt-2 block text-[10px] text-[#829087]">Results pending</span>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}