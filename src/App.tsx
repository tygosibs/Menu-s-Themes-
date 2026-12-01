import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChefHat,
  Languages,
  Laptop,
  Menu as MenuIcon,
  Moon,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sun,
  Tablet,
  Utensils,
  X,
} from 'lucide-react';
import {
  AppViewMode,
  CartItem,
  CustomerProfile,
  DiningHall,
  JsonThemeDefinition,
  KitchenOrderStatus,
  Language,
  LoyaltyCardState,
  MenuAddon,
  MenuDataset,
  MenuItem,
  MenuVariant,
  Promotion,
  SubmittedOrder,
  ViewportDevice,
} from './types/menu';
import { SEED_MENU_DATA } from './data/seedData';
import { THEME_CATALOG, t } from './utils/i18n';
import { buildThemeCssVariables, resolveThemeById } from './utils/themeEngine';
import { ThemeStorefront } from './components/store/ThemeStorefront';
import { ThemeFastFoodGrid } from './components/themes/ThemeFastFoodGrid';
import { ThemeLuxuryDark } from './components/themes/ThemeLuxuryDark';
import { ThemeMinimalCafe } from './components/themes/ThemeMinimalCafe';
import { ThemeInteractiveStories } from './components/themes/ThemeInteractiveStories';
import { ThemeGadaanaPdf } from './components/themes/ThemeGadaanaPdf';
import { ThemeShowcaseLayouts } from './components/themes/ThemeShowcaseLayouts';
import { ThemeExtendedLayouts } from './components/themes/ThemeExtendedLayouts';
import { ThemeRepoCollectionLayouts } from './components/themes/ThemeRepoCollectionLayouts';
import { ThemeGitHubCollections } from './components/themes/ThemeGitHubCollections';
import { Menu3DBrochure } from './components/themes/Menu3DBrochure';
import { ItemDetailModal } from './components/common/ItemDetailModal';
import { CustomMealBuilderModal } from './components/common/CustomMealBuilderModal';
import { OfflineIndicator, PWAInstallButton } from './components/common/PWAInstallButton';
import {
  AdminControlledPromoBanner,
  PromotionPopupModal,
} from './components/promotions/PromotionBanners';
import { CartDrawer } from './components/cart/CartDrawer';
import { StudioSidebar } from './components/studio/StudioSidebar';
import { HallQrManagerModal } from './components/studio/HallQrManagerModal';

const STORAGE_KEYS = {
  dataset: 'soufra_qr_dataset_v3',
  cart: 'soufra_qr_cart_v1',
  profile: 'soufra_qr_customer_profile_v1',
  lang: 'soufra_qr_lang_v1',
  orders: 'soufra_qr_orders_v1',
  loyalty: 'soufra_qr_loyalty_v1',
};

function getUrlHallAndTable(): { hall?: string; table?: string } {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const hall = params.get('hall')?.trim() || undefined;
  const table = params.get('table')?.trim() || undefined;
  return { hall, table };
}

function loadInitialDataset(): MenuDataset {
  let base: MenuDataset = SEED_MENU_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.dataset);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MenuDataset>;
      if (parsed && parsed.restaurant && Array.isArray(parsed.categories) && Array.isArray(parsed.items)) {
        base = {
          ...SEED_MENU_DATA,
          ...parsed,
          branches: parsed.branches ?? SEED_MENU_DATA.branches,
          activeBranchId: parsed.activeBranchId ?? SEED_MENU_DATA.activeBranchId,
          halls: parsed.halls ?? SEED_MENU_DATA.halls,
          promoBanner: parsed.promoBanner ?? SEED_MENU_DATA.promoBanner,
          settings: parsed.settings ?? SEED_MENU_DATA.settings,
        };
      }
    }
  } catch {
    // Fallback to seed data
  }

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const themeParam = params.get('theme');
    if (themeParam && THEME_CATALOG.some((m) => m.id === themeParam)) {
      const meta = resolveThemeById(themeParam);
      base = {
        ...base,
        settings: {
          ...base.settings,
          activeTheme: meta.id,
          colorMode: meta.recommendedMode,
          arabicFont: meta.arabicFont,
          englishFont: meta.englishFont,
          primaryColor: meta.tokens['--color-primary'],
          secondaryColor: meta.tokens['--color-secondary'],
          accentColor: meta.tokens['--color-accent'],
        },
      };
    }
  }
  return base;
}

