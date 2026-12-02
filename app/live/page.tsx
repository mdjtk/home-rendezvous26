'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, MapPin } from '@/components/icons';
import { AppShell } from '@/components/AppShell';

type StageStatus = 'LIVE' | 'UPCOMING' | 'OFFLINE';

type Stage = {
  id: number;
  name: string;
  location: string;
  videoId: string | null;
  status: StageStatus;
  startTime: string | null;
  sortOrder: number;
  isEnabled: boolean;
};

const focusOnDark =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDF6D4]';
const focusOnLight =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15532E]';

const stageButtonClass =
  'flex min-h-[62px] w-full items-center gap-[12px] rounded-[14px] border px-[12px] py-[11px] text-left transition-all duration-200 hover:-translate-y-[1px] hover:shadow-md border-[var(--stage-border)] bg-[var(--stage-bg)] text-[var(--stage-text)]';

export default function LivePage() {
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/live/stages');
      const json = (await res.json()) as { success?: boolean; data?: Stage[]; message?: string };
      if (!json.success || !Array.isArray(json.data)) throw new Error(json.message ?? 'Failed to load stages.');
      const list = json.data.slice().sort((a, b) => a.sortOrder - b.sortOrder);
      setStages(list);
      setSelectedId((prev) => {
        if (prev && list.some((s) => s.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Failed to load stages.');
      setStages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  const selected = stages.find((s) => s.id === selectedId) ?? stages[0] ?? null;
  const isLive = selected?.status === 'LIVE';
  const isOffline = selected?.status === 'OFFLINE';
  const isUpcoming = selected?.status === 'UPCOMING';

  const videoSrc = selected?.videoId
    ? `https://www.youtube.com/embed/${selected.videoId}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1`
    : null;

  return (
    <AppShell>
      <div className="min-h-full bg-[#F5FAF6]">
        <header className="relative flex h-[65px] items-center justify-center bg-[#15532E] text-white">
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" aria-hidden="true" />
          <Link
            href="/home"
            className={`absolute left-[15px] grid h-[34px] w-[34px] place-items-center rounded-full bg-white/10 ${focusOnDark}`}
            aria-label="Go back"
          >
            <ChevronLeft size={18} strokeWidth={2.6} aria-hidden="true" />
          </Link>
          <h1 className="m-0 text-[14px] font-[730] tracking-[-0.3px]">Live Screen</h1>
        </header>

        <div className="pb-[40px]">
          {loading ? (
            <div className="px-4 pt-6 text-[11px] text-[#61716a]">Loading stages…</div>
          ) : error ? (
            <div className="px-4 pt-6">
              <p className="rounded-[14px] border border-[#f0d6d2] bg-[#fdf0ee] px-3 py-2.5 text-[10px] font-semibold text-[#a83d33]">{error}</p>
              <button type="button" onClick={() => void load()} className={`mt-3 rounded-full bg-[#15532E] px-4 py-2 text-[10px] font-bold text-white ${focusOnDark}`}>Retry</button>
            </div>
          ) : !selected ? (
            <div className="px-4 pt-6 text-[11px] text-[#61716a]">No stages available.</div>
          ) : (
            <>
              <div
                role={isLive && videoSrc ? undefined : 'img'}
                aria-label={
                  isLive && videoSrc
                    ? undefined
                    : isOffline
                      ? `${selected.name} offline — no live stream`
                      : isUpcoming
                        ? `${selected.name} upcoming`
                        : 'Live video preview'
                }
                className="relative mx-[6px] mt-[14px] flex aspect-video items-center justify-center overflow-hidden rounded-[14px] bg-black shadow-[0_10px_28px_rgba(4,35,22,0.18)]"
              >
                {isLive && videoSrc ? (
                  <>
                    <iframe
                      className="absolute inset-0 h-full w-full border-0"
                      src={videoSrc}
                      title={`${selected.name} live stream`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-[10px]" aria-hidden="true">
                      <span className="inline-flex items-center gap-[5px] rounded-full bg-black/45 px-[9px] py-[5px] text-[8px] font-[750] uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                        <span className="h-[5px] w-[5px] rounded-full bg-[#FACC16]" /> LIVE
                      </span>
                      <span className="rounded-full bg-[#15532E] px-[9px] py-[5px] text-[8px] font-[750] uppercase tracking-[0.08em] text-white">
                        {selected.name}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="absolute h-[92px] w-[92px] rounded-full bg-[#FACC16]/10 blur-2xl" aria-hidden="true" />
                    {isOffline ? (
                      <div className="relative z-10 flex flex-col items-center gap-[6px] text-white/70">
                        <svg className="h-[52px] w-[52px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M5.6 5.6 18.4 18.4" />
                        </svg>
                        <span className="text-[8px] font-[750] uppercase tracking-[0.14em] text-[#FACC16]">Offline</span>
                      </div>
                    ) : (
                      <span className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">Upcoming</span>
                    )}
                  </>
                )}
              </div>

              <div className="mx-[6px] mt-[15px] flex min-h-[31px] items-start justify-between gap-3" aria-live="polite">
                <div className="min-w-0">
                  <h2 className="m-0 text-[16px] font-[750] leading-[1.05] tracking-[-0.3px] text-[#15532E]">{selected.name}</h2>
                  <p className="m-0 ml-[1px] mt-[6px] flex items-center gap-[4px] text-[9px] leading-[1.1] text-[#747F79]">
                    <MapPin size={10} strokeWidth={2} aria-hidden="true" />
                    {selected.location}
                  </p>
                </div>
                {selected.status === 'LIVE' ? (
                  <span className="mt-[7px] inline-flex min-h-[19px] shrink-0 items-center gap-[5px] rounded-full bg-[#FEE2E1] px-[8px] text-[8px] font-[750] leading-none text-[#B73331]">
                    <span className="h-[5px] w-[5px] rounded-full bg-[#DC2B28]" /> LIVE
                  </span>
                ) : (
                  <span className={`mt-[7px] inline-flex min-h-[19px] shrink-0 items-center rounded-full px-[9px] text-[8px] font-[750] uppercase leading-none ${selected.status === 'UPCOMING' ? 'bg-[#FFF3C6] text-[#8B4311]' : 'bg-[#EFF9F1] text-[#A5B0AA]'}`}>
                    {selected.status}
                  </span>
                )}
              </div>

              <div className="mx-[14px] mt-[24px] flex items-center justify-between gap-2 pl-[2px]">
                <h2 className="m-0 text-[13px] font-[750] leading-none tracking-[-0.3px] text-[#15532E]">All stages</h2>
                <span className="rounded-full bg-[#E6F3EA] px-[8px] py-[4px] text-[8px] font-[700] leading-none text-[#15532E]">{stages.length} stages</span>
              </div>

              <div className="mx-[10px] mt-[12px] flex flex-col gap-[10px]">
                {stages.map((stage, index) => {
                  const active = stage.status === 'LIVE';
                  const selectedStage = stage.id === selected.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setSelectedId(stage.id)}
                      aria-pressed={selectedStage}
                      aria-label={`Select ${stage.name}, ${stage.location}`}
                      className={`${stageButtonClass} ${focusOnLight}`}
                      style={{
                        ['--stage-border' as string]: active ? '#14532E' : selectedStage ? '#cde8d6' : '#dfe9e2',
                        ['--stage-bg' as string]: active ? '#15532E' : selectedStage ? '#edf7f0' : '#ffffff',
                        ['--stage-text' as string]: active ? '#ffffff' : '#254431',
                      }}
                    >
                      <span className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[10px] text-[9px] font-[800] ${active ? 'bg-white/15 text-[#FACC16]' : 'bg-[#F1F5F2] text-[#8AA094]'}`} aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                        <span className="text-[11px] font-[750] leading-[1.15]">{stage.name}</span>
                        <span className={`truncate text-[8px] leading-[1.1] ${active ? 'text-[#A3C9B2]' : 'text-[#747F79]'}`}>{stage.location}</span>
                      </span>
                      <span className={`shrink-0 leading-none ${active ? 'text-[9px] font-[750] normal-case text-[#F7CC1B]' : 'text-[8px] font-[750] uppercase text-[#8AA094]'}`}>
                        {stage.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}