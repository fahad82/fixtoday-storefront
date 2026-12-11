"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiCheck, FiCheckCircle, FiShield, FiX } from 'react-icons/fi';
import {
  RepairPolicy, WarrantyClaimResult, formatWarranty, repairErrorMessage, repairService,
} from '../../../services/repairService';

const input = 'w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800';

export default function WarrantyClaim() {
  const [policy, setPolicy] = useState<RepairPolicy | null>(null);
  const [form, setForm] = useState({ repair_number: '', tracking_code: '', issue: '', delivery_method: 'drop_off' as 'drop_off' | 'post' });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [claim, setClaim] = useState<WarrantyClaimResult | null>(null);

  useEffect(() => {
    repairService.policy().then(setPolicy).catch(() => setPolicy(null));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.repair_number.trim().length < 6 || form.tracking_code.replace(/\W/g, '').length < 8) {
      setError('Enter the repair ID and tracking code from your repair slip or email.');
      return;
    }
    if (form.issue.trim().length < 10) {
      setError('Tell us a little more about the problem (at least 10 characters).');
      return;
    }
    setSending(true);
    try {
      setClaim(await repairService.warrantyClaim({ ...form, repair_number: form.repair_number.trim(), tracking_code: form.tracking_code.trim(), issue: form.issue.trim() }));
    } catch (err) {
      setError(repairErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const days = policy?.default_warranty_days;

  return (
    <main className="bg-white">
      <section className="bg-emerald-600 text-white relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-emerald-500/60" />
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-14">
          <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider"><FiShield /> Repair warranty</p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">Covered after every repair</h1>
          <p className="mt-4 text-lg text-emerald-50 max-w-2xl">
            {days ? `Our repairs come with a ${formatWarranty(days)} warranty as standard. Some repairs carry longer cover, shown with the price.` : 'Every repair comes with a warranty, shown with the price before you book.'}
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid lg:grid-cols-2 gap-10">
        {/* Policy */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-ink">What is covered</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-emerald-50 ring-1 ring-emerald-100 p-5">
              <p className="font-semibold text-emerald-800">Covered</p>
              <ul className="mt-3 space-y-2 text-sm text-gray-700">
                {['The part we fitted failing', 'The fault we repaired coming back', 'Our workmanship'].map((t) => (
                  <li key={t} className="flex gap-2"><FiCheck className="text-emerald-600 mt-0.5 shrink-0" />{t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-rose-50 ring-1 ring-rose-100 p-5">
              <p className="font-semibold text-rose-800">Not covered</p>
              <ul className="mt-3 space-y-2 text-sm text-gray-700">
                {['New drops, cracks or accidental damage', 'Liquid damage after the repair', 'Other faults we did not repair'].map((t) => (
                  <li key={t} className="flex gap-2"><FiX className="text-rose-600 mt-0.5 shrink-0" />{t}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-2xl ring-1 ring-gray-100 p-5 text-sm text-gray-700 space-y-2">
            <p><span className="font-semibold text-ink">When it starts:</span> on the day you collect your device.</p>
            <p><span className="font-semibold text-ink">How long:</span> {days ? `${formatWarranty(days)} unless a different period is shown with your repair.` : 'shown with your repair price.'}</p>
            <p><span className="font-semibold text-ink">What happens:</span> we check the device for free. If the fault is covered, we fix it at no cost.</p>
            {policy?.terms && <p className="pt-2 border-t border-gray-100 text-gray-500">{policy.terms}</p>}
          </div>
        </div>

        {/* Claim */}
        <div className="rounded-2xl ring-1 ring-gray-100 shadow-sm p-6 sm:p-8 h-fit">
          {claim ? (
            <div className="text-center py-6">
              <FiCheckCircle className="mx-auto text-5xl text-emerald-600" />
              <h2 className="mt-4 text-2xl font-bold text-ink">Claim received</h2>
              <p className="mt-2 text-gray-600">
                Your warranty claim is booked as repair <span className="font-semibold text-ink">{claim.repair_number}</span>.
              </p>
              <p className="mt-1 text-gray-600">Tracking code: <span className="font-mono font-semibold text-ink">{claim.tracking_code}</span></p>
              <p className="mt-4 text-sm text-gray-500">
                {claim.delivery_method === 'post' ? 'Post your device to us with this repair ID inside.' : 'Bring your device to the shop and show this repair ID.'}
              </p>
              <Link href="/repairs/track" className="inline-block mt-6 px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700">Track this claim</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4" noValidate>
              <h2 className="text-2xl font-bold text-ink">Make a warranty claim</h2>
              <p className="text-sm text-gray-600">Use the repair ID and tracking code from your repair slip or confirmation email.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1.5">Repair ID</span>
                  <input className={input} value={form.repair_number} onChange={(e) => setForm({ ...form, repair_number: e.target.value })} placeholder="FT-R-..." />
                </label>
                <label className="block">
                  <span className="block text-sm font-semibold text-gray-700 mb-1.5">Tracking code</span>
                  <input className={input} value={form.tracking_code} onChange={(e) => setForm({ ...form, tracking_code: e.target.value })} placeholder="ABCD-2345" />
                </label>
              </div>
              <label className="block">
                <span className="block text-sm font-semibold text-gray-700 mb-1.5">What is wrong?</span>
                <textarea className={input} rows={4} value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} placeholder="e.g. The new screen has stopped responding at the bottom" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                {([['drop_off', 'Drop it off'], ['post', 'Post it']] as const).map(([value, label]) => (
                  <button
                    type="button"
                    key={value}
                    onClick={() => setForm({ ...form, delivery_method: value })}
                    aria-pressed={form.delivery_method === value}
                    className={`p-3 rounded-xl text-sm font-semibold ${form.delivery_method === value ? 'ring-2 ring-blue-600 bg-blue-50 text-blue-800' : 'ring-1 ring-gray-200 text-gray-700'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {error && <p className="p-3 rounded-xl bg-rose-50 text-rose-700 text-sm">{error}</p>}
              <button disabled={sending} className="w-full py-3.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60">
                {sending ? 'Sending…' : 'Send warranty claim'}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
