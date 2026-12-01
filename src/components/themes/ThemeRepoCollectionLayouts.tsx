import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BellRing,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Flame,
  Grid3X3,
  Layers,
  MapPin,
  Minus,
  Phone,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import {
  DietaryTag,
  MagicMotionPreset,
  MenuItem,
  ThemeLayoutType,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { PromotionSlider } from '../promotions/PromotionBanners';
import { BorderBeam, ShimmerHighlight } from '../motion/MagicPrimitives';
import { DishWebGLStage } from '../three/DishWebGLStage';
import { playWaiterBellChime } from '../../utils/soundEffects';
import { IMG_HERO_FEAST } from '../../data/seedData';

interface RepoLayoutsProps extends ThemeComponentProps {
  layoutType: ThemeLayoutType;
  motionPreset?: MagicMotionPreset;
  itemQuantities?: Record<string, number>;
  onStepItemQty?: (item: MenuItem, delta: number) => void;
}

export const ThemeRepoCollectionLayouts: React.FC<RepoLayoutsProps> = ({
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
  itemQuantities = {},
  onStepItemQty,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeDietary, setActiveDietary] = useState<'all' | DietaryTag>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Atlas QR Table Service state
  const [serviceRequestSent, setServiceRequestSent] = useState<string | null>(null);

  // Tailwind Food Promo Copy state
  const [copiedPromoCode, setCopiedPromoCode] = useState(false);

  // Digital Menu Pro inline variant tracking per item ID
  const [inlineVariants, setInlineVariants] = useState<Record<string, string>>({});

  // Classic Reserve Sheet reservation state
  const [reserveName, setReserveName] = useState('');
  const [reserveGuests, setReserveGuests] = useState('4');
  const [reserveTime, setReserveTime] = useState('20:30');
  const [reserveConfirmed, setReserveConfirmed] = useState(false);

  // AR Spatial 3D stage state
  const [stageItemId, setStageItemId] = useState<string>(items[0]?.id ?? '');
  const [stageEngine, setStageEngine] = useState<'webgl' | 'ar-card'>('webgl');
  const [stageAngle, setStageAngle] = useState<number>(12);
  const [stageZoom, setStageZoom] = useState<boolean>(false);
  const [showArGrid, setShowArGrid] = useState<boolean>(true);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (activeDietary !== 'all') {
        const matchesFeatured = activeDietary === 'popular' && (item.isFeatured || item.isSpecial);
        const matchesChef = activeDietary === 'chef-pick' && item.isFeatured;
        const matchesTag = item.dietaryTags?.includes(activeDietary);
        if (!matchesTag && !matchesFeatured && !matchesChef) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [items, activeCategory, activeDietary, searchQuery]);

  const Card = isAnimated ? motion.article : 'article';
  const showBeam = isAnimated && motionPreset === 'border-beam';
  const showShimmer = isAnimated && motionPreset === 'shimmer';

  const pageStyle: React.CSSProperties = {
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

  const renderQtyControl = (item: MenuItem) => {
    const qty = itemQuantities[item.id] ?? 0;
    if (qty > 0 && onStepItemQty && (!item.variants || item.variants.length === 0)) {
      return (
        <div
          className="inline-flex items-center gap-1 border px-1 py-0.5"
          style={{
            backgroundColor: 'var(--color-base-100)',
            borderColor: 'var(--color-primary)',
            borderRadius: 'var(--radius-btn)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onStepItemQty(item, -1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded transition hover:opacity-75"
            aria-label="Decrease"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-5 text-center text-xs font-extrabold tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => onStepItemQty(item, 1)}
            className="inline-flex h-7 w-7 items-center justify-center rounded transition hover:opacity-75"
            style={{ color: 'var(--color-primary)' }}
            aria-label="Increase"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      );
    }

    return (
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
        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold transition hover:opacity-95 disabled:opacity-45 whitespace-nowrap"
        style={primaryBtnStyle}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{copy.addToCart}</span>
      </button>
    );
  };

  // =========================================================================
  // 1. ATLAS QR HUB (Inspired by ildrm/atlas-qr-menu-service)
  // =========================================================================
  if (layoutType === 'atlas-qr-hub') {
    const handleServiceCall = (serviceLabel: string) => {
      playWaiterBellChime(true);
      setServiceRequestSent(serviceLabel);
      window.setTimeout(() => setServiceRequestSent(null), 3200);
    };

    const dietaryOptions: Array<{ id: 'all' | DietaryTag; labelAr: string; labelEn: string }> = [
      { id: 'all', labelAr: 'الكل', labelEn: 'All' },
      { id: 'popular', labelAr: 'الأكثر طلباً', labelEn: 'Popular' },
      { id: 'chef-pick', labelAr: 'اختيار الشيف', labelEn: "Chef's Pick" },
      { id: 'spicy', labelAr: 'حار', labelEn: 'Spicy' },
      { id: 'vegetarian', labelAr: 'نباتي', labelEn: 'Vegetarian' },
    ];

    return (
      <div className="min-h-full overflow-x-hidden" style={pageStyle}>
        <header
          className="border-b px-4 py-5 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3.5">
              {restaurant.logoUrl && (
                <img
                  src={restaurant.logoUrl}
                  alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 border object-cover"
                  style={{
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                />
              )}
              <div>
                <h1 className="text-xl font-extrabold sm:text-2xl">
                  {isAr ? restaurant.nameAr : restaurant.nameEn}
                </h1>
                <p className="mt-0.5 text-xs opacity-75">
                  {isAr ? restaurant.addressAr : restaurant.addressEn} ·{' '}
                  {isAr ? restaurant.hoursAr : restaurant.hoursEn}
                </p>
              </div>
            </div>

            {/* Table Quick-Service Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleServiceCall(isAr ? 'تم استدعاء الويتر لطاولتك' : 'Waiter notified for your table')
                }
                className="inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-semibold transition hover:opacity-85 whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--color-base-100)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <BellRing className="h-3.5 w-3.5" style={{ color: 'var(--color-primary)' }} />
                <span>{isAr ? 'نداء الويتر' : 'Call Waiter'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleServiceCall(isAr ? 'تم إرسال طلب الفاتورة' : 'Bill request sent to counter')
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition hover:opacity-95 whitespace-nowrap"
                style={primaryBtnStyle}
              >
                <span>{isAr ? 'طلب الشيك' : 'Request Bill'}</span>
              </button>
            </div>
          </div>

          {serviceRequestSent && (
            <div
              className="mx-auto mt-3 flex max-w-6xl items-center gap-2 border px-3.5 py-2 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-base-100)',
                borderColor: 'var(--color-primary)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <Check className="h-4 w-4 shrink-0" style={{ color: 'var(--color-primary)' }} />
              <span>{serviceRequestSent}</span>
            </div>
          )}

          {/* Category + Dietary Filter Strip */}
          <div className="mx-auto mt-4 flex max-w-6xl flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="shrink-0 border px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                style={
                  activeCategory === 'all'
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        borderColor: 'var(--color-base-300)',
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
                  className="shrink-0 border px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  style={
                    activeCategory === cat.id
                      ? primaryBtnStyle
                      : {
                          backgroundColor: 'var(--color-base-100)',
                          borderColor: 'var(--color-base-300)',
                          borderRadius: 'var(--radius-btn)',
                        }
                  }
                >
                  {isAr ? cat.nameAr : cat.nameEn}
                </button>
              ))}
            </div>

            <div className="relative w-full shrink-0 sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 start-3 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full border py-1.5 ps-8 pe-3 text-xs focus:outline-none"
                style={{
                  backgroundColor: 'var(--color-base-100)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </div>
          </div>

          <div className="mx-auto mt-2.5 flex max-w-6xl items-center gap-1.5 overflow-x-auto overscroll-x-contain no-scrollbar">
            {dietaryOptions.map((opt) => {
              const active = activeDietary === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveDietary(opt.id)}
                  className="shrink-0 border px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap"
                  style={{
                    borderRadius: 'var(--radius-btn)',
                    backgroundColor: active ? 'var(--color-secondary)' : 'transparent',
                    color: active ? '#FFFFFF' : 'var(--color-base-content)',
                    borderColor: active ? 'var(--color-secondary)' : 'var(--color-base-300)',
                  }}
                >
                  {isAr ? opt.labelAr : opt.labelEn}
                </button>
              );
            })}
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <PromotionSlider promotions={promotions} lang={lang} />
        </div>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                className="relative flex cursor-pointer items-center gap-3.5 overflow-hidden border p-3 transition hover:-translate-y-0.5"
                style={surfaceStyle}
              >
                {showBeam && item.isFeatured && <BorderBeam />}
                <div className="w-24 shrink-0 overflow-hidden rounded-lg">
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    videoUrl={item.videoUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    aspectClass="aspect-square"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="truncate text-sm font-bold sm:text-base">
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
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] opacity-60 tabular-nums">
                      {item.prepTimeMinutes ? `${item.prepTimeMinutes} ${copy.minutes}` : ''}
                      {item.prepTimeMinutes && item.calories ? ' · ' : ''}
                      {item.calories ? `${item.calories} ${copy.calories}` : ''}
                    </span>
                    {renderQtyControl(item)}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 2. COMBO DEAL BUILDER (Inspired by KmohadeseK/Tailwind-Food-Project)
  // =========================================================================
  if (layoutType === 'combo-deal-builder') {
    const leadPromo = promotions.find((p) => p.active);

    const handleCopyPromo = () => {
      if (!leadPromo?.code) return;
      navigator.clipboard?.writeText(leadPromo.code).catch(() => {});
      setCopiedPromoCode(true);
      window.setTimeout(() => setCopiedPromoCode(false), 1800);
    };

    return (
      <div className="min-h-full overflow-x-hidden" style={pageStyle}>
        <section
          className="relative overflow-hidden border-b px-4 py-7 sm:px-6"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          {showShimmer && <ShimmerHighlight />}
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-3 lg:col-span-7">
              <p className="text-xs font-bold" style={{ color: 'var(--color-primary)' }}>
                {isAr ? restaurant.hoursAr : restaurant.hoursEn}
              </p>
              <h1 className="text-2xl font-black leading-tight text-balance sm:text-4xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="max-w-xl text-sm opacity-75">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>

              {leadPromo && (
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border p-3"
                  style={{
                    backgroundColor: 'var(--color-base-100)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">
                      {isAr ? leadPromo.titleAr : leadPromo.titleEn}
                    </p>
                    <p className="truncate text-[11px] opacity-70">
                      {isAr ? leadPromo.subtitleAr : leadPromo.subtitleEn}
                    </p>
                  </div>
                  {leadPromo.code && (
                    <button
                      type="button"
                      onClick={handleCopyPromo}
                      className="inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold tabular-nums transition whitespace-nowrap"
                      style={primaryBtnStyle}
                    >
                      {copiedPromoCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedPromoCode ? copy.copied : leadPromo.code}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div
                className="overflow-hidden border lg:h-full"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <img
                  src={restaurant.coverImageUrl || IMG_HERO_FEAST}
                  alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover lg:h-full"
                />
              </div>
            </div>
          </div>

          <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="shrink-0 border px-3.5 py-2 text-xs font-bold whitespace-nowrap"
                style={
                  activeCategory === 'all'
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        borderColor: 'var(--color-base-300)',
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
                  className="shrink-0 border px-3.5 py-2 text-xs font-bold whitespace-nowrap"
                  style={
                    activeCategory === cat.id
                      ? primaryBtnStyle
                      : {
                          backgroundColor: 'var(--color-base-100)',
                          borderColor: 'var(--color-base-300)',
                          borderRadius: 'var(--radius-btn)',
                        }
                  }
                >
                  {isAr ? cat.nameAr : cat.nameEn}
                </button>
              ))}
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
        </section>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item, idx) => (
              <Card
                key={item.id}
                {...(isAnimated
                  ? {
                      initial: { opacity: 0, y: 8 },
                      animate: { opacity: 1, y: 0 },
                      transition: { duration: 0.2, delay: Math.min(idx * 0.03, 0.25) },
                    }
                  : {})}
                onClick={() => onSelectItem(item)}
                className="relative flex cursor-pointer flex-col overflow-hidden border transition hover:-translate-y-0.5"
                style={surfaceStyle}
              >
                {showBeam && item.isSpecial && <BorderBeam />}
                <FoodMedia
                  imageUrl={item.imageUrl}
                  videoUrl={item.videoUrl}
                  alt={isAr ? item.nameAr : item.nameEn}
                  aspectClass="aspect-[4/3]"
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] opacity-65 tabular-nums">
                      <span>
                        {item.prepTimeMinutes ? `${item.prepTimeMinutes} ${copy.minutes}` : ''}
                      </span>
                      <span>
                        {item.calories ? `${item.calories} ${copy.calories}` : ''}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-extrabold leading-snug">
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
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span
                        className="text-base font-black"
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
                    {renderQtyControl(item)}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 3. BLOOM EDITORIAL LOUNGE (Inspired by bloomtpl/Next.js-Restaurant-Template)
  // =========================================================================
  if (layoutType === 'bloom-editorial-lounge') {
    const signatureItems = items.filter((i) => i.isFeatured).slice(0, 3);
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
      <div className="min-h-full overflow-x-hidden" style={pageStyle}>
        <section
          className="border-b px-5 py-8 sm:px-8 sm:py-10"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-4 lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider opacity-70">
                {isAr ? restaurant.addressAr : restaurant.addressEn}
              </p>
              <h1
                className="text-3xl font-bold leading-tight text-balance sm:text-5xl"
                style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
              >
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="max-w-lg text-sm leading-relaxed opacity-75">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs opacity-75">
                <span>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</span>
                <span aria-hidden="true">·</span>
                <a href={`tel:${restaurant.phone}`} className="font-semibold underline tabular-nums">
                  {restaurant.phone}
                </a>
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
                <img
                  src={restaurant.coverImageUrl || IMG_HERO_FEAST}
                  alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover lg:h-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Chef Signature 3-Up */}
        {signatureItems.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
            <h2
              className="mb-4 text-xl font-bold"
              style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
            >
              {copy.featured}
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {signatureItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="relative flex cursor-pointer flex-col overflow-hidden border transition hover:-translate-y-0.5"
                  style={surfaceStyle}
                >
                  {showBeam && <BorderBeam />}
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    videoUrl={item.videoUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-4">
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
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Chapters */}
        <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
          <div className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pb-2 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="shrink-0 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
              style={
                activeCategory === 'all'
                  ? primaryBtnStyle
                  : {
                      backgroundColor: 'var(--color-base-200)',
                      borderColor: 'var(--color-base-300)',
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
                className="shrink-0 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
                style={
                  activeCategory === cat.id
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-200)',
                        borderColor: 'var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }
                }
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </section>

        <main className="mx-auto max-w-6xl space-y-10 px-5 py-7 sm:px-8">
          {grouped.map(({ category, catItems }) => (
            <div key={category.id} className="space-y-4">
              <div
                className="flex items-baseline justify-between border-b pb-2"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                <h2
                  className="text-2xl font-bold"
                  style={{
                    color: 'var(--color-primary)',
                    fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif',
                  }}
                >
                  {isAr ? category.nameAr : category.nameEn}
                </h2>
                <span className="text-xs opacity-60 tabular-nums">{catItems.length}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className="flex cursor-pointer items-center justify-between gap-3 border p-3 transition hover:opacity-95"
                    style={surfaceStyle}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={isAr ? item.nameAr : item.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold">
                          {isAr ? item.nameAr : item.nameEn}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-xs opacity-70">
                          {isAr ? item.descriptionAr : item.descriptionEn}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className="text-sm font-extrabold tabular-nums"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        {formatPrice(item.price, lang, restaurant)}
                      </span>
                      {renderQtyControl(item)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </main>
      </div>
    );
  }

  // =========================================================================
  // 4. CLASSIC RESERVE SHEET (Inspired by jonathanrao99/Restaurant-Template)
  // =========================================================================
  if (layoutType === 'classic-reserve-sheet') {
    const cleanWa = restaurant.whatsapp.replace(/[^\d]/g, '');
    const waReserveUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      isAr
        ? `حجز طاولة في ${restaurant.nameAr}: الاسم ${reserveName || 'ضيف'} · عدد الأفراد ${reserveGuests} · الساعة ${reserveTime}`
        : `Table Reservation at ${restaurant.nameEn}: Name ${reserveName || 'Guest'} · Guests ${reserveGuests} · Time ${reserveTime}`
    )}`;

    return (
      <div className="min-h-full overflow-x-hidden" style={pageStyle}>
        <header
          className="border-b px-5 py-7 text-center"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto max-w-4xl space-y-2">
            <h1
              className="text-3xl font-bold sm:text-4xl"
              style={{ fontFamily: isAr ? 'Amiri, Cairo, serif' : '"Playfair Display", serif' }}
            >
              {isAr ? restaurant.nameAr : restaurant.nameEn}
            </h1>
            <p className="text-xs opacity-75">
              {isAr ? restaurant.addressAr : restaurant.addressEn} ·{' '}
              {isAr ? restaurant.hoursAr : restaurant.hoursEn}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="border px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                style={
                  activeCategory === 'all'
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        borderColor: 'var(--color-base-300)',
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
                  className="border px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  style={
                    activeCategory === cat.id
                      ? primaryBtnStyle
                      : {
                          backgroundColor: 'var(--color-base-100)',
                          borderColor: 'var(--color-base-300)',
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

        <main className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-8 lg:grid-cols-12">
          {/* Classic Two-Column Ledger Menu */}
          <div className="space-y-6 lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="flex cursor-pointer items-start justify-between gap-3 border-b pb-3.5 transition hover:opacity-90"
                  style={{ borderColor: 'var(--color-base-300)' }}
                >
                  <img
                    src={item.imageUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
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
                    <p className="mt-1 line-clamp-2 text-xs opacity-70">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                    <div className="mt-2 flex justify-end">{renderQtyControl(item)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instant Table Reservation Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-16 space-y-4 border p-5" style={surfaceStyle}>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold">
                  {isAr ? 'احجز طاولتك الآن' : 'Reserve Your Table'}
                </h2>
                <p className="text-xs opacity-70">
                  {isAr
                    ? 'أكد حجزك مباشرة مع المطعم بدون أي انتظار.'
                    : 'Send your table booking directly to our host stand.'}
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <span className="font-semibold">{copy.customerName}</span>
                  <input
                    type="text"
                    value={reserveName}
                    onChange={(e) => setReserveName(e.target.value)}
                    placeholder={isAr ? 'الاسم الكريم' : 'Your full name'}
                    className="w-full border px-3 py-2 focus:outline-none"
                    style={{
                      backgroundColor: 'var(--color-base-100)',
                      borderColor: 'var(--color-base-300)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block space-y-1">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Users className="h-3.5 w-3.5" />
                      {isAr ? 'عدد الضيوف' : 'Guests'}
                    </span>
                    <select
                      value={reserveGuests}
                      onChange={(e) => setReserveGuests(e.target.value)}
                      className="w-full border px-2.5 py-2 focus:outline-none tabular-nums"
                      style={{
                        backgroundColor: 'var(--color-base-100)',
                        borderColor: 'var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      {['1', '2', '3', '4', '6', '8', '10+'].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {isAr ? 'الموعد' : 'Time'}
                    </span>
                    <input
                      type="time"
                      value={reserveTime}
                      onChange={(e) => setReserveTime(e.target.value)}
                      className="w-full border px-2.5 py-2 focus:outline-none tabular-nums"
                      style={{
                        backgroundColor: 'var(--color-base-100)',
                        borderColor: 'var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    />
                  </label>
                </div>

                <a
                  href={waReserveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setReserveConfirmed(true)}
                  className="flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold transition hover:opacity-95"
                  style={primaryBtnStyle}
                >
                  <span>{isAr ? 'تأكيد الحجز عبر واتساب' : 'Book Table via WhatsApp'}</span>
                </a>

                {reserveConfirmed && (
                  <p className="text-[11px] font-semibold" style={{ color: 'var(--color-primary)' }}>
                    {isAr
                      ? 'تم تجهيز رسالة الحجز بنجاح.'
                      : 'Your table request is ready in WhatsApp.'}
                  </p>
                )}

                <div
                  className="flex items-center justify-between border-t pt-3 text-[11px] opacity-75"
                  style={{ borderColor: 'var(--color-base-300)' }}
                >
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {isAr ? restaurant.addressAr : restaurant.addressEn}
                  </span>
                  <a href={`tel:${restaurant.phone}`} className="inline-flex items-center gap-1 font-bold">
                    <Phone className="h-3 w-3" />
                    <span>{copy.callUs}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 5. DIGITAL INTERACTIVE PRO (amratansh12/digital-menu + boraini/react-restaurant-menu)
  // =========================================================================
  if (layoutType === 'digital-interactive-pro') {
    return (
      <div className="min-h-full overflow-x-hidden" style={pageStyle}>
        <header
          className="border-b px-4 py-5 sm:px-6"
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
                {isAr
                  ? 'اختر الحجم والإضافات مباشرة من الكارت قبل الإضافة للسلة'
                  : 'Configure portion sizes & add-ons directly on every dish card'}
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

          <div className="mx-auto mt-4 flex max-w-6xl items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="shrink-0 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
              style={
                activeCategory === 'all'
                  ? primaryBtnStyle
                  : {
                      backgroundColor: 'var(--color-base-100)',
                      borderColor: 'var(--color-base-300)',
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
                className="shrink-0 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
                style={
                  activeCategory === cat.id
                    ? primaryBtnStyle
                    : {
                        backgroundColor: 'var(--color-base-100)',
                        borderColor: 'var(--color-base-300)',
                        borderRadius: 'var(--radius-btn)',
                      }
                }
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const variants = item.variants ?? [];
              const selectedVarId = inlineVariants[item.id] ?? variants[0]?.id;
              const activeVar = variants.find((v) => v.id === selectedVarId) ?? variants[0];
              const livePrice = item.price + (activeVar?.priceDelta ?? 0);

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="relative flex cursor-pointer flex-col overflow-hidden border transition hover:-translate-y-0.5"
                  style={surfaceStyle}
                >
                  {showBeam && item.isFeatured && <BorderBeam />}
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    videoUrl={item.videoUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-2.5">
                      <div>
                        <h3 className="text-base font-bold">
                          {isAr ? item.nameAr : item.nameEn}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs opacity-70">
                          {isAr ? item.descriptionAr : item.descriptionEn}
                        </p>
                      </div>

                      {/* Inline Variant Buttons */}
                      {variants.length > 0 && (
                        <div
                          className="flex flex-wrap gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {variants.map((v) => {
                            const active = activeVar?.id === v.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() =>
                                  setInlineVariants((prev) => ({
                                    ...prev,
                                    [item.id]: v.id,
                                  }))
                                }
                                className="border px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap"
                                style={{
                                  borderRadius: 'var(--radius-btn)',
                                  backgroundColor: active
                                    ? 'var(--color-primary)'
                                    : 'var(--color-base-100)',
                                  color: active
                                    ? 'var(--color-primary-content)'
                                    : 'var(--color-base-content)',
                                  borderColor: active
                                    ? 'var(--color-primary)'
                                    : 'var(--color-base-300)',
                                }}
                              >
                                {isAr ? v.labelAr : v.labelEn}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {item.addons && item.addons.length > 0 && (
                        <p className="text-[11px] font-medium opacity-65">
                          <Layers className="me-1 inline h-3 w-3" />
                          {item.addons.length}{' '}
                          {isAr ? 'إضافات متاحة عند الضغط' : 'custom add-ons available'}
                        </p>
                      )}
                    </div>

                    <div
                      className="mt-4 flex items-center justify-between border-t pt-3"
                      style={{ borderColor: 'var(--color-base-300)' }}
                    >
                      <span
                        className="text-base font-extrabold tabular-nums"
                        style={{ color: 'var(--color-primary)' }}
                      >
                        {formatPrice(livePrice, lang, restaurant)}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAdd(item, activeVar);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold transition hover:opacity-95 whitespace-nowrap"
                        style={primaryBtnStyle}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{copy.addToCart}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 6. AR SPATIAL 3D TURNTABLE (erfan-mirasadi/MENU-3D + needle-engine/ar-restaurant-example)
  // =========================================================================
  const stageItem =
    items.find((i) => i.id === stageItemId) ?? filteredItems[0] ?? items[0];

  return (
    <div className="min-h-full overflow-x-hidden" style={pageStyle}>
      {/* Interactive 3D / AR Dish Turntable Stage */}
      {stageItem && (
        <section
          className="border-b px-4 py-6 sm:px-6 sm:py-8"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
          }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* 3D WebGL / AR Spatial Stage */}
            <div className="space-y-2.5 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold opacity-75">
                  {isAr ? 'وضع المعاينة الثلاثية:' : '3D Inspection Engine:'}
                </span>
                <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: 'var(--color-base-300)', backgroundColor: 'var(--color-base-100)' }}>
                  <button
                    type="button"
                    onClick={() => setStageEngine('webgl')}
                    className="rounded-md px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap"
                    style={stageEngine === 'webgl' ? primaryBtnStyle : undefined}
                  >
                    {isAr ? 'مجسم 3D WebGL' : '3D WebGL Model'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageEngine('ar-card')}
                    className="rounded-md px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap"
                    style={stageEngine === 'ar-card' ? primaryBtnStyle : undefined}
                  >
                    {isAr ? 'صورة AR 3D' : 'AR Photo Stage'}
                  </button>
                </div>
              </div>

              {stageEngine === 'webgl' ? (
                <DishWebGLStage item={stageItem} lang={lang} />
              ) : (
                <div className="perspective-1800">
                  <div
                    className="relative overflow-hidden border p-4 sm:p-6"
                    style={{
                      backgroundColor: 'var(--color-base-100)',
                      borderColor: 'var(--color-base-300)',
                      borderRadius: 'var(--radius-box)',
                    }}
                  >
                    {showArGrid && (
                      <div
                        className="pointer-events-none absolute inset-0 opacity-20"
                        style={{
                          backgroundImage:
                            'linear-gradient(to right, var(--color-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--color-primary) 1px, transparent 1px)',
                          backgroundSize: '28px 28px',
                          transform: 'perspective(500px) rotateX(45deg) scale(1.3)',
                        }}
                      />
                    )}

                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className="w-full max-w-sm overflow-hidden border shadow-2xl transition-transform duration-300 ease-out"
                        style={{
                          borderColor: 'var(--color-primary)',
                          borderRadius: 'var(--radius-box)',
                          transform: `rotateX(8deg) rotateY(${stageAngle}deg) scale(${
                            stageZoom ? 1.07 : 1
                          })`,
                        }}
                      >
                        <img
                          src={stageItem.imageUrl}
                          alt={isAr ? stageItem.nameAr : stageItem.nameEn}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>

                      <div className="mt-4 flex w-full max-w-sm flex-wrap items-center justify-between gap-2">
                        <label className="flex flex-1 items-center gap-2 text-xs">
                          <RotateCw className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--color-primary)' }} />
                          <input
                            type="range"
                            min={-28}
                            max={28}
                            value={stageAngle}
                            onChange={(e) => setStageAngle(Number(e.target.value))}
                            aria-label="3D Angle"
                            className="w-full accent-amber-500"
                          />
                        </label>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setShowArGrid((g) => !g)}
                            className="inline-flex h-8 w-8 items-center justify-center border text-xs transition"
                            style={
                              showArGrid
                                ? primaryBtnStyle
                                : {
                                    borderColor: 'var(--color-base-300)',
                                    borderRadius: 'var(--radius-btn)',
                                  }
                            }
                            title={isAr ? 'شبكة AR' : 'AR Spatial Grid'}
                          >
                            <Grid3X3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setStageZoom((z) => !z)}
                            className="inline-flex h-8 w-8 items-center justify-center border text-xs transition"
                            style={{
                              borderColor: 'var(--color-base-300)',
                              borderRadius: 'var(--radius-btn)',
                            }}
                            title={isAr ? 'تكبير 3D' : 'Toggle Zoom'}
                          >
                            {stageZoom ? (
                              <ZoomOut className="h-3.5 w-3.5" />
                            ) : (
                              <ZoomIn className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Stage Dish Details */}
            <div className="space-y-4 lg:col-span-6">
              <p
                className="inline-flex items-center gap-1.5 text-xs font-bold"
                style={{ color: 'var(--color-accent)' }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isAr ? 'معاينة الطبق ثلاثية الأبعاد' : '3D Spatial Dish Stage'}</span>
              </p>
              <h1 className="text-2xl font-black sm:text-3xl">
                {isAr ? stageItem.nameAr : stageItem.nameEn}
              </h1>
              <p className="text-sm leading-relaxed opacity-75">
                {isAr ? stageItem.descriptionAr : stageItem.descriptionEn}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs opacity-75 tabular-nums">
                {stageItem.prepTimeMinutes && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {stageItem.prepTimeMinutes} {copy.minutes}
                  </span>
                )}
                {stageItem.calories && (
                  <span className="inline-flex items-center gap-1">
                    <Flame className="h-3.5 w-3.5" />
                    {stageItem.calories} {copy.calories}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <span
                  className="text-2xl font-black tabular-nums"
                  style={{ color: 'var(--color-primary)' }}
                >
                  {formatPrice(stageItem.price, lang, restaurant)}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectItem(stageItem)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold transition hover:opacity-95"
                  style={primaryBtnStyle}
                >
                  <Plus className="h-4 w-4" />
                  <span>{copy.addToCart}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Dish Selector Deck */}
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className="shrink-0 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
            style={
              activeCategory === 'all'
                ? primaryBtnStyle
                : {
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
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
              className="shrink-0 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
              style={
                activeCategory === cat.id
                  ? primaryBtnStyle
                  : {
                      backgroundColor: 'var(--color-base-200)',
                      borderColor: 'var(--color-base-300)',
                      borderRadius: 'var(--radius-btn)',
                    }
              }
            >
              {isAr ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const onStage = stageItem?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setStageItemId(item.id)}
                className="relative flex cursor-pointer items-center gap-3.5 overflow-hidden border p-3 transition hover:-translate-y-0.5"
                style={{
                  ...surfaceStyle,
                  borderColor: onStage ? 'var(--color-primary)' : 'var(--color-base-300)',
                }}
              >
                {onStage && <BorderBeam />}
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
                  <p className="mt-0.5 text-xs font-extrabold tabular-nums" style={{ color: 'var(--color-primary)' }}>
                    {formatPrice(item.price, lang, restaurant)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectItem(item);
                  }}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center"
                  style={primaryBtnStyle}
                  aria-label={copy.addToCart}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
