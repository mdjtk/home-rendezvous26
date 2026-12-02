'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronLeft,
  Coins,
  Coffee,
  Cookie,
  CupSoda,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from '@/components/icons';
import type { AppIcon } from '@/components/icons';
import { AppShell } from '@/components/AppShell';
import { demoStore } from '@/lib/demo-data';
import { glocalAPI } from '@/lib/glocal';
import { usePrototype } from '@/lib/prototype-store';
import { getToken } from '@/lib/storage';
import type { StoreItem } from '@/lib/types';

type Category = 'All' | 'Tea & Coffee' | 'Snacks' | 'Meals' | 'Cold Drinks';

type CafeItem = StoreItem & {
  description: string;
  category: Category;
  label?: string;
  icon: AppIcon;
  stock: number;
};

const categories: Category[] = ['All', 'Tea & Coffee', 'Snacks', 'Meals', 'Cold Drinks'];

type CafeMeta = Pick<CafeItem, 'name' | 'description' | 'category' | 'label' | 'icon' | 'stock'>;

const cafeMenu: Record<string, CafeMeta> = {
  's-1': { name: 'Milk Tea', description: 'Classic tea with creamy milk', category: 'Tea & Coffee', label: 'FAVOURITE', icon: Coffee, stock: 35 },
  's-2': { name: 'Sulaimani Tea', description: 'Freshly brewed, warm and refreshing', category: 'Tea & Coffee', label: 'POPULAR', icon: Coffee, stock: 40 },
  's-3': { name: 'Cappuccino', description: 'Rich espresso with a velvety foam finish', category: 'Tea & Coffee', label: 'POPULAR', icon: Coffee, stock: 20 },
  's-4': { name: 'Samosa', description: 'Crispy pastry with savoury filling', category: 'Snacks', label: 'FAVOURITE', icon: Cookie, stock: 30 },
};

const cafeCosts: Record<string, number> = { 's-1': 15, 's-2': 20, 's-3': 50, 's-4': 15 };

function iconFor(name: string): AppIcon {
  const value = name.toLowerCase();
  if (/cold|soda|juice|drink|lemonade|shake/.test(value)) return CupSoda;
  if (/snack|samosa|cookie|biscuit|cake|pastry|chip/.test(value)) return Cookie;
  if (/meal|rice|food|plate|biriyani/.test(value)) return ShoppingBag;
  return Sparkles;
}

function categoryFor(name: string): Category {
  const value = name.toLowerCase();
  if (/cold|soda|juice|drink|lemonade|shake/.test(value)) return 'Cold Drinks';
  if (/snack|samosa|cookie|biscuit|cake|pastry|chip/.test(value)) return 'Snacks';
  if (/meal|rice|food|plate|biriyani/.test(value)) return 'Meals';
  return 'Tea & Coffee';
}

function normalise(items: StoreItem[]): CafeItem[] {
  return items.map((item) => {
    const known = cafeMenu[item.id];
    if (known) {
      return { ...item, name: known.name, cost: cafeCosts[item.id] ?? item.cost, description: known.description, category: known.category, label: known.label, icon: known.icon, stock: known.stock };
    }
    return { ...item, description: 'A festival cafe favourite — pick it up at the counter.', category: categoryFor(item.name), label: item.tag?.toUpperCase(), icon: iconFor(item.name), stock: 20 };
  });
}

