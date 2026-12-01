import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChefHat,
  Clock,
  Flame,
  Heart,
  Layers,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  Table2,
  LayoutGrid,
  X,
} from 'lucide-react';
import { ThemeComponentProps } from './ThemeFastFoodGrid';
import {
  MagicMotionPreset,
  MenuItem,
  ThemeLayoutType,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { BorderBeam, ShimmerHighlight } from '../motion/MagicPrimitives';
import { IMG_HERO_FEAST } from '../../data/seedData';

interface GitHubCollectionsProps extends ThemeComponentProps {
  layoutType: ThemeLayoutType;
  motionPreset?: MagicMotionPreset;
  itemQuantities?: Record<string, number>;
  onStepItemQty?: (item: MenuItem, delta: number) => void;
}

export const ThemeGitHubCollections: React.FC<GitHubCollectionsProps> = ({
  layoutType,
  motionPreset = 'blur-fade',
  restaurant,
  categories,
  items,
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
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Tinder Swipe Deck state
  const [swipeIndex, setSwipeIndex] = useState<number>(0);

  // 2. macOS Dock Orbit state
  const [orbitFocusId, setOrbitFocusId] = useState<string>(items[0]?.id ?? '');

  // 3. Inspira Spotlight pointer tracker
  const [spotlightCoord, setSpotlightCoord] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);

  // 4. daisyUI Diff slider percentage
  const [diffPercent, setDiffPercent] = useState<number>(52);

  // 5. shadcn Data Table sort & filter
  const [tableSortKey, setTableSortKey] = useState<'price' | 'calories' | 'prepTime'>('price');
  const [tableSortDir, setTableSortDir] = useState<'asc' | 'desc'>('asc');
  const [tableOnlySpicy, setTableOnlySpicy] = useState(false);
  const [tableOnlyChef, setTableOnlyChef] = useState(false);
  const [tableMode, setTableMode] = useState<'table' | 'cards'>('table');

  // 6. MENU-3D Book Flipper spread index
  const [bookSpreadIdx, setBookSpreadIdx] = useState<number>(0);

  // 7. Needle AR Table Placer state
  const [arItemId, setArItemId] = useState<string>(items[0]?.id ?? '');
  const [arSurface, setArSurface] = useState<'oak' | 'marble' | 'basalt'>('basalt');
  const [arScale, setArScale] = useState<1 | 1.35 | 1.7>(1);
  const [arLight, setArLight] = useState<number>(100);

  // 11. Motion Primitives Morphing Expand state
  const [expandedCardId, setExpandedCardId] = useState<string | null>(items[0]?.id ?? null);

  // 12. Split Stage Carousel focal item
  const [stageSelectedId, setStageSelectedId] = useState<string>(items[0]?.id ?? '');

  // Inline variants helper
  const [inlineVariants, setInlineVariants] = useState<Record<string, string>>({});

  const availableItems = useMemo(
    () => items.filter((i) => i.isAvailable),
    [items]
  );

  const filteredItems = useMemo(() => {
    return availableItems.filter((item) => {
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
          .toLowerCase()
          .includes(q);
      }
      return true;
    });
  }, [availableItems, activeCategory, searchQuery]);

  const totalSelectedCount = useMemo(
    () => Object.values(itemQuantities).reduce((s, q) => s + q, 0),
    [itemQuantities]
  );

  const renderMotionBadge = (item: MenuItem) => {
    if (!isAnimated) return null;
    if (motionPreset === 'border-beam' && item.isFeatured) return <BorderBeam />;
    if (motionPreset === 'shimmer' && item.isSpecial) return <ShimmerHighlight />;
    return null;
  };

  const renderQtyAction = (item: MenuItem) => {
    const qty = itemQuantities[item.id] ?? 0;
    if (qty > 0 && onStepItemQty) {
      return (
        <div
          className="inline-flex items-center gap-1 rounded-lg p-0.5"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-primary-content)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          <button
            type="button"
            onClick={() => onStepItemQty(item, -1)}
            className="flex h-7 w-7 items-center justify-center rounded transition hover:bg-black/20"
            aria-label="Decrease"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-5 text-center text-xs font-black tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={() => onStepItemQty(item, 1)}
            className="flex h-7 w-7 items-center justify-center rounded transition hover:bg-black/20"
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
        onClick={() => {
          const chosenVariant =
            item.variants?.find((v) => v.id === inlineVariants[item.id]) ??
            item.variants?.[0];
          onQuickAdd(item, chosenVariant);
        }}
        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold transition hover:opacity-90 whitespace-nowrap"
        style={{
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-primary-content)',
          borderRadius: 'var(--radius-btn)',
        }}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{copy.addToCart}</span>
      </button>
    );
  };

  const renderCategoryPills = () => (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
      <button
        type="button"
        onClick={() => setActiveCategory('all')}
        className="shrink-0 border px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap"
        style={{
          borderRadius: 'var(--radius-btn)',
          borderColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-300)',
          backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-200)',
          color: activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
        }}
      >
        {copy.allCategories}
      </button>
      {categories.map((cat) => {
        const active = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className="shrink-0 border px-3.5 py-1.5 text-xs font-bold transition whitespace-nowrap"
            style={{
              borderRadius: 'var(--radius-btn)',
              borderColor: active ? 'var(--color-primary)' : 'var(--color-base-300)',
              backgroundColor: active ? 'var(--color-primary)' : 'var(--color-base-200)',
              color: active ? 'var(--color-primary-content)' : 'var(--color-base-content)',
            }}
          >
            {isAr ? cat.nameAr : cat.nameEn}
          </button>
        );
      })}
    </div>
  );

  // =========================================================================
  // 1. REACT BITS SWIPE STACK DECK (tinder-swipe-deck)
  // =========================================================================
  if (layoutType === 'tinder-swipe-deck') {
    const deckList = filteredItems.length > 0 ? filteredItems : availableItems;
    const safeIdx = deckList.length > 0 ? swipeIndex % deckList.length : 0;
    const activeCard = deckList[safeIdx];
    const nextCard = deckList.length > 1 ? deckList[(safeIdx + 1) % deckList.length] : undefined;
    const thirdCard = deckList.length > 2 ? deckList[(safeIdx + 2) % deckList.length] : undefined;

    const handleSwipe = (liked: boolean) => {
      if (!activeCard) return;
      if (liked) {
        onQuickAdd(activeCard, activeCard.variants?.[0]);
      }
      setSwipeIndex((prev) => prev + 1);
    };

    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <header className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={restaurant.logoUrl}
                alt={restaurant.nameEn}
                className="h-11 w-11 rounded-xl border object-cover"
                style={{ borderColor: 'var(--color-base-300)' }}
              />
              <div>
                <h1 className="text-lg font-black sm:text-xl">
                  {isAr ? restaurant.nameAr : restaurant.nameEn}
                </h1>
                <p className="text-xs opacity-70">
                  {isAr ? 'اسحب الكروت يميناً للإضافة أو تخطَّ للطبق التالي' : 'Swipe cards right to add or skip to discover next plate'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSwipeIndex(0)}
              className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold"
              style={{
                borderColor: 'var(--color-base-300)',
                backgroundColor: 'var(--color-base-200)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isAr ? 'إعادة الكروت' : 'Reset Deck'}</span>
            </button>
          </div>

          <div className="mt-4">{renderCategoryPills()}</div>
        </header>

        {/* Interactive Layered Card Stack */}
        {activeCard && (
          <section className="mx-auto mt-6 max-w-md px-4">
            <div className="relative h-[370px] w-full">
              {thirdCard && (
                <div
                  className="pointer-events-none absolute inset-x-6 top-6 h-[320px] border opacity-45 shadow-lg"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                    transform: 'scale(0.92)',
                  }}
                />
              )}
              {nextCard && (
                <div
                  className="pointer-events-none absolute inset-x-3 top-3 h-[335px] border opacity-75 shadow-xl"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                    transform: 'scale(0.96)',
                  }}
                />
              )}

              <motion.div
                key={`${activeCard.id}-${safeIdx}`}
                drag={isAnimated ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 85) handleSwipe(true);
                  else if (info.offset.x < -85) handleSwipe(false);
                }}
                initial={isAnimated ? { scale: 0.94, opacity: 0.5 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="relative flex h-[350px] cursor-grab flex-col overflow-hidden border shadow-2xl active:cursor-grabbing"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-primary)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <div
                  className="relative h-56 w-full cursor-pointer overflow-hidden"
                  onClick={() => onSelectItem(activeCard)}
                >
                  <FoodMedia
                    imageUrl={activeCard.imageUrl}
                    videoUrl={activeCard.videoUrl}
                    alt={isAr ? activeCard.nameAr : activeCard.nameEn}
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20" />
                  <span
                    className="absolute top-3 start-3 rounded-full px-2.5 py-1 text-[10px] font-black tabular-nums shadow"
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-primary-content)',
                    }}
                  >
                    {safeIdx + 1} / {deckList.length}
                  </span>
                  <span className="absolute bottom-3 end-3 rounded-lg bg-black/75 px-2.5 py-1 text-xs font-black text-white tabular-nums backdrop-blur-xs">
                    {formatPrice(activeCard.price, lang, restaurant)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div onClick={() => onSelectItem(activeCard)} className="cursor-pointer">
                    <h2 className="truncate text-base font-black">
                      {isAr ? activeCard.nameAr : activeCard.nameEn}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs opacity-75">
                      {isAr ? activeCard.descriptionAr : activeCard.descriptionEn}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Swipe Action Buttons */}
            <div className="mt-3 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => handleSwipe(false)}
                className="flex h-12 w-12 items-center justify-center rounded-full border shadow-md transition hover:scale-105"
                style={{
                  borderColor: 'var(--color-base-300)',
                  backgroundColor: 'var(--color-base-200)',
                }}
                aria-label="Skip dish"
              >
                <X className="h-5 w-5 text-rose-500" />
              </button>
              <button
                type="button"
                onClick={() => onSelectItem(activeCard)}
                className="rounded-full border px-4 py-2.5 text-xs font-bold shadow-xs"
                style={{
                  borderColor: 'var(--color-base-300)',
                  backgroundColor: 'var(--color-base-200)',
                }}
              >
                {isAr ? 'التفاصيل والحجم' : 'Details'}
              </button>
              <button
                type="button"
                onClick={() => handleSwipe(true)}
                className="flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105"
                style={{ backgroundColor: 'var(--color-primary)' }}
                aria-label="Love and Add"
              >
                <Heart className="h-5 w-5 fill-current" />
              </button>
            </div>
          </section>
        )}

        {/* Complete Browseable List Below */}
        <section className="mx-auto mt-10 max-w-5xl px-4 sm:px-6">
          <h3 className="mb-3 text-sm font-black opacity-80">
            {isAr ? `جميع الأصناف (${filteredItems.length})` : `All Menu Items (${filteredItems.length})`}
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 border p-2.5"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="h-16 w-16 shrink-0 overflow-hidden rounded-lg"
                >
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="block truncate text-start text-xs font-bold hover:underline"
                  >
                    {isAr ? item.nameAr : item.nameEn}
                  </button>
                  <p className="mt-0.5 text-xs font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                    {formatPrice(item.price, lang, restaurant)}
                  </p>
                </div>
                {renderQtyAction(item)}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // 2. MAGIC UI ORBITING HALO + MACOS DOCK (macos-dock-orbit)
  // =========================================================================
  if (layoutType === 'macos-dock-orbit') {
    const orbitCandidates = availableItems.slice(0, 6);
    const centerDish =
      availableItems.find((i) => i.id === orbitFocusId) ?? availableItems[0];

    return (
      <div
        className="relative min-h-full overflow-x-hidden pb-24"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        {/* Orbiting Hero Showcase */}
        <section
          className="border-b px-4 py-8 sm:px-6"
          style={{
            borderColor: 'var(--color-base-300)',
            background: 'radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--color-primary) 18%, transparent), transparent 70%)',
          }}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Orbital Halo Visualizer */}
            <div className="relative mx-auto flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80 lg:col-span-6">
              <div
                className="absolute inset-4 rounded-full border border-dashed opacity-45"
                style={{ borderColor: 'var(--color-primary)' }}
              />
              <div
                className="absolute inset-12 rounded-full border opacity-25"
                style={{ borderColor: 'var(--color-accent)' }}
              />

              {centerDish && (
                <button
                  type="button"
                  onClick={() => onSelectItem(centerDish)}
                  className="relative z-10 h-36 w-36 overflow-hidden rounded-full border-4 shadow-2xl transition-transform hover:scale-105"
                  style={{ borderColor: 'var(--color-primary)' }}
                >
                  <FoodMedia
                    imageUrl={centerDish.imageUrl}
                    videoUrl={centerDish.videoUrl}
                    alt={isAr ? centerDish.nameAr : centerDish.nameEn}
                    className="h-full w-full object-cover"
                  />
                </button>
              )}

              {/* 6 Orbiting Satellite Dishes */}
              {orbitCandidates.map((sat, idx) => {
                const angle = (idx / Math.max(orbitCandidates.length, 1)) * Math.PI * 2 - Math.PI / 2;
                const radius = 122;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                const isSelected = sat.id === centerDish?.id;
                return (
                  <button
                    key={sat.id}
                    type="button"
                    onClick={() => setOrbitFocusId(sat.id)}
                    title={isAr ? sat.nameAr : sat.nameEn}
                    className={`absolute h-12 w-12 overflow-hidden rounded-full border-2 shadow-lg transition-transform hover:scale-125 ${
                      isSelected ? 'ring-2 ring-white scale-110' : ''
                    }`}
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                      borderColor: isSelected ? 'var(--color-accent)' : 'var(--color-base-300)',
                    }}
                  >
                    <FoodMedia
                      imageUrl={sat.imageUrl}
                      alt={isAr ? sat.nameAr : sat.nameEn}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>

            {/* Active Orbit Plate Info */}
            {centerDish && (
              <div className="space-y-4 lg:col-span-6">
                <p className="text-xs font-extrabold" style={{ color: 'var(--color-accent)' }}>
                  {isAr ? restaurant.nameAr : restaurant.nameEn} · ORBIT SHOWCASE
                </p>
                <h1 className="text-2xl font-black sm:text-3xl">
                  {isAr ? centerDish.nameAr : centerDish.nameEn}
                </h1>
                <p className="text-sm leading-relaxed opacity-80">
                  {isAr ? centerDish.descriptionAr : centerDish.descriptionEn}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <span className="text-2xl font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                    {formatPrice(centerDish.price, lang, restaurant)}
                  </span>
                  {renderQtyAction(centerDish)}
                  <button
                    type="button"
                    onClick={() => onSelectItem(centerDish)}
                    className="border px-3.5 py-1.5 text-xs font-bold"
                    style={{
                      borderColor: 'var(--color-base-300)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    {isAr ? 'خيارات وإضافات' : 'Customize Plate'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Menu Grid */}
        <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="relative flex flex-col overflow-hidden border"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                {renderMotionBadge(item)}
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="aspect-[16/10] w-full overflow-hidden"
                >
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </button>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-sm font-black">{isAr ? item.nameAr : item.nameEn}</h3>
                    <p className="mt-1 line-clamp-2 text-xs opacity-70">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between pt-2">
                    <span className="text-sm font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                      {formatPrice(item.price, lang, restaurant)}
                    </span>
                    {renderQtyAction(item)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Floating macOS Magnification Dock */}
        <div className="sticky bottom-3 z-20 mx-auto mt-6 flex w-fit max-w-[94vw] items-center gap-1.5 overflow-x-auto rounded-2xl border px-3 py-2 shadow-2xl backdrop-blur-xl no-scrollbar"
          style={{
            borderColor: 'var(--color-base-300)',
            backgroundColor: 'color-mix(in srgb, var(--color-base-200) 88%, transparent)',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-transform hover:-translate-y-1 hover:scale-110 whitespace-nowrap"
            style={{
              backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-100)',
              color: activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
            }}
          >
            {copy.allCategories}
          </button>
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-transform hover:-translate-y-1 hover:scale-110 whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--color-primary)' : 'var(--color-base-100)',
                  color: active ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                }}
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. INSPIRA SPOTLIGHT & 3D Z-DEPTH CARDS (spotlight-3d-hover)
  // =========================================================================
  if (layoutType === 'spotlight-3d-hover') {
    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <header className="border-b px-4 py-6 sm:px-6" style={{ borderColor: 'var(--color-base-300)' }}>
          <div className="mx-auto max-w-6xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-black sm:text-3xl">
                  {isAr ? restaurant.nameAr : restaurant.nameEn}
                </h1>
                <p className="text-xs opacity-75">
                  {isAr ? 'مرر على أي بطاقة لتفعيل بؤرة الإضاءة والعمق الثلاثي الأبعاد' : 'Hover any card for cursor-tracked radial spotlight & Z-depth'}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full border py-2 ps-9 pe-3 text-xs focus:outline-none"
                  style={{
                    borderColor: 'var(--color-base-300)',
                    backgroundColor: 'var(--color-base-200)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                />
              </div>
            </div>
            {renderCategoryPills()}
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isHovered = spotlightCoord?.id === item.id;
              return (
                <div
                  key={item.id}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setSpotlightCoord({
                      id: item.id,
                      x: e.clientX - rect.left,
                      y: e.clientY - rect.top,
                    });
                  }}
                  onMouseLeave={() => setSpotlightCoord(null)}
                  className="group relative overflow-hidden border p-3.5 transition-transform duration-300 hover:-translate-y-1.5"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: isHovered ? 'var(--color-primary)' : 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  {isHovered && spotlightCoord && (
                    <div
                      className="pointer-events-none absolute inset-0 transition-opacity"
                      style={{
                        background: `radial-gradient(240px circle at ${spotlightCoord.x}px ${spotlightCoord.y}px, color-mix(in srgb, var(--color-primary) 24%, transparent), transparent 75%)`,
                      }}
                    />
                  )}
                  {renderMotionBadge(item)}
                  <div
                    onClick={() => onSelectItem(item)}
                    className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-lg shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
                  >
                    <FoodMedia
                      imageUrl={item.imageUrl}
                      videoUrl={item.videoUrl}
                      alt={isAr ? item.nameAr : item.nameEn}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className="absolute bottom-2 end-2 rounded-md px-2.5 py-1 text-xs font-black shadow-xl transition-transform duration-300 group-hover:scale-105"
                      style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'var(--color-primary-content)',
                      }}
                    >
                      {formatPrice(item.price, lang, restaurant)}
                    </span>
                  </div>

                  <div className="relative z-10 mt-3.5 space-y-2">
                    <h3
                      onClick={() => onSelectItem(item)}
                      className="cursor-pointer text-base font-black hover:underline"
                    >
                      {isAr ? item.nameAr : item.nameEn}
                    </h3>
                    <p className="line-clamp-2 text-xs opacity-75">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] opacity-65 tabular-nums">
                        {item.prepTimeMinutes ?? 15} {copy.minutes} · {item.calories ?? 480} {copy.calories}
                      </span>
                      {renderQtyAction(item)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 4. DAISYUI SPLIT DIFF COMPARISON + STAT RIBBON (daisy-diff-compare)
  // =========================================================================
  if (layoutType === 'daisy-diff-compare') {
    const compareLeft = availableItems[0];
    const compareRight = availableItems[3] ?? availableItems[1] ?? availableItems[0];

    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black sm:text-2xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="text-xs opacity-70">
                {isAr ? 'اسحب الفاصل للمقارنة المباشرة بين أشهر طبقين' : 'Drag divider slider to compare two signature platters'}
              </p>
            </div>
            {/* daisyUI Stats Bar */}
            <div
              className="flex items-center divide-x border text-xs rtl:divide-x-reverse"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <div className="px-3 py-1.5 text-center">
                <p className="text-[10px] opacity-60">{isAr ? 'الأصناف' : 'Dishes'}</p>
                <p className="font-black tabular-nums">{availableItems.length}</p>
              </div>
              <div className="px-3 py-1.5 text-center">
                <p className="text-[10px] opacity-60">{isAr ? 'التقييم' : 'Rating'}</p>
                <p className="font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>4.9★</p>
              </div>
            </div>
          </div>

          {/* Interactive Diff Slider Stage */}
          {compareLeft && compareRight && (
            <div
              className="relative h-56 w-full overflow-hidden border shadow-lg select-none sm:h-72"
              style={{
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              {/* Right/Base layer */}
              <img
                src={compareRight.imageUrl}
                alt={isAr ? compareRight.nameAr : compareRight.nameEn}
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* Left clipped layer */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - diffPercent}% 0 0)` }}
              >
                <img
                  src={compareLeft.imageUrl}
                  alt={isAr ? compareLeft.nameAr : compareLeft.nameEn}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Divider handle */}
              <div
                className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white shadow-xl"
                style={{ left: `${diffPercent}%` }}
              >
                <div
                  className="absolute top-1/2 -start-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-xs font-black text-white shadow-lg"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  ⇄
                </div>
              </div>

              <input
                type="range"
                min={8}
                max={92}
                value={diffPercent}
                onChange={(e) => setDiffPercent(Number(e.target.value))}
                aria-label="Compare dishes slider"
                className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
              />

              <div className="pointer-events-none absolute bottom-3 start-3 z-10 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs">
                {isAr ? compareLeft.nameAr : compareLeft.nameEn} · {formatPrice(compareLeft.price, lang, restaurant)}
              </div>
              <div className="pointer-events-none absolute bottom-3 end-3 z-10 rounded-lg bg-black/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs">
                {isAr ? compareRight.nameAr : compareRight.nameEn} · {formatPrice(compareRight.price, lang, restaurant)}
              </div>
            </div>
          )}

          <div className="mt-5">{renderCategoryPills()}</div>

          {/* daisyUI Join-Pill Cards */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 border p-3.5 sm:flex-row"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="h-32 w-full shrink-0 overflow-hidden rounded-lg sm:h-28 sm:w-28"
                >
                  <FoodMedia
                    imageUrl={item.imageUrl}
                    alt={isAr ? item.nameAr : item.nameEn}
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-black">{isAr ? item.nameAr : item.nameEn}</h3>
                      <span className="shrink-0 text-sm font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(item.price, lang, restaurant)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs opacity-70">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {item.variants && item.variants.length > 0 ? (
                      <div className="inline-flex overflow-hidden rounded-lg border" style={{ borderColor: 'var(--color-base-300)' }}>
                        {item.variants.slice(0, 3).map((v) => {
                          const selected = (inlineVariants[item.id] ?? item.variants?.[0]?.id) === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => setInlineVariants((p) => ({ ...p, [item.id]: v.id }))}
                              className="px-2 py-1 text-[10px] font-bold"
                              style={{
                                backgroundColor: selected ? 'var(--color-secondary)' : 'transparent',
                                color: selected ? '#FFFFFF' : 'var(--color-base-content)',
                              }}
                            >
                              {isAr ? v.labelAr : v.labelEn}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-[11px] opacity-60">{item.calories ?? 450} {copy.calories}</span>
                    )}
                    {renderQtyAction(item)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // 5. SHADCN DATA TABLE & MATRIX WORKBENCH (shadcn-sheet-table)
  // =========================================================================
  if (layoutType === 'shadcn-sheet-table') {
    const sortedRows = [...filteredItems]
      .filter((item) => {
        if (tableOnlySpicy && !item.dietaryTags?.includes('spicy')) return false;
        if (tableOnlyChef && !item.isFeatured) return false;
        return true;
      })
      .sort((a, b) => {
        const av =
          tableSortKey === 'price'
            ? a.price
            : tableSortKey === 'calories'
              ? (a.calories ?? 450)
              : (a.prepTimeMinutes ?? 15);
        const bv =
          tableSortKey === 'price'
            ? b.price
            : tableSortKey === 'calories'
              ? (b.calories ?? 450)
              : (b.prepTimeMinutes ?? 15);
        return tableSortDir === 'asc' ? av - bv : bv - av;
      });

    const toggleSort = (key: 'price' | 'calories' | 'prepTime') => {
      if (tableSortKey === key) {
        setTableSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setTableSortKey(key);
        setTableSortDir('asc');
      }
    };

    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--color-base-300)' }}>
            <div>
              <h1 className="text-xl font-black sm:text-2xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="text-xs opacity-70">
                {isAr ? 'جدول فرز ومقارنة الأصناف السريع' : 'Sortable menu table & quick filter workbench'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTableMode('table')}
                className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs font-bold"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  borderColor: 'var(--color-base-300)',
                  backgroundColor: tableMode === 'table' ? 'var(--color-primary)' : 'var(--color-base-200)',
                  color: tableMode === 'table' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                }}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>{isAr ? 'جدول' : 'Table'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTableMode('cards')}
                className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs font-bold"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  borderColor: 'var(--color-base-300)',
                  backgroundColor: tableMode === 'cards' ? 'var(--color-primary)' : 'var(--color-base-200)',
                  color: tableMode === 'cards' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                }}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>{isAr ? 'كروت' : 'Cards'}</span>
              </button>
            </div>
          </div>

          {/* Search & Sort Filter Toolbar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-56">
                <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full border py-1.5 ps-8 pe-3 text-xs focus:outline-none"
                  style={{
                    borderColor: 'var(--color-base-300)',
                    backgroundColor: 'var(--color-base-200)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setTableOnlySpicy((v) => !v)}
                className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs font-bold"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  borderColor: tableOnlySpicy ? 'var(--color-accent)' : 'var(--color-base-300)',
                  backgroundColor: tableOnlySpicy ? 'var(--color-accent)' : 'var(--color-base-200)',
                  color: tableOnlySpicy ? '#FFFFFF' : 'var(--color-base-content)',
                }}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>{isAr ? 'حار' : 'Spicy'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTableOnlyChef((v) => !v)}
                className="inline-flex items-center gap-1 border px-2.5 py-1.5 text-xs font-bold"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  borderColor: tableOnlyChef ? 'var(--color-primary)' : 'var(--color-base-300)',
                  backgroundColor: tableOnlyChef ? 'var(--color-primary)' : 'var(--color-base-200)',
                  color: tableOnlyChef ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                }}
              >
                <ChefHat className="h-3.5 w-3.5" />
                <span>{copy.featured}</span>
              </button>
            </div>
            {renderCategoryPills()}
          </div>

          {tableMode === 'table' ? (
            <div
              className="mt-5 overflow-x-auto border"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <table className="w-full text-start text-xs">
                <thead className="border-b text-[11px] uppercase opacity-75" style={{ borderColor: 'var(--color-base-300)' }}>
                  <tr>
                    <th className="px-4 py-3 text-start">{isAr ? 'الصنف' : 'Dish'}</th>
                    <th className="hidden px-3 py-3 text-start sm:table-cell">{isAr ? 'القسم' : 'Section'}</th>
                    <th className="px-3 py-3 text-start">
                      <button type="button" onClick={() => toggleSort('prepTime')} className="inline-flex items-center gap-1 font-bold hover:underline">
                        <span>{isAr ? 'الوقت' : 'Prep'}</span>
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="hidden px-3 py-3 text-start md:table-cell">
                      <button type="button" onClick={() => toggleSort('calories')} className="inline-flex items-center gap-1 font-bold hover:underline">
                        <span>{copy.calories}</span>
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-start">
                      <button type="button" onClick={() => toggleSort('price')} className="inline-flex items-center gap-1 font-bold hover:underline">
                        <span>{isAr ? 'السعر' : 'Price'}</span>
                        <ArrowDownUp className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-end">{isAr ? 'إضافة' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--color-base-300)' }}>
                  {sortedRows.map((item) => {
                    const cat = categories.find((c) => c.id === item.categoryId);
                    return (
                      <tr key={item.id} className="transition hover:bg-black/5 dark:hover:bg-white/5">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => onSelectItem(item)}
                              className="h-10 w-10 shrink-0 overflow-hidden rounded-md"
                            >
                              <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectItem(item)}
                              className="text-start font-bold hover:underline"
                            >
                              {isAr ? item.nameAr : item.nameEn}
                            </button>
                          </div>
                        </td>
                        <td className="hidden px-3 py-2.5 opacity-70 sm:table-cell">
                          {cat ? (isAr ? cat.nameAr : cat.nameEn) : '—'}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums opacity-75">
                          {item.prepTimeMinutes ?? 15} {copy.minutes}
                        </td>
                        <td className="hidden px-3 py-2.5 tabular-nums opacity-75 md:table-cell">
                          {item.calories ?? 450}
                        </td>
                        <td className="px-3 py-2.5 font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                          {formatPrice(item.price, lang, restaurant)}
                        </td>
                        <td className="px-4 py-2.5 text-end">{renderQtyAction(item)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sortedRows.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 border p-3"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <button type="button" onClick={() => onSelectItem(item)} className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                    <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold">{isAr ? item.nameAr : item.nameEn}</p>
                    <p className="mt-1 text-xs font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                      {formatPrice(item.price, lang, restaurant)}
                    </p>
                  </div>
                  {renderQtyAction(item)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 6. MENU-3D TWO-PAGE OPEN BOOK FLIPPER (book-flip-pages)
  // =========================================================================
  if (layoutType === 'book-flip-pages') {
    const spreads: Array<[typeof categories[number], typeof categories[number] | undefined]> = [];
    for (let i = 0; i < categories.length; i += 2) {
      spreads.push([categories[i], categories[i + 1]]);
    }
    const safeSpread = spreads[bookSpreadIdx % Math.max(spreads.length, 1)];

    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
              <div>
                <h1 className="text-xl font-black">{isAr ? restaurant.nameAr : restaurant.nameEn}</h1>
                <p className="text-xs opacity-70">
                  {isAr ? `صفحة ${bookSpreadIdx + 1} من ${spreads.length}` : `Spread ${bookSpreadIdx + 1} of ${spreads.length}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={bookSpreadIdx === 0}
                onClick={() => setBookSpreadIdx((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 border px-3 py-1.5 text-xs font-bold disabled:opacity-40"
                style={{
                  borderColor: 'var(--color-base-300)',
                  backgroundColor: 'var(--color-base-200)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                {isAr ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                <span>{isAr ? 'الصفحة السابقة' : 'Prev Spread'}</span>
              </button>
              <button
                type="button"
                disabled={bookSpreadIdx >= spreads.length - 1}
                onClick={() => setBookSpreadIdx((p) => Math.min(spreads.length - 1, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-primary-content)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <span>{isAr ? 'اقلب الصفحة' : 'Flip Page'}</span>
                {isAr ? <ArrowLeft className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {safeSpread && (
            <motion.div
              key={bookSpreadIdx}
              initial={isAnimated ? { rotateY: isAr ? -14 : 14, opacity: 0.65 } : false}
              animate={{ rotateY: 0, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 overflow-hidden border shadow-2xl lg:grid-cols-2"
              style={{
                borderColor: 'var(--color-base-300)',
                backgroundColor: 'var(--color-base-200)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              {safeSpread.map((pageCat, pageIdx) => {
                if (!pageCat) return null;
                const pageItems = availableItems.filter((it) => it.categoryId === pageCat.id);
                return (
                  <div
                    key={pageCat.id}
                    className={`p-5 sm:p-7 ${
                      pageIdx === 0
                        ? 'border-b lg:border-b-0 lg:border-e'
                        : 'bg-black/[0.02] dark:bg-white/[0.02]'
                    }`}
                    style={{ borderColor: 'var(--color-base-300)' }}
                  >
                    <div className="mb-4 flex items-baseline justify-between border-b-2 pb-2" style={{ borderColor: 'var(--color-primary)' }}>
                      <h2 className="text-lg font-black" style={{ color: 'var(--color-primary)' }}>
                        {isAr ? pageCat.nameAr : pageCat.nameEn}
                      </h2>
                      <span className="text-xs font-bold opacity-60 tabular-nums">
                        {isAr ? `ص ${bookSpreadIdx * 2 + pageIdx + 1}` : `P.${bookSpreadIdx * 2 + pageIdx + 1}`}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {pageItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 border-b border-dotted pb-3 last:border-b-0"
                          style={{ borderColor: 'var(--color-base-300)' }}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectItem(item)}
                            className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border"
                            style={{ borderColor: 'var(--color-base-300)' }}
                          >
                            <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                          </button>
                          <div className="min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onSelectItem(item)}
                              className="block truncate text-start text-sm font-bold hover:underline"
                            >
                              {isAr ? item.nameAr : item.nameEn}
                            </button>
                            <p className="line-clamp-1 text-[11px] opacity-70">
                              {isAr ? item.descriptionAr : item.descriptionEn}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="text-xs font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                              {formatPrice(item.price, lang, restaurant)}
                            </span>
                            {renderQtyAction(item)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 7. NEEDLE AR TABLE SURFACE & PORTION SIMULATOR (needle-ar-table-view)
  // =========================================================================
  if (layoutType === 'needle-ar-table-view') {
    const activePlate = availableItems.find((i) => i.id === arItemId) ?? availableItems[0];
    const surfaceBg =
      arSurface === 'oak'
        ? 'linear-gradient(135deg, #5C3D28 0%, #3E2616 100%)'
        : arSurface === 'marble'
          ? 'linear-gradient(135deg, #F3F4F6 0%, #D1D5DB 100%)'
          : 'linear-gradient(135deg, #161A20 0%, #0A0C0F 100%)';

    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div
            className="grid grid-cols-1 overflow-hidden border shadow-2xl lg:grid-cols-12"
            style={{
              borderColor: 'var(--color-primary)',
              backgroundColor: 'var(--color-base-200)',
              borderRadius: 'var(--radius-box)',
            }}
          >
            {/* Interactive AR Table Surface */}
            <div
              className="relative flex min-h-[300px] items-center justify-center overflow-hidden p-6 lg:col-span-7"
              style={{
                background: surfaceBg,
                filter: `brightness(${arLight}%)`,
              }}
            >
              {/* Ruler Dimension Lines */}
              <div className="pointer-events-none absolute inset-4 rounded-xl border border-dashed border-white/25" />
              <span className="pointer-events-none absolute top-6 start-6 rounded bg-black/65 px-2 py-0.5 text-[10px] font-black text-white">
                AR SCALE: {arScale}x · Ø {Math.round(28 * arScale)} cm
              </span>

              {activePlate && (
                <div
                  className="relative overflow-hidden rounded-full border-4 border-white/80 shadow-[0_28px_60px_rgba(0,0,0,0.65)] transition-transform duration-300"
                  style={{
                    width: 190,
                    height: 190,
                    transform: `scale(${arScale})`,
                  }}
                >
                  <FoodMedia
                    imageUrl={activePlate.imageUrl}
                    videoUrl={activePlate.videoUrl}
                    alt={isAr ? activePlate.nameAr : activePlate.nameEn}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* AR Controls Panel */}
            {activePlate && (
              <div className="flex flex-col justify-between gap-4 p-5 lg:col-span-5">
                <div className="space-y-3">
                  <p className="text-[11px] font-black" style={{ color: 'var(--color-primary)' }}>
                    NEEDLE AR TABLE SIMULATOR
                  </p>
                  <h1 className="text-xl font-black">
                    {isAr ? activePlate.nameAr : activePlate.nameEn}
                  </h1>
                  <p className="text-xs opacity-75">
                    {isAr ? activePlate.descriptionAr : activePlate.descriptionEn}
                  </p>

                  <div className="space-y-2 pt-2">
                    <p className="text-[11px] font-bold opacity-75">
                      {isAr ? 'خامة سطح الطاولة:' : 'Table Surface:'}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5 text-xs font-bold">
                      {(
                        [
                          { id: 'basalt', lbl: isAr ? 'بازلت أسود' : 'Basalt' },
                          { id: 'oak', lbl: isAr ? 'خشب بلوط' : 'Oak' },
                          { id: 'marble', lbl: isAr ? 'رخام فاتح' : 'Marble' },
                        ] as const
                      ).map((surf) => (
                        <button
                          key={surf.id}
                          type="button"
                          onClick={() => setArSurface(surf.id)}
                          className="border py-1.5"
                          style={{
                            borderRadius: 'var(--radius-btn)',
                            borderColor: arSurface === surf.id ? 'var(--color-primary)' : 'var(--color-base-300)',
                            backgroundColor: arSurface === surf.id ? 'var(--color-primary)' : 'var(--color-base-100)',
                            color: arSurface === surf.id ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                          }}
                        >
                          {surf.lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <p className="mb-1 text-[11px] font-bold opacity-75">
                        <Maximize2 className="me-1 inline h-3 w-3" />
                        {isAr ? 'مقياس الحجم' : 'Scale'}
                      </p>
                      <div className="flex gap-1 text-[11px] font-bold">
                        {([1, 1.35, 1.7] as const).map((sc, i) => (
                          <button
                            key={sc}
                            type="button"
                            onClick={() => setArScale(sc)}
                            className="flex-1 border py-1"
                            style={{
                              borderRadius: 'var(--radius-btn)',
                              borderColor: arScale === sc ? 'var(--color-primary)' : 'var(--color-base-300)',
                              backgroundColor: arScale === sc ? 'var(--color-primary)' : 'transparent',
                              color: arScale === sc ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                            }}
                          >
                            {i === 0 ? '1x' : i === 1 ? '1.35x' : '1.7x'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-1 text-[11px] font-bold opacity-75">
                        <Sun className="me-1 inline h-3 w-3" />
                        {isAr ? 'إضاءة الطاولة' : 'Lighting'}
                      </p>
                      <input
                        type="range"
                        min={65}
                        max={125}
                        value={arLight}
                        onChange={(e) => setArLight(Number(e.target.value))}
                        className="w-full accent-teal-400"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: 'var(--color-base-300)' }}>
                  <span className="text-lg font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                    {formatPrice(activePlate.price, lang, restaurant)}
                  </span>
                  {renderQtyAction(activePlate)}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6">{renderCategoryPills()}</div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setArItemId(item.id)}
                className="cursor-pointer overflow-hidden border transition hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: activePlate?.id === item.id ? 'var(--color-primary)' : 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{isAr ? item.nameAr : item.nameEn}</p>
                    <p className="text-[11px] font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                      {formatPrice(item.price, lang, restaurant)}
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>{renderQtyAction(item)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // 8. SELF-SERVICE TOUCH KIOSK TERMINAL (self-order-kiosk)
  // =========================================================================
  if (layoutType === 'self-order-kiosk') {
    const activeCatObj = categories.find((c) => c.id === activeCategory);
    const kioskItems =
      activeCategory === 'all'
        ? availableItems
        : availableItems.filter((i) => i.categoryId === activeCategory);

    return (
      <div
        className="flex min-h-full flex-col overflow-x-hidden"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-12 gap-3 px-3 py-4 sm:gap-5 sm:px-6">
          {/* Illustrated Kiosk Category Column */}
          <aside className="col-span-4 space-y-2 sm:col-span-3">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="flex w-full flex-col items-center gap-1.5 border p-2.5 text-center transition"
              style={{
                borderRadius: 'var(--radius-box)',
                borderColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-300)',
                backgroundColor: activeCategory === 'all' ? 'var(--color-primary)' : 'var(--color-base-200)',
                color: activeCategory === 'all' ? 'var(--color-primary-content)' : 'var(--color-base-content)',
              }}
            >
              <img src={IMG_HERO_FEAST} alt="" className="h-11 w-11 rounded-full object-cover" />
              <span className="text-[11px] font-black">{copy.allCategories}</span>
            </button>
            {categories.map((cat) => {
              const catImg = availableItems.find((i) => i.categoryId === cat.id)?.imageUrl ?? IMG_HERO_FEAST;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="flex w-full flex-col items-center gap-1.5 border p-2.5 text-center transition"
                  style={{
                    borderRadius: 'var(--radius-box)',
                    borderColor: active ? 'var(--color-primary)' : 'var(--color-base-300)',
                    backgroundColor: active ? 'var(--color-primary)' : 'var(--color-base-200)',
                    color: active ? 'var(--color-primary-content)' : 'var(--color-base-content)',
                  }}
                >
                  <img src={catImg} alt="" className="h-11 w-11 rounded-full object-cover" />
                  <span className="line-clamp-2 text-[11px] font-bold">
                    {isAr ? cat.nameAr : cat.nameEn}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Touch Kiosk Product Grid */}
          <main className="col-span-8 space-y-4 sm:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-lg font-black sm:text-2xl">
                {activeCatObj
                  ? isAr
                    ? activeCatObj.nameAr
                    : activeCatObj.nameEn
                  : isAr
                    ? restaurant.nameAr
                    : restaurant.nameEn}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-extrabold tabular-nums"
                style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{totalSelectedCount} {isAr ? 'صنف بالسلة' : 'in bag'}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {kioskItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden border shadow-xs"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <button type="button" onClick={() => onSelectItem(item)} className="aspect-[16/10] w-full overflow-hidden">
                    <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                  </button>
                  <div className="p-3">
                    <p className="truncate text-sm font-black">{isAr ? item.nameAr : item.nameEn}</p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(item.price, lang, restaurant)}
                      </span>
                      {renderQtyAction(item)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 9. KINETIC DUAL MARQUEE & ELASTIC POP CARDS (kinetic-ticker-cards)
  // =========================================================================
  if (layoutType === 'kinetic-ticker-cards') {
    const marqueeLabels = categories.map((c) => (isAr ? c.nameAr : c.nameEn));
    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        {/* Dual Opposing Kinetic Ribbon Headers */}
        <div className="overflow-hidden border-b py-2" style={{ borderColor: 'var(--color-base-300)', backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-content)' }}>
          <div className={`flex w-max gap-8 whitespace-nowrap text-xs font-black ${isAnimated ? (isAr ? 'animate-ticker-rtl' : 'animate-ticker-ltr') : ''}`}>
            {[...marqueeLabels, ...marqueeLabels].map((lbl, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{lbl}</span>
              </span>
            ))}
          </div>
        </div>

        <header className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <h1 className="text-2xl font-black sm:text-3xl">
            {isAr ? restaurant.nameAr : restaurant.nameEn}
          </h1>
          <div className="mt-4">{renderCategoryPills()}</div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                whileHover={isAnimated ? { y: -6, scale: 1.015 } : undefined}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="relative flex flex-col overflow-hidden border"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                {renderMotionBadge(item)}
                <div className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden" onClick={() => onSelectItem(item)}>
                  <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                  {item.isFeatured && (
                    <span
                      className="absolute top-2.5 start-2.5 animate-pulse rounded-md px-2 py-0.5 text-[10px] font-black shadow"
                      style={{ backgroundColor: 'var(--color-accent)', color: '#111827' }}
                    >
                      HOT ★
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-black">{isAr ? item.nameAr : item.nameEn}</h3>
                    <p className="mt-1 line-clamp-2 text-xs opacity-75">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-2">
                    <span className="text-base font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                      {formatPrice(item.price, lang, restaurant)}
                    </span>
                    {renderQtyAction(item)}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 10. SWISS BAUHAUS ARCHITECTURAL POSTER MENU (swiss-bauhaus-grid)
  // =========================================================================
  if (layoutType === 'swiss-bauhaus-grid') {
    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          {/* Swiss Poster Masthead */}
          <div className="grid grid-cols-12 border-2" style={{ borderColor: 'var(--color-base-300)' }}>
            <div className="col-span-12 border-b-2 p-5 sm:col-span-8 sm:border-b-0 sm:border-e-2" style={{ borderColor: 'var(--color-base-300)' }}>
              <p className="text-[11px] font-black tracking-widest uppercase" style={{ color: 'var(--color-primary)' }}>
                SWISS EDITORIAL EDITION
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="mt-1 text-xs opacity-80">{isAr ? restaurant.taglineAr : restaurant.taglineEn}</p>
            </div>
            <div
              className="col-span-12 flex flex-col justify-center p-5 sm:col-span-4"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-content)' }}
            >
              <p className="text-3xl font-black tabular-nums">{String(availableItems.length).padStart(2, '0')}</p>
              <p className="text-xs font-bold uppercase">{isAr ? 'أصناف المنيو الكاملة' : 'CURATED PLATES'}</p>
            </div>
          </div>

          <div className="mt-6 space-y-8">
            {categories.map((cat, idx) => {
              const catItems = availableItems.filter((i) => i.categoryId === cat.id);
              if (catItems.length === 0) return null;
              return (
                <section key={cat.id} className="border-2" style={{ borderColor: 'var(--color-base-300)', backgroundColor: 'var(--color-base-200)' }}>
                  <div className="flex items-center justify-between border-b-2 px-4 py-3" style={{ borderColor: 'var(--color-base-300)' }}>
                    <div className="flex items-center gap-3">
                      <span
                        className="px-2 py-0.5 text-lg font-black tabular-nums"
                        style={{ backgroundColor: 'var(--color-secondary)', color: '#FFFFFF' }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h2 className="text-lg font-black">{isAr ? cat.nameAr : cat.nameEn}</h2>
                    </div>
                    <span className="text-xs font-bold opacity-60 tabular-nums">{catItems.length}×</span>
                  </div>

                  <div className="grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse" style={{ borderColor: 'var(--color-base-300)' }}>
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 border-b p-3.5"
                        style={{ borderColor: 'var(--color-base-300)' }}
                      >
                        <button type="button" onClick={() => onSelectItem(item)} className="h-16 w-16 shrink-0 overflow-hidden border" style={{ borderColor: 'var(--color-base-300)' }}>
                          <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <button type="button" onClick={() => onSelectItem(item)} className="block truncate text-start text-sm font-black hover:underline">
                            {isAr ? item.nameAr : item.nameEn}
                          </button>
                          <p className="line-clamp-1 text-[11px] opacity-70">{isAr ? item.descriptionAr : item.descriptionEn}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="text-xs font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                            {formatPrice(item.price, lang, restaurant)}
                          </span>
                          {renderQtyAction(item)}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 11. MOTION PRIMITIVES IN-PLACE EXPANDING CARDS (morphing-expand-cards)
  // =========================================================================
  if (layoutType === 'morphing-expand-cards') {
    return (
      <div
        className="min-h-full overflow-x-hidden pb-16"
        style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
      >
        <header className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <h1 className="text-2xl font-black">{isAr ? restaurant.nameAr : restaurant.nameEn}</h1>
          <p className="text-xs opacity-70">
            {isAr ? 'اضغط على أي كارت لتمديده وعرض التفاصيل الكاملة في مكانه' : 'Tap any plate card to expand inline with full options'}
          </p>
          <div className="mt-4">{renderCategoryPills()}</div>
        </header>

        <main className="mx-auto mt-6 max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredItems.map((item) => {
              const isExpanded = expandedCardId === item.id;
              return (
                <motion.div
                  key={item.id}
                  layout={isAnimated}
                  className={`overflow-hidden border transition-shadow ${
                    isExpanded ? 'sm:col-span-2 shadow-xl' : 'shadow-xs'
                  }`}
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: isExpanded ? 'var(--color-primary)' : 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <div
                    onClick={() => setExpandedCardId(isExpanded ? null : item.id)}
                    className={`flex cursor-pointer items-center gap-3 p-3 ${isExpanded ? 'border-b' : ''}`}
                    style={{ borderColor: 'var(--color-base-300)' }}
                  >
                    <div className={`${isExpanded ? 'h-24 w-32' : 'h-16 w-16'} shrink-0 overflow-hidden rounded-xl transition-all`}>
                      <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-black">{isAr ? item.nameAr : item.nameEn}</h3>
                      <p className="mt-0.5 text-xs font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                        {formatPrice(item.price, lang, restaurant)}
                      </p>
                      {!isExpanded && (
                        <p className="mt-0.5 text-[11px] opacity-60">
                          {isAr ? 'اضغط للتفاصيل ▾' : 'Tap to expand ▾'}
                        </p>
                      )}
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>{renderQtyAction(item)}</div>
                  </div>

                  {isExpanded && (
                    <div className="space-y-3 p-4">
                      <p className="text-xs leading-relaxed opacity-85">
                        {isAr ? item.descriptionAr : item.descriptionEn}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-2 opacity-70 tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          {item.prepTimeMinutes ?? 15} {copy.minutes} · {item.calories ?? 480} {copy.calories}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          className="border px-3 py-1 text-xs font-bold"
                          style={{
                            borderColor: 'var(--color-primary)',
                            color: 'var(--color-primary)',
                            borderRadius: 'var(--radius-btn)',
                          }}
                        >
                          {isAr ? 'فتح خيارات الإضافات الكاملة' : 'Open Full Add-ons'}
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // 12. SPLIT STAGE SPOTLIGHT + RAPID LIST (carousel-split-showcase)
  // =========================================================================
  const focalDish =
    availableItems.find((i) => i.id === stageSelectedId) ??
    filteredItems[0] ??
    availableItems[0];

  return (
    <div
      className="min-h-full overflow-x-hidden pb-16"
      style={{ backgroundColor: 'var(--color-base-100)', color: 'var(--color-base-content)' }}
    >
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-black sm:text-2xl">
            {isAr ? restaurant.nameAr : restaurant.nameEn}
          </h1>
          {renderCategoryPills()}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Pinned Live Focal Dish Stage */}
          {focalDish && (
            <div className="lg:sticky lg:top-20 lg:col-span-6 lg:self-start">
              <div
                className="overflow-hidden border shadow-2xl"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <FoodMedia
                    imageUrl={focalDish.imageUrl}
                    videoUrl={focalDish.videoUrl}
                    alt={isAr ? focalDish.nameAr : focalDish.nameEn}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className="absolute bottom-3 end-3 rounded-lg px-3 py-1.5 text-sm font-black shadow-xl tabular-nums"
                    style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-primary-content)',
                    }}
                  >
                    {formatPrice(focalDish.price, lang, restaurant)}
                  </span>
                </div>
                <div className="space-y-3 p-5">
                  <h2 className="text-xl font-black">
                    {isAr ? focalDish.nameAr : focalDish.nameEn}
                  </h2>
                  <p className="text-xs leading-relaxed opacity-80">
                    {isAr ? focalDish.descriptionAr : focalDish.descriptionEn}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <span className="text-xs opacity-70 tabular-nums">
                      {focalDish.prepTimeMinutes ?? 15} {copy.minutes} · {focalDish.calories ?? 520} {copy.calories}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectItem(focalDish)}
                        className="border px-3 py-1.5 text-xs font-bold"
                        style={{
                          borderColor: 'var(--color-base-300)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        {isAr ? 'خيارات الطبق' : 'Options'}
                      </button>
                      {renderQtyAction(focalDish)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Rapid Selector List */}
          <div className="space-y-2.5 lg:col-span-6">
            {filteredItems.map((item) => {
              const active = focalDish?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setStageSelectedId(item.id)}
                  className="flex cursor-pointer items-center gap-3 border p-2.5 transition"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: active ? 'var(--color-primary)' : 'var(--color-base-300)',
                    borderRadius: 'var(--radius-box)',
                  }}
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                    <FoodMedia imageUrl={item.imageUrl} alt={isAr ? item.nameAr : item.nameEn} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-black">{isAr ? item.nameAr : item.nameEn}</p>
                    <p className="mt-0.5 text-xs font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                      {formatPrice(item.price, lang, restaurant)}
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()}>{renderQtyAction(item)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
