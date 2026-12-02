// src/components/products/ProductGrid.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import { Product } from '../../types';
import ProductCard from './ProductCard';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  variant?: 'default' | 'compact' | 'featured' | 'grid';
  columns?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
  };
  showFilter?: boolean;
  totalItems?: number;
  currentPage?: number;
  itemsPerPage?: number;
}

// Tailwind only ships classes it can see in the source, so the column options are spelled out.
const DESKTOP_COLS: Record<number, string> = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
};

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  loading = false,
  hasMore = false,
  onLoadMore,
  variant = 'default',
  columns = { desktop: 4 },
}) => {
  const isList = variant === 'compact';
  const gridClass = `grid grid-cols-2 sm:grid-cols-3 ${DESKTOP_COLS[columns.desktop || 4] || 'lg:grid-cols-4'} gap-x-4 gap-y-10 md:gap-x-6`;

  if (loading && products.length === 0) {
    return (
      <div className={gridClass}>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-square rounded-xl bg-canvas" />
            <div className="mt-4 h-2.5 w-1/4 rounded bg-gray-100" />
            <div className="mt-2 h-3.5 w-3/4 rounded bg-gray-100" />
            <div className="mt-3 h-3.5 w-1/3 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-24 border border-gray-100 rounded-2xl">
        <h3 className="text-xl font-medium text-ink">No products found</h3>
        <p className="text-gray-500 mt-2 max-w-md mx-auto text-sm">
          Nothing matches these filters yet. Try clearing a filter or searching for something else.
        </p>
        <Link
          href="/"
          className="inline-block mt-6 px-7 py-3 bg-blue-600 text-white rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-blue-700 transition-colors"
        >
          View all products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className={isList ? 'divide-y divide-gray-100 border-y border-gray-100' : gridClass}>
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} variant={variant} priority={index < 4} />
        ))}
      </div>

      {hasMore && (
        <div className="text-center">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="px-10 py-3.5 border border-blue-600 text-blue-700 rounded-lg text-xs font-semibold uppercase tracking-[0.14em] hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductGrid;
