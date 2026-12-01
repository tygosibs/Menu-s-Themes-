export type Language = 'ar' | 'en';

export type ThemeId = string;

export type ThemeLayoutType =
  | 'fast-food-grid'
  | 'luxury-dark'
  | 'minimal-cafe'
  | 'interactive-stories'
  | 'gadaana-express'
  | 'bento-showcase'
  | 'street-grill'
  | 'patisserie-atelier'
  | 'asian-izakaya'
  | 'rooftop-lounge'
  | 'classic-bistro'
  | 'brochure-3d'
  | 'magazine-editorial'
  | 'split-sidebar-menu'
  | 'neon-cyber-grid'
  | 'masonry-gallery'
  | 'tasting-timeline'
  | 'compact-receipt-pos'
  | 'atlas-qr-hub'
  | 'combo-deal-builder'
  | 'bloom-editorial-lounge'
  | 'classic-reserve-sheet'
  | 'digital-interactive-pro'
  | 'ar-spatial-3d'
  | 'tinder-swipe-deck'
  | 'macos-dock-orbit'
  | 'spotlight-3d-hover'
  | 'daisy-diff-compare'
  | 'shadcn-sheet-table'
  | 'book-flip-pages'
  | 'needle-ar-table-view'
  | 'self-order-kiosk'
  | 'kinetic-ticker-cards'
  | 'swiss-bauhaus-grid'
  | 'morphing-expand-cards'
  | 'carousel-split-showcase';

export type ThemeCategory =
  | 'all'
  | 'interactive-3d'
  | 'editorial-classic'
  | 'visual-cards'
  | 'drawer-navigation'
  | 'compact-express';

export type MagicMotionPreset =
  | 'blur-fade'
  | 'border-beam'
  | 'shimmer'
  | 'float-tilt'
  | 'none';

export interface DaisyThemeTokens {
  '--color-base-100': string;
  '--color-base-200': string;
  '--color-base-300': string;
  '--color-base-content': string;
  '--color-primary': string;
  '--color-primary-content': string;
  '--color-secondary': string;
  '--color-accent': string;
  '--radius-box': string;
  '--radius-btn': string;
}

export interface JsonThemeDefinition {
  id: string;
  category: Exclude<ThemeCategory, 'all'>;
  layoutType: ThemeLayoutType;
  motionPreset: MagicMotionPreset;
  recommendedMode: 'light' | 'dark';
  source?: string;
  nameAr: string;
  nameEn: string;
  tagAr: string;
  tagEn: string;
  summaryAr: string;
  summaryEn: string;
  arabicFont: ArabicFont;
  englishFont: EnglishFont;
  previewImageKey: 'hero' | 'breakfast' | 'pizza' | 'grill' | 'coffee' | 'dessert';
  tokens: DaisyThemeTokens;
}

export type PromoBannerPlacement =
  | 'top-sticky'
  | 'top-floating'
  | 'bottom-floating'
  | 'inline-hero';

export type PromoBannerMotion = 'marquee' | 'shimmer' | 'static';

export interface PromoBannerConfig {
  enabled: boolean;
  placement: PromoBannerPlacement;
  motion: PromoBannerMotion;
  textAr: string;
  textEn: string;
  code?: string;
  bgColor: string;
  textColor: string;
}

export type AppViewMode = 'store' | 'preview' | 'studio';

export type DisplayMode = 'static' | 'animated' | '3d-flip';

export type ViewportDevice = 'desktop' | 'tablet' | 'mobile';

export type ColorMode = 'light' | 'dark';

export type ArabicFont =
  | 'Cairo'
  | 'Tajawal'
  | 'Almarai'
  | 'IBM Plex Sans Arabic'
  | 'Amiri';

export type EnglishFont =
  | 'Plus Jakarta Sans'
  | 'Poppins'
  | 'Playfair Display'
  | 'Montserrat'
  | 'DM Sans';

export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export type PromotionFormat = 'ticker' | 'slider' | 'popup' | 'badge';

export interface MenuVariant {
  id: string;
  labelAr: string;
  labelEn: string;
  priceDelta: number;
}

export interface MenuAddon {
  id: string;
  labelAr: string;
  labelEn: string;
  price: number;
}

export type DietaryTag = 'popular' | 'spicy' | 'vegetarian' | 'halal' | 'chef-pick';

