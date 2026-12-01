import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Search, UtensilsCrossed } from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { PromotionSlider } from '../promotions/PromotionBanners';
import { IMG_HERO_FEAST } from '../../data/seedData';

export const ThemeLuxuryDark: React.FC<ThemeComponentProps> = ({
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
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = useMemo(() => {
    const base =
      selectedCategoryId === 'all'
        ? categories
        : categories.filter((c) => c.id === selectedCategoryId);
    return base
      .map((cat) => ({
        category: cat,
        catItems: items.filter((item) => {
          if (item.categoryId !== cat.id) return false;
          if (!searchQuery.trim()) return true;
          const q = searchQuery.trim().toLowerCase();
          return `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
            .toLowerCase()
            .includes(q);
        }),
      }))
      .filter((group) => group.catItems.length > 0);
  }, [categories, items, selectedCategoryId, searchQuery]);

  const Wrapper = isAnimated ? motion.article : 'article';

  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      {/* Editorial Fine-Dining Hero */}
      <header
        className="relative border-b"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12 lg:py-12">
          <div className="flex flex-col justify-center space-y-4 lg:col-span-6">
            <p
              className="text-xs font-medium tracking-widest"
              style={{ color: 'var(--color-primary)' }}
            >
              {isAr ? restaurant.addressAr : restaurant.addressEn}
            </p>
            <h1
              className="text-3xl font-bold leading-tight text-balance sm:text-5xl"
              style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
            >
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="max-w-lg text-sm leading-relaxed opacity-80 sm:text-base">
              {isAr ? restaurant.taglineAr : restaurant.taglineEn}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs opacity-65">
              <span>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{restaurant.phone}</span>
            </div>
          </div>
          <div className="lg:col-span-6">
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
      </header>

      <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
        <PromotionSlider promotions={promotions} lang={lang} />
      </div>

      {/* Category Index & Search */}
      <nav
        className="sticky top-0 z-20 mt-6 border-y backdrop-blur-md"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-3.5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4 overflow-x-auto overscroll-x-contain no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategoryId('all')}
              className={`shrink-0 border-b-2 pb-1 text-xs font-semibold transition whitespace-nowrap ${
                selectedCategoryId === 'all'
                  ? 'border-[#D4AF37] text-[#D4AF37]'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {copy.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`shrink-0 border-b-2 pb-1 text-xs font-semibold transition whitespace-nowrap ${
                  selectedCategoryId === cat.id
                    ? 'border-[#D4AF37] text-[#D4AF37]'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>

          <div className="relative w-full shrink-0 md:w-60">
            <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full rounded-md border border-zinc-800 bg-zinc-900 py-1.5 ps-9 pe-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>
      </nav>

      {/* Editorial Tasting Sections */}
      <main className="mx-auto max-w-6xl space-y-10 px-5 py-8 sm:px-8 sm:py-10">
        {filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-14 text-center">
            <UtensilsCrossed className="mb-3 h-8 w-8 text-amber-400/70" />
            <h3 className="text-base font-bold text-white">{copy.emptyMenuTitle}</h3>
            <p className="mt-1 max-w-md text-sm text-zinc-400">{copy.emptyMenuBody}</p>
          </div>
        ) : (
          filteredCategories.map(({ category, catItems }, groupIdx) => (
            <section key={category.id} className="space-y-5">
              <div
                className="flex flex-col gap-1 border-b pb-3 sm:flex-row sm:items-baseline sm:justify-between"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                <h2
                  className="text-2xl font-bold"
                  style={{
                    color: 'var(--color-primary)',
                    fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif',
                  }}
                >
                  {String(groupIdx + 1).padStart(2, '0')}.{' '}
                  {isAr ? category.nameAr : category.nameEn}
                </h2>
                {(category.descriptionAr || category.descriptionEn) && (
                  <p className="text-xs opacity-65">
                    {isAr ? category.descriptionAr : category.descriptionEn}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {catItems.map((item, idx) => {
                  const title = isAr ? item.nameAr : item.nameEn;
                  const desc = isAr ? item.descriptionAr : item.descriptionEn;

                  return (
                    <Wrapper
                      key={item.id}
                      {...(isAnimated
                        ? {
                            initial: { opacity: 0, y: 10 },
                            animate: { opacity: 1, y: 0 },
                            transition: { duration: 0.25, delay: Math.min(idx * 0.04, 0.2) },
                          }
                        : {})}
                      onClick={() => onSelectItem(item)}
                      className="group flex cursor-pointer gap-4 border p-3.5 transition hover:-translate-y-0.5"
                      style={{
                        backgroundColor: 'var(--color-base-200)',
                        borderColor: 'var(--color-base-300)',
                        borderRadius: 'var(--radius-box)',
                      }}
                    >
                      <div className="w-28 shrink-0 overflow-hidden rounded-lg sm:w-32">
                        <FoodMedia
                          imageUrl={item.imageUrl}
                          videoUrl={item.videoUrl}
                          alt={title}
                          aspectClass="aspect-square"
                          playLabel={copy.playVideo}
                          closeLabel={copy.closeVideo}
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-base font-semibold leading-snug">
                              {title}
                            </h3>
                            <span
                              className="shrink-0 text-sm font-bold tabular-nums"
                              style={{ color: 'var(--color-primary)' }}
                            >
                              {formatPrice(item.price, lang, restaurant)}
                            </span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed opacity-70">
                            {desc}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between pt-2">
                          <span className="text-[11px] opacity-60 tabular-nums">
                            {item.prepTimeMinutes ? `${item.prepTimeMinutes} ${copy.minutes}` : ''}
                            {item.prepTimeMinutes && item.calories ? ' · ' : ''}
                            {item.calories ? `${item.calories} ${copy.calories}` : ''}
                          </span>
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
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition hover:opacity-95 disabled:opacity-40 whitespace-nowrap shrink-0"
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
                      </div>
                    </Wrapper>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>
    </div>
  );
};
