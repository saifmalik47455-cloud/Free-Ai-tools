import type { OutputFormat } from '../types/tools';
import { applyColorTheme, getSavedColorTheme, type ColorThemeId } from './theme';

export interface AppSettings {
  colorTheme: ColorThemeId;
  darkMode: boolean;
  defaultOutputFormat: OutputFormat;
  defaultImageQuality: number;
  defaultLanguage: string;
  reduceAnimations: boolean;
}

export const APP_SETTINGS_STORAGE_KEY = 'toolmira_app_settings_v1';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  colorTheme: 'emerald',
  darkMode: false,
  defaultOutputFormat: 'image/webp',
  defaultImageQuality: 85,
  defaultLanguage: 'Urdu',
  reduceAnimations: false,
};

export const SETTINGS_LANGUAGE_OPTIONS = [
  'Urdu',
  'Roman Urdu',
  'English',
  'Arabic',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Turkish',
  'Persian',
  'Chinese (Simplified)',
  'Japanese',
  'Korean',
  'Portuguese',
  'Russian',
  'Indonesian',
];

export function loadAppSettings(): AppSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_APP_SETTINGS };
  try {
    const raw = window.localStorage.getItem(APP_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const validFormat: OutputFormat =
        parsed.defaultOutputFormat === 'image/jpeg' ||
        parsed.defaultOutputFormat === 'image/png' ||
        parsed.defaultOutputFormat === 'image/webp'
          ? parsed.defaultOutputFormat
          : DEFAULT_APP_SETTINGS.defaultOutputFormat;
      const quality =
        typeof parsed.defaultImageQuality === 'number'
          ? Math.min(98, Math.max(50, Math.round(parsed.defaultImageQuality)))
          : DEFAULT_APP_SETTINGS.defaultImageQuality;
      return {
        colorTheme: parsed.colorTheme || getSavedColorTheme(),
        darkMode:
          typeof parsed.darkMode === 'boolean'
            ? parsed.darkMode
            : window.localStorage.getItem('toolmira_theme') === 'dark',
        defaultOutputFormat: validFormat,
        defaultImageQuality: quality,
        defaultLanguage:
          typeof parsed.defaultLanguage === 'string' && parsed.defaultLanguage.trim()
            ? parsed.defaultLanguage
            : DEFAULT_APP_SETTINGS.defaultLanguage,
        reduceAnimations: Boolean(parsed.reduceAnimations),
      };
    }
  } catch {
    // Ignore storage errors
  }
  let darkFallback = false;
  try {
    const legacyTheme = window.localStorage.getItem('toolmira_theme');
    if (legacyTheme === 'dark') darkFallback = true;
    else if (legacyTheme === 'light') darkFallback = false;
    else darkFallback = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    darkFallback = false;
  }
  return {
    ...DEFAULT_APP_SETTINGS,
    colorTheme: getSavedColorTheme(),
    darkMode: darkFallback,
  };
}

export function applyAppSettings(settings: AppSettings): void {
  if (typeof document === 'undefined') return;
  applyColorTheme(settings.colorTheme);
  document.documentElement.classList.toggle('dark', settings.darkMode);
  document.documentElement.style.colorScheme = settings.darkMode ? 'dark' : 'light';
  document.documentElement.setAttribute(
    'data-reduce-motion',
    settings.reduceAnimations ? 'true' : 'false'
  );
  try {
    window.localStorage.setItem(APP_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    window.localStorage.setItem('toolmira_theme', settings.darkMode ? 'dark' : 'light');
  } catch {
    // Ignore storage errors
  }
}

export function dispatchSettingsChange(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<AppSettings>('toolmira-settings-changed', { detail: settings }));
}
