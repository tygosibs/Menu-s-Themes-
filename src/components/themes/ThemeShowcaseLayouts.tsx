import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Layers,
  MapPin,
  Menu as MenuIcon,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import { Menu3DBrochure } from './Menu3DBrochure';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { IMG_COFFEE, IMG_DESSERT, IMG_GRILL, IMG_HERO_FEAST } from '../../data/seedData';
import { ThemeId } from '../../types/menu';

interface ExtendedThemeProps extends ThemeComponentProps {
  themeId: ThemeId;
}

export const ThemeShowcaseLayouts: React.FC<ExtendedThemeProps> = ({
  themeId,
  restaurant,
  categories,
  items,
  lang,
  isAnimated,
  onSelectItem,
  onQuickAdd,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Cover Gate state for street-grill ("Welcome Cover Gate & Arch Cards")
  const [gateEntered, setGateEntered] = useState(false);

  // Floating Bottom Dock Drawer state for patisserie-atelier
  const [bottomDrawerOpen, setBottomDrawerOpen] = useState(false);

  // Collapsible Accordion state for asian-izakaya
  const [expandedCatIds, setExpandedCatIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    categories.slice(0, 2).forEach((c) => {
      initial[c.id] = true;
    });
    return initial;
  });

  // Floating Command Index Modal state for rooftop-lounge
  const [commandModalOpen, setCommandModalOpen] = useState(false);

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

  if (themeId === 'brochure-3d') {
    return (
      <Menu3DBrochure
        restaurant={restaurant}
        categories={categories}
        items={items}
        lang={lang}
        onSelectItem={onSelectItem}
        onQuickAdd={onQuickAdd}
      />
    );
  }

  const Card = isAnimated ? motion.article : 'article';

  const toggleAccordionCat = (catId: string) => {
    setExpandedCatIds((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  // ===========================================================================
  // 1. ARCHITECTURAL BENTO SHOWCASE (7/5 Spotlight Hero + 4-Col Dense Mosaic)
  // ===========================================================================
  if (themeId === 'bento-showcase') {
    const heroDish = filteredItems[0];
    const restDishes = filteredItems.slice(1);
    return (
      <div
        className="min-h-full"
        style={{
          backgroundColor: 'var(--color-base-100)',
          color: 'var(--color-base-content)',
        }}
      >
        <header
          className="border-b px-5 py-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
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
                className="w-full rounded-lg border py-2 ps-9 pe-3 text-sm focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-base-100)',
                  borderColor: 'var(--color-base-300)',
                }}
              />
            </div>
          </div>
          <div className="mx-auto mt-4 flex max-w-6xl items-center gap-2 overflow-x-auto overscroll-x-contain no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="shrink-0 px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition"
              style={{
                borderRadius: 'var(--radius-btn)',
                backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-100)',
                color: activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                border: '1px solid var(--color-base-300)',
              }}
            >
              {copy.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className="shrink-0 px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  backgroundColor: activeCategory === cat.id ? 'var(--color-primary)' : 'var(--color-base-100)',
                  color: activeCategory === cat.id ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                  border: '1px solid var(--color-base-300)',
                }}
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-6xl space-y-5 px-5 py-6">
          {heroDish && (
            <div
              onClick={() => onSelectItem(heroDish)}
              className="grid cursor-pointer grid-cols-1 overflow-hidden border md:grid-cols-12"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <div className="md:col-span-7">
                <FoodMedia
                  imageUrl={heroDish.imageUrl}
                  videoUrl={heroDish.videoUrl}
                  alt={isAr ? heroDish.nameAr : heroDish.nameEn}
                  aspectClass="aspect-[16/9] md:h-full md:aspect-auto"
                />
              </div>
              <div className="flex flex-col justify-between p-6 md:col-span-5">
                <div className="space-y-2">
                  <p className="text-xs font-semibold" style={{ color: 'var(--primary-color)' }}>
                    {copy.featured}
                  </p>
                  <h2 className="text-2xl font-extrabold leading-tight">
                    {isAr ? heroDish.nameAr : heroDish.nameEn}
                  </h2>
                  <p className="text-sm leading-relaxed opacity-75">
                    {isAr ? heroDish.descriptionAr : heroDish.descriptionEn}
                  </p>
                </div>
                <div
                  className="mt-6 flex items-center justify-between border-t pt-4"
                  style={{ borderColor: 'var(--color-base-300)' }}
                >
                  <span className="text-lg font-extrabold tabular-nums">
                    {formatPrice(heroDish.price, lang, restaurant)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickAdd(heroDish, heroDish.variants?.[0]);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-primary-content)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    <span>{copy.addToCart}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {restDishes.map((item, idx) => (
              <Card
                key={item.id}
                {...(isAnimated
                  ? {
                      initial: { opacity: 0, y: 8 },
                      animate: { opacity: 1, y: 0 },
                      transition: { duration: 0.2, delay: Math.min(idx * 0.02, 0.2) },
                    }
                  : {})}
                onClick={() => onSelectItem(item)}
                className="group flex cursor-pointer flex-col overflow-hidden border"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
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
                    <p className="mt-1 line-clamp-2 text-[11px] opacity-65">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between pt-2">
                    <span className="text-sm font-extrabold tabular-nums">
                      {formatPrice(item.price, lang, restaurant)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickAdd(item, item.variants?.[0]);
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center"
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-primary-content)',
                        borderRadius: 'var(--radius-btn)',
                      }}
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

  // ===========================================================================
  // 2. WELCOME COVER GATE & ARCH CARDS (street-grill)
  // Entry Mechanic: Opens with Full Cover Gate -> Click "Open Menu" to reveal Arch Grid
  // ===========================================================================
  if (themeId === 'street-grill') {
    const cleanWhatsapp = restaurant.whatsapp.replace(/[^\d]/g, '');

    if (!gateEntered) {
      return (
        <div
          className="relative flex min-h-[78dvh] flex-col items-center justify-center overflow-hidden px-5 py-12 text-center"
          style={{
            backgroundColor: 'var(--color-base-100)',
            color: 'var(--color-base-content)',
          }}
        >
          <img
            src={restaurant.coverImageUrl || IMG_GRILL}
            alt={isAr ? restaurant.nameAr : restaurant.nameEn}
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />

          <div
            className="relative z-10 w-full max-w-lg space-y-5 border p-7 shadow-2xl backdrop-blur-md sm:p-10"
            style={{
              backgroundColor: 'var(--color-base-200)',
              borderColor: 'var(--color-primary)',
              borderRadius: 'var(--radius-box)',
            }}
          >
            <div className="mx-auto h-24 w-24 overflow-hidden rounded-t-full rounded-b-xl border-2 p-1" style={{ borderColor: 'var(--color-primary)' }}>
              <img
                src={restaurant.logoUrl || IMG_GRILL}
                alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-t-full rounded-b-lg object-cover"
              />
            </div>

            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase" style={{ color: 'var(--color-accent)' }}>
                <Flame className="h-3.5 w-3.5" />
                <span>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</span>
              </p>
              <h1 className="text-3xl font-black sm:text-4xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="text-sm opacity-75">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
              <p className="text-xs opacity-60">
                <MapPin className="me-1 inline h-3.5 w-3.5" />
                {isAr ? restaurant.addressAr : restaurant.addressEn}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setGateEntered(true)}
              className="flex w-full items-center justify-center gap-2 py-3.5 text-sm font-black shadow-lg transition hover:scale-[1.01] hover:opacity-95"
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-primary-content)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>{isAr ? `تصفح المنيو الكامل (${items.length} صنف)` : `Open Full Menu (${items.length} Items)`}</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <a
                href={`tel:${restaurant.phone}`}
                className="inline-flex items-center justify-center gap-1.5 border py-2 font-semibold transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{copy.callUs}</span>
              </a>
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 border py-2 font-semibold transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{copy.orderWhatsapp}</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className="min-h-full"
        style={{
          backgroundColor: 'var(--color-base-100)',
          color: 'var(--color-base-content)',
        }}
      >
        <header
          className="border-b px-5 py-5"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGateEntered(false)}
                className="border px-3 py-1.5 text-xs font-bold transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-primary)',
                  color: 'var(--color-primary)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                {isAr ? 'بوابة الغلاف' : 'Cover Gate'}
              </button>
              <h1 className="text-xl font-extrabold sm:text-2xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 opacity-50" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full border py-1.5 ps-9 pe-3 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-base-100)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </div>
          </div>

          <div className="mx-auto mt-4 flex max-w-6xl items-center gap-2 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="shrink-0 px-3.5 py-2 text-xs font-bold whitespace-nowrap transition"
              style={{
                borderRadius: 'var(--radius-btn)',
                backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-100)',
                color: activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                border: '1px solid var(--color-base-300)',
              }}
            >
              {copy.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className="shrink-0 px-3.5 py-2 text-xs font-bold whitespace-nowrap transition"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  backgroundColor: activeCategory === cat.id ? 'var(--color-primary)' : 'var(--color-base-100)',
                  color: activeCategory === cat.id ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                  border: '1px solid var(--color-base-300)',
                }}
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </header>

        {/* Arch-Framed Menu Grid */}
        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-5 py-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group flex cursor-pointer flex-col overflow-hidden border p-4 transition hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <div className="overflow-hidden rounded-t-full rounded-b-xl border" style={{ borderColor: 'var(--color-base-300)' }}>
                <FoodMedia
                  imageUrl={item.imageUrl}
                  videoUrl={item.videoUrl}
                  alt={isAr ? item.nameAr : item.nameEn}
                  aspectClass="aspect-[4/3]"
                />
              </div>
              <div className="mt-4 flex flex-1 flex-col justify-between text-center">
                <div>
                  <h3 className="text-base font-extrabold">
                    {isAr ? item.nameAr : item.nameEn}
                  </h3>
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
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold"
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
            </div>
          ))}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 3. FLOATING BOTTOM DOCK + CATEGORY DRAWER (patisserie-atelier)
  // Entry / Navigation: Clean header + Circular Thumbs + Sticky Bottom Dock that pops up a Category Drawer
  // ===========================================================================
  if (themeId === 'patisserie-atelier') {
    const activeCatObj = categories.find((c) => c.id === activeCategory);
    return (
      <div
        className="relative min-h-full pb-24"
        style={{
          backgroundColor: 'var(--color-base-100)',
          color: 'var(--color-base-content)',
        }}
      >
        <header
          className="border-b px-5 py-6 text-center"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto max-w-2xl space-y-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
              {isAr ? restaurant.hoursAr : restaurant.hoursEn}
            </p>
            <h1
              className="text-3xl font-bold sm:text-4xl"
              style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
            >
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="text-sm opacity-75">
              {isAr ? restaurant.taglineAr : restaurant.taglineEn}
            </p>
            <div className="relative mx-auto mt-4 max-w-md">
              <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 opacity-50" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full rounded-full border py-2 ps-10 pe-4 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-base-100)',
                  borderColor: 'var(--color-base-300)',
                }}
              />
            </div>
          </div>
        </header>

        {/* Circular Thumbnail Cards Grid */}
        <main className="mx-auto grid max-w-5xl grid-cols-1 gap-5 px-5 py-8 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group flex cursor-pointer items-center gap-4 border p-4 transition hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <div
                className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 sm:h-28 sm:w-28"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                <img
                  src={item.imageUrl || IMG_DESSERT}
                  alt={isAr ? item.nameAr : item.nameEn}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <h3 className="truncate text-base font-bold">{isAr ? item.nameAr : item.nameEn}</h3>
                  <p className="mt-1 line-clamp-2 text-xs opacity-65">
                    {isAr ? item.descriptionAr : item.descriptionEn}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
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
                    className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-primary-content)',
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{copy.addToCart}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </main>

        {/* Sticky Floating Bottom Dock */}
        <div className="sticky bottom-4 z-30 mx-auto flex w-fit max-w-[92vw] items-center gap-2 rounded-full border px-3 py-2 shadow-2xl backdrop-blur-md"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-primary)',
          }}
        >
          <button
            type="button"
            onClick={() => setBottomDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-primary-content)',
            }}
          >
            <MenuIcon className="h-4 w-4" />
            <span>
              {activeCatObj
                ? isAr
                  ? activeCatObj.nameAr
                  : activeCatObj.nameEn
                : copy.allCategories}
            </span>
          </button>
          <span className="px-2 text-xs font-bold tabular-nums opacity-75">
            {filteredItems.length} {isAr ? 'أصناف' : 'dishes'}
          </span>
        </div>

        {/* Slide-Up Category Drawer Sheet */}
        {bottomDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
            onClick={() => setBottomDrawerOpen(false)}
          >
            <div
              className="w-full max-w-xl rounded-t-3xl border-t p-6 shadow-2xl"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                color: 'var(--color-base-content)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold">
                  {isAr ? 'اختر قسم المنيو' : 'Choose Menu Section'}
                </h2>
                <button
                  type="button"
                  onClick={() => setBottomDrawerOpen(false)}
                  className="rounded-full p-1.5 hover:opacity-75"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setBottomDrawerOpen(false);
                  }}
                  className="rounded-xl border px-3 py-2.5 text-start text-xs font-bold"
                  style={{
                    backgroundColor:
                      activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-100)',
                    color:
                      activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                    borderColor: 'var(--color-base-300)',
                  }}
                >
                  {copy.allCategories} ({items.length})
                </button>
                {categories.map((cat) => {
                  const count = items.filter((i) => i.categoryId === cat.id).length;
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setBottomDrawerOpen(false);
                      }}
                      className="rounded-xl border px-3 py-2.5 text-start text-xs font-bold"
                      style={{
                        backgroundColor: active ? 'var(--color-primary)' : 'var(--color-base-100)',
                        color: active ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                        borderColor: 'var(--color-base-300)',
                      }}
                    >
                      {isAr ? cat.nameAr : cat.nameEn} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===========================================================================
  // 4. COLLAPSIBLE ACCORDION CHAPTERS MENU (asian-izakaya)
  // Navigation Mechanic: Expand/Collapse category drawers with telemetry metrics
  // ===========================================================================
  if (themeId === 'asian-izakaya') {
    const expandAll = () => {
      const next: Record<string, boolean> = {};
      categories.forEach((c) => {
        next[c.id] = true;
      });
      setExpandedCatIds(next);
    };

    const collapseAll = () => setExpandedCatIds({});

    return (
      <div
        className="min-h-full"
        style={{
          backgroundColor: 'var(--color-base-100)',
          color: 'var(--color-base-content)',
        }}
      >
        <header
          className="border-b px-5 py-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="text-xs opacity-70">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full rounded border py-1.5 ps-8 pe-3 text-xs focus:outline-none"
                  style={{
                    backgroundColor: 'var(--color-base-100)',
                    borderColor: 'var(--color-base-300)',
                  }}
                />
              </div>
              <button
                type="button"
                onClick={expandAll}
                className="rounded border px-2.5 py-1.5 text-[11px] font-semibold"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                {isAr ? 'فتح الكل' : 'Expand All'}
              </button>
              <button
                type="button"
                onClick={collapseAll}
                className="rounded border px-2.5 py-1.5 text-[11px] font-semibold"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                {isAr ? 'طي الكل' : 'Collapse'}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl space-y-3 px-5 py-6">
          {categories.map((cat) => {
            const catItems = filteredItems.filter((i) => i.categoryId === cat.id);
            if (catItems.length === 0) return null;
            const isOpen = searchQuery.trim().length > 0 ? true : Boolean(expandedCatIds[cat.id]);

            return (
              <section
                key={cat.id}
                className="overflow-hidden border"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: isOpen ? 'var(--color-primary)' : 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleAccordionCat(cat.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:opacity-90"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={catItems[0].imageUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-extrabold">
                        {isAr ? cat.nameAr : cat.nameEn}
                      </h2>
                      <p className="text-[11px] opacity-65 tabular-nums">
                        {catItems.length} {isAr ? 'أطباق متوفرة' : 'available plates'}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    style={{ color: 'var(--color-primary)' }}
                  />
                </button>

                {isOpen && (
                  <div
                    className="grid grid-cols-1 gap-3 border-t p-4 md:grid-cols-2"
                    style={{ borderColor: 'var(--color-base-300)' }}
                  >
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => onSelectItem(item)}
                        className="flex cursor-pointer gap-3.5 border p-3 transition hover:-translate-y-0.5"
                        style={{
                          backgroundColor: 'var(--color-base-100)',
                          borderColor: 'var(--color-base-300)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <img
                          src={item.imageUrl}
                          alt={isAr ? item.nameAr : item.nameEn}
                          referrerPolicy="no-referrer"
                          className="h-20 w-20 shrink-0 rounded object-cover"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="truncate text-sm font-bold">
                                {isAr ? item.nameAr : item.nameEn}
                              </h3>
                              <span
                                className="shrink-0 text-sm font-extrabold tabular-nums"
                                style={{ color: 'var(--color-primary)' }}
                              >
                                {formatPrice(item.price, lang, restaurant)}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-1 text-xs opacity-65">
                              {isAr ? item.descriptionAr : item.descriptionEn}
                            </p>
                          </div>
                          <div className="mt-2 flex items-center justify-between pt-1">
                            <span className="inline-flex items-center gap-1 text-[11px] opacity-60 tabular-nums">
                              <Clock className="h-3 w-3" />
                              {item.prepTimeMinutes ?? 12} {copy.minutes}
                              {item.calories ? ` · ${item.calories} ${copy.calories}` : ''}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickAdd(item, item.variants?.[0]);
                              }}
                              className="rounded px-2.5 py-1 text-xs font-semibold"
                              style={{
                                backgroundColor: 'var(--color-primary)',
                                color: 'var(--color-primary-content)',
                              }}
                            >
                              + {copy.addToCart}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 5. FLOATING COMMAND INDEX MODAL NAVIGATOR (rooftop-lounge)
  // Navigation Mechanic: Atmospheric Panoramic Cover + Floating Index Button Opening Modal Navigator
  // ===========================================================================
  if (themeId === 'rooftop-lounge') {
    const activeCatLabel =
      activeCategory === 'all'
        ? copy.allCategories
        : (() => {
            const c = categories.find((cat) => cat.id === activeCategory);
            return c ? (isAr ? c.nameAr : c.nameEn) : copy.allCategories;
          })();

    return (
      <div
        className="relative min-h-full pb-20"
        style={{
          backgroundColor: 'var(--color-base-100)',
          color: 'var(--color-base-content)',
        }}
      >
        <header className="relative overflow-hidden border-b" style={{ borderColor: 'var(--color-base-300)' }}>
          <img
            src={restaurant.coverImageUrl || IMG_COFFEE}
            alt={restaurant.nameEn}
            referrerPolicy="no-referrer"
            className="h-56 w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/45 to-transparent p-6 text-white">
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-4">
              <div>
                <p
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                  style={{ color: 'var(--color-accent)' }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</span>
                </p>
                <h1 className="mt-1 text-3xl font-extrabold text-white">
                  {isAr ? restaurant.nameAr : restaurant.nameEn}
                </h1>
                <p className="mt-1 text-sm text-white/80">
                  {isAr ? restaurant.taglineAr : restaurant.taglineEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCommandModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-lg"
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-primary-content)',
                }}
              >
                <Compass className="h-4 w-4" />
                <span>{isAr ? `فهرس المنيو: ${activeCatLabel}` : `Menu Index: ${activeCatLabel}`}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-5 py-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group flex cursor-pointer flex-col overflow-hidden border backdrop-blur-sm transition hover:-translate-y-0.5"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <FoodMedia
                imageUrl={item.imageUrl}
                videoUrl={item.videoUrl}
                alt={isAr ? item.nameAr : item.nameEn}
                aspectClass="aspect-[4/3]"
              />
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h3 className="text-base font-bold">
                    {isAr ? item.nameAr : item.nameEn}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs opacity-70">
                    {isAr ? item.descriptionAr : item.descriptionEn}
                  </p>
                </div>
                <div
                  className="mt-4 flex items-center justify-between border-t pt-3"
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
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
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
            </div>
          ))}
        </main>

        {/* Floating Quick Jump FAB */}
        <button
          type="button"
          onClick={() => setCommandModalOpen(true)}
          className="sticky bottom-5 ms-5 z-30 inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold shadow-2xl transition hover:scale-105"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-primary-content)',
          }}
        >
          <Layers className="h-4 w-4" />
          <span>{isAr ? 'تصفح الأقسام السريع' : 'Quick Section Jump'}</span>
        </button>

        {/* Command Palette Navigator Modal */}
        {commandModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setCommandModalOpen(false)}
          >
            <div
              className="w-full max-w-md space-y-4 border p-5 shadow-2xl"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-primary)',
                borderRadius: 'var(--radius-box)',
                color: 'var(--color-base-content)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold">
                  {isAr ? 'الانتقال المباشر للأقسام والبحث' : 'Command Menu Navigator'}
                </h2>
                <button
                  type="button"
                  onClick={() => setCommandModalOpen(false)}
                  className="rounded-lg p-1 hover:opacity-75"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative">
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

              <div className="max-h-72 space-y-1.5 overflow-y-auto studio-scroll">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setCommandModalOpen(false);
                  }}
                  className="flex w-full items-center justify-between border px-3.5 py-2.5 text-xs font-bold"
                  style={{
                    borderRadius: 'var(--radius-btn)',
                    backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-100)',
                    color: activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                    borderColor: 'var(--color-base-300)',
                  }}
                >
                  <span>{copy.allCategories}</span>
                  <span className="tabular-nums">{items.length}</span>
                </button>
                {categories.map((cat) => {
                  const count = items.filter((i) => i.categoryId === cat.id).length;
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setCommandModalOpen(false);
                      }}
                      className="flex w-full items-center justify-between border px-3.5 py-2.5 text-xs font-bold"
                      style={{
                        borderRadius: 'var(--radius-btn)',
                        backgroundColor: active ? 'var(--color-primary)' : 'var(--color-base-100)',
                        color: active ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                        borderColor: 'var(--color-base-300)',
                      }}
                    >
                      <span className="flex items-center gap-2">
                        <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                        {isAr ? cat.nameAr : cat.nameEn}
                      </span>
                      <span className="tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===========================================================================
  // 6. CLASSIC TWO-COLUMN BISTRO LEDGER (classic-bistro)
  // ===========================================================================
  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      <header
        className="border-b-2 px-5 py-7"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-start">
          <div>
            <h1
              className="text-3xl font-bold"
              style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
            >
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="mt-1 text-xs opacity-70">
              {isAr ? restaurant.addressAr : restaurant.addressEn} ·{' '}
              {isAr ? restaurant.hoursAr : restaurant.hoursEn}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs opacity-75">
            <MapPin className="h-4 w-4" />
            <span className="tabular-nums">{restaurant.phone}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        {categories.map((cat) => {
          const catItems = filteredItems.filter((i) => i.categoryId === cat.id);
          if (catItems.length === 0) return null;
          return (
            <section
              key={cat.id}
              className="border p-5 sm:p-6"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <div
                className="mb-4 flex items-baseline justify-between border-b pb-2"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                <h2
                  className="text-xl font-bold"
                  style={{ color: 'var(--color-primary)' }}
                >
                  {isAr ? cat.nameAr : cat.nameEn}
                </h2>
                <span className="text-xs opacity-55 tabular-nums">
                  {catItems.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className="flex cursor-pointer items-center justify-between gap-3 border-b border-dotted pb-2.5 transition hover:opacity-85"
                    style={{ borderColor: 'var(--color-base-300)' }}
                  >
                    <img
                      src={item.imageUrl || IMG_HERO_FEAST}
                      alt={isAr ? item.nameAr : item.nameEn}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-bold">
                        {isAr ? item.nameAr : item.nameEn}
                      </h3>
                      <p className="line-clamp-1 text-xs opacity-65">
                        {isAr ? item.descriptionAr : item.descriptionEn}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-extrabold tabular-nums">
                        {formatPrice(item.price, lang, restaurant)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(item, item.variants?.[0]);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center"
                        style={{
                          backgroundColor: 'var(--color-primary)',
                          color: 'var(--color-primary-content)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                        aria-label={copy.addToCart}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
};
