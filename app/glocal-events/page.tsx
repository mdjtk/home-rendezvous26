'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleAlert,
  Coins,
  ScanLine,
  Sparkles,
  X,
} from '@/components/icons';
import { AppShell } from '@/components/AppShell';
import { QrScanner } from '@/components/QrScanner';
import { messageFromError } from '@/lib/api';
import { glocalAPI } from '@/lib/glocal';
import { usePrototype } from '@/lib/prototype-store';
import type { PointActivity } from '@/lib/types';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEA00]';

type NodeStatus = 'completed' | 'active' | 'upcoming' | 'locked';

export default function GlocalEventsPage() {
  const prototype = usePrototype();
  const [apiActivities, setApiActivities] = useState<PointActivity[] | null>(null);
  const [apiBalance, setApiBalance] = useState<number | null>(null);
  const [selected, setSelected] = useState<PointActivity | null>(null);
  const [scanning, setScanning] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([glocalAPI.getActivities(), glocalAPI.getWallet()])
      .then(([activitiesResult, walletResult]) => {
        if (!active) return;
        if (activitiesResult.status && Array.isArray(activitiesResult.data)) {
          setApiActivities(activitiesResult.data as PointActivity[]);
        }
        if (walletResult.status && walletResult.data) {
          setApiBalance(walletResult.data.balance);
        }
      })
      .catch(() => {
        // Fall back to the in-memory prototype state.
      });
    return () => {
      active = false;
    };
  }, []);

  const activities = apiActivities ?? prototype.activities;
  const registeredEventIds = prototype.registeredEventIds;
  const points = apiBalance ?? prototype.session.points;

  const activeIndex = useMemo(() => {
    const index = activities.findIndex((activity) => !activity.claimed);
    return index === -1 ? activities.length : index;
  }, [activities]);

  const completedCount = activities.filter((activity) => activity.claimed).length;
  const progress = activities.length ? (completedCount / activities.length) * 100 : 0;

  function statusFor(activity: PointActivity, index: number): NodeStatus {
    if (activity.claimed) return 'completed';
    if (index === activeIndex) return 'active';
    if (index < activeIndex) return 'locked';
    return 'upcoming';
  }

  function openActivity(activity: PointActivity) {
    if (statusFor(activity, activities.indexOf(activity)) === 'locked') {
      setNotice({ text: 'Complete the earlier nodes to unlock this activity.', ok: false });
      return;
    }
    setSelected(activity);
  }

  async function handleClaim(value: string) {
    if (!selected) return;
    const qrToken = value || selected.id;

    try {
      const result =
        selected.id === 'welcome-reward'
          ? await glocalAPI.claimWelcomeReward(qrToken)
          : await glocalAPI.claimCoins(selected.id, qrToken);

      if (!result.status) {
        setNotice({ text: result.message ?? 'Claim failed.', ok: false });
        setScanning(false);
        return;
      }

      prototype.claimActivity(selected.id);
      setApiActivities((current) =>
        current
          ? current.map((item) =>
              item.id === selected.id ? { ...item, claimed: true } : item,
            )
          : current,
      );
      setApiBalance((current) =>
        current === null ? current : current + (result.data?.points ?? selected.reward),
      );
      setNotice({ text: result.message ?? 'Reward claimed.', ok: true });
      setScanning(false);
      setSelected(null);
    } catch (error) {
      setNotice({
        text: messageFromError(error, 'Unable to claim this reward right now.'),
        ok: false,
      });
    }
  }

  return (
    <AppShell>
      <div className="min-h-full bg-[#f3f8f5] pb-10">
        <header className="flex min-h-[66px] items-center gap-2 px-4 pt-2">
          <Link href="/home" className={`ar-icon-button ${focusRing}`} aria-label="Go back">
            <ArrowLeft size={21} strokeWidth={2.2} aria-hidden="true" />
          </Link>
          <h1 className="flex-1 text-center text-[17px] font-extrabold tracking-[-0.4px] text-[#123b25]">
            Glocal Events
          </h1>
          <Link
            href="/glocal-redeem"
            className={`rounded-full bg-[#FFEA00] px-2.5 py-1 text-[9px] font-extrabold text-[#123b25] ${focusRing}`}
          >
            Redeem
          </Link>
          <span className="flex items-center gap-1 rounded-full bg-[#174b32] px-2.5 py-1 text-[9px] font-extrabold text-white">
            <Coins size={12} strokeWidth={2.2} aria-hidden="true" />
            {points}
          </span>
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

        <section className="mx-4 mt-4 rounded-[20px] border border-[#dbe9df] bg-white p-4">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#16803d]">
            Your earning journey
          </p>
          <h2 className="mt-1 text-[22px] font-extrabold tracking-[-0.6px] text-[#123b25]">
            Glocal Points
          </h2>
          <p className="mt-1 text-[10px] text-[#87958c]">
            {completedCount} of {activities.length} nodes completed
          </p>
          <div className="mt-3 h-[7px] overflow-hidden rounded-full bg-[#e6efe8]">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,#22a972,#08764b)] transition-[width] duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <section className="relative mx-4 mt-5 pb-4" aria-label="Glocal Points roadmap">
          <span
            className="absolute bottom-10 left-[27px] top-6 w-[2px] bg-[#d7e6db]"
            aria-hidden="true"
          />
          <div className="relative grid gap-2.5">
            {activities.map((activity, index) => {
              const status = statusFor(activity, index);
              return (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => openActivity(activity)}
                  className={`relative flex w-full items-center gap-3 rounded-[18px] border p-2.5 text-left transition-transform duration-150 active:scale-[0.99] ${focusRing} ${
                    status === 'active'
                      ? 'border-[#ffd94d] bg-[#fffdf0]'
                      : status === 'completed'
                        ? 'border-[#c9e6d4] bg-white'
                        : 'border-[#e3ebe5] bg-white/80'
                  }`}
                >
                  <span
                    className={`relative z-10 grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full border-[3px] text-[13px] font-extrabold ${
                      status === 'completed'
                        ? 'border-[#16803d] bg-[#16803d] text-white'
                        : status === 'active'
                          ? 'border-[#FFEA00] bg-[#123b25] text-white'
                          : status === 'locked'
                            ? 'border-[#dce7df] bg-[#eef3ef] text-[#a8b7ad]'
                            : 'border-[#e3ebe5] bg-white text-[#7c9185]'
                    }`}
                  >
                    {status === 'completed' ? (
                      <Check size={22} strokeWidth={2.8} aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-extrabold text-[#173e29]">
                      {activity.title}
                    </span>
                    <span className="mt-0.5 block text-[9px] text-[#87958c]">
                      {activity.when ?? 'Anytime'}
                    </span>
                    <span className="mt-1 inline-flex rounded-full bg-[#e9f6ed] px-2 py-0.5 text-[9px] font-extrabold text-[#176b3c]">
                      +{activity.reward} coins
                    </span>
                  </span>
                  <ChevronRight size={17} strokeWidth={2.4} className="text-[#7c9185]" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        <div className="mx-4 rounded-[16px] border border-[#dbe9df] bg-white p-3">
          <p className="text-[10px] font-bold text-[#173e29]">Keep collecting</p>
          <p className="mt-1 text-[9px] leading-relaxed text-[#87958c]">
            Scan at each activity venue to claim your coins, then redeem them at the Glocal Store.
          </p>
          <Link
            href="/glocal-redeem"
            className={`mt-2 flex items-center gap-1 text-[10px] font-bold text-[#13512c] ${focusRing}`}
          >
            Open redemption QR <ChevronRight size={13} strokeWidth={2.6} aria-hidden="true" />
          </Link>
        </div>

        {selected ? (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#061b10]/60 p-0"
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-sheet-title"
            onClick={() => setSelected(null)}
          >
            <div
              className="animate-rise w-full max-w-[520px] rounded-t-[26px] bg-white p-4 pb-8"
              onClick={(event) => event.stopPropagation()}
            >
              <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-[#dbe6df]" aria-hidden="true" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wide text-[#16803d]">
                    {selected.id === 'welcome-reward' ? 'Welcome reward' : 'Activity'}
                  </p>
                  <h2 id="activity-sheet-title" className="mt-1 text-[18px] font-extrabold text-[#123b25]">
                    {selected.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className={`grid h-8 w-8 place-items-center rounded-full bg-[#eef5f0] text-[#315e45] ${focusRing}`}
                  aria-label="Close activity details"
                >
                  <X size={18} strokeWidth={2.4} aria-hidden="true" />
                </button>
              </div>

              <p className="mt-2 text-[10px] leading-relaxed text-[#6f8177]">
                {selected.description}
              </p>
              <p className="mt-3 text-[15px] font-extrabold text-[#16803d]">
                +{selected.reward} Glocal Coins
              </p>

              <div className="mt-4">
                {selected.claimed ? (
                  <div className="flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] bg-[#eaf7ef] text-[11px] font-extrabold text-[#176b3c]">
                    <Check size={16} strokeWidth={2.6} aria-hidden="true" /> Completed
                  </div>
                ) : selected.requiresRegistration &&
                  selected.registrationEventId &&
                  !registeredEventIds.includes(selected.registrationEventId) ? (
                  <Link
                    href={`/event?eventId=${selected.registrationEventId}`}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-[12px] bg-[#123b25] text-[11px] font-bold text-white ${focusRing}`}
                  >
                    <Sparkles size={16} strokeWidth={2.2} aria-hidden="true" /> Register Now
                  </Link>
                ) : statusFor(selected, activities.indexOf(selected)) === 'upcoming' ? (
                  <div className="flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#f0f4f1] text-[11px] font-bold text-[#829287]">
                    Coming soon
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setScanning(true)}
                    className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[12px] bg-[linear-gradient(100deg,#22a972,#08764b)] text-[11px] font-bold text-white ${focusRing}`}
                  >
                    <ScanLine size={17} strokeWidth={2.2} aria-hidden="true" />
                    {selected.id === 'welcome-reward'
                      ? 'Scan Participant Card'
                      : `Scan to Claim ${selected.reward} points`}
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {scanning && selected ? (
          <QrScanner
            activityId={selected.id}
            heading={selected.id === 'welcome-reward' ? 'Claim welcome reward' : 'Claim activity points'}
            hint="Point your camera at the activity QR code at the venue"
            successTitle="Activity QR recognised"
            successMessage="Opening your reward claim..."
            onClose={() => setScanning(false)}
            onResult={handleClaim}
          />
        ) : null}
      </div>
    </AppShell>
  );
}
