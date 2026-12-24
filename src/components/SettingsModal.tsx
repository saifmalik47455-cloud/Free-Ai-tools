import React, { useEffect } from 'react';
import {
  Check,
  Globe,
  Image as ImageIcon,
  Moon,
  RotateCcw,
  Settings as SettingsIcon,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { COLOR_THEMES, type ColorThemeId } from '../lib/theme';
import {
  SETTINGS_LANGUAGE_OPTIONS,
  type AppSettings,
} from '../lib/settings';
import type { OutputFormat } from '../types/tools';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onReset: () => void;
  onClose: () => void;
}

const FORMAT_OPTIONS: { value: OutputFormat; label: string; hint: string }[] = [
  { value: 'image/webp', label: 'WebP', hint: 'Smallest & fastest' },
  { value: 'image/jpeg', label: 'JPEG', hint: 'Universal photos' },
  { value: 'image/png', label: 'PNG', hint: 'Lossless sharp' },
];

export function SettingsModal({
  open,
  settings,
  onUpdate,
  onReset,
  onClose,
}: SettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#C4D4DC] bg-white shadow-2xl dark:border-[#1E414E] dark:bg-[#0B1A21]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DCE7EC] bg-white/95 px-6 py-4 backdrop-blur-sm dark:border-[#18353F] dark:bg-[#0B1A21]/95">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E] dark:bg-[#122933] dark:text-[#2DD4BF]">
              <SettingsIcon className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="settings-modal-title"
                className="font-display text-lg font-bold text-[#0B1F29] dark:text-white"
              >
                Website Settings
              </h2>
              <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                Changes apply immediately and save automatically
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#C4D4DC] text-[#284C5E] transition-colors hover:bg-[#EAF0F3] dark:border-[#1E414E] dark:text-[#B5CCD6] dark:hover:bg-[#122933]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {/* 1. Color Theme Palette */}
          <section className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-white">
                Color Palette
              </h3>
              <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                Recolor the entire site background, buttons, links, borders, and workspaces
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {COLOR_THEMES.map((theme) => {
                const selected = settings.colorTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdate({ colorTheme: theme.id as ColorThemeId })}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-left transition-all ${
                      selected
                        ? 'border-[#0F766E] bg-[#E6F7F5] dark:border-[#2DD4BF] dark:bg-[#122933]'
                        : 'border-[#C8D6DE] bg-white hover:border-[#9EB5C1] dark:border-[#1E414E] dark:bg-[#08141A] dark:hover:border-[#326270]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${theme.swatchPrimary}, ${theme.swatchSecondary})`,
                        }}
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block text-xs font-semibold text-[#0B1F29] dark:text-white">
                          {theme.name}
                        </span>
                        <span className="block text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                          {theme.tagline}
                        </span>
                      </span>
                    </span>
                    {selected && (
                      <Check className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Day / Night Display Mode */}
          <section className="space-y-3 border-t border-[#DCE7EC] pt-5 dark:border-[#18353F]">
            <div>
              <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-white">
                Appearance Mode
              </h3>
              <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                Switch between crisp Light (Day) and comfortable Dark (Night) themes
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={!settings.darkMode}
                onClick={() => onUpdate({ darkMode: false })}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all ${
                  !settings.darkMode
                    ? 'border-[#0F766E] bg-[#E6F7F5] text-[#0B1F29]'
                    : 'border-[#C8D6DE] bg-white text-[#426273] hover:border-[#9EB5C1] dark:border-[#1E414E] dark:bg-[#08141A] dark:text-[#84A5B4]'
                }`}
              >
                <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <span>Day (Light Mode)</span>
              </button>
              <button
                type="button"
                aria-pressed={settings.darkMode}
                onClick={() => onUpdate({ darkMode: true })}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition-all ${
                  settings.darkMode
                    ? 'border-[#2DD4BF] bg-[#122933] text-white'
                    : 'border-[#C8D6DE] bg-white text-[#426273] hover:border-[#9EB5C1]'
                }`}
              >
                <Moon className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span>Night (Dark Mode)</span>
              </button>
            </div>
          </section>

          {/* 3. Image Defaults (Output Format + Quality) */}
          <section className="space-y-4 border-t border-[#DCE7EC] pt-5 dark:border-[#18353F]">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-white">
                Image Studio Defaults
              </h3>
            </div>
            <div>
              <label className="mb-2 block text-xs font-medium text-[#426273] dark:text-[#B5CCD6]">
                Default Export Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {FORMAT_OPTIONS.map((opt) => {
                  const active = settings.defaultOutputFormat === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdate({ defaultOutputFormat: opt.value })}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center transition-colors ${
                        active
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#9EB5C1] dark:border-[#1E414E] dark:bg-[#08141A] dark:text-[#B5CCD6]'
                      }`}
                    >
                      <span className="block text-xs font-bold">{opt.label}</span>
                      <span
                        className={`block text-[10.5px] ${
                          active ? 'text-white/85' : 'text-[#5A7A8A] dark:text-[#84A5B4]'
                        }`}
                      >
                        {opt.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label
                  htmlFor="settings-quality-slider"
                  className="font-medium text-[#426273] dark:text-[#B5CCD6]"
                >
                  Default Image Quality
                </label>
                <span className="font-mono font-semibold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
                  {settings.defaultImageQuality}%
                </span>
              </div>
              <input
                id="settings-quality-slider"
                type="range"
                min={50}
                max={98}
                step={1}
                value={settings.defaultImageQuality}
                onChange={(e) => onUpdate({ defaultImageQuality: Number(e.target.value) })}
                className="w-full cursor-pointer accent-[#0F766E]"
              />
              <div className="mt-1 flex justify-between text-[10.5px] text-[#5A7A8A] dark:text-[#84A5B4]">
                <span>Smaller file (50%)</span>
                <span>Balanced (85%)</span>
                <span>Maximum detail (98%)</span>
              </div>
            </div>
          </section>

          {/* 4. Language & Accessibility */}
          <section className="space-y-4 border-t border-[#DCE7EC] pt-5 dark:border-[#18353F]">
            <div>
              <label
                htmlFor="settings-default-language"
                className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-[#0B1F29] dark:text-white"
              >
                <Globe className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                <span>Default Translator Target Language</span>
              </label>
              <select
                id="settings-default-language"
                value={settings.defaultLanguage}
                onChange={(e) => onUpdate({ defaultLanguage: e.target.value })}
                className="min-h-[42px] w-full rounded-xl border border-[#C4D4DC] bg-white px-3 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#1E414E] dark:bg-[#08141A] dark:text-[#ECFDF5]"
              >
                {SETTINGS_LANGUAGE_OPTIONS.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#C8D6DE] bg-[#F2F7F9] p-3.5 dark:border-[#1E414E] dark:bg-[#08141A]">
              <span className="flex items-start gap-2.5">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                <span>
                  <span className="block text-xs font-semibold text-[#0B1F29] dark:text-white">
                    Reduce Animations
                  </span>
                  <span className="block text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                    Minimize transitions and smooth-scroll motion for faster feel
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={settings.reduceAnimations}
                onChange={(e) => onUpdate({ reduceAnimations: e.target.checked })}
                className="h-4 w-4 shrink-0 cursor-pointer accent-[#0F766E]"
              />
            </label>
          </section>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#DCE7EC] bg-[#F2F7F9] px-6 py-4 dark:border-[#18353F] dark:bg-[#08141A]">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C4D4DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#284C5E] transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-[#1E414E] dark:bg-[#0C1C23] dark:text-[#B5CCD6] dark:hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset to Defaults</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center rounded-lg bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
