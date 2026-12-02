'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CircleAlert,
  Clock3,
  Coins,
  QrCode,
  RefreshCw,
  ShoppingBag,
} from '@/components/icons';
import { AppShell } from '@/components/AppShell';
import { RedeemQr } from '@/components/RedeemQr';
import { glocalAPI } from '@/lib/glocal';
import { usePrototype } from '@/lib/prototype-store';
import type { RedeemLine } from '@/lib/types';

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEA00]';

function parseOrder(raw: string | null): RedeemLine[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (line): line is RedeemLine =>
          Boolean(line) &&
          typeof line === 'object' &&
          typeof (line as RedeemLine).name === 'string' &&
          typeof (line as RedeemLine).quantity === 'number',
      )
      .map((line) => ({ name: line.name, quantity: line.quantity }));
  } catch {
    return [];
  }
}

function RedeemScreen() {
  const searchParams = useSearchParams();
  const { session } = usePrototype();
  const amountParam = Number(searchParams.get('amount') ?? '0');
  const amount = Number.isFinite(amountParam) && amountParam > 0 ? Math.round(amountParam) : 0;
  const order = useMemo(() => parseOrder(searchParams.get('order')), [searchParams]);

  const [secondsLeft, setSecondsLeft] = useState(60);
  const [qrToken, setQrToken] = useState('');
  const [apiBalance, setApiBalance] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([glocalAPI.generateRedeemQr(), glocalAPI.getWallet()])
      .then(([qrResult, walletResult]) => {
        if (!active) return;
        if (qrResult.status && qrResult.data) setQrToken(qrResult.data.qrToken);
        if (walletResult.status && walletResult.data) setApiBalance(walletResult.data.balance);
      })
      .catch(() => {
        // The visual QR still works with the local fallback seed.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seed = useMemo(() => {
    if (!qrToken) return 1;
    return [...qrToken].reduce((total, char) => total + char.charCodeAt(0), 0) % 9973;
  }, [qrToken]);

  async function regenerate() {
    setSecondsLeft(60);
    try {
      const result = await glocalAPI.generateRedeemQr();
      if (result.status && result.data) setQrToken(result.data.qrToken);
    } catch {
      setQrToken((current) => `${current}-next`);
    }
  }

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <AppShell>
      <div className="min-h-full bg-[#f5f8f5] pb-10">
        <header className="flex min-h-[66px] items-center gap-2 px-4 pt-2">
          <Link href="/wallet" className={`ar-icon-button ${focusRing}`} aria-label="Go back">
            <ArrowLeft size={21} strokeWidth={2.2} aria-hidden="true" />
          </Link>
          <h1 className="flex-1 text-center text-[17px] font-extrabold tracking-[-0.4px] text-[#123b25]">
            Redeem Glocal Points
          </h1>
          <span className={`grid h-9 w-9 place-items-center rounded-full bg-[#e8f3ec] text-[#166a48] ${focusRing}`}>
            <ShoppingBag size={19} strokeWidth={2} aria-hidden="true" />
          </span>
        </header>

        <section className="mx-4 mt-3 rounded-[20px] border border-[#dce8e0] bg-white p-4">
          <p className="text-[10px] leading-relaxed text-[#62776b]">
            Show this QR code to the Glocal Store merchant to redeem your points.
          </p>
          {amount > 0 ? (
            <p className="mt-2 flex items-start gap-2 rounded-[12px] bg-[#fff6d9] px-3 py-2.5 text-[10px] font-semibold text-[#7a5a12]">
              <Coins size={14} strokeWidth={2.2} className="mt-0.5 shrink-0" aria-hidden="true" />
              Confirm {amount} Glocal Points for your store order with the merchant.
            </p>
          ) : null}
        </section>

        {order.length ? (
          <section className="mx-4 mt-3 rounded-[20px] border border-[#dce8e0] bg-white p-4">
            <h2 className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#173e29]">
              <ShoppingBag size={15} strokeWidth={2.2} aria-hidden="true" /> Your order
            </h2>
            <div className="mt-2 divide-y divide-[#e7efea]">
              {order.map((line, index) => (
                <div
                  key={`${line.name}-${index}`}
                  className="flex items-center justify-between gap-3 py-2 text-[10px]"
                >
                  <span className="text-[#315e45]">
                    {line.quantity} × {line.name}
                  </span>
                  <span className="font-bold text-[#176b3c]">confirmed</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-[#e7efea] pt-2 text-[11px] font-extrabold text-[#173e29]">
              <span>Order total</span>
              <span>{amount} Glocal Points</span>
            </div>
          </section>
        ) : null}

        <section className="mx-4 mt-4 rounded-[22px] bg-[linear-gradient(160deg,#174b32,#06291b)] p-4 text-white">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#d9f4e3]">
              <QrCode size={13} strokeWidth={2.2} aria-hidden="true" /> Secure QR
            </span>
            <span className="text-[9px] font-semibold text-white/65">
              Balance {apiBalance ?? session.points} GP
            </span>
          </div>

          <div className="mx-auto mt-4 aspect-square w-full max-w-[254px] rounded-[18px] bg-white p-3">
            <RedeemQr seed={seed} />
          </div>

          <h2 className="mt-4 text-center text-[14px] font-extrabold">Scan to redeem</h2>
          <p className="mt-1 text-center text-[9px] text-white/65">
            Ask the merchant to scan your code
          </p>

          <div className="mx-auto mt-4 max-w-[254px]">
            <div className="flex items-center justify-center gap-1.5 text-[13px] font-extrabold">
              <Clock3 size={15} strokeWidth={2.2} aria-hidden="true" />
              {minutes}:{seconds}
            </div>
            <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#FFEA00] transition-[width] duration-500"
                style={{ width: `${(secondsLeft / 60) * 100}%` }}
              />
            </div>
            <button
              type="button"
              onClick={regenerate}
              className={`mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#FFEA00] text-[11px] font-extrabold text-[#123b25] ${focusRing}`}
            >
              <RefreshCw size={15} strokeWidth={2.4} aria-hidden="true" /> Generate new QR
            </button>
          </div>
        </section>

        <section className="mx-4 mt-4 rounded-[20px] border border-[#dce8e0] bg-white p-4">
          <h2 className="text-[12px] font-extrabold text-[#173e29]">How to redeem</h2>
          <div className="mt-3 grid gap-3">
            {[
              'Show this QR at the Glocal Store counter.',
              'The merchant confirms the points for your order.',
              'Your wallet balance updates after redemption.',
            ].map((step, index) => (
              <div key={step} className="flex gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[10px] font-extrabold text-[#176b3c]">
                  {index + 1}
                </span>
                <p className="text-[10px] leading-relaxed text-[#62776b]">{step}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-4 mt-3 flex items-start gap-2 rounded-[16px] border border-[#f0df9c] bg-[#fff9e3] px-3 py-2.5 text-[10px] font-semibold leading-relaxed text-[#7a5a12]">
          <CircleAlert size={14} strokeWidth={2.4} className="mt-0.5 shrink-0" aria-hidden="true" />
          Do not share this QR code. Anyone who scans it can redeem your points.
        </div>

        <Link
          href="/wallet"
          className={`mx-auto mt-4 flex w-full max-w-[280px] items-center justify-center gap-1.5 text-[10px] font-bold text-[#315e45] ${focusRing}`}
        >
          <Check size={14} strokeWidth={2.4} aria-hidden="true" /> Back to wallet
        </Link>
      </div>
    </AppShell>
  );
}

export default function GlocalRedeemPage() {
  return (
    <Suspense
      fallback={
        <div className="ar-page flex min-h-screen items-center justify-center text-[11px] text-[var(--a-muted)]">
          Preparing your secure QR...
        </div>
      }
    >
      <RedeemScreen />
    </Suspense>
  );
}
