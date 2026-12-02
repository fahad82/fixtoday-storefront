"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiArrowRight, FiCheck, FiChevronLeft, FiClock, FiSearch, FiShield, FiTool } from 'react-icons/fi';
import { DeviceArt, PictureOr, RepairArt } from '../../components/repairs/RepairArt';
import { ReviewsSection } from '../../components/reviews/Reviews';
import {
  CatalogDevice, CatalogSummary, DeviceType, formatMoney, repairErrorMessage, repairService,
} from '../../services/repairService';

const TYPE_STYLE: Record<string, { tint: string; ring: string }> = {
  phone: { tint: 'bg-blue-50', ring: 'hover:ring-blue-400' },
  tablet: { tint: 'bg-violet-50', ring: 'hover:ring-violet-400' },
  laptop: { tint: 'bg-emerald-50', ring: 'hover:ring-emerald-400' },
  console: { tint: 'bg-rose-50', ring: 'hover:ring-rose-400' },
  watch: { tint: 'bg-orange-50', ring: 'hover:ring-orange-400' },
  other: { tint: 'bg-slate-50', ring: 'hover:ring-slate-400' },
};

const BRAND_COLOURS = ['bg-blue-600', 'bg-violet-600', 'bg-emerald-600', 'bg-rose-600', 'bg-orange-500', 'bg-cyan-600', 'bg-fuchsia-600'];

const POPULAR_REPAIRS = ['screen', 'battery', 'back_camera', 'front_camera', 'charging_port', 'water_damage'];

function StepTitle({ n, title, onBack }: { n: number; title: string; onBack?: () => void }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      {onBack && (
        <button onClick={onBack} className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-blue-600 hover:text-blue-600" aria-label="Back">
          <FiChevronLeft />
        </button>
      )}
      <span className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center">{n}</span>
      <h2 className="text-xl sm:text-2xl font-bold text-ink">{title}</h2>
    </div>
  );
}