export interface MenuItem {
  id: string;
  categoryId: string;
  subcategoryId?: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  videoUrl?: string;
  badgeAr?: string;
  badgeEn?: string;
  calories?: number;
  prepTimeMinutes?: number;
  isFeatured?: boolean;
  isSpecial?: boolean;
  isAvailable: boolean;
  variants?: MenuVariant[];
  addons?: MenuAddon[];
  dietaryTags?: DietaryTag[];
}

export interface Subcategory {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  subcategories: Subcategory[];
}

export interface Promotion {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  code?: string;
  discountPercent?: number;
  format: PromotionFormat;
  mediaUrl?: string;
  videoUrl?: string;
  active: boolean;
}

export interface RestaurantProfile {
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  logoUrl: string;
  coverImageUrl?: string;
  phone: string;
  whatsapp: string;
  addressAr: string;
  addressEn: string;
  hoursAr: string;
  hoursEn: string;
  currencyAr: string;
  currencyEn: string;
  pdfUrl: string;
  pdfFileName?: string;
  social: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    googleMaps?: string;
  };
}

export type ThemeRadiusStyle = 'sharp' | 'soft' | 'rounded' | 'pill';
export type ThemeSurfaceStyle = 'flat' | 'bordered' | 'elevated' | 'glass';
export type ThemeFontScale = 'sm' | 'md' | 'lg';
export type ThemeImageShape = 'default' | 'square' | 'circle' | 'tall';
export type ThemeDensityMode = 'compact' | 'comfortable' | 'spacious';

export interface ThemeSettings {
  activeTheme: ThemeId;
  displayMode: DisplayMode;
  colorMode: ColorMode;
  arabicFont: ArabicFont;
  englishFont: EnglishFont;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  baseBgColor?: string;
  surfaceColor?: string;
  borderColor?: string;
  textColor?: string;
  radiusStyle?: ThemeRadiusStyle;
  surfaceStyle?: ThemeSurfaceStyle;
  fontScale?: ThemeFontScale;
  motionOverride?: MagicMotionPreset;
  imageShape?: ThemeImageShape;
  densityMode?: ThemeDensityMode;
}

export interface DiningTable {
  id: string;
  labelAr: string;
  labelEn: string;
  seats?: number;
}

export interface DiningHall {
  id: string;
  nameAr: string;
  nameEn: string;
  tables: DiningTable[];
}

export interface LoyaltyCardState {
  stamps: number;
  totalOrders: number;
  rewardsUnlocked: number;
}

export interface DeliveryZone {
  id: string;
  nameAr: string;
  nameEn: string;
  fee: number;
  estimatedMinutes: number;
}

export interface RestaurantBranch {
  id: string;
  nameAr: string;
  nameEn: string;
  addressAr: string;
  addressEn: string;
  phone: string;
  whatsapp: string;
  hoursAr: string;
  hoursEn: string;
  isOpen: boolean;
  deliveryZones: DeliveryZone[];
}

export interface MenuDataset {
  restaurant: RestaurantProfile;
  branches?: RestaurantBranch[];
  activeBranchId?: string;
  halls?: DiningHall[];
  categories: Category[];
  items: MenuItem[];
  promotions: Promotion[];
  promoBanner: PromoBannerConfig;
  settings: ThemeSettings;
}

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  variant?: MenuVariant;
  addons?: MenuAddon[];
  spiceLevel?: 'mild' | 'medium' | 'hot';
  guestTag?: string;
  quantity: number;
  notes?: string;
}

export interface CustomerProfile {
  name: string;
  phone: string;
  address: string;
  preferredOrderType: OrderType;
  lastTableNumber?: string;
  hallName?: string;
}

export type KitchenOrderStatus = 'preparing' | 'ready' | 'delivered';

export interface SubmittedOrder {
  orderNumber: string;
  createdAt: string;
  orderType: OrderType;
  status?: KitchenOrderStatus;
  hallName?: string;
  tableNumber?: string;
  estimatedPrepMinutes?: number;
  branchName?: string;
  deliveryZoneName?: string;
  deliveryFee?: number;
  serviceCharge?: number;
  promoCode?: string;
  discountAmount?: number;
  splitGuests?: number;
  customer: {
    name: string;
    phone: string;
    address?: string;
  };
  items: CartItem[];
  subtotal: number;
  total: number;
  notes?: string;
}
