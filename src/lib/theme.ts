export type ColorThemeId = 'emerald' | 'sapphire' | 'violet' | 'copper' | 'forest';

export interface ColorThemeOption {
  id: ColorThemeId;
  name: string;
  tagline: string;
  swatchPrimary: string;
  swatchSecondary: string;
  themeColor: string;
}

export const COLOR_THEME_STORAGE_KEY = 'kinoform_color_theme';

export const COLOR_THEMES: ColorThemeOption[] = [
  {
    id: 'emerald',
    name: 'Emerald Teal',
    tagline: 'Ocean mist & deep teal',
    swatchPrimary: '#0F766E',
    swatchSecondary: '#0284C7',
    themeColor: '#0F766E',
  },
  {
    id: 'sapphire',
    name: 'Royal Sapphire',
    tagline: 'Crisp blue & cool slate',
    swatchPrimary: '#1D4ED8',
    swatchSecondary: '#0EA5E9',
    themeColor: '#1D4ED8',
  },
  {
    id: 'violet',
    name: 'Orchid Violet',
    tagline: 'Modern plum & indigo',
    swatchPrimary: '#6D28D9',
    swatchSecondary: '#C026D3',
    themeColor: '#6D28D9',
  },
  {
    id: 'copper',
    name: 'Sunset Copper',
    tagline: 'Warm terracotta & amber',
    swatchPrimary: '#B45309',
    swatchSecondary: '#E11D48',
    themeColor: '#B45309',
  },
  {
    id: 'forest',
    name: 'Forest Sage',
    tagline: 'Botanical green & pine',
    swatchPrimary: '#15803D',
    swatchSecondary: '#0F766E',
    themeColor: '#15803D',
  },
];

export function isColorThemeId(value: string | null | undefined): value is ColorThemeId {
  return (
    value === 'emerald' ||
    value === 'sapphire' ||
    value === 'violet' ||
    value === 'copper' ||
    value === 'forest'
  );
}

export function getSavedColorTheme(): ColorThemeId {
  if (typeof window === 'undefined') return 'emerald';
  try {
    const stored = window.localStorage.getItem(COLOR_THEME_STORAGE_KEY);
    if (isColorThemeId(stored)) return stored;
  } catch {
    // Ignore storage access errors
  }
  return 'emerald';
}

export function applyColorTheme(themeId: ColorThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-color-theme', themeId);
  const option = COLOR_THEMES.find((t) => t.id === themeId);
  if (option) {
    const meta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (meta) meta.content = option.themeColor;
  }
  try {
    window.localStorage.setItem(COLOR_THEME_STORAGE_KEY, themeId);
  } catch {
    // Ignore storage access errors
  }
}
