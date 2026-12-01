import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Clock, MapPin, Plus, Search, UtensilsCrossed } from 'lucide-react';
import {
  Category,
  Language,
  MenuItem,
  MenuVariant,
  Promotion,
  RestaurantProfile,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { PromotionSlider } from '../promotions/PromotionBanners';
import { IMG_HERO_FEAST } from '../../data/seedData';

export interface ThemeComponentProps {
  restaurant: RestaurantProfile;
  categories: Category[];
  items: MenuItem[];
  promotions: Promotion[];
  lang: Language;
  isAnimated: boolean;
  onSelectItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem, variant?: MenuVariant) => void;
}

export const ThemeFastFoodGrid: React.FC<ThemeComponentProps> = ({
  restaurant,
  categories,
  items,
  promotions,
  lang,
  isAnimated,
  onSelectItem,
  onQuickAdd,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');
  const [activeSubcategoryId, setActiveSubcategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCategory = categories.find((c) => c.id === activeCategoryId);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategoryId !== 'all' && item.categoryId !== activeCategoryId) return false;
      if (
        activeSubcategoryId !== 'all' &&
        item.subcategoryId !== activeSubcategoryId
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, activeCategoryId, activeSubcategoryId, searchQuery]);

  const Wrapper = isAnimated ? motion.div : 'div';

  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      {/* Storefront Hero */}
      <section
        className="relative overflow-hidden border-b"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:py-8">
          <div className="flex flex-col justify-center space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs opacity-70">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {isAr ? restaurant.addressAr : restaurant.addressEn}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {isAr ? restaurant.hoursAr : restaurant.hoursEn}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed opacity-80 sm:text-base">
              {isAr ? restaurant.taglineAr : restaurant.taglineEn}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div
              className="overflow-hidden border lg:h-full"
              style={{
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <FoodMedia
                imageUrl={restaurant.coverImageUrl || IMG_HERO_FEAST}
                alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                aspectClass="aspect-[16/9] lg:h-full lg:aspect-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Promotions Slider */}
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <PromotionSlider promotions={promotions} lang={lang} />
      </div>

      {/* Sticky Category Tabs + Search */}
      <div
        className="sticky top-0 z-20 mt-5 border-y backdrop-blur-md"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => {
                setActiveCategoryId('all');
                setActiveSubcategoryId('all');
              }}
              className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                activeCategoryId === 'all'
                  ? 'text-white shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
              }`}
              style={
                activeCategoryId === 'all'
                  ? { backgroundColor: 'var(--primary-color)' }
                  : undefined
              }
            >
              {copy.allCategories}
            </button>
            {categories.map((cat) => {
              const active = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategoryId(cat.id);
                    setActiveSubcategoryId('all');
                  }}
                  className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                    active
                      ? 'text-white shadow-xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                  }`}
                  style={active ? { backgroundColor: 'var(--primary-color)' } : undefined}
                >
                  {isAr ? cat.nameAr : cat.nameEn}
                </button>
              );
            })}
          </div>

          <div className="relative w-full shrink-0 md:w-64">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full rounded-lg border border-stone-200 bg-stone-50 py-2 ps-9 pe-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Subcategory filter bar */}
        {activeCategory && activeCategory.subcategories.length > 0 && (
          <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto overscroll-x-contain border-t border-stone-100 px-4 py-2 no-scrollbar sm:px-6 dark:border-zinc-800/80">
            <button
              type="button"
              onClick={() => setActiveSubcategoryId('all')}
              className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition whitespace-nowrap ${
                activeSubcategoryId === 'all'
                  ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              {copy.allCategories}
            </button>
            {activeCategory.subcategories.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveSubcategoryId(sub.id)}
                className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition whitespace-nowrap ${
                  activeSubcategoryId === sub.id
                    ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                {isAr ? sub.nameAr : sub.nameEn}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Menu Grid */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <UtensilsCrossed className="mb-3 h-8 w-8 text-stone-400" />
            <h3 className="text-base font-bold">{copy.emptyMenuTitle}</h3>
            <p className="mt-1 max-w-md text-sm text-stone-500 dark:text-zinc-400">
              {copy.emptyMenuBody}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item, idx) => {
              const title = isAr ? item.nameAr : item.nameEn;
              const desc = isAr ? item.descriptionAr : item.descriptionEn;
              const category = categories.find((c) => c.id === item.categoryId);
              const catLabel = category ? (isAr ? category.nameAr : category.nameEn) : '';

              return (
                <Wrapper
                  key={item.id}
                  {...(isAnimated
                    ? {
                        initial: { opacity: 0, y: 12 },
                        animate: { opacity: 1, y: 0 },
                        transition: { duration: 0.25, delay: Math.min(idx * 0.03, 0.25) },
                      }
                    : {})}
                  onClick={() => onSelectItem(item)}
                  className="group flex cursor-pointer flex-col overflow-hidden border transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    videoUrl={item.videoUrl}
                    alt={title}
                    aspectClass="aspect-[4/3]"
                    playLabel={copy.playVideo}
                    closeLabel={copy.closeVideo}
                  />

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs opacity-65">
                        <span className="truncate">{catLabel}</span>
                        {item.isSpecial && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className="font-semibold"
                              style={{ color: 'var(--color-primary)' }}
                            >
                              {copy.specials}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-base font-bold leading-snug">
                        {title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed opacity-75">
                        {desc}
                      </p>
                    </div>

                    <div
                      className="mt-4 flex items-center justify-between border-t pt-3"
                      style={{ borderColor: 'var(--color-base-300)' }}
                    >
                      <div className="flex items-baseline gap-2 tabular-nums">
                        <span
                          className="text-base font-extrabold"
                          style={{ color: 'var(--color-primary)' }}
                        >
                          {formatPrice(item.price, lang, restaurant)}
                        </span>
                        {item.originalPrice && item.originalPrice > item.price && (
                          <span className="text-xs opacity-50 line-through">
                            {formatPrice(item.originalPrice, lang, restaurant)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!item.isAvailable}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.variants && item.variants.length > 0) {
                            onSelectItem(item);
                          } else {
                            onQuickAdd(item);
                          }
                        }}
                        aria-label={`${copy.addToCart} ${title}`}
                        className="inline-flex h-9 items-center gap-1.5 px-3 text-xs font-semibold transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                        style={{
                          backgroundColor: 'var(--color-primary)',
                          color: 'var(--color-primary-content)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{item.isAvailable ? copy.addToCart : copy.unavailable}</span>
                      </button>
                    </div>
                  </div>
                </Wrapper>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
