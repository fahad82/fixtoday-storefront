"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaStar, FaRegStar, FaGoogle, FaQuoteLeft } from 'react-icons/fa';
import { FiCheckCircle, FiEdit3, FiMessageCircle } from 'react-icons/fi';
import { GoogleRating, Review, ReviewList, ReviewQuery, reviewService } from '../../services/reviewService';
import { repairErrorMessage } from '../../services/repairService';

const input = 'w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800';

export function Stars({ rating, size = 'text-sm' }: { rating: number; size?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-amber-400 ${size}`} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (n <= Math.round(rating) ? <FaStar key={n} /> : <FaRegStar key={n} className="text-amber-300" />))}
    </span>
  );
}

export function GoogleBadge({ google, dark = false }: { google: GoogleRating; dark?: boolean }) {
  const body = (
    <span className={`inline-flex items-center gap-3 rounded-2xl px-4 py-3 ${dark ? 'bg-white/10 text-white' : 'bg-white border border-gray-200 text-gray-800 shadow-sm'}`}>
      <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm"><FaGoogle className="text-[#4285F4] text-lg" /></span>
      <span>
        {google.rating != null && (
          <span className="flex items-center gap-2"><strong className="text-lg">{google.rating.toFixed(1)}</strong><Stars rating={google.rating} /></span>
        )}
        <span className={`block text-xs ${dark ? 'text-white/80' : 'text-gray-500'}`}>
          {google.count ? `${google.count.toLocaleString('en-GB')} Google reviews` : 'Read our Google reviews'}
        </span>
      </span>
    </span>
  );
  return google.url
    ? <a href={google.url} target="_blank" rel="noopener noreferrer" className="hover:opacity-90 transition-opacity">{body}</a>
    : body;
}

const COLOURS = ['bg-blue-600', 'bg-emerald-600', 'bg-orange-500', 'bg-violet-600', 'bg-pink-600', 'bg-teal-600'];

export function ReviewCard({ review, showSubject = false }: { review: Review; showSubject?: boolean }) {
  const colour = COLOURS[review.author_name.charCodeAt(0) % COLOURS.length];
  const subject = review.kind === 'repair'
    ? [review.repair_label, review.device_label].filter(Boolean).join(' · ')
    : review.product_name;
  return (
    <article className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col h-full">
      <div className="flex items-center gap-3">
        <span className={`w-10 h-10 rounded-full ${colour} text-white font-semibold flex items-center justify-center`}>{review.author_name[0]}</span>
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 text-sm">{review.author_name}</p>
          <p className="text-xs text-emerald-700 flex items-center gap-1"><FiCheckCircle /> {review.kind === 'repair' ? 'Verified repair' : 'Verified purchase'}</p>
        </div>
        <span className="ml-auto text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
      </div>
      <div className="mt-3"><Stars rating={review.rating} /></div>
      {review.title && <h4 className="mt-2 font-semibold text-gray-900">{review.title}</h4>}
      <p className="mt-1 text-sm text-gray-600 leading-relaxed whitespace-pre-line">{review.body}</p>
      {showSubject && subject && (
        review.product_slug
          ? <Link href={`/product/${review.product_slug}`} className="mt-3 text-xs font-medium text-blue-600 hover:underline">{subject}</Link>
          : <p className="mt-3 text-xs font-medium text-violet-700">{subject}</p>
      )}
      {review.reply && (
        <div className="mt-4 rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm">
          <p className="font-semibold text-blue-800 text-xs flex items-center gap-1"><FiMessageCircle /> Reply from FixToday</p>
          <p className="mt-1 text-blue-900/80 whitespace-pre-line">{review.reply}</p>
        </div>
      )}
    </article>
  );
}

function SummaryBars({ list }: { list: ReviewList }) {
  const { summary } = list;
  return (
    <div className="flex items-center gap-6">
      <div className="text-center">
        <p className="text-5xl font-bold text-gray-900">{summary.average?.toFixed(1)}</p>
        <Stars rating={summary.average || 0} />
        <p className="text-xs text-gray-500 mt-1">{summary.count} review{summary.count === 1 ? '' : 's'}</p>
      </div>
      <div className="flex-1 space-y-1.5 min-w-[160px]">
        {(['5', '4', '3', '2', '1'] as const).map((s) => {
          const n = summary.stars[s] || 0;
          const pct = summary.count ? Math.round((n / summary.count) * 100) : 0;
          return (
            <div key={s} className="flex items-center gap-2 text-xs text-gray-600">
              <span className="w-3">{s}</span><FaStar className="text-amber-400" />
              <span className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden"><span className="block h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} /></span>
              <span className="w-6 text-right">{n}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)} className="text-3xl text-amber-400 hover:scale-110 transition-transform">
          {n <= value ? <FaStar /> : <FaRegStar className="text-amber-300" />}
        </button>
      ))}
    </div>
  );
}

// The form for a product review (checked against the order) or a repair review (checked against the repair).
export function WriteReview({ kind, productId, onDone }: { kind: 'product' | 'repair'; productId?: string; onDone?: () => void }) {
  const [form, setForm] = useState({ ref: '', secret: '', author_name: '', rating: 0, title: '', body: '' });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [thanks, setThanks] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.rating) return setError('Pick a star rating.');
    if (!form.ref.trim() || !form.secret.trim()) {
      return setError(kind === 'product' ? 'Enter your order number and the email you used.' : 'Enter the repair ID and tracking code from your repair slip or email.');
    }
    if (!form.author_name.trim()) return setError('Tell us your name.');
    if (form.body.trim().length < 10) return setError('Write a little more (at least 10 characters).');
    setSending(true);
    try {
      const text = { author_name: form.author_name.trim(), rating: form.rating, title: form.title.trim() || undefined, body: form.body.trim() };
      setThanks(kind === 'product'
        ? await reviewService.writeProductReview({ ...text, product_id: productId!, order_number: form.ref.trim(), email: form.secret.trim() })
        : await reviewService.writeRepairReview({ ...text, repair_number: form.ref.trim(), tracking_code: form.secret.trim() }));
      onDone?.();
    } catch (err) {
      setError(repairErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (thanks) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-900 flex gap-3">
        <FiCheckCircle className="text-2xl shrink-0" /><p>{thanks}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-gray-50 border border-gray-200 p-5 sm:p-6 space-y-4">
      <div>
        <p className="text-sm font-medium text-gray-700 mb-1">Your rating</p>
        <StarPicker value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <input className={input} placeholder={kind === 'product' ? 'Order number' : 'Repair ID (e.g. R-24-00123)'} value={form.ref} onChange={set('ref')} />
        <input className={input} placeholder={kind === 'product' ? 'Email used for the order' : 'Tracking code'} value={form.secret} onChange={set('secret')}
          type={kind === 'product' ? 'email' : 'text'} />
      </div>
      <input className={input} placeholder="Your name (we show first name and initial)" value={form.author_name} onChange={set('author_name')} maxLength={80} />
      <input className={input} placeholder="Headline (optional)" value={form.title} onChange={set('title')} maxLength={120} />
      <textarea className={`${input} min-h-[110px]`} placeholder="What went well? What could be better?" value={form.body} onChange={set('body')} maxLength={3000} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={sending} className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-60">
          {sending ? 'Sending…' : 'Send review'}
        </button>
        <p className="text-xs text-gray-500">Only real customers can review. Our team checks each review before it appears.</p>
      </div>
    </form>
  );
}

interface SectionProps {
  query: ReviewQuery;
  heading: string;
  subheading?: string;
  /** Show a "write a review" button with this form. */
  write?: { kind: 'product'; productId: string } | { kind: 'repair' };
  /** Show which product or repair each review is about. */
  showSubject?: boolean;
  /** Hide the whole section when there is nothing to show. */
  hideWhenEmpty?: boolean;
  className?: string;
}

export function ReviewsSection({ query, heading, subheading, write, showSubject, hideWhenEmpty, className = '' }: SectionProps) {
  const [list, setList] = useState<ReviewList | null>(null);
  const [more, setMore] = useState<Review[]>([]);
  const [writing, setWriting] = useState(false);
  const key = JSON.stringify(query);

  useEffect(() => {
    let live = true;
    reviewService.list(JSON.parse(key)).then((l) => { if (live) setList(l); }).catch(() => { if (live) setList(null); });
    return () => { live = false; };
  }, [key]);

  const reviews = list ? [...list.reviews, ...more] : [];
  const total = list?.summary.count || 0;
  if (hideWhenEmpty && (!list || (total === 0 && !list.google))) return null;

  const loadMore = async () => {
    const next = await reviewService.list({ ...query, offset: reviews.length }).catch(() => null);
    if (next) setMore([...more, ...next.reviews]);
  };

  return (
    <section className={className}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900">{heading}</h2>
          {subheading && <p className="text-gray-600 mt-1">{subheading}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {list?.google && <GoogleBadge google={list.google} />}
          {write && (
            <button type="button" onClick={() => setWriting(!writing)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold">
              <FiEdit3 /> {writing ? 'Close' : 'Write a review'}
            </button>
          )}
        </div>
      </div>

      {writing && write && (
        <div className="mt-5"><WriteReview kind={write.kind} productId={write.kind === 'product' ? write.productId : undefined} /></div>
      )}

      {list && total > 0 ? (
        <div className="mt-6 grid lg:grid-cols-[280px_minmax(0,1fr)] gap-6 items-start">
          <div className="bg-white rounded-2xl border border-gray-200 p-5"><SummaryBars list={list} /></div>
          <div>
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map((r) => <ReviewCard key={r.id} review={r} showSubject={showSubject} />)}
            </div>
            {reviews.length < total && (
              <button type="button" onClick={loadMore} className="mt-4 text-sm font-semibold text-blue-600 hover:underline">Show more reviews</button>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white p-6 flex items-center gap-4 text-gray-600">
          <FaQuoteLeft className="text-3xl text-blue-200 shrink-0" />
          <p>{list ? 'No reviews yet. ' : ''}{write?.kind === 'product' ? 'Bought this? Tell other customers what you think.' : 'Had a repair with us? Your review helps other customers decide.'}</p>
        </div>
      )}
    </section>
  );
}
