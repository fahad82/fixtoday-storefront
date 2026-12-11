// src/app/page.tsx
"use client";

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import FAQSection from '../components/home/FAQSection';
import ProductGrid from '../components/products/ProductGrid';
import ProductFilters from '../components/products/ProductFilters';
import CartDrawer from '../components/cart/CartDrawer';
import { DeviceArt, RepairArt } from '../components/repairs/RepairArt';
import { ReviewsSection } from '../components/reviews/Reviews';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { useFilters } from '../hooks/useFilters';
import {
  FiSliders, FiGrid, FiList, FiX, FiTruck, FiShield, FiRefreshCw, FiTool, FiArrowRight, FiCheckCircle,
} from 'react-icons/fi';

type Filters = Record<string, string | number | undefined>;

const SORTS = [
  { value: 'newest', label: 'Newest first', sortBy: 'created_at', sortOrder: 'DESC' },
  { value: 'price-asc', label: 'Price: low to high', sortBy: 'price', sortOrder: 'ASC' },
  { value: 'price-desc', label: 'Price: high to low', sortBy: 'price', sortOrder: 'DESC' },
  { value: 'popular', label: 'Best sellers', sortBy: 'sale_count', sortOrder: 'DESC' },
  { value: 'name', label: 'Name: A to Z', sortBy: 'name', sortOrder: 'ASC' },
] as const;

const CONDITION_LABELS: Record<string, string> = { new: 'New', refurbished: 'Refurbished', used: 'Used' };

const SERVICES = [
  { href: '/refurbished', title: 'Refurbished tech', text: 'Graded, tested and with a warranty.', tint: 'bg-emerald-50 hover:ring-emerald-400', art: <DeviceArt type="phone" className="w-20 h-20" /> },
  { href: '/repairs', title: 'Repairs', text: 'See the price for your model and book.', tint: 'bg-violet-50 hover:ring-violet-400', art: <RepairArt type="screen" className="w-20 h-20" /> },
  { href: '/trade-in', title: 'Sell your device', text: 'Instant quote, paid quickly.', tint: 'bg-orange-50 hover:ring-orange-400', art: <DeviceArt type="tablet" className="w-20 h-20" /> },
  { href: '/repairs/track', title: 'Track a repair', text: 'Follow every step online.', tint: 'bg-sky-50 hover:ring-sky-400', art: <RepairArt type="diagnostic" className="w-20 h-20" /> },
];

const TRUST = [
  { icon: FiTruck, title: 'Free UK delivery', text: 'On orders over £50', tint: 'bg-blue-100 text-blue-700' },
  { icon: FiShield, title: 'Warranty included', text: 'On refurbished devices and repairs', tint: 'bg-emerald-100 text-emerald-700' },
  { icon: FiRefreshCw, title: 'Easy returns', text: 'Simple, no-fuss returns', tint: 'bg-orange-100 text-orange-700' },
  { icon: FiTool, title: 'Expert repairs', text: 'In store and by post', tint: 'bg-violet-100 text-violet-700' },
];

const CATEGORY_TINTS = ['bg-blue-50', 'bg-violet-50', 'bg-emerald-50', 'bg-orange-50', 'bg-rose-50', 'bg-sky-50', 'bg-amber-50', 'bg-teal-50'];

