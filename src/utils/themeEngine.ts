import React from 'react';
import rawThemes from '../data/themes.json';
import {
  IMG_BREAKFAST,
  IMG_COFFEE,
  IMG_DESSERT,
  IMG_GRILL,
  IMG_HERO_FEAST,
  IMG_PIZZA,
} from '../data/seedData';
import {
  JsonThemeDefinition,
  Language,
  ThemeSettings,
} from '../types/menu';
import { FONT_SCALES, RADIUS_STYLES } from './themePresets';

export const JSON_THEMES: JsonThemeDefinition[] = rawThemes as JsonThemeDefinition[];

export function resolveThemeById(themeId: string): JsonThemeDefinition {
  return (
    JSON_THEMES.find((t) => t.id === themeId) ??
    JSON_THEMES[0]
  );
}

export function getThemePreviewImage(key: JsonThemeDefinition['previewImageKey']): string {
  switch (key) {
    case 'breakfast':
      return IMG_BREAKFAST;
    case 'pizza':
      return IMG_PIZZA;
    case 'grill':
      return IMG_GRILL;
    case 'coffee':
      return IMG_COFFEE;
    case 'dessert':
      return IMG_DESSERT;
    case 'hero':
    default:
      return IMG_HERO_FEAST;
  }
}

/**
 * Generates daisyUI-compatible CSS variables + granular Studio customizer overrides
 * from the active JSON theme merged with any user overrides in Studio.
 */
export function buildThemeCssVariables(
  settings: ThemeSettings,
  lang: Language
): React.CSSProperties {
  const theme = resolveThemeById(settings.activeTheme);
  const tokens = theme.tokens;

  const isDarkOverride = settings.colorMode === 'dark' && theme.recommendedMode === 'light';
  const isLightOverride = settings.colorMode === 'light' && theme.recommendedMode === 'dark';

  const base100 =
    settings.baseBgColor ||
    (isDarkOverride
      ? '#0E1014'
      : isLightOverride
        ? '#FAF9F6'
        : tokens['--color-base-100']);
  const base200 =
    settings.surfaceColor ||
    (isDarkOverride
      ? '#171A21'
      : isLightOverride
        ? '#FFFFFF'
        : tokens['--color-base-200']);
  const base300 =
    settings.borderColor ||
    (isDarkOverride
      ? '#272B36'
      : isLightOverride
        ? '#E5E7EB'
        : tokens['--color-base-300']);
  const baseContent =
    settings.textColor ||
    (isDarkOverride
      ? '#F4F4F5'
      : isLightOverride
        ? '#18181B'
        : tokens['--color-base-content']);

  const radiusOverride = settings.radiusStyle
    ? RADIUS_STYLES.find((r) => r.id === settings.radiusStyle)
    : undefined;
  const fontScaleMeta = settings.fontScale
    ? FONT_SCALES.find((f) => f.id === settings.fontScale)
    : undefined;

  return {
    '--color-base-100': base100,
    '--color-base-200': base200,
    '--color-base-300': base300,
    '--color-base-content': baseContent,
    '--color-primary': settings.primaryColor || tokens['--color-primary'],
    '--color-primary-content': tokens['--color-primary-content'],
    '--color-secondary': settings.secondaryColor || tokens['--color-secondary'],
    '--color-accent': settings.accentColor || tokens['--color-accent'],
    '--radius-box': radiusOverride?.box ?? tokens['--radius-box'],
    '--radius-btn': radiusOverride?.btn ?? tokens['--radius-btn'],
    '--primary-color': settings.primaryColor || tokens['--color-primary'],
    '--secondary-color': settings.secondaryColor || tokens['--color-secondary'],
    '--accent-color': settings.accentColor || tokens['--color-accent'],
    '--soufra-font-scale': fontScaleMeta?.zoom ?? '1',
    fontFamily:
      lang === 'ar'
        ? `"${settings.arabicFont}", Cairo, sans-serif`
        : `"${settings.englishFont}", "Plus Jakarta Sans", sans-serif`,
  } as React.CSSProperties;
}
