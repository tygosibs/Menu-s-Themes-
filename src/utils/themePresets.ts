import {
  ArabicFont,
  ColorMode,
  EnglishFont,
  MagicMotionPreset,
  ThemeDensityMode,
  ThemeFontScale,
  ThemeImageShape,
  ThemeRadiusStyle,
  ThemeSettings,
  ThemeSurfaceStyle,
} from '../types/menu';

export interface StudioColorSkin {
  id: string;
  nameAr: string;
  nameEn: string;
  mode: ColorMode;
  base100: string;
  base200: string;
  base300: string;
  baseContent: string;
  primary: string;
  secondary: string;
  accent: string;
}

export const STUDIO_COLOR_SKINS: StudioColorSkin[] = [
  {
    id: 'skin-aseel-amber',
    nameAr: 'الأصيل الذهبي',
    nameEn: 'Al-Aseel Amber',
    mode: 'light',
    base100: '#FAF8F5',
    base200: '#FFFFFF',
    base300: '#E7E0D6',
    baseContent: '#1C1917',
    primary: '#D97706',
    secondary: '#92400E',
    accent: '#059669',
  },
  {
    id: 'skin-obsidian-gold',
    nameAr: 'رويال نوار ذهبي',
    nameEn: 'Obsidian Royal Gold',
    mode: 'dark',
    base100: '#0B0B0D',
    base200: '#141418',
    base300: '#27272E',
    baseContent: '#F5F2EA',
    primary: '#D4AF37',
    secondary: '#A16207',
    accent: '#FDE047',
  },
  {
    id: 'skin-matcha-zen',
    nameAr: 'ماتشا نباتي',
    nameEn: 'Matcha Botanical',
    mode: 'light',
    base100: '#F4F7F4',
    base200: '#FFFFFF',
    base300: '#DAE4DA',
    baseContent: '#14261C',
    primary: '#15803D',
    secondary: '#166534',
    accent: '#84CC16',
  },
  {
    id: 'skin-cyber-neon',
    nameAr: 'نيون سايبر داكن',
    nameEn: 'Midnight Cyber Neon',
    mode: 'dark',
    base100: '#09090E',
    base200: '#13131D',
    base300: '#28283E',
    baseContent: '#F8FAFC',
    primary: '#A855F7',
    secondary: '#EC4899',
    accent: '#22D3EE',
  },
  {
    id: 'skin-bordeaux-bistro',
    nameAr: 'بوردو فرنسي فاخر',
    nameEn: 'Bordeaux Velvet',
    mode: 'light',
    base100: '#FDF7F7',
    base200: '#FFFFFF',
    base300: '#EDD7D7',
    baseContent: '#2C1215',
    primary: '#9F1239',
    secondary: '#4C0519',
    accent: '#F59E0B',
  },
  {
    id: 'skin-coastal-aegean',
    nameAr: 'ساحلي بحري',
    nameEn: 'Aegean Seafront',
    mode: 'light',
    base100: '#F2F8FC',
    base200: '#FFFFFF',
    base300: '#D4E6F2',
    baseContent: '#0F2537',
    primary: '#0284C7',
    secondary: '#0369A1',
    accent: '#14B8A6',
  },
  {
    id: 'skin-espresso-roast',
    nameAr: 'إسبريسو محمّص',
    nameEn: 'Dark Espresso Roast',
    mode: 'dark',
    base100: '#140F0D',
    base200: '#1E1613',
    base300: '#352721',
    baseContent: '#F5EFEA',
    primary: '#E07A5F',
    secondary: '#81523F',
    accent: '#F2CC8F',
  },
  {
    id: 'skin-sakura-atelier',
    nameAr: 'ساكورا ووردي ناعم',
    nameEn: 'Sakura Rose Atelier',
    mode: 'light',
    base100: '#FDF7F9',
    base200: '#FFFFFF',
    base300: '#F3DCE4',
    baseContent: '#2E1620',
    primary: '#DB2777',
    secondary: '#9D174D',
    accent: '#FBBF24',
  },
  {
    id: 'skin-smoked-coral',
    nameAr: 'فحم ومرجاني سريع',
    nameEn: 'Smoked Flame Coral',
    mode: 'dark',
    base100: '#121010',
    base200: '#1D1918',
    base300: '#332B29',
    baseContent: '#FAFAFA',
    primary: '#EA580C',
    secondary: '#DC2626',
    accent: '#FACC15',
  },
  {
    id: 'skin-nordic-minimal',
    nameAr: 'اسكندنافي ناصع',
    nameEn: 'Nordic Pure Minimal',
    mode: 'light',
    base100: '#F8FAFC',
    base200: '#FFFFFF',
    base300: '#E2E8F0',
    baseContent: '#0F172A',
    primary: '#0F172A',
    secondary: '#475569',
    accent: '#3B82F6',
  },
  {
    id: 'skin-izakaya-emerald',
    nameAr: 'إزاكايا زمردي داكن',
    nameEn: 'Night Emerald Jade',
    mode: 'dark',
    base100: '#0B1310',
    base200: '#13201B',
    base300: '#22382F',
    baseContent: '#ECFDF5',
    primary: '#10B981',
    secondary: '#047857',
    accent: '#34D399',
  },
  {
    id: 'skin-terracotta-sun',
    nameAr: 'تيراكوتا دافئة',
    nameEn: 'Desert Terracotta',
    mode: 'light',
    base100: '#FBF6F1',
    base200: '#FFFFFF',
    base300: '#EBD9CA',
    baseContent: '#2E1A10',
    primary: '#C2410C',
    secondary: '#7C2D12',
    accent: '#D97706',
  },
  {
    id: 'skin-midnight-cobalt',
    nameAr: 'أزرق ملكي ليلي',
    nameEn: 'Midnight Royal Cobalt',
    mode: 'dark',
    base100: '#090D18',
    base200: '#11182B',
    base300: '#1E2A4A',
    baseContent: '#F1F5F9',
    primary: '#38BDF8',
    secondary: '#6366F1',
    accent: '#22D3EE',
  },
  {
    id: 'skin-pistachio-cream',
    nameAr: 'فستقي وكريمي',
    nameEn: 'Pistachio Gelato',
    mode: 'light',
    base100: '#F6F9F0',
    base200: '#FFFFFF',
    base300: '#DFEAD0',
    baseContent: '#1F2A16',
    primary: '#65A30D',
    secondary: '#3F6212',
    accent: '#F59E0B',
  },
  {
    id: 'skin-indigo-plum',
    nameAr: 'خوخي وبنفسجي داكن',
    nameEn: 'Deep Plum & Violet',
    mode: 'dark',
    base100: '#110C18',
    base200: '#1A1326',
    base300: '#302345',
    baseContent: '#F5F3FF',
    primary: '#8B5CF6',
    secondary: '#C026D3',
    accent: '#F472B6',
  },
  {
    id: 'skin-copper-atelier',
    nameAr: 'نحاسي وكاكاو',
    nameEn: 'Roasted Copper Cocoa',
    mode: 'light',
    base100: '#FAF5F2',
    base200: '#FFFFFF',
    base300: '#E6D8D0',
    baseContent: '#2B1B14',
    primary: '#B45309',
    secondary: '#78350F',
    accent: '#EA580C',
  },
];

export const ARABIC_FONTS: ArabicFont[] = [
  'Cairo',
  'Tajawal',
  'Almarai',
  'IBM Plex Sans Arabic',
  'Amiri',
];

export const ENGLISH_FONTS: EnglishFont[] = [
  'Plus Jakarta Sans',
  'Poppins',
  'Playfair Display',
  'Montserrat',
  'DM Sans',
];

export const RADIUS_STYLES: Array<{
  id: ThemeRadiusStyle;
  labelAr: string;
  labelEn: string;
  box: string;
  btn: string;
}> = [
  { id: 'sharp', labelAr: 'حادة 0px', labelEn: 'Sharp', box: '0.125rem', btn: '0.125rem' },
  { id: 'soft', labelAr: 'ناعمة', labelEn: 'Soft', box: '0.625rem', btn: '0.375rem' },
  { id: 'rounded', labelAr: 'مستديرة', labelEn: 'Rounded', box: '1.25rem', btn: '0.75rem' },
  { id: 'pill', labelAr: 'كبسولي', labelEn: 'Pill', box: '1.75rem', btn: '9999px' },
];

export const SURFACE_STYLES: Array<{
  id: ThemeSurfaceStyle;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'bordered', labelAr: 'بحدود', labelEn: 'Bordered' },
  { id: 'elevated', labelAr: 'بارزة بظل', labelEn: 'Elevated' },
  { id: 'flat', labelAr: 'مسطحة', labelEn: 'Flat' },
  { id: 'glass', labelAr: 'زجاجية', labelEn: 'Glass' },
];

export const FONT_SCALES: Array<{
  id: ThemeFontScale;
  labelAr: string;
  labelEn: string;
  zoom: string;
}> = [
  { id: 'sm', labelAr: 'مكثف', labelEn: 'Compact', zoom: '0.92' },
  { id: 'md', labelAr: 'قياسي', labelEn: 'Default', zoom: '1' },
  { id: 'lg', labelAr: 'عريض', labelEn: 'Large', zoom: '1.08' },
];

export const IMAGE_SHAPES: Array<{
  id: ThemeImageShape;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'default', labelAr: 'طبيعي', labelEn: 'Natural' },
  { id: 'square', labelAr: 'مربع 1:1', labelEn: 'Square' },
  { id: 'circle', labelAr: 'دائري', labelEn: 'Circle' },
  { id: 'tall', labelAr: 'طولي 3:4', labelEn: 'Portrait' },
];

export const DENSITY_MODES: Array<{
  id: ThemeDensityMode;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'compact', labelAr: 'مضغوط', labelEn: 'Compact' },
  { id: 'comfortable', labelAr: 'متوازن', labelEn: 'Balanced' },
  { id: 'spacious', labelAr: 'واسع', labelEn: 'Spacious' },
];

export const MOTION_OVERRIDES: Array<{
  id: MagicMotionPreset;
  labelAr: string;
  labelEn: string;
}> = [
  { id: 'blur-fade', labelAr: 'ظهور ناعم', labelEn: 'Blur Fade' },
  { id: 'border-beam', labelAr: 'حافة مضيئة', labelEn: 'Border Beam' },
  { id: 'shimmer', labelAr: 'لمعان ذهبي', labelEn: 'Shimmer' },
  { id: 'float-tilt', labelAr: 'طفو 3D', labelEn: 'Float Tilt' },
  { id: 'none', labelAr: 'بدون حركة', labelEn: 'Static' },
];

export function generateShuffledSettings(prev: ThemeSettings): ThemeSettings {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const skin = pick(STUDIO_COLOR_SKINS);
  return {
    ...prev,
    colorMode: skin.mode,
    baseBgColor: skin.base100,
    surfaceColor: skin.base200,
    borderColor: skin.base300,
    textColor: skin.baseContent,
    primaryColor: skin.primary,
    secondaryColor: skin.secondary,
    accentColor: skin.accent,
    arabicFont: pick(ARABIC_FONTS),
    englishFont: pick(ENGLISH_FONTS),
    radiusStyle: pick(RADIUS_STYLES).id,
    surfaceStyle: pick(SURFACE_STYLES).id,
    fontScale: pick(FONT_SCALES).id,
    imageShape: pick(IMAGE_SHAPES).id,
    densityMode: pick(DENSITY_MODES).id,
    motionOverride: pick(MOTION_OVERRIDES).id,
  };
}
