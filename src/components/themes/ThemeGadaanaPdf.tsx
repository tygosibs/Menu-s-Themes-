import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Share2,
} from 'lucide-react';
import {
  Category,
  Language,
  MenuItem,
  MenuVariant,
  RestaurantProfile,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from '../common/FoodMedia';
import { IMG_HERO_FEAST } from '../../data/seedData';

interface ThemeGadaanaPdfProps {
  restaurant: RestaurantProfile;
  categories: Category[];
  items: MenuItem[];
  lang: Language;
  onSelectItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem, variant?: MenuVariant) => void;
}

export const ThemeGadaanaPdf: React.FC<ThemeGadaanaPdfProps> = ({
  restaurant,
  categories,
  items,
  lang,
  onSelectItem,
  onQuickAdd,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const hasOwnerPdf = Boolean(restaurant.pdfUrl && restaurant.pdfUrl.trim());
  const [activeTab, setActiveTab] = useState<'visual' | 'catalog'>('visual');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const cleanWhatsapp = restaurant.whatsapp.replace(/[^\d]/g, '');
  const waHref = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    isAr
      ? `مرحباً ${restaurant.nameAr}، أود الطلب من المنيو.`
      : `Hello ${restaurant.nameEn}, I would like to place an order from the menu.`
  )}`;

  const initials = (isAr ? restaurant.nameAr : restaurant.nameEn)
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  const visibleItems = items.filter((item) => {
    if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return `${item.nameAr} ${item.nameEn} ${item.descriptionAr} ${item.descriptionEn}`
        .toLowerCase()
        .includes(q);
    }
    return true;
  });

  // View-only PDF frame (no download button shown to customers)
  const viewOnlyPdfSrc = hasOwnerPdf
    ? restaurant.pdfUrl.includes('#')
      ? restaurant.pdfUrl
      : `${restaurant.pdfUrl}#toolbar=0&navpanes=0&scrollbar=1`
    : '';

  const coverBanner = restaurant.coverImageUrl || IMG_HERO_FEAST;

  return (
    <div
      className="flex min-h-full flex-col"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      {/* Branded Al-Gadaana Header with Logo, Name, Direct Call & WhatsApp */}
      <header
        className="border-b"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-5 px-4 py-5 sm:px-6 lg:grid-cols-12">
          <div className="flex items-center gap-4 lg:col-span-7">
            {restaurant.logoUrl ? (
              <img
                src={restaurant.logoUrl}
                alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                referrerPolicy="no-referrer"
                className="h-16 w-16 shrink-0 border object-cover"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-box)',
                }}
              />
            ) : (
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center text-xl font-extrabold shadow-xs"
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-primary-content)',
                  borderRadius: 'var(--radius-box)',
                }}
              >
                {initials || 'SQ'}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-xl font-extrabold sm:text-2xl">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h1>
              <p className="mt-0.5 line-clamp-1 text-xs opacity-75">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] opacity-70">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {isAr ? restaurant.addressAr : restaurant.addressEn}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {isAr ? restaurant.hoursAr : restaurant.hoursEn}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-5 lg:justify-end">
            <a
              href={`tel:${restaurant.phone}`}
              className="inline-flex items-center gap-1.5 border px-3.5 py-2.5 text-xs font-semibold transition hover:opacity-85 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--color-base-100)',
                borderColor: 'var(--color-base-300)',
                color: 'var(--color-base-content)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{copy.callUs}</span>
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 whitespace-nowrap"
              style={{ borderRadius: 'var(--radius-btn)' }}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{copy.orderWhatsapp}</span>
            </a>
          </div>
        </div>
      </header>

      {/* Brand Cover Photo + View Mode Switch (Photo Grid vs Illustrated PDF Magazine Catalog) */}
      <div className="mx-auto w-full max-w-6xl px-4 pt-5 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-zinc-900 text-white dark:border-zinc-800">
          <img
            src={coverBanner}
            alt={isAr ? restaurant.nameAr : restaurant.nameEn}
            referrerPolicy="no-referrer"
            className="h-44 w-full object-cover opacity-80 sm:h-56"
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/35 to-transparent p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  {isAr ? 'منيو الجدعنة السريع' : 'Al-Gadaana Express Menu'}
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold sm:text-xl">
                  {isAr ? restaurant.taglineAr : restaurant.taglineEn}
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-black/65 p-1 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setActiveTab('visual')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    activeTab === 'visual'
                      ? 'bg-white text-stone-900'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>{isAr ? 'المنيو التفاعلي' : 'Interactive Menu'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap ${
                    activeTab === 'catalog'
                      ? 'bg-white text-stone-900'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {hasOwnerPdf ? (
                    <FileText className="h-3.5 w-3.5" />
                  ) : (
                    <BookOpen className="h-3.5 w-3.5" />
                  )}
                  <span>{isAr ? 'الكتالوج المصوّر' : 'Illustrated Catalog'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'catalog' ? (
          hasOwnerPdf ? (
            <div
              className="overflow-hidden border shadow-xs"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <iframe
                src={viewOnlyPdfSrc}
                title={isAr ? restaurant.nameAr : restaurant.nameEn}
                className="h-[74dvh] min-h-[520px] w-full border-0"
                style={{ backgroundColor: 'var(--color-base-100)' }}
              />
            </div>
          ) : (
            /* Rich Illustrated Photo Magazine Catalog (for viewing & ordering directly, zero customer PDF download) */
            <div
              className="space-y-8 border p-5 shadow-xs sm:p-8"
              style={{
                backgroundColor: 'var(--color-base-200)',
                borderColor: 'var(--color-base-300)',
                borderRadius: 'var(--radius-box)',
              }}
            >
              <div
                className="flex flex-col items-center justify-between gap-4 border-b pb-6 text-center sm:flex-row sm:text-start"
                style={{ borderColor: 'var(--color-base-300)' }}
              >
                <div className="flex items-center gap-3.5">
                  {restaurant.logoUrl && (
                    <img
                      src={restaurant.logoUrl}
                      alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 border object-cover"
                      style={{
                        borderColor: 'var(--color-base-300)',
                        borderRadius: 'var(--radius-box)',
                      }}
                    />
                  )}
                  <div>
                    <h2 className="text-2xl font-extrabold">
                      {isAr ? restaurant.nameAr : restaurant.nameEn}
                    </h2>
                    <p className="text-xs opacity-75">
                      {isAr ? restaurant.taglineAr : restaurant.taglineEn}
                    </p>
                  </div>
                </div>
                <div className="text-xs opacity-75 tabular-nums">
                  <p>{isAr ? restaurant.addressAr : restaurant.addressEn}</p>
                  <p>{restaurant.phone}</p>
                </div>
              </div>

              {categories.map((cat) => {
                const catItems = items.filter(
                  (i) => i.categoryId === cat.id && i.isAvailable
                );
                if (catItems.length === 0) return null;
                return (
                  <section key={cat.id} className="space-y-4">
                    <div
                      className="flex items-baseline justify-between border-b-2 pb-2"
                      style={{ borderColor: 'var(--color-primary)' }}
                    >
                      <h3 className="text-lg font-extrabold">
                        {isAr ? cat.nameAr : cat.nameEn}
                      </h3>
                      <span className="text-xs opacity-65 tabular-nums">
                        {catItems.length} {isAr ? 'أصناف' : 'items'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {catItems.map((item) => {
                        const title = isAr ? item.nameAr : item.nameEn;
                        const desc = isAr ? item.descriptionAr : item.descriptionEn;
                        return (
                          <div
                            key={item.id}
                            onClick={() => onSelectItem(item)}
                            className="flex cursor-pointer items-center gap-3.5 border p-3 transition hover:opacity-95"
                            style={{
                              backgroundColor: 'var(--color-base-100)',
                              borderColor: 'var(--color-base-300)',
                              borderRadius: 'var(--radius-box)',
                            }}
                          >
                            <img
                              src={item.imageUrl}
                              alt={title}
                              referrerPolicy="no-referrer"
                              className="h-20 w-20 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <h4 className="truncate text-sm font-bold">{title}</h4>
                                <span
                                  className="shrink-0 text-sm font-extrabold tabular-nums"
                                  style={{ color: 'var(--color-primary)' }}
                                >
                                  {formatPrice(item.price, lang, restaurant)}
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs opacity-75">
                                {desc}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickAdd(item, item.variants?.[0]);
                              }}
                              aria-label={`${copy.addToCart} ${title}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center"
                              style={{
                                backgroundColor: 'var(--color-primary)',
                                color: 'var(--color-primary-content)',
                                borderRadius: 'var(--radius-btn)',
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )
        ) : (
          <div className="space-y-5">
            {/* Search & Category Tabs */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-1 no-scrollbar">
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

              <div className="relative w-full shrink-0 sm:w-60">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full border py-2 ps-9 pe-3 text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--color-base-200)',
                    borderColor: 'var(--color-base-300)',
                    color: 'var(--color-base-content)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                />
              </div>
            </div>

            {/* Dish Photo Cards Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => {
                const title = isAr ? item.nameAr : item.nameEn;
                const desc = isAr ? item.descriptionAr : item.descriptionEn;
                const badge = isAr ? item.badgeAr : item.badgeEn;
                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem(item)}
                    className="group flex cursor-pointer flex-col overflow-hidden border transition hover:-translate-y-0.5"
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
                        {badge && (
                          <p
                            className="mb-1 text-[11px] font-bold"
                            style={{ color: 'var(--color-primary)' }}
                          >
                            {badge}
                          </p>
                        )}
                        <h3 className="text-base font-bold">{title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs opacity-75">
                          {desc}
                        </p>
                      </div>
                      <div
                        className="mt-3 flex items-center justify-between border-t pt-3"
                        style={{ borderColor: 'var(--color-base-300)' }}
                      >
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span
                            className="text-sm font-extrabold"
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
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold transition hover:opacity-95 disabled:opacity-45 whitespace-nowrap"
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
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Branded Social & Direct Contact Footer */}
      <footer
        className="border-t px-4 py-5 sm:px-6"
        style={{
          backgroundColor: 'var(--color-base-200)',
          borderColor: 'var(--color-base-300)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {restaurant.social.facebook && (
              <a
                href={restaurant.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Facebook</span>
              </a>
            )}
            {restaurant.social.instagram && (
              <a
                href={restaurant.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Instagram</span>
              </a>
            )}
            {restaurant.social.tiktok && (
              <a
                href={restaurant.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>TikTok</span>
              </a>
            )}
            {restaurant.social.googleMaps && (
              <a
                href={restaurant.social.googleMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition hover:opacity-80"
                style={{
                  borderColor: 'var(--color-base-300)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Google Maps</span>
              </a>
            )}
          </div>
          <p className="text-xs opacity-70">
            {isAr ? restaurant.nameAr : restaurant.nameEn} · {restaurant.phone}
          </p>
        </div>
      </footer>
    </div>
  );
};
