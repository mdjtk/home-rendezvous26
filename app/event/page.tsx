'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  Clock3,
  MapPin,
  QrCode,
  Search,
  Sparkles,
  X,
} from '@/components/icons';
import { AppShell } from '@/components/AppShell';
import { QrScanner } from '@/components/QrScanner';
import { messageFromError } from '@/lib/api';
import { dataAPI } from '@/lib/data-api';
import { usePrototype } from '@/lib/prototype-store';
import type { FestivalEvent } from '@/lib/types';

const categories = [
  'All',
  'Expert Conversations',
  'Experience',
  'Workshop',
  'Competition',
  'Entertainment',
  'Other',
];

const heroSlides = [
  { image: '/images/1.jpg.jpeg', title: 'Find your next moment', copy: 'Discover every festival event' },
  { image: '/images/2.jpg.jpeg', title: 'Register in seconds', copy: 'Scan the venue QR to join' },
  { image: '/images/3.jpg.jpeg', title: 'Make it count', copy: 'Collect points as you go' },
];

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15532E]';

function EventScreen() {
  const prototype = usePrototype();
  const searchParams = useSearchParams();
  const deepLinkId = searchParams.get('eventId');

  const [apiEvents, setApiEvents] = useState<FestivalEvent[] | null>(null);
  const [apiRegistrations, setApiRegistrations] = useState<string[] | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([dataAPI.getEvents(), dataAPI.getMyRegistrations()])
      .then(([eventsResult, registrationsResult]) => {
        if (!active) return;
        if (eventsResult.status && Array.isArray(eventsResult.data)) {
          setApiEvents(eventsResult.data);
        }
        if (registrationsResult.status && registrationsResult.data) {
          setApiRegistrations(registrationsResult.data.eventIds);
        }
      })
      .catch(() => {
        // Keep the in-memory prototype data as a fallback.
      });
    return () => {
      active = false;
    };
  }, []);

  const events = apiEvents ?? prototype.events;
  const registeredEventIds = apiRegistrations ?? prototype.registeredEventIds;

  const [selectedId, setSelectedId] = useState<string | null>(deepLinkId);
  const [lastDeepLinkId, setLastDeepLinkId] = useState<string | null>(deepLinkId);
  if (deepLinkId !== lastDeepLinkId) {
    setLastDeepLinkId(deepLinkId);
    setSelectedId(deepLinkId);
  }

  const selected = useMemo(
    () => events.find((event) => event.id === selectedId) ?? null,
    [events, selectedId],
  );

  const [tab, setTab] = useState<'discover' | 'registered'>('discover');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [hero, setHero] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  const registered = useMemo(
    () => events.filter((event) => registeredEventIds.includes(event.id)),
    [events, registeredEventIds],
  );

  const visible = useMemo(() => {
    const source = tab === 'registered' ? registered : events;
    const term = query.trim().toLowerCase();
    return source.filter(
      (event) =>
        (category === 'All' || event.category === category) &&
        (!term ||
          `${event.title} ${event.category} ${event.venue}`.toLowerCase().includes(term)),
    );
  }, [tab, registered, events, category, query]);

  function isRegistered(id: string) {
    return registeredEventIds.includes(id);
  }

  async function handleScan(value: string) {
    if (!selected) return;
    if (value !== selected.id) {
      setNotice({ text: 'That QR code does not match this event.', ok: false });
      setScanning(false);
      return;
    }

    try {
      const result = await dataAPI.registerEvent(selected.id);
      if (!result.status) {
        setNotice({ text: result.message ?? 'Registration failed.', ok: false });
        return;
      }
      prototype.registerEvent(selected.id);
      setApiRegistrations((current) =>
        current ? [...new Set([...current, selected.id])] : current,
      );
      setNotice({ text: `You're registered for ${selected.title}.`, ok: true });
      setScanning(false);
    } catch (error) {
      setNotice({
        text: messageFromError(error, 'Registration failed. Please try again.'),
        ok: false,
      });
    }
  }

  async function handleCancel(event: FestivalEvent) {
    try {
      const result = await dataAPI.unregisterEvent(event.id);
      if (!result.status) {
        setNotice({ text: result.message ?? 'Cancellation failed.', ok: false });
        return;
      }
      prototype.cancelEventRegistration(event.id);
      setApiRegistrations((current) =>
        current ? current.filter((id) => id !== event.id) : current,
      );
      setNotice({ text: `Registration for ${event.title} was cancelled.`, ok: true });
    } catch (error) {
      setNotice({
        text: messageFromError(error, 'Cancellation failed. Please try again.'),
        ok: false,
      });
    }
  }

  return (
    <AppShell>
      <div className="ar-page pb-8">
        <header className="flex min-h-[66px] items-center gap-2 px-4 pt-2">
          <Link href="/home" className={`ar-icon-button ${focusRing}`} aria-label="Go back">
            <ArrowLeft size={21} strokeWidth={2.2} aria-hidden="true" />
          </Link>
          <h1 className="flex-1 text-center text-[21px] font-extrabold tracking-[-0.6px] text-[var(--a-heading)]">
            Events
          </h1>
          <button
            type="button"
            onClick={() => setQuery((current) => (current ? '' : ' '))}
            className={`ar-icon-button ${focusRing}`}
            aria-label="Search events"
          >
            <Search size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        {notice ? (
          <div
            className={`mx-4 mt-2 flex items-start gap-2 rounded-[14px] border px-3 py-2.5 text-[10px] font-semibold ${
              notice.ok
                ? 'border-[#c7e6d2] bg-[#eaf7ef] text-[#175c36]'
                : 'border-[#f0d2cf] bg-[#fff0ee] text-[#9d3f36]'
            }`}
            role="status"
          >
            {notice.ok ? (
              <Check size={14} strokeWidth={2.6} aria-hidden="true" />
            ) : (
              <CircleAlert size={14} strokeWidth={2.4} aria-hidden="true" />
            )}
            <span className="flex-1">{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
              <X size={13} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <section className="mx-4 mt-3 overflow-hidden rounded-[20px] bg-[#0f2e1d] text-white">
          <div
            className="flex transition-transform duration-300"
            style={{ transform: `translateX(-${hero * 100}%)` }}
          >
            {heroSlides.map((slide) => (
              <div key={slide.title} className="relative h-[132px] w-full shrink-0">
                <Image src={slide.image} alt="" fill sizes="540px" className="object-cover" />
                <span className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,36,22,0.92),rgba(9,36,22,0.18))]" />
                <div className="relative flex h-full flex-col justify-end p-4">
                  <p className="text-[16px] font-extrabold">{slide.title}</p>
                  <p className="mt-1 text-[10px] text-white/75">{slide.copy}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-1.5 py-2">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => setHero(index)}
                aria-label={`Show event highlight ${index + 1}`}
                aria-current={index === hero ? 'true' : undefined}
                className={`h-1.5 rounded-full transition-all ${
                  index === hero ? 'w-5 bg-[#FFEA00]' : 'w-1.5 bg-white/40'
                }`}
              />
            ))}
          </div>
        </section>

        <div className="ar-tabs mx-4 mt-4">
          <button
            type="button"
            data-active={tab === 'discover'}
            className={`ar-tab ${focusRing}`}
            onClick={() => setTab('discover')}
          >
            Discover Events
          </button>
          <button
            type="button"
            data-active={tab === 'registered'}
            className={`ar-tab ${focusRing}`}
            onClick={() => setTab('registered')}
          >
            Your Registrations
          </button>
        </div>

        <div className="ar-search mx-4 mt-3">
          <Search size={17} strokeWidth={2} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search events..."
            aria-label="Search events"
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={16} strokeWidth={2.2} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="ar-chip-row mx-4 mt-3">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              data-active={category === item}
              className={`ar-chip ${focusRing}`}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <section className="mx-4 mt-5">
          <div className="flex items-end justify-between">
            <h2 className="ar-heading text-[15px]">
              {tab === 'registered' ? 'Your registrations' : 'Discover events'}
            </h2>
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--a-muted)]">
              {visible.length} events
            </span>
          </div>

          {visible.length === 0 ? (
            <div className="ar-empty mt-3">
              <Sparkles size={22} strokeWidth={1.8} aria-hidden="true" />
              <p>No events found for this filter.</p>
            </div>
          ) : (
            <div className="mt-3 grid gap-2.5">
              {visible.map((event) => {
                const registeredHere = isRegistered(event.id);
                return (
                  <article
                    key={event.id}
                    className="ar-card flex gap-3 p-2.5"
                  >
                    <div className="relative h-[92px] w-[92px] shrink-0 overflow-hidden rounded-[14px] bg-[#dce9e0]">
                      <Image src={event.image} alt="" fill sizes="92px" className="object-cover" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold uppercase tracking-wide text-[#16803d]">
                          {event.category}
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[8px] font-extrabold ${
                            registeredHere
                              ? 'bg-[#e3f4e9] text-[#176b3c]'
                              : 'bg-[#fff4c7] text-[#7a5a12]'
                          }`}
                        >
                          {registeredHere ? 'Registered' : 'Open'}
                        </span>
                      </div>
                      <h3 className="mt-1 line-clamp-2 text-[12px] font-extrabold leading-tight text-[var(--a-heading)]">
                        {event.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-[9px] text-[var(--a-muted)]">
                        <CalendarDays size={12} strokeWidth={2} aria-hidden="true" />
                        {event.date} · {event.startTime}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[9px] text-[var(--a-muted)]">
                        <MapPin size={12} strokeWidth={2} aria-hidden="true" />
                        {event.venue}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedId(event.id)}
                        className={`mt-auto flex items-center gap-1 self-start text-[10px] font-bold text-[#13512c] ${focusRing}`}
                      >
                        Details <ChevronRight size={13} strokeWidth={2.6} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {selected ? (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-detail-title"
            onClick={() => setSelectedId(null)}
          >
            <div
              className="modal-card animate-rise max-h-[88vh] overflow-y-auto p-0"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative h-[150px] w-full">
                <Image
                  src={selected.image}
                  alt=""
                  fill
                  sizes="540px"
                  className="object-cover"
                />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(7,31,18,0.9))]" />
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#14532d] ${focusRing}`}
                  aria-label="Close event details"
                >
                  <X size={18} strokeWidth={2.4} aria-hidden="true" />
                </button>
                <div className="absolute inset-x-4 bottom-3">
                  <span className="rounded-full bg-[#FFEA00] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-[#123b25]">
                    {selected.category}
                  </span>
                  <h2
                    id="event-detail-title"
                    className="mt-1.5 text-[20px] font-extrabold leading-tight text-white"
                  >
                    {selected.title}
                  </h2>
                </div>
              </div>

              <div className="p-4">
                <p className="text-[10px] leading-relaxed text-[var(--a-muted)]">
                  {selected.description}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-[14px] border border-[var(--a-card-line)] bg-white p-2.5">
                    <p className="text-[8px] font-bold uppercase tracking-wide text-[var(--a-muted)]">
                      Event date
                    </p>
                    <p className="mt-1 text-[10px] font-bold text-[var(--a-heading)]">
                      {selected.date}
                    </p>
                  </div>
                  <div className="rounded-[14px] border border-[var(--a-card-line)] bg-white p-2.5">
                    <p className="text-[8px] font-bold uppercase tracking-wide text-[var(--a-muted)]">
                      Event time
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-[var(--a-heading)]">
                      <Clock3 size={12} strokeWidth={2} aria-hidden="true" />
                      {selected.startTime} – {selected.endTime}
                    </p>
                  </div>
                  <div className="rounded-[14px] border border-[var(--a-card-line)] bg-white p-2.5">
                    <p className="text-[8px] font-bold uppercase tracking-wide text-[var(--a-muted)]">
                      Venue
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] font-bold text-[var(--a-heading)]">
                      <MapPin size={12} strokeWidth={2} aria-hidden="true" />
                      {selected.venue}
                    </p>
                  </div>
                  <div className="rounded-[14px] border border-[var(--a-card-line)] bg-white p-2.5">
                    <p className="text-[8px] font-bold uppercase tracking-wide text-[var(--a-muted)]">
                      Organizer
                    </p>
                    <p className="mt-1 text-[10px] font-bold text-[var(--a-heading)]">
                      {selected.organizer}
                    </p>
                  </div>
                </div>

                {isRegistered(selected.id) ? (
                  <div className="mt-4 rounded-[16px] border border-[#c7e6d2] bg-[#edf8f1] p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#176b3c]">
                      <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                      Successfully registered
                    </p>
                    <p className="mt-1 text-[9px] text-[#4f7c60]">
                      Registration ID · RD26-{selected.id.toUpperCase()}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCancel(selected)}
                      className={`mt-3 min-h-[40px] w-full rounded-[12px] border border-[#e3c3bd] bg-white text-[11px] font-bold text-[#a54b40] ${focusRing}`}
                    >
                      Cancel registration
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setScanning(true)}
                    className={`mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[linear-gradient(100deg,#22a972,#08764b)] text-[11px] font-bold text-white ${focusRing}`}
                  >
                    <QrCode size={17} strokeWidth={2.2} aria-hidden="true" />
                    Scan QR at venue to register
                  </button>
                )}

                <p className="mt-3 text-center text-[8px] font-bold uppercase tracking-[0.14em] text-[var(--a-muted)]">
                  Rendezvous&apos;26 · Jamia Madeenathunoor
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {scanning && selected ? (
          <QrScanner
            activityId={selected.id}
            heading="Event registration"
            hint="Scan the QR code displayed at the event venue"
            successTitle="Event QR recognised"
            successMessage="Opening your event registration..."
            onClose={() => setScanning(false)}
            onResult={handleScan}
          />
        ) : null}
      </div>
    </AppShell>
  );
}

export default function EventPage() {
  return (
    <Suspense
      fallback={
        <div className="ar-page flex min-h-screen items-center justify-center text-[11px] text-[var(--a-muted)]">
          Loading events...
        </div>
      }
    >
      <EventScreen />
    </Suspense>
  );
}