export default function RepairPicker() {
  const router = useRouter();
  const params = useSearchParams();
  const type = (params.get('type') as DeviceType | null) || null;
  const brand = params.get('brand');

  const [summary, setSummary] = useState<CatalogSummary | null>(null);
  // Models for the brand on screen; kept with the brand they belong to.
  const [loaded, setLoaded] = useState<{ key: string; list: CatalogDevice[] } | null>(null);
  const listKey = `${type}|${brand}`;
  const devices = loaded?.key === listKey ? loaded.list : null;
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    repairService.catalog().then(setSummary).catch((e) => setError(repairErrorMessage(e)));
  }, []);

  useEffect(() => {
    if (!type || !brand) return;
    let live = true;
    repairService.devices({ device_type: type, brand })
      .then((list) => live && setLoaded({ key: `${type}|${brand}`, list }))
      .catch((e) => live && setError(repairErrorMessage(e)));
    return () => { live = false; };
  }, [type, brand]);

  const go = (next: { type?: string | null; brand?: string | null }) => {
    const sp = new URLSearchParams();
    if (next.type) sp.set('type', next.type);
    if (next.brand) sp.set('brand', next.brand);
    router.push(`/repairs${sp.toString() ? `?${sp}` : ''}#pick`, { scroll: false });
  };

  const types = useMemo(() => {
    if (!summary) return [];
    const counts = new Map<string, number>();
    summary.brands.forEach((b) => counts.set(b.device_type, (counts.get(b.device_type) || 0) + b.models));
    return (Object.keys(summary.device_types) as DeviceType[]).filter((t) => counts.get(t));
  }, [summary]);

  const brands = summary?.brands.filter((b) => b.device_type === type) || [];
  const shown = (devices || []).filter((d) => d.model.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <main className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-blue-600 text-white">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-blue-500/60" />
        <div className="absolute right-40 -bottom-32 w-80 h-80 rounded-full bg-indigo-500/50" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider">
              <FiTool /> Phone, tablet, laptop and console repairs
            </p>
            <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight leading-[1.05]">
              Fixed today.<br />Priced up front.
            </h1>
            <p className="mt-5 text-lg text-blue-100 max-w-lg">
              Pick your device and what needs fixing to see the price, how long it takes and the warranty, then book in a minute.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#pick" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-700 font-semibold hover:bg-blue-50">
                Get a price <FiArrowRight />
              </a>
              <Link href="/repairs/track" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/40 font-semibold hover:bg-white/10">
                Track a repair
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100">
              <span className="flex items-center gap-2"><FiShield /> Warranty on every repair</span>
              <span className="flex items-center gap-2"><FiClock /> Repair times shown up front</span>
              <span className="flex items-center gap-2"><FiCheck /> Free check if you are not sure</span>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-3 gap-4">
            {['screen', 'battery', 'back_camera', 'charging_port', 'front_camera', 'water_damage'].map((t, i) => (
              <div key={t} className={`bg-white rounded-2xl p-3 shadow-xl shadow-blue-900/20 ${i % 2 ? 'translate-y-6' : ''}`}>
                <RepairArt type={t} className="w-full h-auto" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Picker */}
      <section id="pick" className="scroll-mt-24 max-w-7xl mx-auto px-5 sm:px-8 py-14">
        {error && <p className="mb-6 p-4 rounded-xl bg-rose-50 text-rose-700 text-sm">{error}</p>}

        {!type && (
          <>
            <StepTitle n={1} title="What needs repairing?" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {(summary ? types : (['phone', 'tablet', 'laptop', 'console'] as DeviceType[])).map((t) => (
                <button
                  key={t}
                  onClick={() => go({ type: t })}
                  disabled={!summary}
                  className={`group rounded-2xl p-5 text-center ring-1 ring-gray-100 ${TYPE_STYLE[t]?.tint} ${TYPE_STYLE[t]?.ring} hover:ring-2 transition-all`}
                >
                  <DeviceArt type={t} className="w-28 h-28 mx-auto transition-transform group-hover:scale-105" />
                  <p className="mt-3 font-semibold text-ink">{summary?.device_types[t] || t}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {type && !brand && (
          <>
            <StepTitle n={2} title={`Choose your ${summary?.device_types[type]?.toLowerCase() || type} brand`} onBack={() => go({})} />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {brands.map((b, i) => (
                <button
                  key={b.brand}
                  onClick={() => go({ type, brand: b.brand })}
                  className="group rounded-2xl p-5 ring-1 ring-gray-100 hover:ring-2 hover:ring-blue-500 bg-white text-left transition-all"
                >
                  <span className={`w-12 h-12 rounded-xl ${BRAND_COLOURS[i % BRAND_COLOURS.length]} text-white text-xl font-bold flex items-center justify-center`}>
                    {b.brand.charAt(0)}
                  </span>
                  <p className="mt-4 font-semibold text-ink">{b.brand}</p>
                  <p className="text-sm text-gray-500">{b.models} models</p>
                </button>
              ))}
              <Link href="/repairs/book" className="rounded-2xl p-5 ring-1 ring-dashed ring-gray-200 hover:ring-blue-500 bg-canvas text-left">
                <span className="w-12 h-12 rounded-xl bg-gray-200 text-gray-600 text-xl font-bold flex items-center justify-center">?</span>
                <p className="mt-4 font-semibold text-ink">Other brand</p>
                <p className="text-sm text-gray-500">Tell us and we will quote</p>
              </Link>
            </div>
          </>
        )}

        {type && brand && (
          <>
            <StepTitle n={3} title={`Choose your ${brand} model`} onBack={() => go({ type })} />
            <label className="relative block max-w-md mb-6">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${brand} models`}
                className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </label>
            {!devices ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[...Array(10)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-gray-100 animate-pulse" />)}
              </div>
            ) : shown.length === 0 ? (
              <p className="text-gray-600">
                No model matches. <Link href="/repairs/book" className="text-blue-600 font-semibold underline">Book a repair</Link> and tell us your model.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {shown.map((d) => (
                  <Link
                    key={d.id}
                    href={`/repairs/${d.slug}`}
                    className={`group rounded-2xl p-4 ring-1 ring-gray-100 hover:ring-2 hover:ring-blue-500 ${TYPE_STYLE[d.device_type]?.tint || 'bg-slate-50'} transition-all`}
                  >
                    <PictureOr
                      src={d.image_url}
                      alt={d.model}
                      className="w-24 h-24 mx-auto"
                      fallback={<DeviceArt type={d.device_type} className="w-24 h-24 mx-auto transition-transform group-hover:scale-105" />}
                    />
                    <p className="mt-3 font-semibold text-ink text-sm leading-snug">{d.model}</p>
                    <p className="mt-1 text-sm">
                      {d.from_price_pence != null ? (
                        <span className="text-gray-600">From <span className="font-bold text-blue-700">{formatMoney(d.from_price_pence)}</span></span>
                      ) : (
                        <span className="text-orange-600 font-medium">Get a quote</span>
                      )}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Popular repairs */}
      <section className="bg-canvas border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">Popular repairs</h2>
          <p className="mt-2 text-gray-600">Choose your device above to see the exact price for your model.</p>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4">
            {POPULAR_REPAIRS.map((t) => (
              <div key={t} className="flex items-center gap-4 bg-white rounded-2xl p-4 ring-1 ring-gray-100">
                <RepairArt type={t} className="w-16 h-16 shrink-0" />
                <div>
                  <p className="font-semibold text-ink">{summary?.repair_types[t]?.label || t}</p>
                  <p className="text-sm text-gray-500 line-clamp-2">{summary?.repair_types[t]?.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-ink">How it works</h2>
        <div className="mt-8 grid md:grid-cols-3 gap-5">
          {[
            { n: '1', title: 'Pick your repair', text: 'See the price, time and warranty for your exact model before you book.', tint: 'bg-blue-50 text-blue-700' },
            { n: '2', title: 'Drop it off or post it', text: 'Bring it to our shop or send it to us. You get a repair ID and tracking code straight away.', tint: 'bg-violet-50 text-violet-700' },
            { n: '3', title: 'Track it, then collect', text: 'Follow every step online. We tell you the moment it is ready.', tint: 'bg-emerald-50 text-emerald-700' },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl ring-1 ring-gray-100 p-6">
              <span className={`w-10 h-10 rounded-xl ${s.tint} font-bold flex items-center justify-center`}>{s.n}</span>
              <p className="mt-4 font-semibold text-ink">{s.title}</p>
              <p className="mt-1 text-sm text-gray-600">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl bg-orange-50 ring-1 ring-orange-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center text-xl"><FiShield /></span>
            <div>
              <p className="font-semibold text-ink">Every repair comes with a warranty</p>
              <p className="text-sm text-gray-600">Something not right after a repair? Make a warranty claim online.</p>
            </div>
          </div>
          <Link href="/repairs/warranty" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600">
            Warranty & claims <FiArrowRight />
          </Link>
        </div>
      </section>

      <section className="bg-canvas border-t border-gray-100">
        <ReviewsSection
          className="max-w-7xl mx-auto px-5 sm:px-8 py-14"
          heading="Repair reviews"
          subheading="What customers say after collecting their device."
          query={{ kind: 'repair', limit: 4 }}
          write={{ kind: 'repair' }}
          showSubject
        />
      </section>
    </main>
  );
}
