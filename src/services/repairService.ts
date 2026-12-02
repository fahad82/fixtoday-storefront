// services/repairService.ts: online repair booking and tracking (public API, no sign-in).
import axios from 'axios';
import { api } from './api';

export type RepairStatus =
  | 'booked' | 'received' | 'diagnosing' | 'awaiting_approval' | 'approved' | 'declined'
  | 'in_repair' | 'waiting_parts' | 'repaired' | 'unrepairable'
  | 'ready_for_collection' | 'released' | 'cancelled';

export interface BookingRequest {
  customer: { name: string; phone: string; email: string; address?: string };
  device_type: string;
  brand?: string;
  model?: string;
  colour?: string;
  serial_imei?: string;
  reported_fault: string;
  delivery_method: 'drop_off' | 'post';
  service_id?: string; // the repair picked from the price list
  website?: string; // honeypot, always empty for people
}

// ---- Repair price list ----

export type DeviceType = 'phone' | 'tablet' | 'laptop' | 'watch' | 'console' | 'other';

export interface CatalogBrand {
  device_type: DeviceType;
  brand: string;
  models: number;
}

export interface CatalogSummary {
  device_types: Record<DeviceType, string>;
  repair_types: Record<string, { label: string; summary: string }>;
  brands: CatalogBrand[];
}

export interface CatalogDevice {
  id: string;
  device_type: DeviceType;
  brand: string;
  model: string;
  slug: string;
  image_url: string | null;
  from_price_pence: number | null;
  services: number;
}

export interface CatalogService {
  id: string;
  repair_type: string;
  label: string;
  tier: string;
  summary: string;
  includes: string[];
  price_pence: number | null;
  warranty_days: number | null;
  duration_minutes: number | null;
  image_url: string | null;
}

export interface CatalogDeviceDetail extends Omit<CatalogDevice, 'from_price_pence' | 'services'> {
  services: CatalogService[];
}

export interface RepairPolicy {
  default_warranty_days: number;
  uncollected_days: number;
  terms: string;
  shop: { name: string; phone: string | null; email: string | null; address: string | null };
}

export interface WarrantyClaimResult extends BookingResult {
  is_warranty_claim: boolean;
}

export interface BookingResult {
  repair_number: string;
  tracking_code: string;
  status: RepairStatus;
  status_label: string;
  delivery_method: 'drop_off' | 'post';
}

export interface TrackedRepair {
  repair_number: string;
  status: RepairStatus;
  status_label: string;
  channel: 'walk_in' | 'online';
  device: { type: string; brand: string | null; model: string | null };
  reported_fault: string;
  quoted_cost_pence: number | null;
  estimated_cost_pence: number | null;
  amount_due_pence: number;
  paid_pence: number;
  balance_pence: number;
  can_respond_to_quote: boolean;
  expected_ready_at: string | null;
  received_at: string | null;
  ready_at: string | null;
  released_at: string | null;
  warranty_days: number | null;
  warranty_expires_at: string | null;
  timeline: { type: string; status: RepairStatus | null; status_label: string | null; note: string | null; at: string }[];
  shop: { name: string; phone: string | null; email: string | null; address: string | null };
}

export type Lookup = { repair_number: string; tracking_code?: string; phone_last4?: string };

// Turns an API failure into a sentence a customer can act on.
export function repairErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const message = (err.response?.data as { error?: string } | undefined)?.error;
    if (status === 429) return 'Too many attempts. Please wait a few minutes and try again.';
    if (status === 400) return 'Please check the details you entered and try again.';
    if (message && status && status < 500) return message;
    if (!err.response) return 'We could not reach our server. Check your connection and try again.';
  }
  return 'Something went wrong on our side. Please try again, or call us.';
}

export const repairService = {
  async book(body: BookingRequest): Promise<BookingResult> {
    const res = await api.post<{ success: boolean; repair: BookingResult }>('/api/public/repairs', body);
    return res.repair;
  },

  async track(lookup: Lookup): Promise<TrackedRepair> {
    const res = await api.post<{ success: boolean; repair: TrackedRepair }>('/api/public/repairs/track', lookup);
    return res.repair;
  },

  async catalog(): Promise<CatalogSummary> {
    const { success: _ok, ...rest } = await api.get<CatalogSummary & { success: boolean }>('/api/public/repair-catalog');
    return rest;
  },

  async devices(params: { device_type?: DeviceType; brand?: string; q?: string }): Promise<CatalogDevice[]> {
    const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
    return (await api.get<{ devices: CatalogDevice[] }>(`/api/public/repair-catalog/devices${query ? `?${query}` : ''}`)).devices;
  },

  async device(slug: string): Promise<CatalogDeviceDetail> {
    return (await api.get<{ device: CatalogDeviceDetail }>(`/api/public/repair-catalog/devices/${encodeURIComponent(slug)}`)).device;
  },

  async policy(): Promise<RepairPolicy> {
    return (await api.get<{ policy: RepairPolicy }>('/api/public/repair-policy')).policy;
  },

  async warrantyClaim(body: { repair_number: string; tracking_code: string; issue: string; delivery_method: 'drop_off' | 'post' }): Promise<WarrantyClaimResult> {
    return (await api.post<{ repair: WarrantyClaimResult }>('/api/public/repairs/warranty-claim', body)).repair;
  },

  async respondToQuote(decision: 'approve' | 'decline', body: { repair_number: string; tracking_code: string; message?: string }): Promise<TrackedRepair> {
    const res = await api.post<{ success: boolean; repair: TrackedRepair }>(`/api/public/repairs/${decision}`, body);
    return res.repair;
  },
};

export const formatMoney = (pence: number | null | undefined) =>
  pence === null || pence === undefined
    ? '—'
    : new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(pence / 100);

export const formatDate = (iso: string | null | undefined, withTime = false) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...(withTime && { hour: '2-digit', minute: '2-digit' }),
      })
    : '—';

/** "About 1 hour", "Same day", "2-3 days" from minutes. */
export const formatDuration = (minutes: number | null | undefined) => {
  if (!minutes) return 'We will confirm';
  if (minutes < 60) return `About ${minutes} minutes`;
  if (minutes <= 90) return 'About 1 hour';
  if (minutes < 8 * 60) return `About ${Math.round(minutes / 60)} hours`;
  if (minutes <= 24 * 60) return 'Next day';
  return `${Math.round(minutes / (24 * 60))} working days`;
};

/** "90 days", "6 months", "1 year". */
export const formatWarranty = (days: number | null | undefined) => {
  if (!days) return 'No warranty';
  if (days % 365 === 0) return days === 365 ? '1 year' : `${days / 365} years`;
  if (days >= 60 && days % 30 === 0) return `${days / 30} months`;
  return `${days} days`;
};