export default function StorePage() {
  const router = useRouter();
  const { session } = usePrototype();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('All');
  const [selected, setSelected] = useState<CafeItem | null>(null);
  const [notice, setNotice] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [apiBalance, setApiBalance] = useState<number | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [walletActive, setWalletActive] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingBalance(true);
      if (!getToken()) {
        if (!cancelled) { setLoadingBalance(false); setWalletActive(true); }
        return;
      }
      try {
        const w = await glocalAPI.getWallet();
        const data = w.data as { balance?: number; status?: string } | undefined;
        if (!cancelled) {
          if (typeof data?.balance === 'number') setApiBalance(data.balance);
          setWalletActive((data as { status?: string } | undefined)?.status !== 'blocked');
        }
      } catch {
        if (!cancelled) setCheckoutMessage('Unable to load your Glocal balance. Reopen the store to try again.');
      } finally {
        if (!cancelled) setLoadingBalance(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, []);

  const balance = apiBalance ?? session.points;
  const menu = useMemo(() => normalise(demoStore), []);
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return menu.filter((item) => (category === 'All' || item.category === category) && (!term || `${item.name} ${item.description}`.toLowerCase().includes(term)));
  }, [menu, category, query]);

  const cartItems = useMemo(() => menu.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => ({ item, qty: cart[item.id] ?? 0 })), [menu, cart]);
  const cartCount = cartItems.reduce((sum, row) => sum + row.qty, 0);
  const cartTotal = cartItems.reduce((sum, row) => sum + row.item.cost * row.qty, 0);

  function updateQuantity(id: string, delta: number) {
    setCheckoutMessage('');
    const product = menu.find((m) => m.id === id);
    if (!product) return;
    setCart((current) => {
      const nextQty = (current[id] ?? 0) + delta;
      if (nextQty < 0 || nextQty > product.stock) return current;
      const next = { ...current };
      if (nextQty === 0) delete next[id]; else next[id] = nextQty;
      return next;
    });
  }

  function handleCheckout() {
    if (checkingOut) return;
    if (loadingBalance) { setCheckoutMessage('Loading your Glocal balance. Please try again in a moment.'); return; }
    if (!walletActive) { setCheckoutMessage('Your Glocal wallet is blocked. Contact support for help.'); return; }
    if (cartCount === 0) { setCheckoutMessage('Add a café item to your order to continue.'); return; }
    if (cartTotal > balance) { setCheckoutMessage('Your Glocal Coin balance is too low for this cart.'); return; }
    setCheckingOut(true);
    setCheckoutMessage('');
    const order = cartItems.map(({ item, qty }) => ({ name: item.name, quantity: qty }));
    router.push(`/glocal-redeem?amount=${cartTotal}&order=${encodeURIComponent(JSON.stringify(order))}`);
    setCheckingOut(false);
  }

  return (
    <AppShell>
      <div className="min-h-full bg-[#f3f8f5] pb-6 text-[#14241d]">
        <header className="grid min-h-[66px] grid-cols-[42px_1fr_42px] items-center gap-1.5 px-4 pt-2">
          <Link href="/home" aria-label="Go back" className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-[#e9f5ed] text-[#166a48] transition-transform duration-150 hover:bg-[#d9efe1] active:scale-95">
            <ChevronLeft size={22} strokeWidth={2.6} aria-hidden="true" />
          </Link>
          <h1 className="text-center text-[21px] font-extrabold leading-tight tracking-[-0.6px] text-[#145b3c]">Store</h1>
          <div className="relative flex h-[37px] w-[37px] items-center justify-center justify-self-end rounded-full border border-[#d8e8dd] bg-white text-[#1b7045]">
            <ShoppingBag size={19} strokeWidth={2} aria-hidden="true" />
            {cartCount > 0 ? (<span className="absolute -right-[3px] -top-[2px] grid h-4 min-w-4 place-items-center rounded-full bg-[#e7c920] px-0.5 text-[8px] font-extrabold text-[#2f4e34]">{cartCount}</span>) : null}
          </div>
        </header>

        <section className="px-4 pb-1 pt-0.5">
          <h2 className="text-[15px] font-extrabold leading-[1.15] tracking-[-0.3px] text-[#1b5237]">Your points.<br />Your picks.</h2>
          <p className="mt-1 max-w-[320px] text-[10px] leading-relaxed text-[#87948c]">Tea, snacks and cafe favourites — pay with Glocal Coins.</p>
        </section>

        <section className="mt-3 px-4" aria-label="Your coin balance">
          <div className="relative overflow-hidden rounded-[16px] bg-[linear-gradient(110deg,#e5f3e9,#fff8d9)] p-3.5">
            <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full border border-[#a9d7b9]/60" />
            <div className="pointer-events-none absolute -bottom-16 right-12 h-28 w-28 rounded-full border border-[#a9d7b9]/50" />
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-[37px] w-[37px] shrink-0 place-items-center rounded-[11px] bg-[#165b3d] text-[#f4dc3a]"><Coins className="h-5 w-5" strokeWidth={2} aria-hidden="true" /></span>
                <div className="flex flex-col gap-0.5"><p className="text-[11px] font-bold tracking-[0.04em] text-[#19593b]">YOUR BALANCE</p><p className="text-[8px] font-medium text-[#7b8e80]">COINS AVAILABLE</p></div>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#add5bd] bg-white/70 px-2.5 py-1 text-[8px] font-bold uppercase tracking-wide text-[#267c4f]"><span className="h-1.5 w-1.5 rounded-full bg-[#178549]" aria-hidden="true" />Active</span>
            </div>
            <div className="relative mt-3 flex items-center gap-2 border-t border-[#b9d9c3] pt-3">
              <p className="flex items-baseline gap-1.5"><span className="text-[26px] font-extrabold leading-none text-[#14583a]">{loadingBalance ? '…' : balance}</span><span className="text-[10px] font-semibold text-[#4d7a60]">Glocal Coins</span></p>
              <Sparkles className="ml-auto h-5 w-5 text-[#1d8651]" aria-hidden="true" />
            </div>
          </div>
        </section>

        {notice ? (<p role="status" className="mx-4 mt-3 flex items-center gap-2 rounded-[15px] border border-[#c3e5d0] bg-[#e6f5ea] px-3.5 py-2.5 text-[10px] font-semibold leading-relaxed text-[#157a49]"><Check size={14} className="shrink-0" aria-hidden="true" />{notice}</p>) : null}

        <section className="mt-3 px-4">
          <label className="store-search flex min-h-[39px] items-center gap-2.5 rounded-[14px] border border-[#d8e8de] bg-white px-3.5 shadow-[0_2px_5px_rgba(16,57,38,0.08)] focus-within:border-[#16824f] focus-within:ring-2 focus-within:ring-[#16824f]/15">
            <Search className="h-[18px] w-[18px] shrink-0 text-[#8ca197]" aria-hidden="true" />
            <span className="sr-only">Search the store</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the store..." className="w-full bg-transparent text-[12px] text-[#14241d] outline-none placeholder:text-[#95a49b]" />
          </label>
          <div className="-mx-4 mt-[11px] flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((option) => {
              const active = option === category;
              return (<button key={option} type="button" onClick={() => setCategory(option)} aria-pressed={active} className={`min-h-[30px] shrink-0 rounded-[20px] border px-3 text-[10px] font-semibold transition-colors ${active ? 'border-[#158452] bg-[#16824f] text-white shadow-[0_2px_5px_rgba(16,90,55,0.16)]' : 'border-[#dce8e0] bg-white text-[#748579] hover:border-[#b7d8c2]'}`}>{option}</button>);
            })}
          </div>
          <div className="mt-[15px] flex items-baseline justify-between gap-3"><h2 className="text-[14px] font-bold text-[#1b5237]">Cafe menu</h2><span className="text-[9px] text-[#8a978f]">{visible.length} items available</span></div>

          {visible.length ? (
            <div className="mt-2.5 grid grid-cols-2 gap-[9px]">
              {visible.map((item) => {
                const Icon = item.icon;
                const qty = cart[item.id] ?? 0;
                const canAfford = item.cost <= balance;
                const tile = item.category === 'Snacks' ? 'bg-[#f2eee2] text-[#8a6c43]' : item.category === 'Cold Drinks' ? 'bg-[#fbf2cb] text-[#977728]' : 'bg-[#eaf5ed] text-[#1a7448]';
                return (
                  <div key={item.id} className="relative flex w-full flex-col overflow-hidden rounded-[16px] border border-[#dce7df] bg-white text-left">
                    <button type="button" onClick={() => setSelected(item)} aria-label={`View ${item.name}, ${item.cost} Glocal Coins`} className="w-full text-left">
                      <span className={`relative flex h-[118px] w-full items-center justify-center overflow-hidden ${tile}`}>
                        <Icon className="relative z-[1] h-16 w-16 drop-shadow-[0_4px_3px_rgba(22,77,45,0.15)]" strokeWidth={1.2} aria-hidden="true" />
                        {item.label ? (<span className="absolute left-2 top-2 z-[2] rounded-full bg-[#f8e34d] px-2 py-0.5 text-[7px] font-extrabold tracking-wide text-[#13512c]">{item.label}</span>) : null}
                      </span>
                    </button>
                    <div className="flex min-h-[92px] flex-col gap-0.5 px-2.5 pb-3 pt-2">
                      <strong className="truncate text-[10px] font-bold text-[#264c35]">{item.name}</strong>
                      <small className="line-clamp-2 min-h-[20px] text-[8px] leading-[1.3] text-[#8b9890]">{item.description}</small>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <b className="flex items-center gap-1 text-[11px] font-extrabold text-[#14764a]"><Coins className="h-3.5 w-3.5 text-[#b88900]" aria-hidden="true" />{item.cost}</b>
                        {qty === 0 ? (
                          <button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label={`Add ${item.name} to cart`} disabled={!canAfford && balance < item.cost} className={`grid h-[26px] w-[26px] place-items-center rounded-full ${canAfford || balance >= item.cost ? 'bg-[#e8f5eb] text-[#17814c]' : 'bg-[#e8e8e8] text-[#9aa39c] cursor-not-allowed'}`}><Plus size={15} aria-hidden="true" /></button>
                        ) : (
                          <div className="flex items-center gap-1.5 rounded-[14px] bg-[#edf6ef] p-[3px]">
                            <button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label={`Decrease ${item.name} quantity`} className="grid h-[22px] w-[22px] place-items-center rounded-full bg-white text-[#237448]"><Minus size={12} aria-hidden="true" /></button>
                            <span className="min-w-[9px] text-center text-[9px] font-bold text-[#26583d]">{qty}</span>
                            <button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label={`Increase ${item.name} quantity`} disabled={qty >= item.stock} className={`grid h-[22px] w-[22px] place-items-center rounded-full ${qty >= item.stock ? 'bg-[#e8e8e8] text-[#9aa39c] cursor-not-allowed' : 'bg-white text-[#237448]'}`}><Plus size={12} aria-hidden="true" /></button>
                          </div>
                        )}
                      </div>
                      {item.stock <= 10 ? <p className="mt-1 text-[8px] font-semibold text-[#b64235]">Only {item.stock} left</p> : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-2.5 flex flex-col items-center rounded-[16px] border border-[#dce7df] bg-white px-6 py-12 text-center">
              <span className="grid h-[43px] w-[43px] place-items-center rounded-full border border-[#dce8e1] bg-[#eaf4ee] text-[#84998d]"><Search className="h-5 w-5" aria-hidden="true" /></span>
              <p className="mt-3 text-[13px] font-bold text-[#1b5237]">No items found</p>
              <p className="mt-1 text-[9px] leading-relaxed text-[#87948c]">Try another search or category.</p>
            </div>
          )}
        </section>

        <footer className="mx-4 mt-6 flex items-start gap-2 border-t border-[#dbe6df] pt-4">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#eaf5ed] text-[#639276]"><ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" /></span>
          <div className="min-w-0 text-left"><h2 className="text-[10px] font-bold text-[#256056]">Your festival cafe</h2><p className="mt-1 text-[9px] leading-relaxed text-[#829287]">Grab a tea between events, share a snack with friends, and pay with your Glocal Coins. Menu and prices shown here are demo data.</p></div>
        </footer>
      </div>

      {cartCount > 0 ? (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#dce7df] bg-white px-4 pb-5 pt-3">
          {checkoutMessage ? <p className="mb-2 text-[10px] font-semibold text-[#177c4a]">{checkoutMessage}</p> : null}
          <div className="mx-auto flex max-w-[430px] items-center gap-3">
            <div className="flex-1"><p className="text-[10px] font-semibold text-[#6f7f73]">{cartCount} {cartCount === 1 ? 'item' : 'items'} in order</p><p className="text-[16px] font-extrabold text-[#14583a]">{cartTotal} Glocal Coins</p></div>
            <button type="button" onClick={handleCheckout} disabled={checkingOut} className={`flex min-h-[48px] items-center justify-center gap-2 rounded-[16px] px-4 text-[12px] font-extrabold text-white ${cartTotal > balance ? 'bg-[#dc2626]' : 'bg-[linear-gradient(100deg,#22a972,#08764b)]'}`}>
              <ShoppingBag size={17} aria-hidden="true" />
              {checkingOut ? 'Preparing…' : cartTotal > balance ? 'Not enough coins' : 'Continue'}
            </button>
          </div>
        </div>
      ) : null}

      {selected ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="store-item-title" onClick={() => setSelected(null)}>
          <div className="modal-card animate-rise relative" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setSelected(null)} aria-label="Close item details" className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf5ed] text-[#166a48]"><X size={17} aria-hidden="true" /></button>
            <div className="flex flex-col items-center text-center">
              <span className="relative flex h-[130px] w-full items-center justify-center overflow-hidden rounded-[18px] bg-[#eaf5ed] text-[#1a7448]"><selected.icon className="relative z-[1] h-16 w-16 drop-shadow-[0_4px_3px_rgba(22,77,45,0.15)]" strokeWidth={1.6} aria-hidden="true" /></span>
              {selected.label ? (<span className="mt-3 rounded-full bg-[#f8e34d] px-3 py-1 text-[8px] font-extrabold tracking-wide text-[#13512c]">{selected.label}</span>) : null}
              <h2 id="store-item-title" className="mt-2 text-[20px] font-bold text-[#185a3b]">{selected.name}</h2>
              <p className="mt-1 text-[10px] leading-relaxed text-[#78887e]">{selected.description}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[15px] font-extrabold text-[#14784a]"><Coins className="h-5 w-5 text-[#b88900]" aria-hidden="true" />{selected.cost} Glocal Coins</p>
              {selected.stock <= 10 ? <p className="mt-2 text-[10px] font-semibold text-[#b64235]">Only {selected.stock} left</p> : null}
            </div>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setSelected(null)} className="min-h-[42px] flex-1 rounded-[12px] border border-[#dce8e0] bg-white px-4 text-[12px] font-bold text-[#536659]">Cancel</button>
              <button type="button" onClick={() => { updateQuantity(selected.id, 1); setSelected(null); setNotice(`${selected.name} added to your cart.`); }} className="min-h-[42px] flex-[1.4] rounded-[12px] bg-[linear-gradient(100deg,#22a972,#08764b)] px-4 text-[12px] font-bold text-white shadow-[0_4px_10px_rgba(8,118,75,0.22)]">Add to cart</button>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}