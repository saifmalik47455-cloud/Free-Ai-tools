import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Moon, Palette, Sun } from 'lucide-react';
import { COLOR_THEMES, type ColorThemeId } from '../lib/theme';

interface ThemePickerProps {
  activeTheme: ColorThemeId;
  onSelectTheme: (themeId: ColorThemeId) => void;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
  compact?: boolean;
}

export function ThemePicker({
  activeTheme,
  onSelectTheme,
  darkMode,
  onToggleDarkMode,
  compact = false,
}: ThemePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const current = COLOR_THEMES.find((t) => t.id === activeTheme) || COLOR_THEMES[0];

  // Mobile Menu Drawer dedicated "Colors" section
  if (compact) {
    return (
      <div className="space-y-3 rounded-xl border border-[#C8D6DE] bg-white p-3.5 dark:border-[#18353F] dark:bg-[#0C1C23]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F29] dark:text-white">
            <Palette className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Website Colors</span>
          </div>
          <span className="text-[11px] font-medium text-[#5A7A8A] dark:text-[#84A5B4]">
            {current.name}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {COLOR_THEMES.map((theme) => {
            const selected = theme.id === activeTheme;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                title={`${theme.name} — ${theme.tagline}`}
                aria-label={`Select ${theme.name} color theme`}
                aria-pressed={selected}
                className="group flex cursor-pointer flex-col items-center gap-1"
              >
                <span
                  className={`relative flex h-10 w-full items-center justify-center rounded-xl border transition-transform active:scale-95 ${
                    selected
                      ? 'border-[#0B1F29] ring-2 ring-[#0F766E]/40 dark:border-white dark:ring-white/30'
                      : 'border-[#C8D6DE] hover:border-[#8EA8B5] dark:border-[#18353F]'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${theme.swatchPrimary}, ${theme.swatchSecondary})`,
                  }}
                >
                  {selected && <Check className="h-4 w-4 text-white drop-shadow" />}
                </span>
                <span className="truncate text-[10px] font-medium text-[#426273] dark:text-[#84A5B4]">
                  {theme.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
        {typeof darkMode === 'boolean' && onToggleDarkMode && (
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-lg border border-[#C8D6DE] bg-[#E6EFF3]/60 px-3 text-xs font-semibold text-[#193A4A] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5]"
          >
            <span className="flex items-center gap-2">
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-[#426273]" />
              )}
              <span>{darkMode ? 'Night Mode (On)' : 'Day Mode (On)'}</span>
            </span>
            <span className="text-[11px] text-[#0F766E] dark:text-[#2DD4BF]">Switch</span>
          </button>
        )}
      </div>
    );
  }

  // Desktop Header "Colors" Menu Dropdown
  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Colors menu (${current.name})`}
        title={`Theme color: ${current.name}`}
        className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
          open
            ? 'border-[#0F766E]/50 bg-white text-[#0B1F29] dark:border-[#2DD4BF]/50 dark:bg-[#122933] dark:text-white'
            : 'border-[#C4D4DC] bg-white/80 text-[#284C5E] hover:border-[#9EB5C1] hover:bg-white hover:text-[#0B1F29] dark:border-[#1E414E] dark:bg-[#0C1C23] dark:text-[#D4E6EB] dark:hover:border-[#326270] dark:hover:text-white'
        }`}
      >
        <span
          className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
          style={{
            background: `linear-gradient(135deg, ${current.swatchPrimary}, ${current.swatchSecondary})`,
          }}
          aria-hidden="true"
        />
        <span>Colors</span>
        <ChevronDown
          className={`h-3.5 w-3.5 opacity-70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Website colors and background themes"
          className="absolute right-0 z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-[#C4D4DC] bg-white p-2.5 shadow-xl shadow-[#0B1F29]/15 dark:border-[#1E414E] dark:bg-[#0B1A21] dark:shadow-black/60"
        >
          <div className="flex items-center justify-between px-2 pt-1 pb-2">
            <p className="text-xs font-semibold text-[#0B1F29] dark:text-white">
              Website &amp; Background Colors
            </p>
          </div>
          <div className="space-y-1">
            {COLOR_THEMES.map((theme) => {
              const selected = theme.id === activeTheme;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelectTheme(theme.id);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    selected
                      ? 'bg-[#E6F7F5] text-[#0B1F29] dark:bg-[#122933] dark:text-white'
                      : 'text-[#284C5E] hover:bg-[#DCE7EC]/70 dark:text-[#B5CCD6] dark:hover:bg-[#122933]/70'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-6 w-6 shrink-0 rounded-lg border border-black/10 shadow-xs"
                      style={{
                        background: `linear-gradient(135deg, ${theme.swatchPrimary}, ${theme.swatchSecondary})`,
                      }}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-xs font-semibold">{theme.name}</span>
                      <span className="block text-[10px] text-[#5A7A8A] dark:text-[#84A5B4]">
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
          {typeof darkMode === 'boolean' && onToggleDarkMode && (
            <div className="mt-2 border-t border-[#DCE6EC] pt-2 dark:border-[#18353F]">
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold text-[#193A4A] transition-colors hover:bg-[#DCE7EC]/70 dark:text-[#ECFDF5] dark:hover:bg-[#122933]"
              >
                <span className="flex items-center gap-2">
                  {darkMode ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-[#426273]" />
                  )}
                  <span>{darkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}</span>
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
