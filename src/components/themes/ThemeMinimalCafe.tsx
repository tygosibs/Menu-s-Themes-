import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Coffee, Plus, Search } from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import { MenuVariant } from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { PromotionSlider } from '../promotions/PromotionBanners';

export const ThemeMinimalCafe: React.FC<ThemeComponentProps> = ({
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
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCat !== 'all' && item.categoryId !== selectedCat) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        if (
          !`${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
            .toLowerCase()
            .includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [items, selectedCat, searchQuery]);

  const Card = isAnimated ? motion.div : 'div';

  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      {/* Minimal Cafe Header */}
      <header
        className="border-b"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-7 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium opacity-70">
              <Coffee className="h-3.5 w-3.5" />
              <span>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</span>
            </p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="max-w-xl text-sm opacity-75">
              {isAr ? restaurant.taglineAr : restaurant.taglineEn}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full border py-2 ps-9 pe-3 text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--color-base-100)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 pt-6 sm:px-8">
        <PromotionSlider promotions={promotions} lang={lang} />
      </div>

      {/* Category Filter Strip */}
      <div className="mx-auto max-w-5xl px-5 pt-5 sm:px-8">
        <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`shrink-0 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
              selectedCat === 'all'
                ? 'border-transparent text-white'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
            style={selectedCat === 'all' ? { backgroundColor: 'var(--primary-color)' } : undefined}
          >
            {copy.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`shrink-0 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                selectedCat === cat.id
                  ? 'border-transparent text-white'
                  : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
              style={
                selectedCat === cat.id ? { backgroundColor: 'var(--primary-color)' } : undefined
              }
            >
              {isAr ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Minimalist Cards with Inline Variant Selectors */}
      <main className="mx-auto max-w-5xl px-5 py-6 sm:px-8">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="text-base font-bold">{copy.emptyMenuTitle}</h3>
            <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
              {copy.emptyMenuBody}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredItems.map((item, idx) => {
              const title = isAr ? item.nameAr : item.nameEn;
              const desc = isAr ? item.descriptionAr : item.descriptionEn;
              const variants = item.variants ?? [];
              const chosenId = selectedVariants[item.id] ?? variants[0]?.id;
              const chosenVariant: MenuVariant | undefined = variants.find(
                (v) => v.id === chosenId
              );
              const displayPrice = item.price + (chosenVariant?.priceDelta ?? 0);

              return (
                <Card
                  key={item.id}
                  {...(isAnimated
                    ? {
                        initial: { opacity: 0, y: 8 },
                        animate: { opacity: 1, y: 0 },
                        transition: { duration: 0.2, delay: Math.min(idx * 0.025, 0.2) },
                      }
                    : {})}
                  onClick={() => onSelectItem(item)}
                  className="group flex cursor-pointer flex-col justify-between border p-4 transition"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <div className="flex gap-4">
                    <div className="w-24 shrink-0 overflow-hidden rounded-lg">
                      <FoodMedia
                        imageUrl={item.imageUrl}
                        videoUrl={item.videoUrl}
                        alt={title}
                        aspectClass="aspect-square"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold leading-snug sm:text-base">
                          {title}
                        </h3>
                        <span
                          className="shrink-0 text-sm font-bold tabular-nums"
                          style={{ color: 'var(--color-primary)' }}
                        >
                          {formatPrice(displayPrice, lang, restaurant)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed opacity-70">
                        {desc}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                    style={{ borderColor: 'var(--color-base-300)' }}
                  >
                    {variants.length > 0 ? (
                      <div
                        className="flex flex-wrap items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {variants.map((variant) => {
                          const active = chosenVariant?.id === variant.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [item.id]: variant.id,
                                }))
                              }
                              className="border px-2.5 py-1 text-[11px] font-medium transition whitespace-nowrap"
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--color-primary)',
                                      color: 'var(--color-primary-content)',
                                      borderColor: 'transparent',
                                      borderRadius: 'var(--radius-btn)',
                                    }
                                  : {
                                      backgroundColor: 'var(--color-base-100)',
                                      borderColor: 'var(--color-base-300)',
                                      borderRadius: 'var(--radius-btn)',
                                    }
                              }
                            >
                              {isAr ? variant.labelAr : variant.labelEn}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs opacity-60 tabular-nums">
                        {item.calories ? `${item.calories} ${copy.calories}` : ''}
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={!item.isAvailable}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd(item, chosenVariant);
                      }}
                      className="ms-auto inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold transition hover:opacity-95 disabled:opacity-45 whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-primary-content)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{copy.addToCart}</span>
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
