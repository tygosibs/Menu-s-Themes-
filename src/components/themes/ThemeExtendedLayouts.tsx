import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  Flame,
  Layers,
  MapPin,
  Plus,
  Search,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import { MagicMotionPreset, ThemeLayoutType } from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { PromotionSlider } from '../promotions/PromotionBanners';
import { BorderBeam, ShimmerHighlight } from '../motion/MagicPrimitives';
import { IMG_HERO_FEAST } from '../../data/seedData';

interface ExtendedLayoutProps extends ThemeComponentProps {
  layoutType: ThemeLayoutType;
  motionPreset?: MagicMotionPreset;
}

export const ThemeExtendedLayouts: React.FC<ExtendedLayoutProps> = ({
  layoutType,
  motionPreset = 'blur-fade',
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
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [items, activeCategory, searchQuery]);

  const Card = isAnimated ? motion.article : 'article';
  const showBeams = isAnimated && (motionPreset === 'border-beam' || layoutType === 'neon-cyber-grid');
  const showShimmer = isAnimated && motionPreset === 'shimmer';

  const basePageStyle: React.CSSProperties = {
    backgroundColor: 'var(--color-base-100)',
    color: 'var(--color-base-content)',
  };

  const surfaceStyle: React.CSSProperties = {
    backgroundColor: 'var(--color-base-200)',
    borderColor: 'var(--color-base-300)',
    borderRadius: 'var(--radius-box)',
  };

  const primaryBtnStyle: React.CSSProperties = {
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-primary-content)',
    borderRadius: 'var(--radius-btn)',
  };

  // 1. MAGAZINE EDITORIAL (Fine Dining / Tasting Publication)
  if (layoutType === 'magazine-editorial') {
    const grouped = (activeCategory === 'all'
      ? categories
      : categories.filter((c) => c.id === activeCategory)
    )
      .map((cat) => ({
        category: cat,
        catItems: filteredItems.filter((i) => i.categoryId === cat.id),
      }))
      .filter((g) => g.catItems.length > 0);

    return (
      <div className="min-h-full overflow-x-hidden" style={basePageStyle}>
        <header
          className="border-b px-5 py-8 sm:px-8 sm:py-10"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-xs font-semibold tracking-widest opacity-70">
              {isAr ? restaurant.addressAr : restaurant.addressEn} ·{' '}
              {isAr ? restaurant.hoursAr : restaurant.hoursEn}
            </p>
            <h1
              className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl"
              style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
            >
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm opacity-75">
              {isAr ? restaurant.taglineAr : restaurant.taglineEn}
            </p>

            <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="px-3.5 py-1.5 text-xs font-semibold transition"
                style={
                  activeCategory === 'all'
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        border: '1px solid var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }
                }
              >
                {copy.allCategories}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-3.5 py-1.5 text-xs font-semibold transition"
                  style={
                    activeCategory === cat.id
                      ? primaryBtnStyle
                      : {
                          backgroundColor: 'var(--color-base-100)',
                          border: '1px solid var(--color-base-300)',
                          borderRadius: 'var(--radius-btn)',
                        }
                  }
                >
                  {isAr ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-5 pt-6 sm:px-8">
          <PromotionSlider promotions={promotions} lang={lang} />
        </div>

        <main className="mx-auto max-w-5xl space-y-10 px-5 py-8 sm:px-8">
          {grouped.map(({ category, catItems }, groupIdx) => (
            <section key={category.id} className="space-y-4">
              <div
                className="flex items-baseline justify-between border-b pb-2.5"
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
                <span className="text-xs opacity-60 tabular-nums">{catItems.length}</span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {catItems.map((item, idx) => (
                  <Card
                    key={item.id}
                    {...(isAnimated
                      ? {
                          initial: { opacity: 0, y: 8 },
                          animate: { opacity: 1, y: 0 },
                          transition: { duration: 0.25, delay: Math.min(idx * 0.03, 0.2) },
                        }
                      : {})}
                    onClick={() => onSelectItem(item)}
                    className="relative flex cursor-pointer items-center gap-4 overflow-hidden border p-3.5 transition hover:-translate-y-0.5"
                    style={surfaceStyle}
                  >
                    {showBeams && item.isFeatured && <BorderBeam />}
                    <div className="w-24 shrink-0 overflow-hidden rounded-lg">
                      <FoodMedia
                        imageUrl={item.imageUrl || IMG_HERO_FEAST}
                        videoUrl={item.videoUrl}
                        alt={isAr ? item.nameAr : item.nameEn}
                        aspectClass="aspect-square"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="truncate text-base font-bold">
                          {isAr ? item.nameAr : item.nameEn}
                        </h3>
                        <span
                          className="shrink-0 text-sm font-extrabold tabular-nums"
                          style={{ color: 'var(--color-primary)' }}
                        >
                          {formatPrice(item.price, lang, restaurant)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs opacity-70">
                        {isAr ? item.descriptionAr : item.descriptionEn}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-[11px] opacity-55 tabular-nums">
                          {item.calories ? `${item.calories} ${copy.calories}` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickAdd(item, item.variants?.[0]);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                          style={primaryBtnStyle}
                        >
                          <Plus className="h-3 w-3" />
                          <span>{copy.addToCart}</span>
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </main>
      </div>
    );
  }

  // 2. SPLIT SIDEBAR MENU (Atlas QR / Digital Menu Rail)
  if (layoutType === 'split-sidebar-menu') {
    return (
      <div className="min-h-full overflow-x-hidden" style={basePageStyle}>
        <header
          className="border-b px-5 py-5 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">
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

        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 py-6 md:grid-cols-12">
          {/* Category Rail */}
          <aside className="md:col-span-3">
            <div
              className="flex gap-2 overflow-x-auto overscroll-x-contain pb-2 no-scrollbar md:sticky md:top-16 md:flex-col md:overflow-visible"
            >
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="flex shrink-0 items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-bold transition whitespace-nowrap"
                style={
                  activeCategory === 'all'
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-200)',
                        border: '1px solid var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }
                }
              >
                <span>{copy.allCategories}</span>
                <span className="tabular-nums opacity-75">{items.length}</span>
              </button>
              {categories.map((cat) => {
                const count = items.filter((i) => i.categoryId === cat.id).length;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className="flex shrink-0 items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold transition whitespace-nowrap"
                    style={
                      active
                        ? primaryBtnStyle
                        : {
                            backgroundColor: 'var(--color-base-200)',
                            border: '1px solid var(--color-base-300)',
                            borderRadius: 'var(--radius-btn)',
                          }
                    }
                  >
                    <span className="truncate">{isAr ? cat.nameAr : cat.nameEn}</span>
                    <span className="tabular-nums opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Items Grid */}
          <main className="space-y-5 md:col-span-9">
            <PromotionSlider promotions={promotions} lang={lang} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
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
                  className="relative flex cursor-pointer flex-col overflow-hidden border transition hover:-translate-y-0.5"
                  style={surfaceStyle}
                >
                  {showBeams && item.isFeatured && <BorderBeam />}
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    videoUrl={item.videoUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <h3 className="text-sm font-bold leading-snug">
                        {isAr ? item.nameAr : item.nameEn}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[11px] opacity-70">
                        {isAr ? item.descriptionAr : item.descriptionEn}
                      </p>
                    </div>
                    <div
                      className="mt-3 flex items-center justify-between border-t pt-2.5"
                      style={{ borderColor: 'var(--color-base-300)' }}
                    >
                      <span
                        className="text-sm font-extrabold tabular-nums"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        {formatPrice(item.price, lang, restaurant)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(item, item.variants?.[0]);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center"
                        style={primaryBtnStyle}
                        aria-label={copy.addToCart}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  // 3. NEON CYBER GRID (Magic UI BorderBeam + Shimmer + React Bits Glow)
  if (layoutType === 'neon-cyber-grid') {
    return (
      <div className="min-h-full overflow-x-hidden" style={basePageStyle}>
        <header
          className="relative overflow-hidden border-b px-5 py-7 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          {showShimmer && <ShimmerHighlight />}
          <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p
                className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--color-accent)' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</span>
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-4xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="mt-1 text-xs opacity-75 sm:text-sm">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 opacity-60" />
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

          <div className="relative z-10 mx-auto mt-5 flex max-w-6xl items-center gap-2 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="shrink-0 px-3.5 py-2 text-xs font-bold whitespace-nowrap"
              style={
                activeCategory === 'all'
                  ? primaryBtnStyle
                  : {
                      backgroundColor: 'var(--color-base-100)',
                      border: '1px solid var(--color-base-300)',
                      borderRadius: 'var(--radius-btn)',
                    }
              }
            >
              {copy.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className="shrink-0 px-3.5 py-2 text-xs font-bold whitespace-nowrap"
                style={
                  activeCategory === cat.id
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        border: '1px solid var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }
                }
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-5 pt-5">
          <PromotionSlider promotions={promotions} lang={lang} />
        </div>

        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-5 py-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <Card
              key={item.id}
              {...(isAnimated
                ? {
                    initial: { opacity: 0, scale: 0.97 },
                    animate: { opacity: 1, scale: 1 },
                    transition: { duration: 0.22, delay: Math.min(idx * 0.03, 0.25) },
                  }
                : {})}
              onClick={() => onSelectItem(item)}
              className="group relative flex cursor-pointer flex-col overflow-hidden border transition-transform duration-200 hover:-translate-y-1"
              style={surfaceStyle}
            >
              {(showBeams || item.isSpecial) && <BorderBeam />}
              <FoodMedia
                imageUrl={item.imageUrl}
                videoUrl={item.videoUrl}
                alt={isAr ? item.nameAr : item.nameEn}
                aspectClass="aspect-[4/3]"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold">
                      {isAr ? item.nameAr : item.nameEn}
                    </h3>
                    {item.isSpecial && (
                      <Flame
                        className="h-4 w-4 shrink-0"
                        style={{ color: 'var(--color-accent)' }}
                      />
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs opacity-70">
                    {isAr ? item.descriptionAr : item.descriptionEn}
                  </p>
                </div>

                <div
                  className="mt-4 flex items-center justify-between border-t pt-3"
                  style={{ borderColor: 'var(--color-base-300)' }}
                >
                  <span
                    className="text-base font-black tabular-nums"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {formatPrice(item.price, lang, restaurant)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAdd(item, item.variants?.[0]);
                    }}
                    className="relative inline-flex items-center gap-1 overflow-hidden px-3.5 py-1.5 text-xs font-bold"
                    style={primaryBtnStyle}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{copy.addToCart}</span>
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </main>
      </div>
    );
  }

  // 4. MASONRY PHOTO GALLERY (Inspira UI Tilt & Visual-First Overlay)
  if (layoutType === 'masonry-gallery') {
    return (
      <div className="min-h-full overflow-x-hidden" style={basePageStyle}>
        <header
          className="border-b px-5 py-6 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold sm:text-3xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="text-xs opacity-75">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="shrink-0 px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                style={
                  activeCategory === 'all'
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        border: '1px solid var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }
                }
              >
                {copy.allCategories}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="shrink-0 px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  style={
                    activeCategory === cat.id
                      ? primaryBtnStyle
                      : {
                          backgroundColor: 'var(--color-base-100)',
                          border: '1px solid var(--color-base-300)',
                          borderRadius: 'var(--radius-btn)',
                        }
                  }
                >
                  {isAr ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <Card
                key={item.id}
                {...(isAnimated
                  ? {
                      initial: { opacity: 0, y: 10 },
                      animate: { opacity: 1, y: 0 },
                      whileHover:
                        motionPreset === 'float-tilt' ? { y: -4, scale: 1.01 } : undefined,
                      transition: { duration: 0.22, delay: Math.min(idx * 0.03, 0.25) },
                    }
                  : {})}
                onClick={() => onSelectItem(item)}
                className="group relative cursor-pointer overflow-hidden border"
                style={surfaceStyle}
              >
                <div className="relative">
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    videoUrl={item.videoUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    aspectClass={idx % 3 === 0 ? 'aspect-[4/4]' : 'aspect-[4/3]'}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold">
                        {isAr ? item.nameAr : item.nameEn}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-white/80">
                        {isAr ? item.descriptionAr : item.descriptionEn}
                      </p>
                      <p
                        className="mt-1 text-sm font-extrabold tabular-nums"
                        style={{ color: 'var(--color-accent)' }}
                      >
                        {formatPrice(item.price, lang, restaurant)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd(item, item.variants?.[0]);
                      }}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center shadow-md"
                      style={primaryBtnStyle}
                      aria-label={copy.addToCart}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // 5. TASTING TIMELINE (Course-by-Course Culinary Journey)
  if (layoutType === 'tasting-timeline') {
    const groups = categories
      .map((cat) => ({
        category: cat,
        catItems: filteredItems.filter((i) => i.categoryId === cat.id),
      }))
      .filter((g) => g.catItems.length > 0);

    return (
      <div className="min-h-full overflow-x-hidden" style={basePageStyle}>
        <header
          className="border-b px-5 py-6 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold opacity-70">
                <MapPin className="me-1 inline h-3.5 w-3.5" />
                {isAr ? restaurant.addressAr : restaurant.addressEn}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 opacity-50" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full border py-2 ps-9 pe-3 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-base-100)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-5 py-8 sm:px-6">
          <div
            className="relative space-y-8 border-s-2 ps-6 sm:ps-8"
            style={{ borderColor: 'var(--color-base-300)' }}
          >
            {groups.map(({ category, catItems }, stepIdx) => (
              <section key={category.id} className="relative space-y-4">
                <span
                  className="absolute -start-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold sm:-start-[43px]"
                  style={primaryBtnStyle}
                >
                  {stepIdx + 1}
                </span>
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg font-extrabold">
                    {isAr ? category.nameAr : category.nameEn}
                  </h2>
                  <span className="text-xs opacity-60 tabular-nums">
                    {catItems.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {catItems.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onSelectItem(item)}
                      className="flex cursor-pointer items-center gap-3 border p-3 transition hover:-translate-y-0.5"
                      style={surfaceStyle}
                    >
                      <img
                        src={item.imageUrl}
                        alt={isAr ? item.nameAr : item.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold">
                          {isAr ? item.nameAr : item.nameEn}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-[11px] opacity-65">
                          {isAr ? item.descriptionAr : item.descriptionEn}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span
                            className="text-xs font-extrabold tabular-nums"
                            style={{ color: 'var(--color-primary)' }}
                          >
                            {formatPrice(item.price, lang, restaurant)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onQuickAdd(item, item.variants?.[0]);
                            }}
                            className="inline-flex h-7 w-7 items-center justify-center"
                            style={primaryBtnStyle}
                            aria-label={copy.addToCart}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // 6. COMPACT RECEIPT / POS COUNTER (Rapid High-Density Ordering)
  return (
    <div className="min-h-full overflow-x-hidden" style={basePageStyle}>
      <header
        className="border-b px-4 py-5 sm:px-6"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-black sm:text-2xl">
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
              className="w-full border py-1.5 ps-9 pe-3 text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--color-base-100)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </div>
        </div>

        <div className="mx-auto mt-4 flex max-w-5xl items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className="shrink-0 px-3 py-1.5 text-xs font-bold whitespace-nowrap"
            style={
              activeCategory === 'all'
                ? primaryBtnStyle
                : {
                    backgroundColor: 'var(--color-base-100)',
                    border: '1px solid var(--color-base-300)',
                    borderRadius: 'var(--radius-btn)',
                  }
            }
          >
            {copy.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className="shrink-0 px-3 py-1.5 text-xs font-bold whitespace-nowrap"
              style={
                activeCategory === cat.id
                  ? primaryBtnStyle
                  : {
                      backgroundColor: 'var(--color-base-100)',
                      border: '1px solid var(--color-base-300)',
                      borderRadius: 'var(--radius-btn)',
                    }
              }
            >
              {isAr ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {filteredItems.length === 0 ? (
          <div className="border border-dashed p-10 text-center" style={surfaceStyle}>
            <UtensilsCrossed className="mx-auto mb-2 h-7 w-7 opacity-50" />
            <p className="text-sm font-bold">{copy.emptyMenuTitle}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="flex cursor-pointer items-center justify-between gap-3 border p-2.5 transition hover:opacity-95"
                style={surfaceStyle}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">
                      {isAr ? item.nameAr : item.nameEn}
                    </h3>
                    <p className="line-clamp-1 text-[11px] opacity-65">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] opacity-55 tabular-nums">
                      {item.prepTimeMinutes && (
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="h-3 w-3" />
                          {item.prepTimeMinutes} {copy.minutes}
                        </span>
                      )}
                      {item.variants && item.variants.length > 0 && (
                        <span className="inline-flex items-center gap-0.5">
                          <Layers className="h-3 w-3" />
                          {item.variants.length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className="text-sm font-black tabular-nums"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {formatPrice(item.price, lang, restaurant)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAdd(item, item.variants?.[0]);
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center"
                    style={primaryBtnStyle}
                    aria-label={copy.addToCart}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
