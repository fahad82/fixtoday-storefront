// src/components/products/ProductCard.tsx
"use client";

import React, { useState, memo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { Product } from '../../types';
import { ConditionBadge } from './ConditionBadge';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import toast from 'react-hot-toast';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop';

interface ProductCardProps {
  product: Product;
  variant?: 'default' | 'compact' | 'featured' | 'grid';
  priority?: boolean;
}

export const ProductCard = memo(({ 
  product, 
  variant = 'default',
  priority = false 
}: ProductCardProps) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isAddingToCart, setIsAddingToCart] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);

  const isWishlisted = isInWishlist(product.id);
  const hasSale = product.sale_price !== null && Number(product.sale_price) < Number(product.base_price);
  const discount = hasSale ? Math.round((1 - (Number(product.sale_price) || 0) / Number(product.base_price)) * 100) : 0;
  const inStock = Number(product.stock_quantity) > 0;
  const isOutOfStock = product.status === 'out_of_stock' || !inStock;
  const isLowStock = inStock && Number(product.stock_quantity) <= 5;


  const imageUrl = product.main_image && !imageError ? product.main_image : FALLBACK_IMAGE;

  const router = useRouter();

  const handleAddToCart = async (e: React.MouseEvent): Promise<void> => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || isAddingToCart) return;
    // Products with options (colour, storage...) need a choice on the product page.
    if (product.has_variants) {
      router.push(`/product/${product.slug}`);
      return;
    }

    setIsAddingToCart(true);
    try {
      await addToCart(product);
      toast.success(`${product.name} added to your basket`, { duration: 3000 });
    } catch (error) {
      toast.error('Failed to add to cart. Please try again.');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent): void => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
    if (!isWishlisted) {
      toast.success('Saved to your wishlist', { duration: 2000 });
    } else {
      toast.success('Removed from your wishlist', { duration: 2000 });
    }
  };

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
  }).format(price);
};

  // Compact variant
  if (variant === 'compact') {
    return (
      <Link href={`/product/${product.slug}`} className="block group">
        <div className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-xl transition-all">
          <div className="relative w-16 h-16 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="64px"
              onError={() => setImageError(true)}
              unoptimized={imageUrl.startsWith('data:')}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-sm font-semibold text-ink">
                {formatPrice(Number(product.sale_price) || Number(product.base_price) || 0)}
              </span>
              {hasSale && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(Number(product.base_price) || 0)}
                </span>
              )}
            </div>
          </div>
          {/* Wishlist button for compact view */}
          <button
            onClick={handleToggleWishlist}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            {isWishlisted ? (
              <FaHeart className="text-ink text-lg" />
            ) : (
              <FaRegHeart className="text-gray-400 hover:text-ink text-lg" />
            )}
          </button>
        </div>
      </Link>
    );
  }

  // Featured variant
  if (variant === 'featured') {
    return (
      <div className="group bg-white rounded-xl overflow-hidden border border-gray-100 relative">
        <Link href={`/product/${product.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-gray-50">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 50vw"
            onError={() => setImageError(true)}
            unoptimized={imageUrl.startsWith('data:')}
            priority={priority}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h3 className="text-white font-bold text-lg line-clamp-2">{product.name}</h3>
            <div className="flex items-center space-x-3 mt-2">
              <span className="text-white text-xl font-bold">
                {formatPrice(Number(product.sale_price) || Number(product.base_price) || 0)}
              </span>
              {hasSale && (
                <span className="text-white/60 line-through text-sm">
                  {formatPrice(Number(product.base_price) || 0)}
                </span>
              )}
            </div>
          </div>
        </Link>
        {/* Wishlist button for featured view */}
        <button
          onClick={handleToggleWishlist}
          className="absolute top-4 right-4 z-10 p-2.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isWishlisted ? (
            <FaHeart className="text-ink text-lg" />
          ) : (
            <FaRegHeart className="text-gray-600 hover:text-ink text-lg" />
          )}
        </button>
      </div>
    );
  }

  // Default/Grid variant
  return (
    <div className="group relative flex flex-col bg-white">
      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-square overflow-hidden rounded-xl bg-canvas"
      >
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          className="object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          onError={() => setImageError(true)}
          unoptimized={imageUrl.startsWith('data:')}
          priority={priority}
        />

        {/* Labels */}
        <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5">
          <ConditionBadge product={product} />
          {hasSale && discount > 0 && (
            <span className="px-2 py-1 bg-orange-500 text-white text-[10px] font-semibold uppercase tracking-[0.12em] rounded">
              Save {discount}%
            </span>
          )}
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 z-10 bg-white/60 flex items-center justify-center">
            <span className="px-3 py-1.5 bg-white text-ink text-[11px] font-semibold uppercase tracking-[0.14em] rounded border border-gray-200">
              Sold out
            </span>
          </div>
        )}

        {/* Quick add (desktop hover) */}
        {!isOutOfStock && (
          <div className="absolute inset-x-3 bottom-3 z-10 hidden md:block translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <button
              onClick={handleAddToCart}
              disabled={isAddingToCart}
              className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-blue-700 transition-colors disabled:opacity-70"
            >
              {isAddingToCart ? 'Adding…' : product.has_variants ? 'Choose options' : 'Add to basket'}
            </button>
          </div>
        )}
      </Link>

      {/* Wishlist */}
      <button
        onClick={handleToggleWishlist}
        className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-gray-500 hover:text-ink border border-gray-100 transition-colors"
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        {isWishlisted ? <FaHeart className="text-sm text-ink" /> : <FaRegHeart className="text-sm" />}
      </button>

      {/* Details */}
      <div className="pt-4 flex flex-col flex-1">
        {product.brand_name && (
          <p className="text-[11px] text-gray-500 font-medium uppercase tracking-[0.14em]">
            {product.brand_name}
          </p>
        )}
        <Link href={`/product/${product.slug}`} className="mt-1">
          <h3 className="text-[15px] font-medium text-ink leading-snug line-clamp-2 group-hover:underline underline-offset-4 decoration-gray-300">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-semibold text-ink">
            {formatPrice(Number(product.sale_price) || Number(product.base_price) || 0)}
          </span>
          {hasSale && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(Number(product.base_price) || 0)}
            </span>
          )}
        </div>

        {isLowStock && !isOutOfStock && (
          <p className="mt-1 text-xs text-brass font-medium">Only {Number(product.stock_quantity)} left</p>
        )}

        {/* Mobile add */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAddingToCart}
          className={`md:hidden mt-3 w-full py-2.5 rounded-lg text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'border border-blue-600 text-blue-700 active:bg-blue-600 active:text-white'
          }`}
        >
          {isOutOfStock ? 'Sold out' : isAddingToCart ? 'Adding…' : product.has_variants ? 'Choose options' : 'Add to basket'}
        </button>
      </div>
    </div>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;