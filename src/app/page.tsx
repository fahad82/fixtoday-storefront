// src/app/page.tsx
"use client";

import React, { useState, useCallback, useEffect } from 'react';
import Head from 'next/head';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import FAQSection from '../components/home/FAQSection';
import ProductGrid from '../components/products/ProductGrid';
import ProductFilters from '../components/products/ProductFilters';
import CartDrawer from '../components/cart/CartDrawer';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { useFilters } from '../hooks/useFilters';
import Link from 'next/link';
import { FiSliders, FiGrid, FiList, FiX, FiTruck, FiShield, FiRefreshCw, FiTool, FiArrowRight } from 'react-icons/fi';

interface FiltersState {
  [key: string]: any;
}

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<FiltersState>({});
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { products, loading, hasMore, loadMore, applyFilters, resetFilters } = useProducts({
    status: 'active',
    limit: 12,
  });

  const { categories } = useCategories();
  const { filterOptions } = useFilters(selectedCategory || undefined);

  const handleCategorySelect = useCallback((categoryId: string | null) => {
    setSelectedCategory(categoryId);
    applyFilters({ category_id: categoryId || undefined });
    setIsFilterOpen(false);
  }, [applyFilters]);

  const handleApplyFilters = useCallback((newFilters: FiltersState) => {
    setFilters(newFilters);
    applyFilters(newFilters);
    setIsFilterOpen(false);
  }, [applyFilters]);

  const handleResetFilters = useCallback(() => {
    setFilters({});
    resetFilters();
    setSelectedCategory(null);
  }, [resetFilters]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFilterOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, []);

  const currentCategoryName = selectedCategory
    ? categories.find(c => c.id === selectedCategory)?.name
    : null;

  return (
    <>
      <Head>
        <title>FixToday | Premium tech, repairs and trade-in</title>
        <meta name="description" content="Discover premium products at FixToday - Your trusted online store" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-white">
        <Navbar onCategorySelect={handleCategorySelect} />

        {/* Hero */}
        <section className="bg-canvas border-b border-gray-100">
          <div className="container mx-auto px-5 sm:px-8 py-16 md:py-24 grid md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brass">Buy · Repair · Sell</p>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-ink leading-[1.05]">
                Premium tech,<br className="hidden sm:block" /> expertly cared for.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-gray-600 max-w-xl leading-relaxed">
                New and certified refurbished laptops, phones and tablets, each tested by our technicians.
                Plus expert repairs and fair prices for your old device.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#shop" className="inline-flex items-center gap-2 px-7 py-3.5 bg-ink text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-black transition-colors">
                  Shop now <FiArrowRight />
                </a>
                <Link href="/repairs/book" className="inline-flex items-center gap-2 px-7 py-3.5 border border-ink text-ink rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-ink hover:text-white transition-colors">
                  Book a repair
                </Link>
              </div>
            </div>
            <div className="md:col-span-5 grid grid-cols-2 gap-3">
              {[
                { href: '/refurbished', kicker: 'Certified', title: 'Refurbished', text: 'Graded, tested, with warranty' },
                { href: '/trade-in', kicker: 'Instant quote', title: 'Sell your device', text: 'Paid fast, data wiped' },
                { href: '/repairs/book', kicker: 'Expert', title: 'Repairs', text: 'Screens, batteries and more' },
                { href: '/repairs/track', kicker: 'Live status', title: 'Track a repair', text: 'See progress online' },
              ].map((tile) => (
                <Link key={tile.title} href={tile.href} className="group bg-white rounded-xl p-5 border border-gray-100 hover:border-ink transition-colors">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-gray-400">{tile.kicker}</p>
                  <p className="mt-2 font-medium text-ink flex items-center gap-1.5">
                    {tile.title}
                    <FiArrowRight className="text-sm opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </p>
                  <p className="mt-1 text-xs text-gray-500 leading-relaxed">{tile.text}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="border-b border-gray-100">
          <div className="container mx-auto px-5 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: FiTruck, title: 'Free UK delivery', text: 'On orders over £50' },
              { icon: FiShield, title: 'Warranty included', text: 'On every refurbished device' },
              { icon: FiRefreshCw, title: 'Easy returns', text: 'Simple, no-fuss returns' },
              { icon: FiTool, title: 'Expert repairs', text: 'In store and by post' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <item.icon className="text-xl text-ink shrink-0" strokeWidth={1.5} />
                <div>
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <main id="shop" className="container mx-auto px-5 sm:px-8 pt-14 pb-20 scroll-mt-28">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-400">The collection</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                {currentCategoryName || 'Shop all'}
              </h2>
            </div>
          </div>
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center space-x-3 flex-wrap gap-2">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-colors lg:hidden ${
                  isFilterOpen ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-gray-200 hover:border-ink'
                }`}
              >
                <FiSliders />
                <span className="text-sm">Filters</span>
                {Object.keys(filters).length > 0 && (
                  <span className="w-5 h-5 bg-brass text-white text-[10px] rounded-full flex items-center justify-center">
                    {Object.keys(filters).length}
                  </span>
                )}
              </button>

              <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-2.5 transition-all ${viewMode === 'grid' ? 'bg-ink text-white' : 'text-gray-400 hover:text-ink'}`}
                >
                  <FiGrid />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-2.5 transition-all ${viewMode === 'list' ? 'bg-ink text-white' : 'text-gray-400 hover:text-ink'}`}
                >
                  <FiList />
                </button>
              </div>

              <span className="text-sm text-gray-500 ml-1 hidden sm:inline">
                {products.length} results
              </span>
            </div>

            {/* Active Filters */}
            {Object.keys(filters).length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {Object.entries(filters).map(([key, value]) => {
                  if (!value) return null;
                  const label = key.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
                  return (
                    <span key={key} className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-canvas text-ink text-sm rounded-full border border-gray-200">
                      <span>{label}: <span className="font-medium">{String(value)}</span></span>
                      <button
                        onClick={() => {
                          const newFilters = { ...filters };
                          delete newFilters[key];
                          setFilters(newFilters);
                          applyFilters(newFilters);
                        }}
                        className="hover:text-blue-900 p-0.5"
                      >
                        <FiX className="text-xs" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Main Content */}
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Filters Sidebar */}
            <div className={`lg:block ${isFilterOpen ? 'block animate-slideDown' : 'hidden'} lg:w-64 flex-shrink-0`}>
              <ProductFilters
                filterOptions={filterOptions}
                selectedCategory={selectedCategory}
                onApplyFilters={handleApplyFilters}
                onResetFilters={handleResetFilters}
                currentFilters={filters}
                categories={categories}
              />
            </div>

            {/* Products Grid */}
            <div className="flex-1">
              <ProductGrid
                products={products}
                loading={loading}
                hasMore={hasMore}
                onLoadMore={loadMore}
                variant={viewMode === 'grid' ? 'default' : 'compact'}
              />
            </div>
          </div>
        </main>

           <CartDrawer />

        {/* FAQ Section */}
        <FAQSection />

     
        <Footer />
      </div>
    </>
  );
}