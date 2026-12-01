import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Tag, X } from 'lucide-react';
import { Language, PromoBannerConfig, Promotion } from '../../types/menu';
import { FoodMedia } from '../common/FoodMedia';
import { BorderBeam, ShimmerHighlight } from '../motion/MagicPrimitives';

interface AdminControlledPromoBannerProps {
  config: PromoBannerConfig;
  lang: Language;
  forceStatic?: boolean;
}

/**
 * Admin-configurable Sticky / Floating Promo Banner powered by Magic UI motion primitives.
 */
export const AdminControlledPromoBanner: React.FC<AdminControlledPromoBannerProps> = ({
  config,
  lang,
  forceStatic = false,
}) => {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setDismissed(false);
  }, [config.enabled, config.placement, config.motion, config.textAr, config.textEn]);

  if (!config.enabled || dismissed) return null;

  const isAr = lang === 'ar';
  const message = isAr ? config.textAr : config.textEn;
  if (!message.trim()) return null;

  const effectiveMotion = forceStatic ? 'static' : config.motion;
  const fullLine = config.code ? `${message}   ·   ${config.code}` : message;

  const placementWrapperClass =
    config.placement === 'top-sticky'
      ? 'sticky top-14 z-20 w-full'
      : config.placement === 'top-floating'
        ? 'sticky top-16 z-20 mx-auto my-2 w-[calc(100%-1.5rem)] max-w-5xl rounded-xl shadow-lg'
        : config.placement === 'bottom-floating'
          ? 'sticky bottom-3 z-20 mx-auto my-2 w-[calc(100%-1.5rem)] max-w-5xl rounded-xl shadow-lg'
          : 'w-full';

  return (
    <div
      className={`relative flex h-9 items-center overflow-hidden px-8 text-xs font-semibold ${placementWrapperClass}`}
      style={{
        backgroundColor: config.bgColor || 'var(--color-primary)',
        color: config.textColor || '#FFFFFF',
      }}
    >
      {effectiveMotion === 'shimmer' && (
        <>
          <ShimmerHighlight />
          <BorderBeam />
        </>
      )}

      <div className="relative z-10 flex w-full items-center overflow-hidden">
        {effectiveMotion === 'marquee' ? (
          <div
            className={`flex shrink-0 items-center gap-12 whitespace-nowrap ${
              isAr ? 'animate-ticker-rtl' : 'animate-ticker-ltr'
            }`}
          >
            <span>{fullLine}</span>
            <span aria-hidden="true">{fullLine}</span>
          </div>
        ) : (
          <p className="w-full truncate text-center">
            {message}
            {config.code ? (
              <span className="ms-2 rounded bg-black/20 px-1.5 py-0.5 text-[11px] font-bold">
                {config.code}
              </span>
            ) : null}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={isAr ? 'إغلاق الشريط' : 'Dismiss banner'}
        className="absolute end-2 z-10 inline-flex h-6 w-6 items-center justify-center rounded-md opacity-85 hover:bg-black/20 hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

interface PromotionSliderProps {
  promotions: Promotion[];
  lang: Language;
}

export const PromotionSlider: React.FC<PromotionSliderProps> = ({ promotions, lang }) => {
  const sliders = promotions.filter((p) => p.active && p.format === 'slider');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (sliders.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % sliders.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [sliders.length]);

  if (sliders.length === 0) return null;

  const current = sliders[index % sliders.length];
  const isAr = lang === 'ar';
  const title = isAr ? current.titleAr : current.titleEn;
  const subtitle = isAr ? current.subtitleAr : current.subtitleEn;

  return (
    <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-900 text-white dark:border-zinc-800">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <FoodMedia
            imageUrl={current.mediaUrl}
            videoUrl={current.videoUrl}
            alt={title}
            aspectClass="aspect-[16/9] md:aspect-[4/3] md:h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-7">
          <div className="space-y-2">
            {current.code && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <Tag className="h-3.5 w-3.5" />
                <span>{current.code}</span>
                {current.discountPercent ? (
                  <span>· -{current.discountPercent}%</span>
                ) : null}
              </p>
            )}
            <h3 className="text-lg font-bold leading-snug text-balance sm:text-xl">
              {title}
            </h3>
            <p className="text-sm leading-relaxed text-stone-300">{subtitle}</p>
          </div>

          {sliders.length > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5">
                {sliders.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === index % sliders.length
                        ? 'w-6 bg-amber-400'
                        : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + sliders.length) % sliders.length)
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5 hover:bg-white/15"
                  aria-label="Previous promotion"
                >
                  <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % sliders.length)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-white/5 hover:bg-white/15"
                  aria-label="Next promotion"
                >
                  <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface PromotionPopupModalProps {
  promo: Promotion | null;
  lang: Language;
  onClose: () => void;
}

export const PromotionPopupModal: React.FC<PromotionPopupModalProps> = ({
  promo,
  lang,
  onClose,
}) => {
  if (!promo) return null;
  const isAr = lang === 'ar';
  const title = isAr ? promo.titleAr : promo.titleEn;
  const subtitle = isAr ? promo.subtitleAr : promo.subtitleEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={isAr ? 'إغلاق' : 'Close'}
          className="absolute top-3 end-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black"
        >
          <X className="h-4 w-4" />
        </button>

        {promo.mediaUrl && (
          <FoodMedia
            imageUrl={promo.mediaUrl}
            videoUrl={promo.videoUrl}
            alt={title}
            aspectClass="aspect-[16/9]"
          />
        )}

        <div className="space-y-4 p-6 text-center">
          <h3 className="text-xl font-bold text-balance">{title}</h3>
          <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
            {subtitle}
          </p>
          {promo.code && (
            <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-dashed border-amber-500/60 bg-amber-500/10 px-4 py-2 text-sm font-bold tracking-wide text-amber-700 dark:text-amber-300">
              <span>{promo.code}</span>
            </div>
          )}
          <div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
              style={{ backgroundColor: 'var(--primary-color)' }}
            >
              {isAr ? 'تصفح المنيو الآن' : 'Explore Menu Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
