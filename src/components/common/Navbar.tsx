// src/components/common/Navbar.tsx
"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { FiSearch, FiShoppingBag, FiHeart, FiUser, FiMenu, FiX, FiChevronRight } from 'react-icons/fi';
import CategoryScroll from './CategoryScroll';

interface NavbarProps {
  onCategorySelect?: (categoryId: string | null) => void;
}

const NAV_LINKS = [
  { href: '/', label: 'Shop' },
  { href: '/refurbished', label: 'Refurbished' },
  { href: '/trade-in', label: 'Sell Your Device' },
  { href: '/repairs', label: 'Repairs' },
  { href: '/track-order', label: 'Track Order' },
];

const MOBILE_LINKS = [
  { href: '/', label: 'Shop all' },
  { href: '/refurbished', label: 'Refurbished & used' },
  { href: '/trade-in', label: 'Sell your device' },
  { href: '/repairs', label: 'Repair prices' },
  { href: '/repairs/book', label: 'Book a repair' },
  { href: '/repairs/track', label: 'Track a repair' },
  { href: '/track-order', label: 'Track an order' },
  { href: '/repairs/warranty', label: 'Warranty & claims' },
  { href: '/wishlist', label: 'Wishlist' },
];

export const Navbar: React.FC<NavbarProps> = ({ onCategorySelect }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { getTotalItems, openCart } = useCart();
  const { wishlist } = useWishlist();
  const totalItems = getTotalItems();
  const wishlistCount = wishlist.length;
  const accountLabel = user ? user.name.trim().split(/\s+/)[0] : 'Sign in';

  const router = useRouter();
  const pathname = usePathname();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  const handleSearch = (e: React.FormEvent): void => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
    setSearchQuery('');
  };

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname?.startsWith(href));

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-ink text-white">
        <div className="container mx-auto px-4 h-9 flex items-center justify-center gap-6 text-[11px] sm:text-xs tracking-wide">
          <span>Free standard UK delivery on orders over £50</span>
          <span className="hidden md:inline text-white/30">|</span>
          <Link href="/trade-in" className="hidden md:inline hover:underline underline-offset-4">
            Sell your old device for cash or shop credit
          </Link>
          <span className="hidden lg:inline text-white/30">|</span>
          <Link href="/repairs/track" className="hidden lg:inline hover:underline underline-offset-4">
            Track your repair online
          </Link>
        </div>
      </div>

      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-black/[0.06]">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 md:h-[72px] gap-6">
            {/* Mobile menu */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden -ml-2 p-2 text-ink"
              aria-label="Open menu"
            >
              <FiMenu className="text-[22px]" />
            </button>

            {/* Wordmark */}
            <Link href="/" className="flex items-baseline gap-1 shrink-0" aria-label="FixToday home">
              <span className="text-[19px] md:text-[21px] font-bold tracking-[0.14em] text-ink">FIX<span className="text-blue-600">TODAY</span></span>
              <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-brass" />
            </Link>

            {/* Primary links */}
            <div className="hidden lg:flex items-center gap-7 ml-6">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative text-[13.5px] font-medium transition-colors py-2 ${
                    isActive(link.href) ? 'text-blue-700' : 'text-zinc-600 hover:text-blue-700'
                  }`}
                >
                  {link.label}
                  {isActive(link.href) && <span className="absolute left-0 right-0 -bottom-[22px] h-[2px] bg-blue-600" />}
                </Link>
              ))}
            </div>

            {/* Search (desktop) */}
            <form onSubmit={handleSearch} className="hidden md:block flex-1 max-w-md ml-auto">
              <label className="relative block">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  placeholder="Search phones, laptops, accessories"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-10 pl-11 pr-4 rounded-full bg-zinc-100/80 text-sm text-ink placeholder:text-zinc-400 border border-transparent focus:bg-white focus:border-zinc-300 focus:outline-none transition"
                />
              </label>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1 ml-auto md:ml-0">
              <button
                onClick={() => setIsSearchOpen((v) => !v)}
                className="md:hidden p-2.5 text-ink"
                aria-label="Search"
              >
                <FiSearch className="text-[20px]" />
              </button>

              <Link href="/account" className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full text-ink hover:bg-zinc-100 transition">
                <FiUser className="text-[19px]" />
                <span className="hidden xl:inline text-[13px] font-medium">{accountLabel}</span>
              </Link>

              <Link href="/wishlist" className="relative p-2.5 rounded-full text-ink hover:bg-zinc-100 transition" aria-label="Wishlist">
                <FiHeart className="text-[19px]" />
                {wishlistCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-semibold flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button onClick={openCart} className="relative p-2.5 rounded-full text-ink hover:bg-zinc-100 transition" aria-label="Basket">
                <FiShoppingBag className="text-[19px]" />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-brass text-white text-[10px] font-semibold flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search (mobile) */}
          {isSearchOpen && (
            <form onSubmit={handleSearch} className="md:hidden pb-3 animate-slideDown">
              <label className="relative block">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder="Search products"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 pl-11 pr-4 rounded-full bg-zinc-100 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-zinc-300"
                />
              </label>
            </form>
          )}
        </div>

        <CategoryScroll onCategorySelect={onCategorySelect} />
      </nav>

      {/* Mobile drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 animate-fadeIn lg:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-[86%] max-w-sm bg-white z-50 lg:hidden flex flex-col transition-transform duration-300 ease-out ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="flex items-center justify-between h-16 px-5 border-b border-zinc-100">
          <span className="text-lg font-semibold tracking-[0.18em]">FIXTODAY</span>
          <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -mr-2" aria-label="Close menu">
            <FiX className="text-[22px]" />
          </button>
        </div>

        <form onSubmit={handleSearch} className="px-5 pt-5">
          <label className="relative block">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              placeholder="Search products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-11 pr-4 rounded-full bg-zinc-100 text-sm focus:outline-none"
            />
          </label>
        </form>

        <nav className="flex-1 overflow-y-auto px-2 py-4">
          {MOBILE_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-3.5 text-[15px] font-medium text-ink rounded-lg hover:bg-zinc-50"
            >
              <span>
                {link.label}
                {link.href === '/wishlist' && wishlistCount > 0 ? ` (${wishlistCount})` : ''}
              </span>
              <FiChevronRight className="text-zinc-400" />
            </Link>
          ))}
        </nav>

        <div className="p-5 border-t border-zinc-100 space-y-3">
          <Link
            href="/account"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center justify-center gap-2 h-11 rounded-full border border-zinc-300 text-sm font-medium"
          >
            <FiUser /> {user ? 'My account' : 'Sign in'}
          </Link>
          <button
            onClick={() => { openCart(); setIsMobileMenuOpen(false); }}
            className="flex items-center justify-center gap-2 w-full h-11 rounded-full bg-blue-600 text-white text-sm font-medium"
          >
            <FiShoppingBag /> Basket ({totalItems})
          </button>
        </div>
      </aside>
    </>
  );
};

export default Navbar;