const clean = (f: Filters) => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined && v !== '')) as Filters;

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  const [sort, setSort] = useState<(typeof SORTS)[number]['value']>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { products, loading, hasMore, loadMore, applyFilters, resetFilters, pagination } = useProducts({
    status: 'active',
    limit: 12,
  });
  const { categories } = useCategories();
  const { filterOptions } = useFilters(selectedCategory || undefined);

  // Product photos for the hero, from the shop's own stock.
  const heroProducts = useMemo(
    () => products.filter((p) => p.main_image && !p.main_image.startsWith('data:')).slice(0, 3),
    [products]
  );

  const scrollToShop = () => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });

  const handleCategorySelect = useCallback((categoryId: string | null) => {
    setSelectedCategory(categoryId);
    applyFilters({ category_id: categoryId || undefined });
    setIsFilterOpen(false);
  }, [applyFilters]);

  const handleApplyFilters = useCallback((next: Filters) => {
    setFilters((prev) => clean({ ...prev, ...next }));
    applyFilters(next);
  }, [applyFilters]);

  const removeFilter = (key: string) => {
    if (key === 'price') handleApplyFilters({ min_price: undefined, max_price: undefined });
    else handleApplyFilters({ [key]: undefined });
  };

  const handleResetFilters = useCallback(() => {
    setFilters({});
    setSelectedCategory(null);
    setSort('newest');
    resetFilters();
  }, [resetFilters]);

  const changeSort = (value: (typeof SORTS)[number]['value']) => {
    const s = SORTS.find((x) => x.value === value)!;
    setSort(value);
    applyFilters({ sortBy: s.sortBy, sortOrder: s.sortOrder });
  };

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && setIsFilterOpen(false);
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, []);

  const currentCategoryName = selectedCategory ? categories.find((c) => c.id === selectedCategory)?.name : null;

  // Readable labels for the active filters.
  const chips = useMemo(() => {
    const out: { key: string; label: string }[] = [];
    if (filters.brand_id) out.push({ key: 'brand_id', label: filterOptions.brands?.find((b) => b.id === filters.brand_id)?.name || 'Brand' });
    if (filters.min_price != null || filters.max_price != null) {
      const lo = filters.min_price != null ? `£${filters.min_price}` : '';
      const hi = filters.max_price != null ? `£${filters.max_price}` : '';
      out.push({ key: 'price', label: lo && hi ? `${lo} to ${hi}` : lo ? `Over ${lo}` : `Under ${hi}` });
    }
    if (filters.condition) {
      out.push({ key: 'condition', label: String(filters.condition).split(',').map((c) => CONDITION_LABELS[c] || c).join(', ') });
    }
    return out;
  }, [filters, filterOptions.brands]);

  const shopCategories = categories.filter((c) => !c.parent_id).slice(0, 8);

  return (
    <div className="min-h-screen bg-white">
      <Navbar onCategorySelect={handleCategorySelect} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-600 text-white">
        <div className="absolute -left-24 -bottom-40 w-[28rem] h-[28rem] rounded-full bg-white/5" />
        <div className="absolute right-10 -top-24 w-80 h-80 rounded-full bg-orange-400/20 blur-2xl" />
        <div className="relative container mx-auto px-5 sm:px-8 py-14 md:py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-orange-400" /> Buy · Repair · Sell
            </p>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
              Great tech for less.<br />Repairs done right.
            </h1>
            <p className="mt-5 text-lg text-blue-100 max-w-xl">
              New and certified refurbished phones, laptops and tablets, tested by our technicians.
              Repairs with clear prices, and fair money for your old device.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={scrollToShop} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-700 font-semibold hover:bg-blue-50">
                Shop now <FiArrowRight />
              </button>
              <Link href="/repairs" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-orange-500 text-white font-semibold hover:bg-orange-600">
                Repair prices
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100">
              <span className="flex items-center gap-2"><FiCheckCircle /> Warranty on refurbished</span>
              <span className="flex items-center gap-2"><FiCheckCircle /> Secure checkout with Stripe</span>
            </div>
          </div>

          <div className="relative h-80 sm:h-96 hidden sm:block">
            {[0, 1, 2].map((i) => {
              const p = heroProducts[i];
              const pos = [
                'left-0 top-6 w-56 h-64 -rotate-6',
                'left-1/2 -translate-x-1/2 top-0 w-60 h-72 z-10',
                'right-0 top-10 w-56 h-64 rotate-6',
              ][i];
              const art = ['phone', 'laptop', 'tablet'][i];
              return (
                <div key={i} className={`absolute ${pos} bg-white rounded-3xl shadow-2xl shadow-blue-950/30 p-4 flex flex-col`}>
                  <div className="relative flex-1 rounded-2xl bg-slate-50 overflow-hidden">
                    {p?.main_image ? (
                      <Image src={p.main_image} alt={p.name} fill sizes="240px" className="object-contain p-3" priority={i === 1} />
                    ) : (
                      <DeviceArt type={art} className="absolute inset-0 m-auto w-36 h-36" />
                    )}
                  </div>
                  {p && (
                    <Link href={`/product/${p.slug}`} className="mt-3 block">
                      <p className="text-xs font-semibold text-ink line-clamp-1">{p.name}</p>
                      <p className="text-sm font-bold text-blue-700">
                        £{Number(p.sale_price || p.base_price).toFixed(2)}
                      </p>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container mx-auto px-5 sm:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map((s) => (
            <Link key={s.title} href={s.href} className={`group flex items-center gap-4 rounded-2xl p-4 ring-1 ring-gray-100 shadow-sm ${s.tint} hover:ring-2 transition-all`}>
              <span className="shrink-0 transition-transform group-hover:scale-105">{s.art}</span>
              <span>
                <span className="block font-semibold text-ink">{s.title}</span>
                <span className="block text-xs text-gray-600 mt-0.5">{s.text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust strip */}
      <section className="container mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6">
        {TRUST.map((t) => (
          <div key={t.title} className="flex items-center gap-3">
            <span className={`w-11 h-11 rounded-xl ${t.tint} flex items-center justify-center text-lg shrink-0`}><t.icon /></span>
            <span>
              <span className="block text-sm font-semibold text-ink">{t.title}</span>
              <span className="block text-xs text-gray-500">{t.text}</span>
            </span>
          </div>
        ))}
      </section>

      {/* Shop by category */}
      {shopCategories.length > 0 && (
        <section className="container mx-auto px-5 sm:px-8 pb-6">
          <div className="flex items-end justify-between mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">Shop by category</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {shopCategories.map((c, i) => (
              <button
                key={c.id}
                onClick={() => { handleCategorySelect(c.id); scrollToShop(); }}
                className={`group rounded-2xl p-4 ${CATEGORY_TINTS[i % CATEGORY_TINTS.length]} ring-1 ring-gray-100 hover:ring-2 hover:ring-blue-400 transition-all text-center`}
              >
                <span className="relative block w-full aspect-square">
                  {c.image ? (
                    <Image src={c.image} alt={c.name} fill sizes="140px" className="object-contain transition-transform group-hover:scale-105" />
                  ) : (
                    <DeviceArt type={/laptop|mac/i.test(c.name) ? 'laptop' : /tab|ipad/i.test(c.name) ? 'tablet' : /watch/i.test(c.name) ? 'watch' : /console|game/i.test(c.name) ? 'console' : 'phone'} className="w-full h-full" />
                  )}
                </span>
                <span className="mt-3 block text-sm font-semibold text-ink">{c.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Products */}
      <main id="shop" className="container mx-auto px-5 sm:px-8 pt-10 pb-16 scroll-mt-28">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Shop</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-ink">{currentCategoryName || 'All products'}</h2>
            <p className="text-sm text-gray-500 mt-1">{pagination.total || products.length} products</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl ring-1 text-sm font-medium ${isFilterOpen ? 'bg-blue-600 text-white ring-blue-600' : 'bg-white text-ink ring-gray-200'}`}
            >
              <FiSliders /> Filters
              {chips.length > 0 && <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-[10px] flex items-center justify-center">{chips.length}</span>}
            </button>
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <span className="hidden sm:inline">Sort by</span>
              <select
                value={sort}
                onChange={(e) => changeSort(e.target.value as (typeof SORTS)[number]['value'])}
                className="h-10 pl-3 pr-8 rounded-xl ring-1 ring-gray-200 bg-white text-sm font-medium text-ink focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
            <div className="hidden sm:flex ring-1 ring-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setViewMode('grid')} aria-label="Grid view" className={`p-2.5 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:text-blue-600'}`}><FiGrid /></button>
              <button onClick={() => setViewMode('list')} aria-label="List view" className={`p-2.5 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:text-blue-600'}`}><FiList /></button>
            </div>
          </div>
        </div>

        {(chips.length > 0 || currentCategoryName) && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {currentCategoryName && (
              <span className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-blue-50 text-blue-800 text-sm ring-1 ring-blue-100">
                {currentCategoryName}
                <button onClick={() => handleCategorySelect(null)} className="p-0.5 rounded-full hover:bg-blue-100" aria-label="Remove category"><FiX className="text-xs" /></button>
              </span>
            )}
            {chips.map((c) => (
              <span key={c.key} className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-blue-50 text-blue-800 text-sm ring-1 ring-blue-100">
                {c.label}
                <button onClick={() => removeFilter(c.key)} className="p-0.5 rounded-full hover:bg-blue-100" aria-label={`Remove ${c.label}`}><FiX className="text-xs" /></button>
              </span>
            ))}
            <button onClick={handleResetFilters} className="text-sm font-semibold text-blue-700 hover:underline ml-1">Clear all</button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className={`${isFilterOpen ? 'block' : 'hidden'} lg:block lg:w-64 shrink-0`}>
            <ProductFilters
              key={JSON.stringify(filters)}
              filterOptions={filterOptions}
              selectedCategory={selectedCategory}
              onApplyFilters={handleApplyFilters}
              onResetFilters={handleResetFilters}
              onCategorySelect={handleCategorySelect}
              currentFilters={filters}
              categories={categories}
            />
          </aside>
          <div className="flex-1 min-w-0">
            <ProductGrid
              products={products}
              loading={loading}
              hasMore={hasMore}
              onLoadMore={loadMore}
              variant={viewMode === 'grid' ? 'default' : 'compact'}
              columns={{ desktop: 3 }}
            />
          </div>
        </div>
      </main>

      {/* Repairs band */}
      <section className="bg-violet-50 border-y border-violet-100">
        <div className="container mx-auto px-5 sm:px-8 py-14 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">Repairs</p>
            <h2 className="mt-2 text-3xl font-bold text-ink">Cracked screen? Weak battery? Blurry camera?</h2>
            <p className="mt-3 text-gray-600">
              Choose your model and the repair to see the price, how long it takes and the warranty before you book.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/repairs" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-violet-600 text-white font-semibold hover:bg-violet-700">
                See repair prices <FiArrowRight />
              </Link>
              <Link href="/repairs/warranty" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white ring-1 ring-violet-200 text-violet-800 font-semibold hover:ring-violet-400">
                Warranty & claims
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['screen', 'battery', 'back_camera', 'front_camera', 'charging_port', 'water_damage'].map((t) => (
              <Link key={t} href="/repairs" className="bg-white rounded-2xl p-3 ring-1 ring-violet-100 hover:ring-2 hover:ring-violet-400 transition-all">
                <RepairArt type={t} className="w-full h-auto" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ReviewsSection
        className="container mx-auto px-5 sm:px-8 py-14"
        heading="What customers say"
        subheading="Real reviews from people who shopped or had a repair with us."
        query={{ limit: 4 }}
        showSubject
        hideWhenEmpty
      />

      <CartDrawer />
      <FAQSection />
      <Footer />
    </div>
  );
}
