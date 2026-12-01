import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import { MenuItem } from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { PromotionSlider } from '../promotions/PromotionBanners';

export const ThemeInteractiveStories: React.FC<ThemeComponentProps> = ({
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
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [storyIndex, setStoryIndex] = useState<number | null>(null);

  const storyItems = useMemo(() => {
    const highlighted = items.filter((item) => item.isSpecial || item.isFeatured);
    return highlighted.length > 0 ? highlighted : items.slice(0, 6);
  }, [items]);

  const activeStory: MenuItem | null =
    storyIndex !== null ? storyItems[storyIndex] ?? null : null;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [items, selectedCategory, searchQuery]);

  const Card = isAnimated ? motion.article : 'article';

  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      {/* Compact Header */}
      <header
        className="border-b px-4 py-5 sm:px-6"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="text-xs opacity-70">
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

      {/* Circular Story Highlights Strip */}
      {storyItems.length > 0 && (
        <section
          className="border-b px-4 py-4 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto max-w-6xl">
            <p className="mb-3 text-xs font-bold opacity-75">
              {copy.specials} · {copy.featured}
            </p>
            <div className="flex items-start gap-4 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
              {storyItems.map((story, idx) => {
                const label = isAr ? story.nameAr : story.nameEn;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setStoryIndex(idx)}
                    className="group flex w-20 shrink-0 flex-col items-center gap-1.5 text-center"
                  >
                    <div
                      className="rounded-full p-[2.5px] transition-transform duration-200 group-hover:scale-105"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--primary-color), var(--accent-color))',
                      }}
                    >
                      <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-stone-200 dark:border-zinc-950 dark:bg-zinc-800">
                        <img
                          src={story.imageUrl}
                          alt={label}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </div>
                    <span className="line-clamp-2 text-[11px] font-medium leading-tight text-stone-700 dark:text-zinc-300">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <PromotionSlider promotions={promotions} lang={lang} />
      </div>

      {/* Category Filter Tabs */}
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className="shrink-0 border px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap"
            style={{
              borderRadius: 'var(--radius-btn)',
              backgroundColor:
                selectedCategory === 'all'
                  ? 'var(--color-primary)'
                  : 'var(--color-base-200)',
              color:
                selectedCategory === 'all'
                  ? 'var(--color-primary-content)'
                  : 'var(--color-base-content)',
              borderColor:
                selectedCategory === 'all'
                  ? 'var(--color-primary)'
                  : 'var(--color-base-300)',
            }}
          >
            {copy.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className="shrink-0 border px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap"
              style={{
                borderRadius: 'var(--radius-btn)',
                backgroundColor:
                  selectedCategory === cat.id
                    ? 'var(--color-primary)'
                    : 'var(--color-base-200)',
                color:
                  selectedCategory === cat.id
                    ? 'var(--color-primary-content)'
                    : 'var(--color-base-content)',
                borderColor:
                  selectedCategory === cat.id
                    ? 'var(--color-primary)'
                    : 'var(--color-base-300)',
              }}
            >
              {isAr ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => {
            const title = isAr ? item.nameAr : item.nameEn;
            const desc = isAr ? item.descriptionAr : item.descriptionEn;
            return (
              <Card
                key={item.id}
                {...(isAnimated
                  ? {
                      initial: { opacity: 0, scale: 0.98 },
                      animate: { opacity: 1, scale: 1 },
                      transition: { duration: 0.22, delay: Math.min(idx * 0.03, 0.2) },
                    }
                  : {})}
                onClick={() => onSelectItem(item)}
                className="group flex cursor-pointer flex-col overflow-hidden border"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                  color: 'var(--color-base-content)',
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
                    <h3 className="text-base font-bold">{title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs opacity-75">
                      {desc}
                    </p>
                  </div>
                  <div
                    className="mt-4 flex items-center justify-between border-t pt-3"
                    style={{ borderColor: 'var(--color-base-300)' }}
                  >
                    <span
                      className="text-base font-extrabold tabular-nums"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {formatPrice(item.price, lang, restaurant)}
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
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold transition hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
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
              </Card>
            );
          })}
        </div>
      </main>

      {/* Interactive Story Viewer Modal */}
      {activeStory && storyIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md"
          onClick={() => setStoryIndex(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-zinc-950 text-white shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Story Progress Bars */}
            <div className="flex gap-1.5 px-3 pt-3">
              {storyItems.map((s, idx) => (
                <div
                  key={s.id}
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/25"
                >
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: idx <= storyIndex ? '100%' : '0%',
                      backgroundColor: 'var(--primary-color)',
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-semibold text-zinc-200 truncate">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </span>
              <button
                type="button"
                onClick={() => setStoryIndex(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label={copy.closeVideo}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative">
              <FoodMedia
                imageUrl={activeStory.imageUrl}
                videoUrl={activeStory.videoUrl}
                alt={isAr ? activeStory.nameAr : activeStory.nameEn}
                aspectClass="aspect-[3/4]"
                playLabel={copy.playVideo}
                closeLabel={copy.closeVideo}
              />

              <button
                type="button"
                onClick={() =>
                  setStoryIndex((storyIndex - 1 + storyItems.length) % storyItems.length)
                }
                aria-label={copy.prevPage}
                className="absolute top-1/2 start-2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => setStoryIndex((storyIndex + 1) % storyItems.length)}
                aria-label={copy.nextPage}
                className="absolute top-1/2 end-2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </button>
            </div>

            <div className="space-y-3 bg-zinc-900 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold">
                  {isAr ? activeStory.nameAr : activeStory.nameEn}
                </h3>
                <span
                  className="shrink-0 text-sm font-extrabold tabular-nums"
                  style={{ color: 'var(--accent-color)' }}
                >
                  {formatPrice(activeStory.price, lang, restaurant)}
                </span>
              </div>
              <p className="line-clamp-2 text-xs text-zinc-300">
                {isAr ? activeStory.descriptionAr : activeStory.descriptionEn}
              </p>
              <button
                type="button"
                onClick={() => {
                  onQuickAdd(activeStory, activeStory.variants?.[0]);
                  setStoryIndex(null);
                }}
                className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                {copy.addToCart}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
