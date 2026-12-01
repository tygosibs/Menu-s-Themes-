import React, { useState } from 'react';
import { Box, Check, Clock, Flame, Image as ImageIcon, Minus, Plus, Users, X } from 'lucide-react';
import {
  Language,
  MenuAddon,
  MenuItem,
  MenuVariant,
  RestaurantProfile,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { FoodMedia } from './FoodMedia';
import { DishWebGLStage } from '../three/DishWebGLStage';

interface ItemDetailModalProps {
  item: MenuItem | null;
  lang: Language;
  restaurant: RestaurantProfile;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    variant?: MenuVariant,
    quantity?: number,
    notes?: string,
    addons?: MenuAddon[],
    spiceLevel?: 'mild' | 'medium' | 'hot',
    guestTag?: string
  ) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  lang,
  restaurant,
  onClose,
  onAddToCart,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    item?.variants?.[0]?.id ?? ''
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [spiceLevel, setSpiceLevel] = useState<'mild' | 'medium' | 'hot' | undefined>(
    item?.dietaryTags?.includes('spicy') ? 'medium' : undefined
  );
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [guestTag, setGuestTag] = useState('');
  const [mediaMode, setMediaMode] = useState<'media' | '3d'>('media');

  if (!item) return null;

  const variants = item.variants ?? [];
  const availableAddons = item.addons ?? [];
  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const activeAddons = availableAddons.filter((a) =>
    selectedAddonIds.includes(a.id)
  );
  const addonsSum = activeAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = item.price + (activeVariant?.priceDelta ?? 0) + addonsSum;
  const totalPrice = unitPrice * quantity;
  const title = isAr ? item.nameAr : item.nameEn;
  const description = isAr ? item.descriptionAr : item.descriptionEn;
  const showSpiceSelector =
    item.categoryId === 'cat-mains' ||
    item.categoryId === 'cat-pizza' ||
    item.categoryId === 'cat-appetizers' ||
    item.dietaryTags?.includes('spicy');

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId]
    );
  };

  const handleConfirm = () => {
    if (!item.isAvailable) return;
    onAddToCart(
      item,
      activeVariant,
      quantity,
      notes.trim() || undefined,
      activeAddons.length > 0 ? activeAddons : undefined,
      spiceLevel,
      guestTag.trim() || undefined
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl sm:rounded-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.closeVideo}
          className="absolute top-3 end-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="overflow-y-auto studio-scroll">
          <div className="relative">
            {mediaMode === 'media' ? (
              <FoodMedia
                imageUrl={item.imageUrl}
                videoUrl={item.videoUrl}
                alt={title}
                aspectClass="aspect-[16/10]"
                playLabel={copy.playVideo}
                closeLabel={copy.closeVideo}
              />
            ) : (
              <div className="bg-zinc-950 p-3">
                <DishWebGLStage item={item} lang={lang} compact />
              </div>
            )}

            {/* Toggle Photo vs Interactive 3D WebGL */}
            <div className="flex items-center justify-center gap-1.5 border-b border-stone-200 bg-stone-50 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setMediaMode('media')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mediaMode === 'media'
                    ? 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-stone-600 hover:bg-stone-200 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>{copy.viewPhoto}</span>
              </button>
              <button
                type="button"
                onClick={() => setMediaMode('3d')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  mediaMode === '3d'
                    ? 'text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-200 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
                style={
                  mediaMode === '3d'
                    ? { backgroundColor: 'var(--color-primary, var(--primary-color))' }
                    : undefined
                }
              >
                <Box className="h-3.5 w-3.5" />
                <span>{copy.view3dModel}</span>
              </button>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-bold leading-snug text-balance">{title}</h3>
                <div className="flex items-baseline gap-2 tabular-nums">
                  {item.originalPrice && item.originalPrice > item.price && (
                    <span className="text-sm text-stone-400 line-through dark:text-zinc-500">
                      {formatPrice(item.originalPrice, lang, restaurant)}
                    </span>
                  )}
                  <span
                    className="text-lg font-bold"
                    style={{ color: 'var(--color-primary, var(--primary-color))' }}
                  >
                    {formatPrice(unitPrice, lang, restaurant)}
                  </span>
                </div>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                {description}
              </p>

              {(item.prepTimeMinutes || item.calories) && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                  {item.prepTimeMinutes && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {item.prepTimeMinutes} {copy.minutes}
                    </span>
                  )}
                  {item.prepTimeMinutes && item.calories && <span aria-hidden="true">·</span>}
                  {item.calories && (
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5" />
                      {item.calories} {copy.calories}
                    </span>
                  )}
                </div>
              )}
            </div>

            {variants.length > 0 && (
              <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
                <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  {copy.selectVariant}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {variants.map((variant) => {
                    const isSelected = activeVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition ${
                          isSelected
                            ? 'border-transparent text-white shadow-xs'
                            : 'border-stone-200 bg-stone-50 text-stone-800 hover:border-stone-300 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200'
                        }`}
                        style={
                          isSelected
                            ? { backgroundColor: 'var(--color-primary, var(--primary-color))' }
                            : undefined
                        }
                      >
                        <span className="font-medium truncate">
                          {isAr ? variant.labelAr : variant.labelEn}
                        </span>
                        <span className="ms-2 shrink-0 text-xs tabular-nums opacity-90">
                          {variant.priceDelta > 0
                            ? `+${formatPrice(variant.priceDelta, lang, restaurant)}`
                            : formatPrice(item.price, lang, restaurant)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {availableAddons.length > 0 && (
              <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
                <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  {copy.selectAddons}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {availableAddons.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition ${
                          checked
                            ? 'border-amber-500 bg-amber-500/10 text-stone-900 dark:text-white'
                            : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              checked
                                ? 'border-transparent text-white'
                                : 'border-stone-300 dark:border-zinc-600'
                            }`}
                            style={
                              checked
                                ? { backgroundColor: 'var(--color-primary, var(--primary-color))' }
                                : undefined
                            }
                          >
                            {checked && <Check className="h-3 w-3" />}
                          </span>
                          <span className="truncate font-medium">
                            {isAr ? addon.labelAr : addon.labelEn}
                          </span>
                        </span>
                        <span className="ms-2 shrink-0 font-bold tabular-nums opacity-85">
                          +{formatPrice(addon.price, lang, restaurant)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {showSpiceSelector && (
              <div className="space-y-2 border-t border-stone-200 pt-4 dark:border-zinc-800">
                <p className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  {copy.spiceLabel}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['mild', 'medium', 'hot'] as const).map((lvl) => {
                    const active = spiceLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSpiceLevel(active ? undefined : lvl)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition whitespace-nowrap ${
                          active
                            ? 'border-transparent text-white shadow-xs'
                            : 'border-stone-200 bg-stone-50 text-stone-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300'
                        }`}
                        style={
                          active
                            ? { backgroundColor: 'var(--color-primary, var(--primary-color))' }
                            : undefined
                        }
                      >
                        {copy.spiceLevels[lvl]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3 border-t border-stone-200 pt-4 dark:border-zinc-800">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-zinc-300">
                  <Users className="h-3.5 w-3.5" />
                  <span>{copy.guestTagLabel}</span>
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(isAr
                    ? ['طلب مشاركة', 'أحمد', 'سارة', 'عمر']
                    : ['Shared', 'Ahmed', 'Sara', 'Omar']
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGuestTag(guestTag === preset ? '' : preset)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                        guestTag === preset
                          ? 'border-transparent text-white'
                          : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                      style={
                        guestTag === preset
                          ? { backgroundColor: 'var(--color-primary, var(--primary-color))' }
                          : undefined
                      }
                    >
                      @{preset}
                    </button>
                  ))}
                  <input
                    type="text"
                    value={guestTag}
                    onChange={(e) => setGuestTag(e.target.value)}
                    placeholder={copy.guestTagPlaceholder}
                    className="min-w-[140px] flex-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                  />
                </div>
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder={copy.notesPlaceholder}
                className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-stone-200 bg-stone-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
          <div className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white p-1 dark:border-zinc-700 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-700 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-700"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-700 hover:bg-stone-100 dark:text-zinc-200 dark:hover:bg-zinc-700"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!item.isAvailable}
            onClick={handleConfirm}
            className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
            style={{ backgroundColor: 'var(--color-primary, var(--primary-color))' }}
          >
            {item.isAvailable
              ? `${copy.addToCart} · ${formatPrice(totalPrice, lang, restaurant)}`
              : copy.unavailable}
          </button>
        </div>
      </div>
    </div>
  );
};

