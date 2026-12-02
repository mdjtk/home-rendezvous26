'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  RefreshCw,
  Search,
  Trophy,
  X,
} from '@/components/icons';
import { AppShell } from '@/components/AppShell';
import { dataAPI, type LeaderboardRow, type ProgramResult } from '@/lib/data-api';
import {
  demoCampusPoints as fallbackCampusPoints,
  demoProgramResults as fallbackProgramResults,
} from '@/lib/demo-data';

const PAGE_SIZE = 5;
const categories = ['All events', 'Expert Conversations', 'Competition', 'Entertainment', 'Workshop', 'Other'];
const sliceColors = ['#16803D', '#FACC15', '#1F9D55', '#8BC34A', '#2563EB'];

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15532E]';

export default function GuestResultPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All events');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pieOpen, setPieOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiLeaderboard, setApiLeaderboard] = useState<LeaderboardRow[] | null>(null);
  const [apiResults, setApiResults] = useState<ProgramResult[] | null>(null);

  function loadResults() {
    let active = true;
    Promise.all([dataAPI.getLeaderboard(), dataAPI.getResults()])
      .then(([leaderboard, results]) => {
        if (!active) return;
        if (leaderboard.status && Array.isArray(leaderboard.data)) {
          setApiLeaderboard(leaderboard.data);
        }
        if (results.status && Array.isArray(results.data)) {
          setApiResults(results.data);
        }
      })
      .catch(() => {
        // Keep the bundled demo data as a fallback.
      });
    return () => {
      active = false;
    };
  }

  useEffect(loadResults, []);

  const campusPoints = apiLeaderboard ?? fallbackCampusPoints;
  const programResults = apiResults ?? fallbackProgramResults;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return programResults.filter(
      (result) =>
        (category === 'All events' || result.category === category) &&
        (!term || `${result.name} ${result.category}`.toLowerCase().includes(term)),
    );
  }, [query, category, programResults]);

  const totalPoints = campusPoints.reduce((sum, campus) => sum + campus.points, 0);
  const slices = useMemo(
    () =>
      campusPoints.reduce<
        Array<(typeof campusPoints)[number] & { start: number; end: number; color: string }>
      >((accumulator, campus, index) => {
        const start = accumulator[accumulator.length - 1]?.end ?? 0;
        const end = start + (campus.points / (totalPoints || 1)) * 100;
        return [
          ...accumulator,
          { ...campus, start, end, color: sliceColors[index % sliceColors.length] },
        ];
      }, []),
    [campusPoints, totalPoints],
  );
  const pieGradient = `conic-gradient(${slices
    .map((slice) => `${slice.color} ${slice.start}% ${slice.end}%`)
    .join(',')})`;

  function refresh() {
    setRefreshing(true);
    const stop = loadResults();
    window.setTimeout(() => {
      stop();
      setRefreshing(false);
    }, 700);
  }

  return (
    <AppShell>
      <div className="min-h-full bg-[#f3f8f5] pb-10">
        <header className="flex min-h-[66px] items-center gap-2 px-4 pt-2">
          <Link href="/home" className={`ar-icon-button ${focusRing}`} aria-label="Go back">
            <ArrowLeft size={21} strokeWidth={2.2} aria-hidden="true" />
          </Link>
          <h1 className="flex-1 text-center text-[21px] font-extrabold tracking-[-0.6px] text-[#123b25]">
            Results
          </h1>
          <button
            type="button"
            onClick={refresh}
            className={`ar-icon-button ${focusRing}`}
            aria-label="Refresh results"
          >
            <RefreshCw
              size={19}
              strokeWidth={2.1}
              className={refreshing ? 'animate-spin' : ''}
              aria-hidden="true"
            />
          </button>
        </header>

        <section className="mx-4 mt-3 rounded-[22px] border border-[#dae8df] bg-white p-4">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#16803d]">
            Campus leaderboard
          </p>
          <div className="mt-1 flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-extrabold text-[#123b25]">Team Points</h2>
            <button
              type="button"
              onClick={() => setPieOpen(true)}
              className={`rounded-full bg-[#eaf5ed] px-2.5 py-1 text-[9px] font-extrabold text-[#176b3c] ${focusRing}`}
            >
              View split
            </button>
          </div>
          <div className="mt-3 grid gap-2">
            {campusPoints.map((campus, index) => (
              <div key={campus.id} className="flex items-center gap-2.5">
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9px] font-extrabold ${
                    index === 0
                      ? 'bg-[#fff2b8] text-[#7a5a12]'
                      : 'bg-[#eef4f0] text-[#5e7467]'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-bold text-[#254735]">
                      {campus.name}
                    </span>
                    <span className="text-[10px] font-extrabold text-[#14532d]">
                      {campus.points}
                    </span>
                  </div>
                  <div className="mt-1 h-[5px] overflow-hidden rounded-full bg-[#edf3ef]">
                    <div
                      className="h-full rounded-full bg-[#16803d]"
                      style={{ width: `${(campus.points / campusPoints[0].points) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[9px] text-[#87958c]">
            After {programResults.length} results · {totalPoints} points total
          </p>
        </section>

        <section className="mx-4 mt-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#16803d]">
            Event results
          </p>
          <h2 className="mt-1 text-[17px] font-extrabold text-[#123b25]">Browse results</h2>
          <p className="mt-0.5 text-[10px] text-[#87958c]">
            Overall event rankings and program winners
          </p>

          <div className="ar-search mt-3">
            <Search size={17} strokeWidth={2} aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search events..."
              aria-label="Search results"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="ar-chip-row mt-3">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                data-active={category === item}
                className={`ar-chip ${focusRing}`}
                onClick={() => {
                  setCategory(item);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-[#315e45]">Browse results</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#87958c]">
              {filtered.length} events
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="ar-empty mt-3">
              <Trophy size={22} strokeWidth={1.8} aria-hidden="true" />
              <p>No announced results match your search.</p>
            </div>
          ) : (
            <div className="mt-3 grid gap-2">
              {filtered.slice(0, visibleCount).map((result, index) => {
                const open = expanded === result.id;
                return (
                  <article
                    key={result.id}
                    className="overflow-hidden rounded-[16px] border border-[#dce8e0] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setExpanded(open ? null : result.id)}
                      className={`flex w-full items-center gap-3 p-3 text-left ${focusRing}`}
                      aria-expanded={open}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[10px] font-extrabold text-[#176b3c]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-extrabold text-[#254735]">
                          {result.name}
                        </span>
                        <span className="mt-0.5 block text-[9px] text-[#87958c]">
                          {result.category}
                        </span>
                      </span>
                      <ChevronRight
                        size={17}
                        strokeWidth={2.3}
                        className={`text-[#7c9185] transition-transform ${open ? 'rotate-90' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {open ? (
                      <div className="border-t border-[#edf3ef] px-3 py-2.5">
                        {result.winners.map((winner) => (
                          <div
                            key={`${result.id}-${winner.rank}`}
                            className="flex items-center gap-2 py-1.5"
                          >
                            <span
                              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9px] font-extrabold ${
                                winner.rank === 1
                                  ? 'bg-[#fff2b8] text-[#7a5a12]'
                                  : 'bg-[#f0f4f1] text-[#5e7467]'
                              }`}
                            >
                              {winner.rank}
                            </span>
                            <span className="flex-1 text-[10px] font-semibold text-[#315e45]">
                              {winner.name}
                            </span>
                            <span className="text-[10px] font-extrabold text-[#14532d]">
                              {winner.score}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}

          {visibleCount < filtered.length ? (
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              className={`mx-auto mt-3 flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#d5e5da] bg-white px-4 text-[10px] font-bold text-[#315e45] ${focusRing}`}
            >
              Show more ({filtered.length - visibleCount} left)
              <ChevronRight size={13} strokeWidth={2.5} aria-hidden="true" />
            </button>
          ) : null}
        </section>

        {pieOpen ? (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pie-title"
            onClick={() => setPieOpen(false)}
          >
            <div className="modal-card animate-rise" onClick={(event) => event.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="pie-title" className="text-[15px] font-extrabold text-[#123b25]">
                    Team Points
                  </h2>
                  <p className="mt-1 text-[9px] text-[#87958c]">
                    After {programResults.length} results
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPieOpen(false)}
                  className={`grid h-8 w-8 place-items-center rounded-full bg-[#eef5f0] text-[#315e45] ${focusRing}`}
                  aria-label="Close team points"
                >
                  <X size={17} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </div>
              <div
                className="mx-auto mt-4 aspect-square w-[190px] rounded-full"
                style={{ background: pieGradient }}
                role="img"
                aria-label="Team points distribution"
              >
                <div className="grid h-full w-full place-items-center">
                  <div className="grid h-[110px] w-[110px] place-items-center rounded-full bg-white text-center shadow-sm">
                    <div>
                      <p className="text-[17px] font-extrabold text-[#14532d]">{totalPoints}</p>
                      <p className="text-[8px] font-bold uppercase tracking-wide text-[#87958c]">
                        total points
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                {slices.map((slice) => (
                  <div key={slice.id} className="flex items-center gap-2 text-[10px]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: slice.color }}
                      aria-hidden="true"
                    />
                    <span className="flex-1 text-[#315e45]">
                      {slice.name} · {Math.round((slice.points / totalPoints) * 100)}%
                    </span>
                    <span className="font-bold text-[#14532d]">{slice.points}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[9px] font-semibold text-[#176b3c]">
                <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                {campusPoints[0].name} leads
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