function loadInitialLang(): Language {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (langParam === 'en' || langParam === 'ar') return langParam;
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.lang);
    if (stored === 'en' || stored === 'ar') return stored;
  } catch {
    // Ignore storage error
  }
  return 'ar';
}

function loadInitialCustomerQrLock(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'customer';
}

export default function App() {
  const [dataset, setDataset] = useState<MenuDataset>(loadInitialDataset);
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [customerQrLocked] = useState<boolean>(loadInitialCustomerQrLock);
  const [viewMode, setViewMode] = useState<AppViewMode>(() =>
    loadInitialCustomerQrLock() ? 'preview' : 'store'
  );
  const [viewport, setViewport] = useState<ViewportDevice>('desktop');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.cart);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>(() => {
    const urlLocation = getUrlHallAndTable();
    let baseProfile: CustomerProfile = {
      name: '',
      phone: '',
      address: '',
      preferredOrderType: 'dine-in',
      lastTableNumber: '12',
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.profile);
      if (raw) {
        baseProfile = JSON.parse(raw) as CustomerProfile;
      }
    } catch {
      // Fallback to defaults
    }
    if (urlLocation.hall || urlLocation.table) {
      return {
        ...baseProfile,
        preferredOrderType: 'dine-in',
        hallName: urlLocation.hall ?? baseProfile.hallName,
        lastTableNumber: urlLocation.table ?? baseProfile.lastTableNumber,
      };
    }
    return baseProfile;
  });

  const [hasUrlTableContext] = useState<boolean>(() => {
    const loc = getUrlHallAndTable();
    return Boolean(loc.hall || loc.table);
  });

  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [customMealOpen, setCustomMealOpen] = useState(false);
  const [hallQrModalOpen, setHallQrModalOpen] = useState(false);
  const [activePopupPromo, setActivePopupPromo] = useState<Promotion | null>(null);
  const [orders, setOrders] = useState<SubmittedOrder[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.orders);
      return raw ? (JSON.parse(raw) as SubmittedOrder[]) : [];
    } catch {
      return [];
    }
  });
  const [loyalty, setLoyalty] = useState<LoyaltyCardState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.loyalty);
      return raw
        ? (JSON.parse(raw) as LoyaltyCardState)
        : { stamps: 0, totalOrders: 0, rewardsUnlocked: 0 };
    } catch {
      return { stamps: 0, totalOrders: 0, rewardsUnlocked: 0 };
    }
  });

  const copy = t(lang);
  const isAr = lang === 'ar';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dataset, JSON.stringify(dataset));
    } catch {
      // Ignore quota exceeded
    }
  }, [dataset]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.loyalty, JSON.stringify(loyalty));
    } catch {
      // Ignore
    }
  }, [loyalty]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(customerProfile));
    } catch {
      // Ignore
    }
  }, [customerProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // Ignore
    }
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const isDark = dataset.settings.colorMode === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [dataset.settings.colorMode]);

  useEffect(() => {
    if (!customerQrLocked) return;
    const popupPromo = dataset.promotions.find((p) => p.active && p.format === 'popup');
    if (!popupPromo) return;
    if (sessionStorage.getItem('soufra_popup_shown') === '1') return;

    const timer = window.setTimeout(() => {
      sessionStorage.setItem('soufra_popup_shown', '1');
      setActivePopupPromo(popupPromo);
    }, 12000);
    return () => window.clearTimeout(timer);
  }, [customerQrLocked, dataset.promotions]);

  const applyThemeMeta = (theme: JsonThemeDefinition) => {
    setDataset((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        activeTheme: theme.id,
        displayMode: theme.layoutType === 'brochure-3d' ? '3d-flip' : 'animated',
        colorMode: theme.recommendedMode,
        arabicFont: theme.arabicFont,
        englishFont: theme.englishFont,
        primaryColor: theme.tokens['--color-primary'],
        secondaryColor: theme.tokens['--color-secondary'],
        accentColor: theme.tokens['--color-accent'],
        baseBgColor: undefined,
        surfaceColor: undefined,
        borderColor: undefined,
        textColor: undefined,
        motionOverride: theme.motionPreset,
      },
    }));
  };

  const handlePreviewThemeFromStore = (theme: JsonThemeDefinition) => {
    applyThemeMeta(theme);
    setViewMode('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCustomizeThemeFromStore = (theme: JsonThemeDefinition) => {
    applyThemeMeta(theme);
    setViewMode('studio');
    setDesktopSidebarOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    item: MenuItem,
    variant?: MenuVariant,
    quantity = 1,
    notes?: string,
    addons?: MenuAddon[],
    spiceLevel?: 'mild' | 'medium' | 'hot',
    guestTag?: string
  ) => {
    const addonKey = (addons ?? [])
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartKey = `${item.id}::${variant?.id ?? 'default'}::${addonKey}::${spiceLevel ?? ''}::${guestTag ?? ''}::${notes ?? ''}`;
    setCart((prev) => {
      const existing = prev.find((e) => e.cartKey === cartKey);
      if (existing) {
        return prev.map((e) =>
          e.cartKey === cartKey ? { ...e, quantity: e.quantity + quantity } : e
        );
      }
      return [...prev, { cartKey, item, variant, quantity, notes, addons, spiceLevel, guestTag }];
    });
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const handleUpdateGuestTag = (cartKey: string, guestTag: string) => {
    setCart((prev) =>
      prev.map((entry) =>
        entry.cartKey === cartKey ? { ...entry, guestTag } : entry
      )
    );
  };

  const handleRemoveCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  };

  const handleOrderSubmitted = (order: SubmittedOrder) => {
    setOrders((prev) => [{ ...order, status: 'preparing' }, ...prev]);
    setLoyalty((prev) => {
      if (order.promoCode === 'LOYAL5') {
        return {
          stamps: 0,
          totalOrders: prev.totalOrders + 1,
          rewardsUnlocked: Math.max(0, prev.rewardsUnlocked - 1),
        };
      }
      const nextStamps = prev.stamps + 1;
      return {
        stamps: nextStamps,
        totalOrders: prev.totalOrders + 1,
        rewardsUnlocked: prev.rewardsUnlocked + (nextStamps % 5 === 0 ? 1 : 0),
      };
    });
  };

  const handleUpdateOrderStatus = (orderNumber: string, status: KitchenOrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
    );
  };

  const handleClearOrders = () => {
    setOrders([]);
  };

  const itemQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((entry) => {
      map[entry.item.id] = (map[entry.item.id] ?? 0) + entry.quantity;
    });
    return map;
  }, [cart]);

  const handleStepItemQty = (item: MenuItem, delta: number) => {
    if (delta > 0) {
      handleAddToCart(item, undefined, delta);
      return;
    }
    setCart((prev) => {
      const revIdx = [...prev].reverse().findIndex((entry) => entry.item.id === item.id);
      if (revIdx === -1) return prev;
      const targetIdx = prev.length - 1 - revIdx;
      return prev
        .map((entry, i) =>
          i === targetIdx ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0);
    });
  };

  const totalCartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const activePreparingCount = useMemo(
    () => orders.filter((o) => (o.status ?? 'preparing') === 'preparing').length,
    [orders]
  );

  const activeJsonTheme = useMemo(
    () => resolveThemeById(dataset.settings.activeTheme),
    [dataset.settings.activeTheme]
  );

  const previewStyle = useMemo(
    () => buildThemeCssVariables(dataset.settings, lang),
    [dataset.settings, lang]
  );

  const renderActiveMenuCanvas = () => {
    const isAnimated = dataset.settings.displayMode === 'animated';

    if (
      dataset.settings.displayMode === '3d-flip' ||
      activeJsonTheme.layoutType === 'brochure-3d'
    ) {
      return (
        <Menu3DBrochure
          restaurant={dataset.restaurant}
          categories={dataset.categories}
          items={dataset.items}
          lang={lang}
          onSelectItem={setSelectedItem}
          onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
        />
      );
    }

    switch (activeJsonTheme.layoutType) {
      case 'luxury-dark':
        return (
          <ThemeLuxuryDark
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
      case 'minimal-cafe':
        return (
          <ThemeMinimalCafe
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
      case 'interactive-stories':
        return (
          <ThemeInteractiveStories
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
      case 'gadaana-express':
        return (
          <ThemeGadaanaPdf
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            lang={lang}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
      case 'bento-showcase':
      case 'street-grill':
      case 'patisserie-atelier':
      case 'asian-izakaya':
      case 'rooftop-lounge':
      case 'classic-bistro':
        return (
          <ThemeShowcaseLayouts
            themeId={activeJsonTheme.layoutType}
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
      case 'magazine-editorial':
      case 'split-sidebar-menu':
      case 'neon-cyber-grid':
      case 'masonry-gallery':
      case 'tasting-timeline':
      case 'compact-receipt-pos':
        return (
          <ThemeExtendedLayouts
            layoutType={activeJsonTheme.layoutType}
            motionPreset={dataset.settings.motionOverride ?? activeJsonTheme.motionPreset}
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
      case 'atlas-qr-hub':
      case 'combo-deal-builder':
      case 'bloom-editorial-lounge':
      case 'classic-reserve-sheet':
      case 'digital-interactive-pro':
      case 'ar-spatial-3d':
        return (
          <ThemeRepoCollectionLayouts
            layoutType={activeJsonTheme.layoutType}
            motionPreset={dataset.settings.motionOverride ?? activeJsonTheme.motionPreset}
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
            itemQuantities={itemQuantities}
            onStepItemQty={handleStepItemQty}
          />
        );
      case 'tinder-swipe-deck':
      case 'macos-dock-orbit':
      case 'spotlight-3d-hover':
      case 'daisy-diff-compare':
      case 'shadcn-sheet-table':
      case 'book-flip-pages':
      case 'needle-ar-table-view':
      case 'self-order-kiosk':
      case 'kinetic-ticker-cards':
      case 'swiss-bauhaus-grid':
      case 'morphing-expand-cards':
      case 'carousel-split-showcase':
        return (
          <ThemeGitHubCollections
            layoutType={activeJsonTheme.layoutType}
            motionPreset={dataset.settings.motionOverride ?? activeJsonTheme.motionPreset}
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
            itemQuantities={itemQuantities}
            onStepItemQty={handleStepItemQty}
          />
        );
      case 'fast-food-grid':
      default:
        return (
          <ThemeFastFoodGrid
            restaurant={dataset.restaurant}
            categories={dataset.categories}
            items={dataset.items}
            promotions={dataset.promotions}
            lang={lang}
            isAnimated={isAnimated}
            onSelectItem={setSelectedItem}
            onQuickAdd={(item, variant) => handleAddToCart(item, variant, 1)}
          />
        );
    }
  };

  const renderMenuWithAdminBanner = () => {
    const isStatic = dataset.settings.displayMode === 'static';
    const placement = dataset.promoBanner.placement;
    const showTableTagStrip =
      viewMode === 'preview' &&
      (customerQrLocked || hasUrlTableContext) &&
      (customerProfile.hallName || customerProfile.lastTableNumber);

    return (
      <div
        className="relative flex min-h-full flex-col theme-canvas"
        data-surface-style={dataset.settings.surfaceStyle ?? 'bordered'}
        data-image-shape={dataset.settings.imageShape ?? 'default'}
        data-density={dataset.settings.densityMode ?? 'comfortable'}
      >
        {showTableTagStrip && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-900 px-4 py-1.5 text-xs font-semibold text-white dark:border-zinc-800">
            <span className="inline-flex items-center gap-1.5">
              <Utensils className="h-3.5 w-3.5 text-amber-400" />
              <span>
                {customerProfile.hallName ? `${customerProfile.hallName} · ` : ''}
                {customerProfile.lastTableNumber
                  ? `${copy.tableNumber}: ${customerProfile.lastTableNumber}`
                  : ''}
              </span>
            </span>
            <span className="text-[11px] text-amber-300 tabular-nums">
              {copy.estimatedWaitLabel}: ~{12 + activePreparingCount * 4} {copy.minutes}
            </span>
          </div>
        )}
        {placement !== 'bottom-floating' && (
          <AdminControlledPromoBanner
            config={dataset.promoBanner}
            lang={lang}
            forceStatic={isStatic}
          />
        )}
        <div className="flex-1">{renderActiveMenuCanvas()}</div>
        {placement === 'bottom-floating' && (
          <AdminControlledPromoBanner
            config={dataset.promoBanner}
            lang={lang}
            forceStatic={isStatic}
          />
        )}
      </div>
    );
  };

  const viewportWidthClass =
    customerQrLocked || viewport === 'desktop'
      ? 'w-full'
      : viewport === 'tablet'
        ? 'w-full max-w-[768px] mx-auto rounded-2xl border border-stone-300 dark:border-zinc-700 shadow-xl overflow-hidden'
        : 'w-full max-w-[390px] mx-auto rounded-[28px] border-4 border-stone-800 dark:border-zinc-700 shadow-2xl overflow-hidden';

  return (
    <div
      className="flex min-h-dvh w-full max-w-full flex-col overflow-x-hidden bg-stone-100 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100"
      style={previewStyle}
    >
      {/* Top Bar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-4 border-b border-stone-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/95">
        <div className="flex items-center gap-3 shrink-0">
          {viewMode === 'studio' && !customerQrLocked && (
            <>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label={copy.studioTab}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 lg:hidden dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <MenuIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDesktopSidebarOpen((prev) => !prev)}
                aria-label={copy.studioTab}
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 lg:inline-flex dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              if (!customerQrLocked) setViewMode('store');
            }}
            className="text-base font-extrabold tracking-tight whitespace-nowrap shrink-0 sm:text-lg"
          >
            {customerQrLocked
              ? isAr
                ? dataset.restaurant.nameAr
                : dataset.restaurant.nameEn
              : copy.brand}
          </button>
        </div>

        <nav className="flex items-center gap-3 sm:gap-6">
          {!customerQrLocked && (
            <>
              <button
                type="button"
                onClick={() => setViewMode('store')}
                className={`border-b-2 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  viewMode === 'store'
                    ? 'border-stone-900 text-stone-950 dark:border-amber-400 dark:text-white'
                    : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {copy.navStore}
              </button>

              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`border-b-2 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  viewMode === 'preview'
                    ? 'border-stone-900 text-stone-950 dark:border-amber-400 dark:text-white'
                    : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {copy.navPreview}
              </button>

              <button
                type="button"
                onClick={() => setViewMode('studio')}
                className={`border-b-2 py-1 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  viewMode === 'studio'
                    ? 'border-stone-900 text-stone-950 dark:border-amber-400 dark:text-white'
                    : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {copy.navStudio}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-950 dark:text-zinc-300 dark:hover:text-white whitespace-nowrap shrink-0"
          >
            <Languages className="h-4 w-4" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'English' : 'العربية'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setDataset((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  colorMode: prev.settings.colorMode === 'dark' ? 'light' : 'dark',
                },
              }))
            }
            aria-label={
              dataset.settings.colorMode === 'dark' ? copy.dayMode : copy.nightMode
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-950 dark:text-zinc-300 dark:hover:text-white whitespace-nowrap shrink-0"
          >
            {dataset.settings.colorMode === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton lang={lang} />
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-95 whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{copy.cart}</span>
            {totalCartCount > 0 && (
              <span className="rounded bg-black/25 px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* View 1: Theme Storefront */}
      {viewMode === 'store' && !customerQrLocked && (
        <ThemeStorefront
          lang={lang}
          activeThemeId={dataset.settings.activeTheme}
          onPreviewTheme={handlePreviewThemeFromStore}
          onCustomizeTheme={handleCustomizeThemeFromStore}
          onOpenStudio={() => setViewMode('studio')}
        />
      )}

      {/* View 2: Live Theme Preview */}
      {viewMode === 'preview' && (
        <div className="flex flex-1 flex-col overflow-x-hidden">
          {!customerQrLocked && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50 px-4 py-2.5 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/80">
              <button
                type="button"
                onClick={() => setViewMode('store')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-stone-950 dark:text-zinc-300 dark:hover:text-white whitespace-nowrap"
              >
                {isAr ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
                <span>{copy.exitCustomerMode}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-stone-200/70 p-1 dark:bg-zinc-800">
                  {(
                    [
                      { id: 'static', label: copy.displayModes.static },
                      { id: 'animated', label: copy.displayModes.animated },
                      { id: '3d-flip', label: copy.displayModes.flip3d },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() =>
                        setDataset((prev) => ({
                          ...prev,
                          settings: { ...prev.settings, displayMode: mode.id },
                        }))
                      }
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap ${
                        dataset.settings.displayMode === mode.id
                          ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                          : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="hidden items-center gap-1 rounded-lg bg-stone-200/70 p-1 sm:flex dark:bg-zinc-800">
                  {(
                    [
                      { id: 'desktop', label: copy.viewports.desktop, icon: Laptop },
                      { id: 'tablet', label: copy.viewports.tablet, icon: Tablet },
                      { id: 'mobile', label: copy.viewports.mobile, icon: Smartphone },
                    ] as Array<{
                      id: ViewportDevice;
                      label: string;
                      icon: React.ComponentType<{ className?: string }>;
                    }>
                  ).map((vp) => {
                    const Icon = vp.icon;
                    const active = viewport === vp.id;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setViewport(vp.id)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap ${
                          active
                            ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                            : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{vp.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomMealOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 whitespace-nowrap"
                >
                  <ChefHat className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                  <span>{copy.buildCustomMeal}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('studio')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
                  style={{ backgroundColor: 'var(--primary-color)' }}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{copy.customizeTheme}</span>
                </button>
              </div>
            </div>
          )}

          <div
            className={`flex-1 overflow-x-hidden ${
              !customerQrLocked && viewport !== 'desktop' ? 'p-4 sm:p-6' : ''
            }`}
          >
            <div className={viewportWidthClass}>{renderMenuWithAdminBanner()}</div>
          </div>
        </div>
      )}

      {/* View 3: Live Split-Screen Studio */}
      {viewMode === 'studio' && !customerQrLocked && (
        <div className="flex min-h-0 flex-1 overflow-x-hidden">
          {desktopSidebarOpen && (
            <aside className="hidden w-80 shrink-0 border-e border-stone-200 lg:block xl:w-96 dark:border-zinc-800">
              <div className="sticky top-14 h-[calc(100dvh-3.5rem)]">
                <StudioSidebar
                  dataset={dataset}
                  lang={lang}
                  orders={orders}
                  onUpdateDataset={setDataset}
                  onRestoreDemo={() => setDataset(SEED_MENU_DATA)}
                  onResetMenu={() =>
                    setDataset((prev) => ({
                      ...prev,
                      categories: [],
                      items: [],
                      promotions: [],
                    }))
                  }
                  onOpenCustomerMode={() => setViewMode('preview')}
                  onTriggerPopupPreview={(promo) => setActivePopupPromo(promo)}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onClearOrders={handleClearOrders}
                  onOpenHallQrManager={() => setHallQrModalOpen(true)}
                />
              </div>
            </aside>
          )}

          {mobileSidebarOpen && (
            <div
              className="fixed inset-0 z-50 flex bg-black/55 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileSidebarOpen(false)}
            >
              <aside
                className="flex h-full w-80 max-w-[88vw] flex-col bg-white shadow-2xl dark:bg-zinc-900"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 dark:border-zinc-800">
                  <span className="text-sm font-bold">{copy.studioTab}</span>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800"
                    aria-label="Close Studio"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="min-h-0 flex-1">
                  <StudioSidebar
                    dataset={dataset}
                    lang={lang}
                    orders={orders}
                    onUpdateDataset={setDataset}
                    onRestoreDemo={() => setDataset(SEED_MENU_DATA)}
                    onResetMenu={() =>
                      setDataset((prev) => ({
                        ...prev,
                        categories: [],
                        items: [],
                        promotions: [],
                      }))
                    }
                    onOpenCustomerMode={() => {
                      setMobileSidebarOpen(false);
                      setViewMode('preview');
                    }}
                    onTriggerPopupPreview={(promo) => {
                      setMobileSidebarOpen(false);
                      setActivePopupPromo(promo);
                    }}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    onClearOrders={handleClearOrders}
                    onOpenHallQrManager={() => {
                      setMobileSidebarOpen(false);
                      setHallQrModalOpen(true);
                    }}
                  />
                </div>
              </aside>
            </div>
          )}

          <main className="flex min-w-0 flex-1 flex-col">
            <div className="hidden items-center justify-between border-b border-stone-200 bg-stone-50 px-5 py-2 sm:flex dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="flex items-center gap-1.5 rounded-lg bg-stone-200/70 p-1 dark:bg-zinc-800">
                {(
                  [
                    { id: 'desktop', label: copy.viewports.desktop, icon: Laptop },
                    { id: 'tablet', label: copy.viewports.tablet, icon: Tablet },
                    { id: 'mobile', label: copy.viewports.mobile, icon: Smartphone },
                  ] as Array<{
                    id: ViewportDevice;
                    label: string;
                    icon: React.ComponentType<{ className?: string }>;
                  }>
                ).map((vp) => {
                  const Icon = vp.icon;
                  const active = viewport === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => setViewport(vp.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap ${
                        active
                          ? 'bg-white text-stone-900 shadow-xs dark:bg-zinc-950 dark:text-white'
                          : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{vp.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCustomMealOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 whitespace-nowrap"
                >
                  <ChefHat className="h-3.5 w-3.5" style={{ color: 'var(--primary-color)' }} />
                  <span>{copy.buildCustomMeal}</span>
                </button>
                <span className="text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                  {isAr ? activeJsonTheme.nameAr : activeJsonTheme.nameEn} ·{' '}
                  {dataset.categories.length} {isAr ? 'أقسام' : 'sections'} ·{' '}
                  {dataset.items.length} {isAr ? 'أصناف' : 'items'}
                </span>
              </div>
            </div>

            <div
              className={`flex-1 overflow-x-hidden ${
                viewport !== 'desktop' ? 'p-4 sm:p-6' : ''
              }`}
            >
              <div className={viewportWidthClass}>{renderMenuWithAdminBanner()}</div>
            </div>
          </main>
        </div>
      )}

      {/* Dish Detail Modal */}
      <ItemDetailModal
        key={selectedItem?.id ?? 'closed'}
        item={selectedItem}
        lang={lang}
        restaurant={dataset.restaurant}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Promo Popup Modal */}
      <PromotionPopupModal
        promo={activePopupPromo}
        lang={lang}
        onClose={() => setActivePopupPromo(null)}
      />

      {/* Multi-Mode Cart & Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        restaurant={dataset.restaurant}
        branches={dataset.branches}
        activeBranchId={dataset.activeBranchId}
        onSelectBranch={(branchId) =>
          setDataset((prev) => ({ ...prev, activeBranchId: branchId }))
        }
        promotions={dataset.promotions}
        promoBanner={dataset.promoBanner}
        cart={cart}
        customerProfile={customerProfile}
        loyalty={loyalty}
        activePreparingCount={activePreparingCount}
        onSaveCustomerProfile={setCustomerProfile}
        onUpdateQty={handleUpdateQty}
        onUpdateGuestTag={handleUpdateGuestTag}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderSubmitted={handleOrderSubmitted}
      />

      {/* Dynamic Dining Halls & Table QR Manager */}
      <HallQrManagerModal
        open={hallQrModalOpen}
        onClose={() => setHallQrModalOpen(false)}
        dataset={dataset}
        lang={lang}
        onUpdateHalls={(halls: DiningHall[]) =>
          setDataset((prev) => ({ ...prev, halls }))
        }
      />

      {/* Build-Your-Own Custom Meal Studio */}
      <CustomMealBuilderModal
        open={customMealOpen}
        onClose={() => setCustomMealOpen(false)}
        lang={lang}
        restaurant={dataset.restaurant}
        onAddCustomMeal={(item, addons, notes) =>
          handleAddToCart(item, undefined, 1, notes, addons)
        }
      />

      {/* Quick Meal Builder Trigger when Customer QR Lock Mode is active */}
      {customerQrLocked && (
        <button
          type="button"
          onClick={() => setCustomMealOpen(true)}
          className="fixed bottom-4 start-4 z-30 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold text-white shadow-xl transition hover:scale-105"
          style={{ backgroundColor: 'var(--primary-color)' }}
        >
          <ChefHat className="h-4 w-4" />
          <span>{copy.buildCustomMeal}</span>
        </button>
      )}

      <OfflineIndicator lang={lang} />
    </div>
  );
}
