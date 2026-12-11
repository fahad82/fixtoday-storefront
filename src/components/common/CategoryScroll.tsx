// src/components/common/CategoryScroll.tsx
"use client";

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { useCategories } from '../../hooks/useCategories';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { HiSquares2X2 } from 'react-icons/hi2';

interface CategoryScrollProps {
  onCategorySelect?: (categoryId: string | null) => void;
}

export const CategoryScroll: React.FC<CategoryScrollProps> = ({ onCategorySelect }) => {
  const { categories, loading, selectedCategory, selectCategory } = useCategories();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const handleCategoryClick = (categoryId: string | null): void => {
    selectCategory(categoryId);
    if (onCategorySelect) {
      onCategorySelect(categoryId);
    }
  };

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeftArrow(scrollLeft > 10);
      setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categories]);

  const scroll = (direction: 'left' | 'right'): void => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      const currentScroll = scrollRef.current.scrollLeft;
      const targetScroll = direction === 'left' ? currentScroll - scrollAmount : currentScroll + scrollAmount;
      scrollRef.current.scrollTo({ left: targetScroll, behavior: 'smooth' });
      setTimeout(checkScroll, 300);
    }
  };

  if (loading) {
    return (
      <div className="border-t border-b border-gray-100 bg-white py-3">
        <div className="container mx-auto px-4">
          <div className="flex space-x-5 overflow-hidden">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex flex-col items-center space-y-2 flex-shrink-0 animate-pulse">
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-canvas rounded-full"></div>
                <div className="h-2.5 w-14 bg-gray-100 rounded-full"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Nothing to choose between, so leave the strip out.
  if (categories.length === 0) return null;

  return (
    <div className="border-b border-gray-100 bg-white">
      <div className="container mx-auto px-3 sm:px-6 py-4">
        <div className="relative group/scroll">
          {/* Left Scroll Arrow */}
          {showLeftArrow && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white rounded-full flex items-center justify-center border border-gray-200 text-gray-600 hover:text-ink hover:border-blue-600 transition-colors"
              aria-label="Scroll left"
            >
              <FaChevronLeft className="text-xs" />
            </button>
          )}

          {/* Scrollable Categories Track with Custom Spacing */}
          <div
            ref={scrollRef}
            onScroll={checkScroll}
            className="flex items-center gap-5 sm:gap-8 overflow-x-auto scrollbar-none py-1 px-4 sm:px-6"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {/* All Categories Option */}
            <button
              onClick={() => handleCategoryClick(null)}
              className="flex flex-col items-center flex-shrink-0 group/item focus:outline-none transition-transform duration-200 "
            >
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all duration-200 ${
                  !selectedCategory
                    ? 'bg-blue-600 text-white'
                    : 'bg-canvas text-gray-600 group-hover/item:bg-gray-100'
                }`}
              >
                <HiSquares2X2 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span
                className={`mt-2 text-[11px] sm:text-xs tracking-wide text-center truncate max-w-[72px] sm:max-w-[84px] leading-tight transition-colors ${
                  !selectedCategory ? 'text-ink font-semibold' : 'text-gray-500 group-hover/item:text-ink'
                }`}
              >
                All
              </span>
            </button>

            {/* Square Category Cards */}
            {categories.map((category) => {
              const isActive = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  className="flex flex-col items-center flex-shrink-0 group/item focus:outline-none transition-transform duration-200 "
                >
                  {/* Square Card Frame */}
                  <div
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-2 bg-canvas flex items-center justify-center transition-all duration-200 overflow-hidden ${
                      isActive
                        ? 'ring-1 ring-ink ring-offset-2'
                        : 'group-hover/item:bg-gray-100'
                    }`}
                  >
                    {category.image ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          sizes="(max-width: 800px) 200px, 200px"
                          className="object-contain p-1 transition-transform duration-300 group-hover/item:scale-105"
                        />
                      </div>
                    ) : (
                      <span className="text-gray-500 font-medium text-base">
                        {category.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Label */}
                  <span
                    className={`mt-2 text-[11px] sm:text-xs tracking-wide text-center truncate max-w-[72px] sm:max-w-[84px] leading-tight transition-colors ${
                      isActive ? 'text-ink font-semibold' : 'text-gray-500 group-hover/item:text-ink'
                    }`}
                  >
                    {category.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Scroll Arrow */}
          {showRightArrow && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white rounded-full flex items-center justify-center border border-gray-200 text-gray-600 hover:text-ink hover:border-blue-600 transition-colors"
              aria-label="Scroll right"
            >
              <FaChevronRight className="text-xs" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryScroll;