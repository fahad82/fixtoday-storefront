"use client";

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { FiArrowRight, FiCheck, FiChevronRight, FiClock, FiShield, FiTag } from 'react-icons/fi';
import { DeviceArt, PictureOr, RepairArt } from '../../../components/repairs/RepairArt';
import { ReviewsSection } from '../../../components/reviews/Reviews';
import {
  CatalogDeviceDetail, CatalogService, formatDuration, formatMoney, formatWarranty,
} from '../../../services/repairService';

/** Repairs grouped by type: "Screen repair" may have a genuine and a compatible option. */
function groupByType(services: CatalogService[]) {
  const groups = new Map<string, CatalogService[]>();
  services.forEach((s) => groups.set(s.repair_type, [...(groups.get(s.repair_type) || []), s]));
  return [...groups.values()];
}

const priceText = (options: CatalogService[]) => {
  const prices = options.map((o) => o.price_pence).filter((p): p is number => p != null);
  if (!prices.length) return null;
  const min = Math.min(...prices);
  return options.length > 1 && prices.length > 1 ? `From ${formatMoney(min)}` : formatMoney(min);
};

export default function ModelRepairs({ device }: { device: CatalogDeviceDetail }) {
  const groups = useMemo(() => groupByType(device.services), [device.services]);
  const [picked, setPicked] = useState<CatalogService[] | null>(null);
  const [option, setOption] = useState<CatalogService | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const name = `${device.brand} ${device.model}`;

  const pick = (options: CatalogService[]) => {
    setPicked(options);
    setOption(options[0]);
    setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const bookHref = option
    ? `/repairs/book?service=${option.id}&device=${encodeURIComponent(name)}&repair=${encodeURIComponent(option.label + (option.tier ? ` (${option.tier})` : ''))}`
    : '/repairs/book';

  return (
    <main className="bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-violet-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
          <nav className="flex items-center gap-1.5 text-sm text-gray-500">
            <Link href="/repairs" className="hover:text-blue-600">Repairs</Link>
            <FiChevronRight className="text-xs" />
            <Link href={`/repairs?type=${device.device_type}&brand=${encodeURIComponent(device.brand)}#pick`} className="hover:text-blue-600">{device.brand}</Link>
            <FiChevronRight className="text-xs" />
            <span className="text-ink font-medium">{device.model}</span>
          </nav>
          <div className="mt-6 flex items-center gap-6">
            <div className="w-28 h-28 shrink-0 rounded-2xl bg-white ring-1 ring-gray-100 p-2">
              <PictureOr src={device.image_url} alt={name} className="w-full h-full" fallback={<DeviceArt type={device.device_type} className="w-full h-full" />} />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">{name} repairs</h1>
              <p className="mt-2 text-gray-600">Choose what needs fixing to see the price, repair time and warranty.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1: choose a repair */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center">1</span>
          What needs fixing?
        </h2>
        {groups.length === 0 ? (
          <p className="mt-6 text-gray-600">
            We have not listed repairs for this model yet. <Link href="/repairs/book" className="text-blue-600 font-semibold underline">Book a free check</Link> and we will quote.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {groups.map((options) => {
              const first = options[0];
              const active = picked?.[0].repair_type === first.repair_type;
              const price = priceText(options);
              return (
                <button
                  key={first.repair_type}
                  onClick={() => pick(options)}
                  className={`text-left rounded-2xl p-4 transition-all ${active ? 'ring-2 ring-blue-600 bg-blue-50' : 'ring-1 ring-gray-100 hover:ring-2 hover:ring-blue-300 bg-white'}`}
                  aria-pressed={active}
                >
                  <PictureOr src={first.image_url} alt={first.label} className="w-20 h-20" fallback={<RepairArt type={first.repair_type} className="w-20 h-20" />} />
                  <p className="mt-3 font-semibold text-ink leading-snug">{first.label}</p>
                  <p className="mt-1 text-sm">
                    {price ? <span className="font-bold text-blue-700">{price}</span> : <span className="text-orange-600 font-medium">Get a quote</span>}
                  </p>
                  <p className="mt-1 text-xs text-gray-500 flex items-center gap-1"><FiClock /> {formatDuration(first.duration_minutes)}</p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Step 2: details */}
      {picked && option && (
        <section ref={detailRef} className="scroll-mt-24 bg-canvas border-y border-gray-100">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
            <h2 className="text-xl sm:text-2xl font-bold text-ink flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center">2</span>
              {option.label} for {name}
            </h2>

            <div className="mt-8 grid lg:grid-cols-5 gap-8">
              <div className="lg:col-span-2 bg-white rounded-2xl ring-1 ring-gray-100 p-8 flex items-center justify-center">
                <PictureOr src={option.image_url} alt={option.label} className="w-full max-w-xs aspect-square" fallback={<RepairArt type={option.repair_type} className="w-full max-w-xs" />} />
              </div>

              <div className="lg:col-span-3 space-y-6">
                <p className="text-gray-700">{option.summary}</p>

                {picked.length > 1 && (
                  <div>
                    <p className="text-sm font-semibold text-ink mb-3">Choose a part</p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {picked.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => setOption(o)}
                          className={`text-left rounded-xl p-4 bg-white transition-all ${o.id === option.id ? 'ring-2 ring-blue-600' : 'ring-1 ring-gray-200 hover:ring-blue-300'}`}
                          aria-pressed={o.id === option.id}
                        >
                          <p className="font-semibold text-ink">{o.tier || 'Standard'}</p>
                          <p className="mt-1 text-sm">
                            {o.price_pence != null ? <span className="font-bold text-blue-700">{formatMoney(o.price_pence)}</span> : <span className="text-orange-600">Get a quote</span>}
                            <span className="text-gray-500"> · {formatWarranty(o.warranty_days)} warranty</span>
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-blue-600 text-white p-4">
                    <FiTag className="text-blue-200" />
                    <p className="mt-2 text-xs uppercase tracking-wider text-blue-100">Price</p>
                    <p className="text-xl font-bold">{option.price_pence != null ? formatMoney(option.price_pence) : 'Quote'}</p>
                  </div>
                  <div className="rounded-xl bg-white ring-1 ring-gray-100 p-4">
                    <FiClock className="text-violet-600" />
                    <p className="mt-2 text-xs uppercase tracking-wider text-gray-500">Repair time</p>
                    <p className="text-base font-bold text-ink">{formatDuration(option.duration_minutes)}</p>
                  </div>
                  <div className="rounded-xl bg-white ring-1 ring-gray-100 p-4">
                    <FiShield className="text-emerald-600" />
                    <p className="mt-2 text-xs uppercase tracking-wider text-gray-500">Warranty</p>
                    <p className="text-base font-bold text-ink">{formatWarranty(option.warranty_days)}</p>
                  </div>
                </div>

                {option.includes.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-ink mb-2">What is included</p>
                    <ul className="grid sm:grid-cols-2 gap-2">
                      {option.includes.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0"><FiCheck className="text-xs" /></span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="rounded-xl bg-orange-50 ring-1 ring-orange-100 p-4 text-sm text-gray-700">
                  <p className="font-semibold text-ink flex items-center gap-2"><FiShield className="text-orange-600" /> Warranty policy</p>
                  <p className="mt-1">
                    The {formatWarranty(option.warranty_days)} warranty covers the part we fit and our work, starting from the day you collect your device.
                    It does not cover new accidental or liquid damage. <Link href="/repairs/warranty" className="text-orange-700 font-semibold underline">Full policy and claims</Link>
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link href={bookHref} className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700">
                    Book this repair <FiArrowRight />
                  </Link>
                  <Link href="/contact" className="inline-flex items-center gap-2 px-7 py-4 rounded-xl ring-1 ring-gray-200 bg-white font-semibold text-ink hover:ring-blue-600">
                    Ask a question
                  </Link>
                </div>
                {option.price_pence == null && (
                  <p className="text-sm text-gray-500">We will check your device and confirm the price before doing any work.</p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="bg-canvas border-t border-gray-100">
        <ReviewsSection
          key={picked?.[0]?.repair_type || 'all'}
          className="max-w-6xl mx-auto px-5 sm:px-8 py-12"
          heading={picked ? `Reviews: ${picked[0].label}` : 'Repair reviews'}
          subheading={picked ? 'What customers said about this repair.' : 'What customers say after collecting their device.'}
          query={picked ? { kind: 'repair', repair_type: picked[0].repair_type, limit: 4 } : { kind: 'repair', limit: 4 }}
          write={{ kind: 'repair' }}
          showSubject
        />
      </section>
    </main>
  );
}
