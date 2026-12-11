// src/components/products/ProductFilters.tsx
// Category, brand, price and condition filters. Only filters the product API
// actually applies are offered, so every choice changes the results.
"use client";

import React, { useState } from 'react';
import { FiChevronDown, FiX } from 'react-icons/fi';
import { FilterOptions, Category, Brand } from '../../types';

interface ProductFiltersProps {
  filterOptions: FilterOptions;
  selectedCategory: string | null;
  onApplyFilters: (filters: Record<string, string | number | undefined>) => void;
  onResetFilters: () => void;
  currentFilters: Record<string, string | number | undefined>;
  categories: Category[];
  onCategorySelect?: (categoryId: string | null) => void;
  isMobile?: boolean;
  onClose?: () => void;
}

const PRICE_BANDS: { label: string; min?: number; max?: number }[] = [
  { label: 'Under £100', max: 100 },
  { label: '£100 to £300', min: 100, max: 300 },
  { label: '£300 to £600', min: 300, max: 600 },
  { label: 'Over £600', min: 600 },
];

const CONDITIONS = [
  { value: 'new', label: 'New', tint: 'bg-blue-50 text-blue-700 ring-blue-200' },
  { value: 'refurbished', label: 'Refurbished', tint: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  { value: 'used', label: 'Used', tint: 'bg-amber-50 text-amber-700 ring-amber-200' },
];

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-t border-gray-100 py-4 first:border-t-0 first:pt-0">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full text-left" aria-expanded={open}>
        <span className="text-sm font-semibold text-ink">{title}</span>
        <FiChevronDown className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pt-3">{children}</div>}
    </div>
  );
}

const pill = (on: boolean) =>
  `px-3 py-1.5 rounded-full text-xs font-medium ring-1 transition-colors ${on ? 'bg-blue-600 text-white ring-blue-600' : 'bg-white text-gray-700 ring-gray-200 hover:ring-blue-400'}`;

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  filterOptions,
  selectedCategory,
  onApplyFilters,
  onResetFilters,
  currentFilters,
  categories,
  onCategorySelect,
  isMobile = false,
  onClose,
}) => {
  // The parent remounts this panel (via key) when its filters change, so state starts in sync.
  const [brand, setBrand] = useState<string | undefined>(currentFilters.brand_id as string | undefined);
  const [min, setMin] = useState<string>(currentFilters.min_price != null ? String(currentFilters.min_price) : '');
  const [max, setMax] = useState<string>(currentFilters.max_price != null ? String(currentFilters.max_price) : '');
  const [conditions, setConditions] = useState<string[]>(currentFilters.condition ? String(currentFilters.condition).split(',') : []);

  const apply = (next?: Partial<{ brand: string | undefined; min: string; max: string; conditions: string[] }>) => {
    const b = next && 'brand' in next ? next.brand : brand;
    const lo = next?.min ?? min;
    const hi = next?.max ?? max;
    const c = next?.conditions ?? conditions;
    onApplyFilters({
      brand_id: b || undefined,
      min_price: lo !== '' ? Number(lo) : undefined,
      max_price: hi !== '' ? Number(hi) : undefined,
      condition: c.length ? c.join(',') : undefined,
    });
    if (isMobile && onClose) onClose();
  };

  const pickCategory = (id: string | null) => {
    if (onCategorySelect) onCategorySelect(id);
    else onApplyFilters({ category_id: id || undefined });
  };

  const activeCount = [brand, min || max ? 'price' : '', conditions.length ? 'c' : '', selectedCategory].filter(Boolean).length;
  const topCategories = categories.filter((c) => !c.parent_id).slice(0, 12);

  return (
    <div className={`bg-white rounded-2xl ring-1 ring-gray-100 p-5 ${isMobile ? 'w-full' : 'lg:sticky lg:top-28'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-ink">
          Filters {activeCount > 0 && <span className="ml-1 px-2 py-0.5 rounded-full bg-orange-500 text-white text-[11px]">{activeCount}</span>}
        </h3>
        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <button onClick={onResetFilters} className="text-xs font-semibold text-blue-700 hover:underline">Clear all</button>
          )}
          {isMobile && onClose && (
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100" aria-label="Close filters"><FiX /></button>
          )}
        </div>
      </div>

      {topCategories.length > 0 && (
        <Section title="Category">
          <div className="flex flex-wrap gap-2">
            <button className={pill(!selectedCategory)} onClick={() => pickCategory(null)}>All</button>
            {topCategories.map((c) => (
              <button key={c.id} className={pill(selectedCategory === c.id)} onClick={() => pickCategory(c.id)}>{c.name}</button>
            ))}
          </div>
        </Section>
      )}

      <Section title="Condition">
        <div className="flex flex-wrap gap-2">
          {CONDITIONS.map((c) => {
            const on = conditions.includes(c.value);
            return (
              <button
                key={c.value}
                onClick={() => {
                  const next = on ? conditions.filter((x) => x !== c.value) : [...conditions, c.value];
                  setConditions(next);
                  apply({ conditions: next });
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ring-1 ${on ? c.tint.replace('-50', '-100') + ' ring-2' : 'bg-white text-gray-700 ring-gray-200 hover:ring-gray-300'}`}
                aria-pressed={on}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </Section>

      {filterOptions.brands && filterOptions.brands.length > 0 && (
        <Section title="Brand">
          <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
            {filterOptions.brands.map((b: Brand) => {
              const on = brand === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    const next = on ? undefined : b.id;
                    setBrand(next);
                    apply({ brand: next });
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-left ${on ? 'bg-blue-50 text-blue-800 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                  aria-pressed={on}
                >
                  <span className={`w-4 h-4 rounded-full ring-1 flex items-center justify-center ${on ? 'ring-blue-600' : 'ring-gray-300'}`}>
                    {on && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                  </span>
                  {b.logo && <img src={b.logo} alt="" className="w-5 h-5 object-contain" />}
                  {b.name}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      <Section title="Price">
        <div className="flex flex-wrap gap-2 mb-3">
          {PRICE_BANDS.map((band) => {
            const on = min === (band.min != null ? String(band.min) : '') && max === (band.max != null ? String(band.max) : '');
            return (
              <button
                key={band.label}
                className={pill(on)}
                onClick={() => {
                  const lo = on ? '' : band.min != null ? String(band.min) : '';
                  const hi = on ? '' : band.max != null ? String(band.max) : '';
                  setMin(lo);
                  setMax(hi);
                  apply({ min: lo, max: hi });
                }}
              >
                {band.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <label className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">£</span>
            <input type="number" min={0} inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min"
              className="w-full pl-7 pr-2 py-2 rounded-lg ring-1 ring-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
          <span className="text-gray-400 text-sm">to</span>
          <label className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">£</span>
            <input type="number" min={0} inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max"
              className="w-full pl-7 pr-2 py-2 rounded-lg ring-1 ring-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </label>
          <button onClick={() => apply()} className="px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700">Go</button>
        </div>
      </Section>
    </div>
  );
};

export default ProductFilters;
