'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Clock3, MapPin, Search } from '@/components/icons';
import { AppShell } from '@/components/AppShell';

type EventStatus = 'upcoming' | 'live' | 'completed';
type Filter = 'all' | EventStatus;

type ScheduleEvent = {
  id: string;
  title: string;
  time: string;
  date?: string;
  startMinutes: number;
  endMinutes: number;
  startsAt?: string;
  endsAt?: string;
  category: string;
  venue: string;
  status: EventStatus;
};

type StageSchedule = {
  id: number;
  name: string;
  location: string;
  events: ScheduleEvent[];
};

const focusOnDark =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDF6D4]';
const focusOnLight =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15532E]';

function getEventStatus(event: ScheduleEvent, now = Date.now()): EventStatus {
  const start = event.startsAt ? new Date(event.startsAt).getTime() : null;
  const end = event.endsAt ? new Date(event.endsAt).getTime() : null;
  if (start && end) {
    if (now >= start && now <= end) return 'live';
    if (now > end) return 'completed';
    return 'upcoming';
  }
  const d = new Date();
  const minutesNow = d.getHours() * 60 + d.getMinutes();
  if (minutesNow >= event.startMinutes && minutesNow <= event.endMinutes) return 'live';
  if (minutesNow > event.endMinutes) return 'completed';
  return 'upcoming';
}

export default function SchedulePage() {
  const [stages, setStages] = useState<StageSchedule[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/schedule');
      const json = (await res.json()) as { status?: boolean; data?: StageSchedule[]; message?: string };
      if (!json.status || !Array.isArray(json.data)) throw new Error(json.message ?? 'Failed to load schedule.');
      setStages(json.data);
      setSelectedId((prev) => {
        if (prev && json.data!.some((s) => s.id === prev)) return prev;
        const live = json.data!.find((s) => s.events.some((e) => getEventStatus(e) === 'live'));
        return live?.id ?? json.data![0]?.id ?? null;
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Failed to load schedule.');
      setStages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const selected = useMemo(() => stages.find((s) => s.id === selectedId) ?? stages[0] ?? null, [stages, selectedId]);

  const visible = useMemo(() => {
    if (!selected) return [];
    const q = query.trim().toLowerCase();
    return selected.events
      .map((e) => ({ ...e, status: getEventStatus(e) }))
      .filter((e) => (filter === 'all' ? true : e.status === filter))
      .filter((e) => (q ? `${e.title} ${e.category} ${e.venue} ${e.time}`.toLowerCase().includes(q) : true));
  }, [selected, query, filter]);

  return (
    <AppShell>
      <div className="ar-page">
        <header className="flex items-center gap-3 bg-[#0b5038] px-4 py-3.5 text-white">
          <Link href="/home" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 ${focusOnDark}`} aria-label="Go back">
            <ChevronLeft size={20} strokeWidth={2.6} aria-hidden="true" />
          </Link>
          <h1 className="flex-1 pr-9 text-center text-[14px] font-bold">Schedule</h1>
        </header>

        {loading ? (
          <div className="px-4 pt-6 text-[11px] text-[#61716a]">Loading schedule…</div>
        ) : error ? (
          <div className="px-4 pt-6">
            <p className="rounded-[14px] border border-[#f0d6d2] bg-[#fdf0ee] px-3 py-2.5 text-[10px] font-semibold text-[#a83d33]">{error}</p>
            <button type="button" onClick={() => void load()} className={`mt-3 rounded-full bg-[#15532E] px-4 py-2 text-[10px] font-bold text-white ${focusOnDark}`}>Retry</button>
          </div>
        ) : (
          <>
            <div className="mx-4 mt-2 grid grid-cols-2 gap-[7px] sm:grid-cols-3" aria-label="Stages">
              {stages.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedId(stage.id)}
                  aria-pressed={stage.id === selectedId}
                  className={`flex min-h-[48px] flex-col justify-center gap-[3px] rounded-[13px] border px-2.5 py-1.5 text-left transition-colors ${focusOnLight} ${stage.id === selectedId ? 'border-[#c6e1cf] bg-[#e9f5ec] text-[#176c41]' : 'border-[#dfe9e2] bg-white text-[#718279]'}`}
                >
                  <small className="text-[7px] font-bold uppercase tracking-[0.7px] truncate">{stage.location}</small>
                  <strong className="text-[10px] font-bold truncate">{stage.name}</strong>
                </button>
              ))}
            </div>

            <div className="px-4 pb-8 pt-3">
              <label className="ar-search focus-within:ring-2 focus-within:ring-[#16824f]/20">
                <Search className="h-[18px] w-[18px] shrink-0 text-[#8ca197]" aria-hidden="true" />
                <span className="sr-only">Search schedule</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events" className="text-[12px]" />
              </label>

              <div className="ar-chip-row mt-3 pb-1" aria-label="Status filters">
                {(['all', 'live', 'upcoming', 'completed'] as Filter[]).map((item) => (
                  <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)} data-active={filter === item} className={`ar-chip ${focusOnLight}`}>
                    {item === 'all' ? 'All' : item.charAt(0).toUpperCase() + item.slice(1)}
                  </button>
                ))}
              </div>

              {selected ? (
                <p className="mt-3 text-[9px] text-[#6f7c74]">
                  {selected.name} · {selected.location}
                </p>
              ) : null}

              {visible.length === 0 ? (
                <div className="ar-empty mt-4 rounded-[16px] border border-[#e3efe8] bg-white px-6 py-10">
                  <strong className="mt-3">No events found</strong>
                  <p className="mx-auto max-w-[240px]">Try another search or filter.</p>
                </div>
              ) : (
                <div className="mt-4 grid gap-3">
                  {visible.map((event) => (
                    <article key={event.id} className="rounded-[14px] border border-[#dce8e0] bg-white p-3 shadow-[0_1px_3px_rgba(16,57,38,0.05)]">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block text-[7px] font-bold uppercase tracking-[0.7px] text-[#14804b]">{event.category}</span>
                          <strong className="mt-1 block text-[12px] font-bold text-[#254431]">{event.title}</strong>
                        </div>
                        <span className={`shrink-0 rounded-full px-2 py-1 text-[8px] font-extrabold uppercase ${event.status === 'live' ? 'bg-[#FEE2E1] text-[#B73331]' : event.status === 'completed' ? 'bg-[#eef3f0] text-[#61716a]' : 'bg-[#e6f5ea] text-[#166c43]'}`}>
                          {event.status}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-[9px] text-[#6f7c74]">
                        <span className="inline-flex items-center gap-1"><Clock3 size={12} aria-hidden="true" /> {event.time}</span>
                        <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden="true" /> {event.venue}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}