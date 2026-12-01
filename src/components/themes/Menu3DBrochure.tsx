import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Plus, RotateCcw } from 'lucide-react';
import {
  Category,
  Language,
  MenuItem,
  MenuVariant,
  RestaurantProfile,
} from '../../types/menu';
import { t } from '../../utils/i18n';
import { formatPrice } from '../../utils/media';
import { IMG_HERO_FEAST } from '../../data/seedData';

interface Menu3DBrochureProps {
  restaurant: RestaurantProfile;
  categories: Category[];
  items: MenuItem[];
  lang: Language;
  onSelectItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem, variant?: MenuVariant) => void;
}

export const Menu3DBrochure: React.FC<Menu3DBrochureProps> = ({
  restaurant,
  categories,
  items,
  lang,
  onSelectItem,
  onQuickAdd,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(true);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const spreads = useMemo(() => {
    const populated = categories
      .map((cat) => ({
        category: cat,
        catItems: items.filter((i) => i.categoryId === cat.id),
      }))
      .filter((g) => g.catItems.length > 0);

    const chunks: Array<typeof populated> = [];
    for (let i = 0; i < populated.length; i += 2) {
      chunks.push(populated.slice(i, i + 2));
    }
    return chunks.length > 0 ? chunks : [[]];
  }, [categories, items]);

  const currentSpread = spreads[spreadIndex % spreads.length] ?? [];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-ny * 5).toFixed(2)), ry: Number((nx * 6).toFixed(2)) });
  };

  return (
    <div
      className="flex min-h-full flex-col items-center justify-center overflow-x-hidden px-4 py-8"
      style={{
        backgroundColor: 'var(--color-base-100)',
        color: 'var(--color-base-content)',
      }}
    >
      <div className="mb-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold shadow-sm transition hover:opacity-95 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-primary-content)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          {isOpen ? <RotateCcw className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
          <span>{isOpen ? copy.closeMenu3d : copy.openMenu3d}</span>
        </button>

        {isOpen && spreads.length > 1 && (
          <div
            className="flex items-center gap-2 border px-2 py-1"
            style={{
              backgroundColor: 'var(--color-base-200)',
              borderColor: 'var(--color-base-300)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <button
              type="button"
              onClick={() =>
                setSpreadIndex((prev) => (prev - 1 + spreads.length) % spreads.length)
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded-md transition hover:opacity-75"
              aria-label={copy.prevPage}
            >
              <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
            </button>
            <span className="px-2 text-xs font-semibold tabular-nums">
              {(spreadIndex % spreads.length) + 1} / {spreads.length}
            </span>
            <button
              type="button"
              onClick={() => setSpreadIndex((prev) => (prev + 1) % spreads.length)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md transition hover:opacity-75"
              aria-label={copy.nextPage}
            >
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </button>
          </div>
        )}
      </div>

      {/* 3D Perspective Folded Flyer Stage */}
      <div
        className="perspective-1800 w-full max-w-5xl"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      >
        <div
          className="relative mx-auto grid w-full grid-cols-1 gap-0 overflow-hidden border shadow-2xl transition-transform duration-500 ease-out preserve-3d lg:grid-cols-3"
          style={{
            backgroundColor: 'var(--color-base-200)',
            borderColor: 'var(--color-base-300)',
            borderRadius: 'var(--radius-box)',
            transform: isOpen
              ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1)`
              : 'rotateX(7deg) rotateY(-10deg) scale(0.94)',
          }}
        >
          {/* Left Wing / Cover Flap */}
          <div
            className="relative flex flex-col justify-between border-b p-6 text-white transition-transform duration-700 ease-out lg:border-b-0 lg:border-e"
            style={{
              backgroundColor: 'var(--color-secondary)',
              borderColor: 'var(--color-base-300)',
              transformOrigin: isAr ? 'left center' : 'right center',
              transform: isOpen ? 'rotateY(0deg)' : 'rotateY(20deg)',
            }}
          >
            <div>
              <p
                className="text-[11px] font-semibold tracking-widest"
                style={{ color: 'var(--color-accent)' }}
              >
                {isAr ? restaurant.addressAr : restaurant.addressEn}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold leading-tight text-balance">
                {isAr ? restaurant.nameAr : restaurant.nameEn}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-white/80">
                {isAr ? restaurant.taglineAr : restaurant.taglineEn}
              </p>
            </div>

            <div className="my-5 overflow-hidden rounded-xl border border-white/15">
              <img
                src={restaurant.coverImageUrl || IMG_HERO_FEAST}
                alt={isAr ? restaurant.nameAr : restaurant.nameEn}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="space-y-1 border-t border-white/15 pt-3 text-xs text-white/75">
              <p>{isAr ? restaurant.hoursAr : restaurant.hoursEn}</p>
              <p className="tabular-nums font-semibold" style={{ color: 'var(--color-accent)' }}>
                {restaurant.phone}
              </p>
            </div>
          </div>

          {/* Center & Right Wings (Unfolded Menu Pages) */}
          {[0, 1].map((panelIdx) => {
            const section = currentSpread[panelIdx];
            return (
              <div
                key={panelIdx}
                className="flex flex-col justify-between border-b p-5 transition-transform duration-700 ease-out last:border-b-0 lg:border-b-0 lg:border-e lg:last:border-e-0"
                style={{
                  backgroundColor: 'var(--color-base-200)',
                  borderColor: 'var(--color-base-300)',
                  transformOrigin: isAr ? 'right center' : 'left center',
                  transform: isOpen
                    ? 'rotateY(0deg)'
                    : panelIdx === 0
                      ? 'rotateY(-14deg)'
                      : 'rotateY(-26deg)',
                }}
              >
                {section ? (
                  <div className="space-y-4">
                    <div
                      className="border-b-2 pb-2"
                      style={{ borderColor: 'var(--color-primary)' }}
                    >
                      <h3 className="text-lg font-extrabold">
                        {isAr ? section.category.nameAr : section.category.nameEn}
                      </h3>
                      {(section.category.descriptionAr || section.category.descriptionEn) && (
                        <p className="text-xs opacity-70">
                          {isAr
                            ? section.category.descriptionAr
                            : section.category.descriptionEn}
                        </p>
                      )}
                    </div>

                    <div
                      className="divide-y"
                      style={{ borderColor: 'var(--color-base-300)' }}
                    >
                      {section.catItems.map((item) => {
                        const title = isAr ? item.nameAr : item.nameEn;
                        const desc = isAr ? item.descriptionAr : item.descriptionEn;
                        return (
                          <div
                            key={item.id}
                            onClick={() => onSelectItem(item)}
                            className="group flex cursor-pointer items-center gap-3 rounded-md px-1 py-2.5 transition hover:opacity-90"
                          >
                            <img
                              src={item.imageUrl}
                              alt={title}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <h4 className="truncate text-sm font-bold">{title}</h4>
                                <span
                                  className="shrink-0 text-xs font-extrabold tabular-nums"
                                  style={{ color: 'var(--color-primary)' }}
                                >
                                  {formatPrice(item.price, lang, restaurant)}
                                </span>
                              </div>
                              <p className="mt-0.5 line-clamp-1 text-[11px] opacity-65">
                                {desc}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={!item.isAvailable}
                              onClick={(e) => {
                                e.stopPropagation();
                                onQuickAdd(item, item.variants?.[0]);
                              }}
                              aria-label={`${copy.addToCart} ${title}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center transition hover:opacity-90 disabled:opacity-40"
                              style={{
                                backgroundColor: 'var(--color-primary)',
                                color: 'var(--color-primary-content)',
                                borderRadius: 'var(--radius-btn)',
                              }}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center opacity-60">
                    <BookOpen className="mb-2 h-6 w-6" />
                    <p className="text-xs">
                      {isAr ? restaurant.taglineAr : restaurant.taglineEn}
                    </p>
                  </div>
                )}

                <div
                  className="mt-4 flex items-center justify-between border-t pt-2 text-[11px] opacity-60"
                  style={{ borderColor: 'var(--color-base-300)' }}
                >
                  <span>{isAr ? restaurant.nameAr : restaurant.nameEn}</span>
                  <span className="tabular-nums">0{panelIdx + 1}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

