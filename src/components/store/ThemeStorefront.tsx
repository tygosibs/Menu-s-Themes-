import React, { useMemo, useState } from 'react';
import {
  Check,
  Columns2,
  Eye,
  Layers,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { JsonThemeDefinition, Language, ThemeCategory, ThemeId } from '../../types/menu';
import { THEME_CATALOG, t } from '../../utils/i18n';
import { getThemePreviewImage } from '../../utils/themeEngine';
import { IMG_HERO_FEAST } from '../../data/seedData';
import { BorderBeam } from '../motion/MagicPrimitives';

interface ThemeStorefrontProps {
  lang: Language;
  activeThemeId: ThemeId;
  onPreviewTheme: (theme: JsonThemeDefinition) => void;
  onCustomizeTheme: (theme: JsonThemeDefinition) => void;
  onOpenStudio: () => void;
}

const ThemeCardVisualMockup: React.FC<{
  theme: JsonThemeDefinition;
  isAr: boolean;
}> = ({ theme, isAr }) => {
  const tk = theme.tokens;
  const hero = getThemePreviewImage(theme.previewImageKey);
  const imgGrill = getThemePreviewImage('grill');
  const imgPizza = getThemePreviewImage('pizza');
  const imgCoffee = getThemePreviewImage('coffee');
  const imgDessert = getThemePreviewImage('dessert');
  const imgBreakfast = getThemePreviewImage('breakfast');

  const brandName = isAr ? 'سفرة الأصيل' : 'Al-Aseel Grill';
  const d1 = isAr ? 'مشويات فحم' : 'Charcoal Grill';
  const d2 = isAr ? 'بيتزا ترافل' : 'Truffle Pizza';
  const d3 = isAr ? 'كنافة مانجو' : 'Mango Kunafa';
  const cur = isAr ? 'ج.م' : 'EGP';

  const renderBlueprint = () => {
    switch (theme.layoutType) {
      case 'street-grill':
        return (
          <div className="relative grid h-full w-full grid-cols-2 gap-0.5 bg-black/20">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <img
              src={imgGrill}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <div>
                <p className="text-xs font-black">{brandName}</p>
                <p className="text-[10px] opacity-85">{d1} · 295 {cur}</p>
              </div>
              <span
                className="rounded-lg px-2.5 py-1 text-[10px] font-extrabold shadow-md"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                {isAr ? 'افتح المنيو' : 'Open Menu'}
              </span>
            </div>
          </div>
        );

      case 'patisserie-atelier':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgDessert}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
            <div className="absolute top-2.5 start-3 text-[11px] font-black text-white drop-shadow">
              {brandName} · {d3}
            </div>
            <div
              className="absolute bottom-2.5 start-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border px-3 py-1 shadow-xl backdrop-blur-md rtl:translate-x-1/2"
              style={{
                borderColor: tk['--color-primary'],
                backgroundColor: `${tk['--color-base-100']}EE`,
                color: tk['--color-base-content'],
              }}
            >
              <span
                className="rounded-full px-2 py-0.5 text-[9px] font-black"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                {isAr ? 'الأقسام ▲' : 'Sections ▲'}
              </span>
              <span className="text-[9px] font-bold">{isAr ? 'السلة (2)' : 'Cart (2)'}</span>
            </div>
          </div>
        );

      case 'asian-izakaya':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/45" />
            <div className="absolute inset-x-2.5 top-2.5 flex items-center gap-1.5">
              <span
                className="rounded-md px-2 py-0.5 text-[9px] font-black shadow"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                {isAr ? '01. المشويات −' : '01. Grills −'}
              </span>
              <span className="rounded-md bg-black/55 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                {isAr ? '02. المقبلات +' : '02. Starters +'}
              </span>
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">{d1}</p>
              <span className="text-xs font-black tabular-nums" style={{ color: tk['--color-accent'] }}>
                295 {cur}
              </span>
            </div>
          </div>
        );

      case 'rooftop-lounge':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />
            <div
              className="absolute inset-x-3 top-2.5 flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[10px] font-bold text-white shadow-lg backdrop-blur-md"
              style={{ borderColor: `${tk['--color-primary']}AA`, backgroundColor: 'rgba(15, 17, 21, 0.72)' }}
            >
              <span className="opacity-85">{isAr ? 'انتقال سريع للأقسام...' : 'Quick jump to section...'}</span>
              <span
                className="rounded px-1.5 py-0.5 text-[9px] font-black"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                ⌘ Index
              </span>
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">{brandName}</p>
              <span className="text-[11px] font-extrabold tabular-nums">295 {cur}</span>
            </div>
          </div>
        );

      case 'interactive-stories':
        return (
          <div className="relative grid h-full w-full grid-cols-3 gap-0.5 bg-black">
            {[
              { img: imgBreakfast, lbl: isAr ? 'فطار' : 'Morning' },
              { img: imgGrill, lbl: d1 },
              { img: imgDessert, lbl: d3 },
            ].map((story, idx) => (
              <div key={idx} className="relative h-full overflow-hidden">
                <img
                  src={story.img}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />
                <div className="absolute inset-x-1.5 top-2 h-0.5 overflow-hidden rounded-full bg-white/35">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: idx === 0 ? '100%' : idx === 1 ? '65%' : '25%',
                      backgroundColor: tk['--color-primary'],
                    }}
                  />
                </div>
                <p className="absolute inset-x-1.5 bottom-2 truncate text-center text-[10px] font-black text-white">
                  {story.lbl}
                </p>
              </div>
            ))}
          </div>
        );

      case 'brochure-3d':
        return (
          <div className="relative grid h-full w-full grid-cols-3 gap-0 bg-black">
            {[
              { img: hero, title: brandName, sub: '3D Cover' },
              { img: imgGrill, title: d1, sub: `295 ${cur}` },
              { img: imgDessert, title: d3, sub: `115 ${cur}` },
            ].map((wing, idx) => (
              <div key={idx} className="relative h-full overflow-hidden">
                <img
                  src={wing.img}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      idx === 0
                        ? 'linear-gradient(90deg, transparent 70%, rgba(0,0,0,0.45) 100%)'
                        : idx === 1
                          ? 'linear-gradient(90deg, rgba(0,0,0,0.35) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.35) 100%)'
                          : 'linear-gradient(90deg, rgba(0,0,0,0.45) 0%, transparent 30%)',
                  }}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/85 to-transparent" />
                <div className="absolute inset-x-2 bottom-2 text-white">
                  <p className="truncate text-[10px] font-black">{wing.title}</p>
                  <p className="text-[9px] font-bold" style={{ color: tk['--color-accent'] }}>
                    {wing.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        );

      case 'split-sidebar-menu':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div
              className="absolute inset-y-0 start-0 flex w-[34%] flex-col justify-between border-e p-2.5 backdrop-blur-md"
              style={{
                borderColor: 'rgba(255,255,255,0.2)',
                backgroundColor: `${tk['--color-base-100']}DF`,
                color: tk['--color-base-content'],
              }}
            >
              <p className="truncate text-[10px] font-black">{brandName}</p>
              <div className="space-y-1 text-[9px] font-bold">
                <div
                  className="truncate rounded px-1.5 py-0.5"
                  style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
                >
                  {isAr ? 'مشويات (6)' : 'Grills (6)'}
                </div>
                <div className="truncate px-1.5 opacity-75">{isAr ? 'فطار (4)' : 'Breakfast'}</div>
                <div className="truncate px-1.5 opacity-75">{isAr ? 'بيتزا (5)' : 'Pizza (5)'}</div>
              </div>
              <span className="text-[8px] opacity-60">{isAr ? '8 أقسام' : '8 Sections'}</span>
            </div>
            <div className="absolute bottom-2.5 end-3 text-end text-white">
              <p className="text-xs font-black">{d1}</p>
              <p className="text-[10px] font-bold tabular-nums">295 {cur}</p>
            </div>
          </div>
        );

      case 'tasting-timeline':
        return (
          <div className="relative grid h-full w-full grid-cols-2 gap-0.5 bg-black">
            <div className="relative h-full overflow-hidden">
              <img src={imgBreakfast} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span
                className="absolute top-2.5 start-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-black shadow"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                01
              </span>
              <p className="absolute bottom-2 start-2.5 text-[10px] font-black text-white">
                {isAr ? 'ركن الإفطار · 135' : 'Breakfast · 135'}
              </p>
            </div>
            <div className="relative h-full overflow-hidden">
              <img src={imgGrill} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span
                className="absolute top-2.5 start-2.5 flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-black shadow"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                02
              </span>
              <p className="absolute bottom-2 start-2.5 text-[10px] font-black text-white">
                {d1} · 295
              </p>
            </div>
          </div>
        );

      case 'compact-receipt-pos':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <div
              className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-lg border border-dashed px-3 py-2 backdrop-blur-md"
              style={{
                borderColor: tk['--color-primary'],
                backgroundColor: `${tk['--color-base-100']}EA`,
                color: tk['--color-base-content'],
              }}
            >
              <div className="text-[10px] font-black">
                <span>{d1}</span> · <span className="opacity-70">{d2}</span>
              </div>
              <span
                className="rounded px-2 py-0.5 text-[9px] font-black"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                POS +
              </span>
            </div>
          </div>
        );

      case 'neon-cyber-grid':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgGrill}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, rgba(0,0,0,0.4) 0%, transparent 45%, rgba(0,0,0,0.88) 100%)',
                boxShadow: `inset 0 0 0 2px ${tk['--color-primary']}`,
              }}
            />
            <div className="absolute inset-x-3 top-2.5 flex items-center justify-between text-[10px] font-black">
              <span className="rounded bg-black/70 px-2 py-0.5 text-white" style={{ border: `1px solid ${tk['--color-primary']}` }}>
                {brandName}
              </span>
              <span style={{ color: tk['--color-accent'] }}>24/7 NIGHT</span>
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">{d1}</p>
              <span
                className="rounded px-2 py-0.5 text-[10px] font-black"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                295 {cur}
              </span>
            </div>
          </div>
        );

      case 'atlas-qr-hub':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />
            <div className="absolute inset-x-3 top-2.5 flex items-center justify-between">
              <span className="text-[11px] font-black text-white drop-shadow">{brandName}</span>
              <div className="flex gap-1.5">
                <span
                  className="rounded-md px-2 py-0.5 text-[9px] font-black shadow"
                  style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
                >
                  {isAr ? 'نداء ويتر 🔔' : 'Waiter 🔔'}
                </span>
                <span className="rounded-md bg-black/70 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                  {isAr ? 'شيك' : 'Bill'}
                </span>
              </div>
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">{d1}</p>
              <span className="text-xs font-black tabular-nums">295 {cur}</span>
            </div>
          </div>
        );

      case 'combo-deal-builder':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgPizza}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
            <div
              className="absolute top-2.5 start-3 rounded-md border border-dashed border-white px-2.5 py-0.5 text-[10px] font-black shadow-lg"
              style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
            >
              ASEEL20 · -20%
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">{isAr ? 'كومبو العائلة + بيتزا' : 'Family Combo Deal'}</p>
              <p className="text-xs font-black tabular-nums" style={{ color: tk['--color-accent'] }}>
                210 <span className="line-through text-white/60">260</span> {cur}
              </p>
            </div>
          </div>
        );

      case 'bloom-editorial-lounge':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgCoffee}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div
              className="absolute inset-x-3 bottom-2.5 flex items-center justify-between rounded-xl px-3 py-2 backdrop-blur-md"
              style={{
                backgroundColor: `${tk['--color-base-100']}E6`,
                color: tk['--color-base-content'],
              }}
            >
              <div>
                <p className="text-[8px] font-bold opacity-65">BOTANICAL LOUNGE</p>
                <p className="text-[11px] font-black" style={{ color: tk['--color-primary'] }}>
                  {brandName}
                </p>
              </div>
              <span className="text-[10px] font-extrabold tabular-nums">85 {cur}</span>
            </div>
          </div>
        );

      case 'classic-reserve-sheet':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-white">
              <div>
                <p className="text-[11px] font-black">{brandName} · RESERVE</p>
                <p className="text-[9px] opacity-85">{d1} · 295 {cur}</p>
              </div>
              <span
                className="rounded-lg px-2.5 py-1 text-[9px] font-black shadow"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                {isAr ? 'حجز طاولة' : 'Book Table'}
              </span>
            </div>
          </div>
        );

      case 'digital-interactive-pro':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgGrill}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black">{d1}</span>
                <div className="flex gap-1 text-[9px] font-black">
                  <span className="rounded px-1.5 py-0.5" style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}>S</span>
                  <span className="rounded bg-white/25 px-1.5 py-0.5">M</span>
                  <span className="rounded bg-white/25 px-1.5 py-0.5">L</span>
                </div>
              </div>
              <span className="rounded-md bg-white px-2 py-0.5 text-[9px] font-black text-stone-900">
                + 295 {cur}
              </span>
            </div>
          </div>
        );

      case 'ar-spatial-3d':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgPizza}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/35" />
            {/* AR Viewfinder Corner Brackets */}
            <span className="pointer-events-none absolute top-2.5 start-2.5 h-4 w-4 border-t-2 border-s-2" style={{ borderColor: tk['--color-primary'] }} />
            <span className="pointer-events-none absolute top-2.5 end-2.5 h-4 w-4 border-t-2 border-e-2" style={{ borderColor: tk['--color-primary'] }} />
            <span className="pointer-events-none absolute bottom-9 start-2.5 h-4 w-4 border-b-2 border-s-2" style={{ borderColor: tk['--color-primary'] }} />
            <span className="pointer-events-none absolute bottom-9 end-2.5 h-4 w-4 border-b-2 border-e-2" style={{ borderColor: tk['--color-primary'] }} />
            <div className="absolute top-2.5 start-1/2 -translate-x-1/2 rounded-full bg-black/75 px-2.5 py-0.5 text-[9px] font-black text-white backdrop-blur-xs rtl:translate-x-1/2">
              WebGL 360° · Three.js
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <span className="text-xs font-black">{d2}</span>
              <span
                className="rounded px-2 py-0.5 text-[9px] font-black"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                {isAr ? 'دوران + تفكيك' : 'Orbit 3D'}
              </span>
            </div>
          </div>
        );

      case 'luxury-dark':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgGrill}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30" />
            <div
              className="pointer-events-none absolute inset-2 rounded-lg border"
              style={{ borderColor: `${tk['--color-primary']}88` }}
            />
            <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white">
              <div>
                <p className="text-[9px] font-bold" style={{ color: tk['--color-primary'] }}>
                  {brandName}
                </p>
                <p className="text-xs font-black">{d1}</p>
              </div>
              <span className="text-xs font-black tabular-nums" style={{ color: tk['--color-primary'] }}>
                295 {cur}
              </span>
            </div>
          </div>
        );

      case 'magazine-editorial':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgBreakfast}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/50" />
            <div className="absolute inset-x-3 top-2.5 text-center text-white">
              <p className="text-[8px] font-bold opacity-80">CULINARY EDITION</p>
              <p className="text-xs font-black">{brandName}</p>
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-[11px] font-black">{isAr ? 'ركن الإفطار الملكي' : 'Royal Breakfast'}</p>
              <span className="text-[11px] font-black tabular-nums">135 {cur}</span>
            </div>
          </div>
        );

      case 'classic-bistro':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            <div
              className="absolute inset-x-3 bottom-2.5 flex items-center justify-between rounded-lg border px-3 py-1.5 backdrop-blur-md"
              style={{
                borderColor: tk['--color-primary'],
                backgroundColor: `${tk['--color-base-100']}EC`,
                color: tk['--color-base-content'],
              }}
            >
              <span className="text-[11px] font-black">{brandName}</span>
              <span className="text-[10px] font-extrabold tabular-nums" style={{ color: tk['--color-primary'] }}>
                {d1} · 295 {cur}
              </span>
            </div>
          </div>
        );

      case 'bento-showcase':
        return (
          <div className="relative grid h-full w-full grid-cols-12 gap-0.5 bg-black">
            <div className="relative col-span-7 h-full overflow-hidden">
              <img src={hero} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <p className="absolute bottom-2 start-2.5 text-[11px] font-black text-white">{d1} · 295 {cur}</p>
            </div>
            <div className="col-span-5 grid h-full min-h-0 grid-rows-2 gap-0.5">
              <div className="relative h-full min-h-0 overflow-hidden">
                <img src={imgPizza} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                <p className="absolute bottom-1.5 start-2 text-[9px] font-bold text-white">{d2}</p>
              </div>
              <div className="relative h-full min-h-0 overflow-hidden">
                <img src={imgDessert} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                <p className="absolute bottom-1.5 start-2 text-[9px] font-bold text-white">{d3}</p>
              </div>
            </div>
          </div>
        );

      case 'masonry-gallery':
        return (
          <div className="relative grid h-full w-full grid-cols-2 gap-0.5 bg-black">
            {[
              { img: hero, name: d1, price: '295' },
              { img: imgDessert, name: d3, price: '115' },
            ].map((item, i) => (
              <div key={i} className="relative h-full overflow-hidden">
                <img src={item.img} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between text-white">
                  <div>
                    <p className="text-[10px] font-black">{item.name}</p>
                    <p className="text-[9px] opacity-85 tabular-nums">{item.price} {cur}</p>
                  </div>
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-black shadow"
                    style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
                  >
                    +
                  </span>
                </div>
              </div>
            ))}
          </div>
        );

      case 'gadaana-express':
        return (
          <div className="relative h-full w-full">
            <img
              src={hero}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25" />
            <span className="absolute top-2.5 end-3 rounded-md bg-emerald-600 px-2 py-0.5 text-[9px] font-black text-white shadow">
              WhatsApp Express
            </span>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-[11px] font-black">{isAr ? 'منيو سريع + PDF' : 'Express Menu + PDF'}</p>
              <span className="text-[11px] font-black tabular-nums" style={{ color: tk['--color-accent'] }}>
                295 {cur}
              </span>
            </div>
          </div>
        );

      case 'minimal-cafe':
        return (
          <div className="relative h-full w-full">
            <img
              src={imgCoffee}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div
              className="absolute inset-x-3 bottom-2.5 flex items-center justify-between rounded-xl px-3 py-2 backdrop-blur-md"
              style={{
                backgroundColor: `${tk['--color-base-100']}EA`,
                color: tk['--color-base-content'],
              }}
            >
              <div>
                <p className="text-[11px] font-black">{brandName}</p>
                <p className="text-[9px] font-bold" style={{ color: tk['--color-primary'] }}>
                  {isAr ? 'سبانش لاتيه · 85 ج.م' : 'Spanish Latte · 85 EGP'}
                </p>
              </div>
              <span
                className="rounded-lg px-2.5 py-1 text-[9px] font-black"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                {isAr ? '+ أضف' : '+ Add'}
              </span>
            </div>
          </div>
        );

      case 'tinder-swipe-deck':
        return (
          <div className="relative h-full w-full">
            <img src={imgGrill} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25" />
            <div className="absolute top-2.5 start-3 rounded-full bg-black/70 px-2.5 py-0.5 text-[9px] font-black text-white backdrop-blur-xs">
              1 / 24 · SWIPE DECK
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <div>
                <p className="text-xs font-black">{d1}</p>
                <p className="text-[10px] opacity-85 tabular-nums">295 {cur}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-[10px] font-black text-rose-400">✕</span>
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black shadow"
                  style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
                >
                  ♥
                </span>
              </div>
            </div>
          </div>
        );

      case 'macos-dock-orbit':
        return (
          <div className="relative h-full w-full">
            <img src={imgPizza} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/30" />
            <div
              className="pointer-events-none absolute top-1/2 start-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed rtl:translate-x-1/2"
              style={{ borderColor: `${tk['--color-accent']}CC` }}
            />
            <div
              className="absolute bottom-2.5 start-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-3 py-1 backdrop-blur-md rtl:translate-x-1/2"
              style={{ borderColor: tk['--color-primary'], backgroundColor: 'rgba(10,15,28,0.82)', color: '#fff' }}
            >
              <span className="rounded-full px-2 py-0.5 text-[8px] font-black" style={{ backgroundColor: tk['--color-primary'] }}>Orbit</span>
              <span className="text-[8px] font-bold opacity-85">macOS Dock</span>
            </div>
          </div>
        );

      case 'spotlight-3d-hover':
        return (
          <div className="relative h-full w-full">
            <img src={hero} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(170px circle at 35% 40%, ${tk['--color-primary']}55, rgba(0,0,0,0.75) 75%)`,
              }}
            />
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <div>
                <p className="text-[9px] font-bold" style={{ color: tk['--color-accent'] }}>INSPIRA SPOTLIGHT 3D</p>
                <p className="text-xs font-black">{brandName}</p>
              </div>
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-black shadow-xl"
                style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
              >
                295 {cur}
              </span>
            </div>
          </div>
        );

      case 'daisy-diff-compare':
        return (
          <div className="relative grid h-full w-full grid-cols-2 gap-0 bg-black">
            <img src={imgBreakfast} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <img src={imgGrill} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-y-0 start-1/2 w-0.5 bg-white shadow-xl" />
            <div
              className="pointer-events-none absolute top-1/2 start-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-[10px] font-black text-white shadow-lg rtl:translate-x-1/2"
              style={{ backgroundColor: tk['--color-primary'] }}
            >
              ⇄
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between text-[9px] font-black text-white">
              <span>{isAr ? 'فطار ملكي' : 'Breakfast'}</span>
              <span>{d1}</span>
            </div>
          </div>
        );

      case 'shadcn-sheet-table':
        return (
          <div className="relative h-full w-full">
            <img src={imgCoffee} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25" />
            <div
              className="absolute inset-x-2.5 bottom-2.5 rounded-lg border px-2.5 py-2 backdrop-blur-md"
              style={{
                borderColor: tk['--color-base-300'],
                backgroundColor: `${tk['--color-base-100']}EE`,
                color: tk['--color-base-content'],
              }}
            >
              <div className="flex items-center justify-between text-[9px] font-black">
                <span>{d1} · 15m</span>
                <span style={{ color: tk['--color-accent'] }}>295 {cur} ↑↓</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[8px] opacity-75">
                <span>{d2} · 480 kcal</span>
                <span>SHADCN DATA TABLE</span>
              </div>
            </div>
          </div>
        );

      case 'book-flip-pages':
        return (
          <div className="relative grid h-full w-full grid-cols-2 gap-0 bg-black">
            <div className="relative h-full overflow-hidden">
              <img src={hero} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: 'linear-gradient(90deg, transparent 72%, rgba(0,0,0,0.6) 100%)' }}
              />
              <p className="absolute bottom-2 start-2.5 text-[10px] font-black text-white">{isAr ? 'ص ١ · المشويات' : 'P.1 · Grills'}</p>
            </div>
            <div className="relative h-full overflow-hidden">
              <img src={imgDessert} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.6) 0%, transparent 28%)' }}
              />
              <p className="absolute bottom-2 end-2.5 text-[10px] font-black text-white">{isAr ? 'ص ٢ · الحلويات' : 'P.2 · Sweets'}</p>
            </div>
          </div>
        );

      case 'needle-ar-table-view':
        return (
          <div className="relative h-full w-full">
            <img src={imgGrill} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />
            <div
              className="pointer-events-none absolute inset-3 rounded-lg border border-dashed"
              style={{ borderColor: `${tk['--color-primary']}BB` }}
            />
            <span className="absolute top-4 start-4 rounded bg-black/75 px-2 py-0.5 text-[9px] font-black text-white">
              AR Ø 28cm · 1.5x
            </span>
            <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white">
              <span className="text-xs font-black">{d1}</span>
              <span className="rounded px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}>
                {isAr ? 'طاولة AR' : 'AR Table'}
              </span>
            </div>
          </div>
        );

      case 'self-order-kiosk':
        return (
          <div className="relative h-full w-full">
            <img src={imgPizza} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div
              className="absolute inset-y-0 start-0 flex w-[26%] flex-col items-center justify-center gap-1.5 border-e px-1.5 backdrop-blur-md"
              style={{ borderColor: 'rgba(255,255,255,0.2)', backgroundColor: `${tk['--color-base-100']}E6`, color: tk['--color-base-content'] }}
            >
              <span className="w-full rounded py-1 text-center text-[8px] font-black" style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}>
                {isAr ? 'الكل' : 'All'}
              </span>
              <span className="w-full rounded border py-1 text-center text-[8px] font-bold" style={{ borderColor: tk['--color-base-300'] }}>
                {isAr ? 'بيتزا' : 'Pizza'}
              </span>
              <span className="w-full rounded border py-1 text-center text-[8px] font-bold" style={{ borderColor: tk['--color-base-300'] }}>
                {isAr ? 'مشويات' : 'Grills'}
              </span>
            </div>
            <div className="absolute bottom-2.5 end-3 text-end text-white">
              <p className="text-xs font-black">KIOSK ORDER</p>
              <p className="text-[10px] font-bold">{d2} · 210 {cur}</p>
            </div>
          </div>
        );

      case 'kinetic-ticker-cards':
        return (
          <div className="relative h-full w-full">
            <img src={hero} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div
              className="absolute inset-x-0 top-0 py-1 text-center text-[9px] font-black tracking-wide shadow"
              style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
            >
              ★ KINETIC TICKER · {d1} · {d2} · {d3} ★
            </div>
            <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">{brandName}</p>
              <span className="rounded px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: tk['--color-accent'], color: '#111' }}>
                HOT ★
              </span>
            </div>
          </div>
        );

      case 'swiss-bauhaus-grid':
        return (
          <div className="relative h-full w-full">
            <img src={imgBreakfast} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
            <div className="pointer-events-none absolute inset-2 border-2 border-white/80" />
            <span
              className="absolute top-2 start-2 px-2 py-0.5 text-xs font-black"
              style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}
            >
              01
            </span>
            <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white">
              <p className="text-xs font-black">SWISS POSTER</p>
              <p className="text-[11px] font-black tabular-nums">135 {cur}</p>
            </div>
          </div>
        );

      case 'morphing-expand-cards':
        return (
          <div className="relative h-full w-full">
            <img src={imgCoffee} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div
              className="absolute inset-x-3 bottom-2.5 flex items-center justify-between rounded-xl border px-3 py-2 backdrop-blur-md"
              style={{ borderColor: tk['--color-primary'], backgroundColor: `${tk['--color-base-100']}EC`, color: tk['--color-base-content'] }}
            >
              <div>
                <p className="text-[10px] font-black">{brandName}</p>
                <p className="text-[8px] opacity-75">{isAr ? 'اضغط لتمديد الكارت ▾' : 'Tap to morph expand ▾'}</p>
              </div>
              <span className="rounded-full px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}>
                + 85 {cur}
              </span>
            </div>
          </div>
        );

      case 'carousel-split-showcase':
        return (
          <div className="relative grid h-full w-full grid-cols-12 gap-0.5 bg-black">
            <div className="relative col-span-7 h-full overflow-hidden">
              <img src={hero} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <p className="absolute bottom-2 start-2.5 text-[10px] font-black text-white">{d1} · 295</p>
            </div>
            <div className="col-span-5 grid h-full min-h-0 grid-rows-2 gap-0.5">
              <img src={imgGrill} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full min-h-0 w-full object-cover" />
              <img src={imgDessert} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full min-h-0 w-full object-cover" />
            </div>
          </div>
        );

      case 'fast-food-grid':
      default:
        return (
          <div className="relative grid h-full w-full grid-cols-12 gap-0.5 bg-black">
            <div className="relative col-span-7 h-full overflow-hidden">
              <img src={imgGrill} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <div className="absolute top-2.5 start-2.5 flex gap-1 text-[9px] font-black">
                <span className="rounded px-2 py-0.5" style={{ backgroundColor: tk['--color-primary'], color: tk['--color-primary-content'] }}>
                  {isAr ? 'الكل' : 'All'}
                </span>
                <span className="rounded bg-black/60 px-2 py-0.5 text-white backdrop-blur-xs">
                  {isAr ? 'مشويات' : 'Grills'}
                </span>
              </div>
              <p className="absolute bottom-2 start-2.5 text-[11px] font-black text-white">{d1} · 295 {cur}</p>
            </div>
            <div className="col-span-5 grid h-full min-h-0 grid-rows-2 gap-0.5">
              <img src={imgPizza} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full min-h-0 w-full object-cover" />
              <img src={imgBreakfast} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full min-h-0 w-full object-cover" />
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className="group relative aspect-[16/10] w-full overflow-hidden border-b"
      style={{
        backgroundColor: tk['--color-base-100'],
        borderColor: tk['--color-base-300'],
        color: tk['--color-base-content'],
      }}
    >
      {theme.motionPreset === 'border-beam' && <BorderBeam />}
      <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
        {renderBlueprint()}
      </div>
      <div className="pointer-events-none absolute top-2.5 end-2.5 flex items-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/80 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg backdrop-blur-xs">
          <Eye className="h-3 w-3" />
          <span>{isAr ? 'معاينة حية' : 'Live Preview'}</span>
        </span>
      </div>
    </div>
  );
};

export const ThemeStorefront: React.FC<ThemeStorefrontProps> = ({
  lang,
  activeThemeId,
  onPreviewTheme,
  onCustomizeTheme,
  onOpenStudio,
}) => {
  const copy = t(lang);
  const isAr = lang === 'ar';
  const [selectedCategory, setSelectedCategory] = useState<ThemeCategory>('all');
  const [selectedMode, setSelectedMode] = useState<'all' | 'light' | 'dark'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Side-by-Side 2-Theme Comparator
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparatorOpen, setComparatorOpen] = useState(false);

  const toggleCompare = (themeId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(themeId)) {
        return prev.filter((id) => id !== themeId);
      }
      if (prev.length >= 2) {
        return [prev[1], themeId];
      }
      return [...prev, themeId];
    });
  };

  const comparedThemes = useMemo(
    () =>
      compareIds
        .map((id) => THEME_CATALOG.find((tItem) => tItem.id === id))
        .filter((item): item is JsonThemeDefinition => Boolean(item)),
    [compareIds]
  );

  const filteredThemes = useMemo(() => {
    return THEME_CATALOG.filter((theme) => {
      if (selectedCategory !== 'all' && theme.category !== selectedCategory) return false;
      if (selectedMode !== 'all' && theme.recommendedMode !== selectedMode) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${theme.nameAr} ${theme.nameEn} ${theme.tagAr} ${theme.tagEn} ${theme.summaryAr} ${theme.summaryEn} ${theme.layoutType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, selectedMode, searchQuery]);

  return (
    <div className="min-h-full bg-stone-50 pb-20 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Storefront Hero */}
      <section className="border-b border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:py-12">
          <div className="flex flex-col justify-center space-y-4 lg:col-span-7">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {copy.storeHeroKicker}
            </p>
            <h1 className="text-2xl font-extrabold leading-tight text-balance sm:text-4xl">
              {copy.storeHeroTitle}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-zinc-300 sm:text-base">
              {copy.storeHeroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-95 whitespace-nowrap"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{copy.navStudio}</span>
              </button>
              <span className="text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                {THEME_CATALOG.length}{' '}
                {isAr ? 'تخطيطاً معمارياً × مئات آلاف التعديلات بالاستوديو' : 'Layouts × Infinite Studio Styling'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone-200 dark:border-zinc-800 lg:h-full">
              <img
                src={IMG_HERO_FEAST}
                alt={copy.brand}
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover lg:h-full lg:aspect-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Filter Strip + Day/Night + Search */}
      <section className="sticky top-14 z-20 border-b border-stone-200 bg-white/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain pb-0.5 no-scrollbar">
              {(Object.keys(copy.storeFilters) as ThemeCategory[]).map((catKey) => {
                const active = selectedCategory === catKey;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setSelectedCategory(catKey)}
                    className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                      active
                        ? 'text-white shadow-xs'
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                    style={active ? { backgroundColor: 'var(--primary-color)' } : undefined}
                  >
                    {copy.storeFilters[catKey]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative w-full lg:w-64">
                <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchThemesPlaceholder}
                  className="w-full rounded-lg border border-stone-200 bg-stone-50 py-2 ps-9 pe-3 text-sm focus:border-stone-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-0.5 dark:bg-zinc-800">
                <button
                  type="button"
                  onClick={() => setSelectedMode('all')}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                    selectedMode === 'all'
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                      : 'text-stone-500 dark:text-zinc-400'
                  }`}
                >
                  {isAr ? 'الكل' : 'All'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMode('light')}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                    selectedMode === 'light'
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                      : 'text-stone-500 dark:text-zinc-400'
                  }`}
                >
                  <Sun className="h-3 w-3" />
                  <span>{copy.dayMode}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMode('dark')}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                    selectedMode === 'dark'
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                      : 'text-stone-500 dark:text-zinc-400'
                  }`}
                >
                  <Moon className="h-3 w-3" />
                  <span>{copy.nightMode}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Theme Grid (Whole Card Click Opens Live Preview) */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {filteredThemes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <Layers className="mx-auto mb-3 h-8 w-8 text-stone-400" />
            <p className="text-sm font-semibold">
              {isAr ? 'لا توجد سمات مطابقة لبحثك' : 'No matching layouts found'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredThemes.map((theme, index) => {
              const isCurrent = theme.id === activeThemeId;
              const isCompared = compareIds.includes(theme.id);
              return (
                <article
                  key={theme.id}
                  onClick={() => onPreviewTheme(theme)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onPreviewTheme(theme);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${isAr ? theme.nameAr : theme.nameEn} - ${copy.livePreview}`}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white text-start transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl dark:bg-zinc-900 ${
                    isCurrent
                      ? 'border-amber-500 ring-1 ring-amber-500/30'
                      : isCompared
                        ? 'border-sky-500 ring-1 ring-sky-500/30'
                        : 'border-stone-200 dark:border-zinc-800'
                  }`}
                >
                  <ThemeCardVisualMockup theme={theme} isAr={isAr} />

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
                        <span className="truncate tabular-nums">
                          {String(index + 1).padStart(2, '0')}. {isAr ? theme.tagAr : theme.tagEn}
                        </span>
                        {isCurrent && (
                          <span className="shrink-0 font-bold text-amber-600 dark:text-amber-400">
                            {copy.activeBadge}
                          </span>
                        )}
                      </div>

                      <h2 className="mt-1.5 text-lg font-bold leading-snug group-hover:underline">
                        {isAr ? theme.nameAr : theme.nameEn}
                      </h2>

                      <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                        {isAr ? theme.summaryAr : theme.summaryEn}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2 border-t border-stone-100 pt-4 dark:border-zinc-800">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPreviewTheme(theme);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{copy.livePreview}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCustomizeTheme(theme);
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition hover:opacity-95 whitespace-nowrap"
                          style={{
                            backgroundColor: theme.tokens['--color-primary'],
                            color: theme.tokens['--color-primary-content'],
                          }}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          <span>{copy.customizeTheme}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompare(theme.id);
                        }}
                        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                          isCompared
                            ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                            : 'border-stone-200 text-stone-500 hover:bg-stone-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {isCompared ? <Check className="h-3 w-3" /> : <Columns2 className="h-3 w-3" />}
                        <span>{isCompared ? copy.comparingSelected : copy.compareAction}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Sticky 2-Theme Comparator Dock */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 start-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-stone-200 bg-white/95 px-4 py-2.5 shadow-2xl backdrop-blur-md dark:border-zinc-700 dark:bg-zinc-900/95 rtl:translate-x-1/2">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Columns2 className="h-4 w-4 text-sky-500" />
            <span className="tabular-nums">
              {compareIds.length}/2 {isAr ? 'محددة للمقارنة' : 'selected'}
            </span>
          </div>
          {compareIds.length === 2 && (
            <button
              type="button"
              onClick={() => setComparatorOpen(true)}
              className="rounded-lg px-3.5 py-1.5 text-xs font-bold text-white whitespace-nowrap"
              style={{ backgroundColor: 'var(--primary-color)' }}
            >
              {copy.compareNow}
            </button>
          )}
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300"
          >
            {copy.clearCompare}
          </button>
        </div>
      )}

      {/* Side-by-Side 2-Theme Comparator Modal */}
      {comparatorOpen && comparedThemes.length === 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setComparatorOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[90dvh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 studio-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-stone-200 pb-3 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Columns2 className="h-5 w-5" style={{ color: 'var(--primary-color)' }} />
                <h2 className="text-base font-extrabold">
                  {isAr ? 'مقارنة معمارية جنباً إلى جنب' : 'Side-by-Side Architecture Comparison'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setComparatorOpen(false)}
                className="rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {comparedThemes.map((theme) => (
                <div
                  key={theme.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-stone-200 dark:border-zinc-800"
                >
                  <ThemeCardVisualMockup theme={theme} isAr={isAr} />
                  <div className="space-y-3 p-4 text-xs">
                    <div>
                      <p className="text-[11px] font-semibold opacity-65">
                        {isAr ? theme.tagAr : theme.tagEn}
                      </p>
                      <h3 className="mt-0.5 text-base font-extrabold">
                        {isAr ? theme.nameAr : theme.nameEn}
                      </h3>
                      <p className="mt-1 opacity-75">
                        {isAr ? theme.summaryAr : theme.summaryEn}
                      </p>
                    </div>

                    <div className="space-y-1.5 rounded-lg bg-stone-50 p-3 dark:bg-zinc-950">
                      <div className="flex justify-between">
                        <span className="opacity-65">{isAr ? 'الوضع الافتراضي' : 'Default Mode'}</span>
                        <span className="font-bold">
                          {theme.recommendedMode === 'dark' ? copy.nightMode : copy.dayMode}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-65">{copy.arabicFontLabel}</span>
                        <span className="font-bold">{theme.arabicFont}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-65">{copy.englishFontLabel}</span>
                        <span className="font-bold">{theme.englishFont}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="opacity-65">{copy.colorsLabel}</span>
                        <div className="flex gap-1.5">
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: theme.tokens['--color-primary'] }} />
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: theme.tokens['--color-secondary'] }} />
                          <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: theme.tokens['--color-accent'] }} />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setComparatorOpen(false);
                          onPreviewTheme(theme);
                        }}
                        className="rounded-lg border border-stone-200 py-2 font-bold hover:bg-stone-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                      >
                        {copy.livePreview}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setComparatorOpen(false);
                          onCustomizeTheme(theme);
                        }}
                        className="rounded-lg py-2 font-bold text-white"
                        style={{ backgroundColor: theme.tokens['--color-primary'] }}
                      >
                        {copy.customizeTheme}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
