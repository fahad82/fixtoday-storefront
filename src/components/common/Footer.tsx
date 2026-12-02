// src/components/common/Footer.tsx
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiArrowUp, FiChevronDown, FiMail, FiMapPin } from 'react-icons/fi';
import { FaCcAmex, FaCcMastercard, FaCcVisa, FaApplePay, FaGooglePay, FaFacebookF, FaInstagram, FaTiktok } from 'react-icons/fa';

interface FooterLink {
  label: string;
  href: string;
}

// Only pages that exist on the site are linked here.
const SECTIONS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', href: '/' },
      { label: 'Refurbished & used', href: '/refurbished' },
      { label: 'Laptops', href: '/search?q=laptop' },
      { label: 'Phones', href: '/search?q=phone' },
      { label: 'Tablets', href: '/search?q=ipad' },
      { label: 'Wishlist', href: '/wishlist' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'Book a repair', href: '/repairs/book' },
      { label: 'Track a repair', href: '/repairs/track' },
      { label: 'Sell your device', href: '/trade-in' },
      { label: 'Track a trade-in', href: '/trade-in/track' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track an order', href: '/track-order' },
      { label: 'My account', href: '/account' },
      { label: 'FAQs', href: '/faqs' },
      { label: 'Contact us', href: '/contact' },
      { label: 'Privacy policy', href: '/privacy-policy' },
    ],
  },
];

const SOCIAL = [
  { icon: FaInstagram, href: 'https://instagram.com/fixtoday', label: 'Instagram' },
  { icon: FaFacebookF, href: 'https://facebook.com/fixtoday', label: 'Facebook' },
  { icon: FaTiktok, href: 'https://tiktok.com/@fixtoday', label: 'TikTok' },
];

const PAYMENTS = [
  { icon: FaCcVisa, label: 'Visa' },
  { icon: FaCcMastercard, label: 'Mastercard' },
  { icon: FaCcAmex, label: 'American Express' },
  { icon: FaApplePay, label: 'Apple Pay' },
  { icon: FaGooglePay, label: 'Google Pay' },
];

function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-white border border-gray-200 text-ink flex items-center justify-center shadow-sm hover:border-ink transition-colors"
      aria-label="Back to top"
    >
      <FiArrowUp />
    </button>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      <BackToTop />
      <footer className="bg-ink text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Brand */}
            <div className="lg:col-span-5 space-y-6">
              <Link href="/" className="inline-flex items-baseline gap-1 text-xl font-semibold tracking-[0.28em]">
                FIX<span className="text-blue-400">TODAY</span><span className="text-brass">.</span>
              </Link>
              <p className="text-sm text-white/60 leading-relaxed max-w-sm">
                New and refurbished laptops, phones and tablets, expert repairs and fair trade-in prices.
                Every refurbished device is tested by our technicians and comes with a warranty.
              </p>
              <div className="space-y-2 text-sm text-white/70">
                <a href="mailto:support@fixtoday.co.uk" className="flex items-center gap-3 hover:text-white transition-colors">
                  <FiMail className="text-white/40" /> support@fixtoday.co.uk
                </a>
                <p className="flex items-center gap-3">
                  <FiMapPin className="text-white/40" /> Birtley, County Durham
                </p>
              </div>
              <div className="flex gap-2">
                {SOCIAL.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:border-white/50 transition-colors"
                  >
                    <s.icon className="text-sm" />
                  </a>
                ))}
              </div>
            </div>

            {/* Links, desktop */}
            <div className="hidden md:grid lg:col-span-7 grid-cols-3 gap-8">
              {SECTIONS.map((section) => (
                <div key={section.title}>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40 mb-5">
                    {section.title}
                  </h3>
                  <ul className="space-y-3">
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <Link href={link.href} className="text-sm text-white/75 hover:text-white transition-colors">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Links, mobile */}
            <div className="md:hidden divide-y divide-white/10 border-y border-white/10">
              {SECTIONS.map((section) => {
                const isOpen = open === section.title;
                return (
                  <div key={section.title}>
                    <button
                      onClick={() => setOpen(isOpen ? null : section.title)}
                      className="w-full flex items-center justify-between py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70"
                      aria-expanded={isOpen}
                    >
                      {section.title}
                      <FiChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <ul className="pb-4 space-y-3">
                        {section.links.map((link) => (
                          <li key={link.label}>
                            <Link href={link.href} className="text-sm text-white/75 hover:text-white">
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/40">© {year} FixToday. All rights reserved.</p>
            <div className="flex items-center gap-3 text-white/50">
              {PAYMENTS.map((p) => (
                <p.icon key={p.label} className="text-2xl" title={p.label} aria-label={p.label} />
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
