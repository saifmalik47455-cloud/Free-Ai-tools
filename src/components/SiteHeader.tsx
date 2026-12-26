import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Code2,
  FileText,
  Globe,
  Image as ImageIcon,
  Languages,
  Link2,
  MapPin,
  Menu,
  Moon,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import type { StaticPageRoute, ToolDefinition } from '../types/tools';
import type { ColorThemeId } from '../lib/theme';
import { ThemePicker } from './ThemePicker';

interface SiteHeaderProps {
  tools: ToolDefinition[];
  colorTheme: ColorThemeId;
  onSelectTheme: (themeId: ColorThemeId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
  activeNav: {
    isHome: boolean;
    isTools: boolean;
    isGallery: boolean;
    isStock: boolean;
    isBlog: boolean;
    isMaps: boolean;
    isWorkspace: boolean;
    isAbout: boolean;
    isContact: boolean;
  };
  onNavigateStatic: (page: StaticPageRoute, sectionId?: string) => void;
  onNavigateTool: (slug: string) => void;
  onOpenBlog: () => void;
  onResetCategoryAll: () => void;
}

type OpenMenu = 'tools' | 'more' | null;

const FEATURED_TOOL_GROUPS = [
  {
    title: 'Image Studio',
    icon: ImageIcon,
    slugs: [
      { slug: 'ai-photo-enhancer', label: 'AI Photo Enhancer', desc: 'Auto-levels, HDR & sharpness' },
      { slug: 'webpage-image-converter', label: 'Web Page Image Converter', desc: 'WebP frames & HTML tags' },
      { slug: 'image-upscaler-2x', label: '2× Image Upscaler', desc: 'High-res browser upscale' },
      { slug: 'webp-image-compressor', label: 'WebP Compressor', desc: 'Shrink file size fast' },
      { slug: 'social-image-resizer', label: 'Social Image Resizer', desc: 'OG, YT & IG presets' },
      { slug: 'image-watermark-studio', label: 'Watermark Studio', desc: 'Brand text & logo stamps' },
      { slug: 'image-format-converter', label: 'PNG / JPG / WebP Converter', desc: 'Instant format switching' },
    ],
  },
  {
    title: 'SEO & Audit',
    icon: ShieldCheck,
    slugs: [
      { slug: 'website-seo-audit', label: 'Website SEO Audit', desc: 'Live speed & security check' },
      { slug: 'off-page-seo-toolkit', label: 'Off-Page SEO Toolkit', desc: 'Backlinks, anchors & UTM' },
      { slug: 'technical-seo-suite', label: 'Technical SEO Suite', desc: 'Schema, hreflang & 301s' },
      { slug: 'google-serp-preview', label: 'Google SERP Preview', desc: 'Pixel-width snippet test' },
      { slug: 'robots-sitemap-generator', label: 'Robots & Sitemap', desc: 'Crawl & XML generator' },
      { slug: 'keyword-density-analyzer', label: 'Keyword Density', desc: 'Top phrase balance check' },
      { slug: 'color-palette-extractor', label: 'Color Palette Extractor', desc: 'HEX swatches from photos' },
    ],
  },
  {
    title: 'AI & Translator',
    icon: Languages,
    slugs: [
      { slug: 'ai-language-translator', label: 'AI Language Translator', desc: 'Arabic, Urdu & 20+ langs' },
      { slug: 'seo-blog-writer', label: 'SEO Blog Writer', desc: 'Structured article drafts' },
      { slug: 'ai-meta-schema-generator', label: 'Meta & Schema Writer', desc: 'Titles, OG & JSON-LD' },
      { slug: 'backlink-outreach-writer', label: 'Backlink Outreach', desc: 'Natural guest pitch emails' },
      { slug: 'backlink-embed-generator', label: 'Backlink Embed Widget', desc: 'Attribution badge HTML' },
      { slug: 'youtube-seo-optimizer', label: 'YouTube SEO Tool', desc: 'Titles, tags & chapters' },
      { slug: 'social-caption-generator', label: 'Social Captions', desc: 'Engaging post copy' },
    ],
  },
];

export function SiteHeader({
  tools,
  colorTheme,
  onSelectTheme,
  darkMode,
  onToggleDarkMode,
  onOpenSettings,
  activeNav,
  onNavigateStatic,
  onNavigateTool,
  onOpenBlog,
  onResetCategoryAll,
}: SiteHeaderProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openMenu]);

  const goTool = (slug: string) => {
    setOpenMenu(null);
    setMobileNavOpen(false);
    onNavigateTool(slug);
  };

  const goStatic = (page: StaticPageRoute, sectionId?: string) => {
    setOpenMenu(null);
    setMobileNavOpen(false);
    onNavigateStatic(page, sectionId);
  };

  const goAllTools = () => {
    setOpenMenu(null);
    setMobileNavOpen(false);
    onResetCategoryAll();
    onNavigateStatic('home', 'tools');
  };

  const goBlog = () => {
    setOpenMenu(null);
    setMobileNavOpen(false);
    onOpenBlog();
  };

  const isMoreActive =
    activeNav.isMaps || activeNav.isWorkspace || activeNav.isAbout || activeNav.isContact;

  const navItemClass = (active: boolean) =>
    `relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg px-3 text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
      active
        ? 'bg-[#0F766E]/10 text-[#0B1F29] dark:bg-[#122933] dark:text-white'
        : 'text-[#3B5968] hover:bg-[#0B1F29]/[0.05] hover:text-[#0B1F29] dark:text-[#98B4C2] dark:hover:bg-white/[0.06] dark:hover:text-white'
    }`;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'border-b border-[#C0D1DA] bg-[#EAF0F3]/95 shadow-sm shadow-[#0B1F29]/[0.06] backdrop-blur-md dark:border-[#1B3A46] dark:bg-[#061015]/95 dark:shadow-black/40'
          : 'border-b border-[#C8D6DE]/80 bg-[#EAF0F3]/85 backdrop-blur-md dark:border-[#18353F]/80 dark:bg-[#061015]/85'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-4 xl:gap-6 lg:px-8">
        {/* Zone 1: Clean Brand Mark + Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            goStatic('home');
          }}
          className="font-display group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[19px] font-bold tracking-[-0.02em] text-[#0B1F29] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E] dark:text-white"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#0F766E] to-[#0284C7] text-white shadow-sm shadow-[#0F766E]/25 transition-transform duration-200 group-hover:scale-[1.03]">
            <svg
              viewBox="0 0 24 24"
              className="h-[18px] w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="4.5" />
              <circle cx="12" cy="12" r="3.4" />
              <path d="M12 3v3.8M12 17.2V21M3 12h3.8M17.2 12H21" />
            </svg>
          </span>
          <span>Toolmira</span>
        </a>

        {/* Zone 2: Clean, Spacious Primary Navigation (5 items max) */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {/* Tools Mega Menu Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((prev) => (prev === 'tools' ? null : 'tools'))}
              aria-expanded={openMenu === 'tools'}
              aria-haspopup="menu"
              className={navItemClass(activeNav.isTools || openMenu === 'tools')}
            >
              <span>Tools</span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-70 transition-transform duration-150 ${
                  openMenu === 'tools' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'tools' && (
              <div
                role="menu"
                aria-label="All tool categories"
                className="fixed left-1/2 top-[76px] z-50 w-[min(860px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#C4D4DC] bg-white shadow-2xl shadow-[#0B1F29]/15 dark:border-[#1E414E] dark:bg-[#0B1A21] dark:shadow-black/60"
              >
                <div className="grid max-h-[calc(100vh-140px)] grid-cols-3 divide-x divide-[#E3ECEF] overflow-y-auto p-2 dark:divide-[#18353F]">
                  {FEATURED_TOOL_GROUPS.map((group) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.title} className="px-3 py-3">
                        <div className="mb-2 flex items-center gap-2 px-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                          <GroupIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{group.title}</span>
                        </div>
                        <div className="space-y-0.5">
                          {group.slugs.map((item) => (
                            <button
                              key={item.slug}
                              type="button"
                              role="menuitem"
                              onClick={() => goTool(item.slug)}
                              className="group/item flex w-full cursor-pointer flex-col rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#EAF0F3] dark:hover:bg-[#122933]"
                            >
                              <span className="text-[13px] font-semibold text-[#0B1F29] group-hover/item:text-[#0F766E] dark:text-[#ECFDF5] dark:group-hover/item:text-[#2DD4BF]">
                                {item.label}
                              </span>
                              <span className="text-[11.5px] text-[#5A7A8A] dark:text-[#84A5B4]">
                                {item.desc}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between border-t border-[#DCE7EC] bg-[#F2F7F9] px-5 py-3 dark:border-[#18353F] dark:bg-[#08141A]">
                  <span className="text-xs text-[#4F6E7E] dark:text-[#84A5B4]">
                    {tools.length} browser tools · No signup required
                  </span>
                  <button
                    type="button"
                    onClick={goAllTools}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0F766E] transition-colors hover:text-[#0B1F29] dark:text-[#2DD4BF] dark:hover:text-white"
                  >
                    <span>Browse all {tools.length} tools</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              goStatic('gallery');
            }}
            className={navItemClass(activeNav.isGallery)}
          >
            Gallery
          </a>

          <a
            href="/stock"
            onClick={(e) => {
              e.preventDefault();
              goStatic('stock');
            }}
            className={navItemClass(activeNav.isStock)}
          >
            Stock
          </a>

          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              goBlog();
            }}
            className={navItemClass(activeNav.isBlog)}
          >
            Blog
          </a>

          {/* More Dropdown (Secondary Pages) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((prev) => (prev === 'more' ? null : 'more'))}
              aria-expanded={openMenu === 'more'}
              aria-haspopup="menu"
              className={navItemClass(isMoreActive || openMenu === 'more')}
            >
              <span>More</span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-70 transition-transform duration-150 ${
                  openMenu === 'more' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'more' && (
              <div
                role="menu"
                aria-label="Additional pages"
                className="absolute right-0 z-50 mt-3 w-56 overflow-hidden rounded-2xl border border-[#C4D4DC] bg-white p-2 shadow-xl shadow-[#0B1F29]/15 dark:border-[#1E414E] dark:bg-[#0B1A21] dark:shadow-black/60"
              >
                {[
                  { label: 'Maps & Pins', desc: 'Saved locations', icon: MapPin, action: () => goStatic('maps') },
                  { label: 'Workspace Hub', desc: 'Google Docs & Sheets', icon: Globe, action: () => goStatic('workspace') },
                  { label: 'About Us', desc: 'Our mission & team', icon: Sparkles, action: () => goStatic('about') },
                  { label: 'Contact Us', desc: 'Support & feedback', icon: FileText, action: () => goStatic('contact') },
                ].map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      onClick={item.action}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#EAF0F3] dark:hover:bg-[#122933]"
                    >
                      <ItemIcon className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                      <span>
                        <span className="block text-[13px] font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                          {item.label}
                        </span>
                        <span className="block text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                          {item.desc}
                        </span>
                      </span>
                    </button>
                  );
                })}
                <div className="my-1.5 border-t border-[#DCE7EC] dark:border-[#18353F]" />
                <div className="flex flex-col px-1">
                  {[
                    { label: 'Privacy Policy', page: 'privacy-policy' as StaticPageRoute },
                    { label: 'Disclaimer', page: 'disclaimer' as StaticPageRoute },
                    { label: 'Terms & Conditions', page: 'terms-and-conditions' as StaticPageRoute },
                  ].map((legal) => (
                    <button
                      key={legal.page}
                      type="button"
                      role="menuitem"
                      onClick={() => goStatic(legal.page)}
                      className="flex w-full cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#4F6E7E] transition-colors hover:bg-[#EAF0F3] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:bg-[#122933] dark:hover:text-white"
                    >
                      {legal.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Colors Picker + Day/Night Icon Toggle + Single Primary CTA */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div className="hidden lg:block">
            <ThemePicker
              activeTheme={colorTheme}
              onSelectTheme={onSelectTheme}
              darkMode={darkMode}
              onToggleDarkMode={onToggleDarkMode}
            />
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open Website Settings"
            title="Website Settings (Colors, Mode & Defaults)"
            className="hidden h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#C4D4DC] bg-white/80 px-2.5 text-[12.5px] font-semibold text-[#284C5E] transition-colors hover:border-[#9EB5C1] hover:bg-white hover:text-[#0B1F29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] lg:inline-flex dark:border-[#1E414E] dark:bg-[#0C1C23] dark:text-[#D4E6EB] dark:hover:border-[#326270] dark:hover:text-white"
          >
            <SettingsIcon className="h-[15px] w-[15px]" aria-hidden="true" />
            <span className="hidden xl:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            aria-label={darkMode ? 'Switch to Light (Day) mode' : 'Switch to Dark (Night) mode'}
            title={darkMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#C4D4DC] bg-white/80 text-[#284C5E] transition-colors hover:border-[#9EB5C1] hover:bg-white hover:text-[#0B1F29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] dark:border-[#1E414E] dark:bg-[#0C1C23] dark:text-[#D4E6EB] dark:hover:border-[#326270] dark:hover:text-white"
          >
            {darkMode ? (
              <Sun className="h-[17px] w-[17px] text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-[17px] w-[17px]" aria-hidden="true" />
            )}
          </button>

          <a
            href="/tools/ai-photo-enhancer"
            onClick={(e) => {
              e.preventDefault();
              goTool('ai-photo-enhancer');
            }}
            className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-4 text-[13px] font-semibold text-white shadow-sm shadow-[#0F766E]/25 transition-all hover:from-[#0D9488] hover:to-[#0EA5E9] hover:shadow-md hover:shadow-[#0F766E]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] sm:inline-flex"
          >
            <span>Enhance Photo</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#C4D4DC] bg-white/80 text-[#0B1F29] transition-colors hover:bg-white lg:hidden dark:border-[#1E414E] dark:bg-[#0C1C23] dark:text-[#ECFDF5] dark:hover:bg-[#15303B]"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Organized Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div
          id="mobile-nav-drawer"
          className="max-h-[calc(100vh-68px)] overflow-y-auto border-t border-[#C4D4DC] bg-[#EAF0F3] px-4 py-5 sm:px-6 lg:hidden dark:border-[#18353F] dark:bg-[#061015]"
        >
          <nav aria-label="Mobile navigation" className="space-y-5">
            <div>
              <p className="mb-2 px-2 text-[11px] font-semibold text-[#5A7A8A] dark:text-[#84A5B4]">
                Main Pages
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Home', action: () => goStatic('home') },
                  { label: `All ${tools.length} Tools`, action: goAllTools },
                  { label: 'Image Gallery', action: () => goStatic('gallery') },
                  { label: 'Stock Media', action: () => goStatic('stock') },
                  { label: 'Community Blog', action: goBlog },
                  { label: 'Maps & Pins', action: () => goStatic('maps') },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="flex min-h-[44px] cursor-pointer items-center rounded-xl border border-[#C8D6DE]/70 bg-white/75 px-3 text-left text-sm font-semibold text-[#0B1F29] transition-colors hover:bg-white dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#ECFDF5] dark:hover:bg-[#122933]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 px-2 text-[11px] font-semibold text-[#5A7A8A] dark:text-[#84A5B4]">
                Featured Tools
              </p>
              <div className="space-y-1">
                {[
                  { label: 'Web Page Image Converter', icon: Upload, slug: 'webpage-image-converter' },
                  { label: 'Off-Page SEO Toolkit', icon: Link2, slug: 'off-page-seo-toolkit' },
                  { label: 'Technical SEO Suite', icon: Code2, slug: 'technical-seo-suite' },
                  { label: 'Website SEO Audit', icon: ShieldCheck, slug: 'website-seo-audit' },
                  { label: 'AI Language Translator', icon: Languages, slug: 'ai-language-translator' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => goTool(item.slug)}
                      className="flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-[#284C5E] transition-colors hover:bg-white/70 hover:text-[#0B1F29] dark:text-[#B5CCD6] dark:hover:bg-[#122933] dark:hover:text-white"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <ThemePicker
              compact
              activeTheme={colorTheme}
              onSelectTheme={onSelectTheme}
              darkMode={darkMode}
              onToggleDarkMode={onToggleDarkMode}
            />

            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onOpenSettings();
              }}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#C4D4DC] bg-white px-4 py-3 text-left transition-colors hover:border-[#0F766E] dark:border-[#1E414E] dark:bg-[#0C1C23] dark:hover:border-[#2DD4BF]"
            >
              <span className="flex items-center gap-3">
                <SettingsIcon className="h-4.5 w-4.5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-semibold text-[#0B1F29] dark:text-white">
                    Website Settings
                  </span>
                  <span className="block text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                    Color themes, Day/Night, format, quality &amp; language
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#5A7A8A]" aria-hidden="true" />
            </button>

            <div className="border-t border-[#C4D4DC] pt-4 dark:border-[#18353F]">
              <div className="flex flex-wrap gap-x-4 gap-y-2 px-2 text-xs font-medium text-[#4F6E7E] dark:text-[#84A5B4]">
                <button type="button" onClick={() => goStatic('workspace')} className="cursor-pointer hover:text-[#0B1F29] dark:hover:text-white">
                  Workspace Hub
                </button>
                <button type="button" onClick={() => goStatic('about')} className="cursor-pointer hover:text-[#0B1F29] dark:hover:text-white">
                  About Us
                </button>
                <button type="button" onClick={() => goStatic('contact')} className="cursor-pointer hover:text-[#0B1F29] dark:hover:text-white">
                  Contact Us
                </button>
                <button type="button" onClick={() => goStatic('privacy-policy')} className="cursor-pointer hover:text-[#0B1F29] dark:hover:text-white">
                  Privacy Policy
                </button>
                <button type="button" onClick={() => goStatic('disclaimer')} className="cursor-pointer hover:text-[#0B1F29] dark:hover:text-white">
                  Disclaimer
                </button>
                <button type="button" onClick={() => goStatic('terms-and-conditions')} className="cursor-pointer hover:text-[#0B1F29] dark:hover:text-white">
                  Terms
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => goTool('ai-photo-enhancer')}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm sm:hidden"
            >
              <span>Enhance Photo</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
