/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Code2,
  Globe,
  Image as ImageIcon,
  Languages,
  Link2,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { AiToolWorkspace } from './components/AiToolWorkspace';
import { BlogArticleView } from './components/BlogArticleView';
import { CommunityBlogPage, CommunityPreviewBand } from './components/CommunityHub';
import { EDITORIAL_BLOG_ARTICLES } from './data/editorialBlogArticles';
import { GoogleMapsPage } from './components/GoogleMapsPage';
import { ImageGalleryPage, SingleImagePage } from './components/ImageGalleryPages';
import { ImageStudio } from './components/ImageStudio';
import { OffPageSeoToolkit } from './components/OffPageSeoToolkit';
import { PublisherPageView } from './components/PublisherPages';
import { SeoUtilityTools } from './components/SeoUtilityTools';
import { SettingsModal } from './components/SettingsModal';
import { SiteHeader } from './components/SiteHeader';
import { SmartImage } from './components/SmartImage';
import { StockMediaPage } from './components/StockMediaPage';
import { TechnicalSeoSuite } from './components/TechnicalSeoSuite';
import { ToolDetailPage } from './components/ToolDetailPage';
import { TranslatorTool } from './components/TranslatorTool';
import { TrustAndSeoSections } from './components/TrustAndSeoSections';
import { WebPageImageConverter } from './components/WebPageImageConverter';
import { WebsiteAuditTool } from './components/WebsiteAuditTool';
import { WorkspaceHubPage } from './components/WorkspaceHubPage';
const HERO_STUDIO_IMG = '/src/assets/images/hero_gulf_studio_1798132993186.webp';
import {
  GALLERY_IMAGES,
  STOCK_VIDEOS,
  TOOL_CATEGORIES,
  TOOLS_CATALOG,
} from './data/toolsCatalog';
import { COLOR_THEMES, type ColorThemeId } from './lib/theme';
import {
  applyAppSettings,
  DEFAULT_APP_SETTINGS,
  dispatchSettingsChange,
  loadAppSettings,
  type AppSettings,
} from './lib/settings';
import {
  googleSignIn,
  initAuth,
  loadSavedToolsFromCloud,
  logout,
  removeSavedToolFromCloud,
  saveToolToCloud,
} from './lib/firebase';
import type {
  ActiveRoute,
  CommunityBlogPost,
  GalleryImageItem,
  ImageStudioMode,
  SeoUtilityMode,
  StaticPageRoute,
  ToolCategory,
  ToolDefinition,
} from './types/tools';

const STATIC_ROUTE_PATHS: Record<StaticPageRoute, string> = {
  home: '/',
  gallery: '/gallery',
  stock: '/stock',
  blog: '/blog',
  maps: '/maps',
  workspace: '/workspace',
  about: '/about',
  'privacy-policy': '/privacy-policy',
  disclaimer: '/disclaimer',
  'terms-and-conditions': '/terms-and-conditions',
  contact: '/contact',
};

const STATIC_ROUTE_SEO: Record<StaticPageRoute, { title: string; description: string }> = {
  home: {
    title: 'Kinoform Tools — Free AI Image Enhancer, Translator, Site Audit & SEO Suite',
    description:
      'Enhance photo clarity, convert images to WebP web cards, translate 20+ languages including Urdu, audit any website URL, and manage off-page & technical SEO in 21 free browser tools.',
  },
  gallery: {
    title: 'Image Showcase Gallery & Sample Photos — Kinoform Tools',
    description:
      'Explore high-resolution sample photos with dedicated single-image SEO pages, extracted color palettes, copyable alt tags, and one-click editing in Kinoform Tools.',
  },
  stock: {
    title: 'Free HD Stock Photos & Motion Videos Library — Kinoform Tools',
    description:
      'Download high-resolution stock photos and smooth HD WebM motion video loops free in your browser, or turn your own photo into an animated clip.',
  },
  blog: {
    title: 'Community Blog & Guest Article Publisher — Kinoform Tools',
    description:
      'Read creator tutorials on image speed and SEO, or write and publish your own community blog post with your website link.',
  },
  maps: {
    title: 'Interactive Google Maps & Location Pins — Kinoform Tools',
    description:
      'Search real-world places with Google Maps Places autocomplete, inspect coordinates for local SEO and geotagging, and save personal map pins to your cloud account.',
  },
  workspace: {
    title: 'Google Workspace Hub — Calendar, Forms, Chat & Notes — Kinoform Tools',
    description:
      'Connect your Google account to manage Calendar events, Google Forms and responses, Google Chat spaces, and synced private creator notes.',
  },
  about: {
    title: 'About Us — Kinoform Tools',
    description:
      'Learn about Kinoform Tools, our pixel-level HTML5 Canvas photo enhancement engine, editorial standards, and creator mission.',
  },
  'privacy-policy': {
    title: 'Privacy Policy — Kinoform Tools',
    description:
      'Transparent Privacy Policy detailing browser-local image processing, cookies, Google AdSense / ad network disclosures, and user data rights.',
  },
  disclaimer: {
    title: 'Disclaimer — Kinoform Tools',
    description:
      'Editorial and tool disclaimer covering AI-assisted drafts, community UGC links, external websites, and advertising disclosures.',
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions — Kinoform Tools',
    description:
      'Terms & Conditions governing image tools, intellectual property ownership, community blog publishing, and comment guidelines.',
  },
  contact: {
    title: 'Contact Us — Kinoform Tools',
    description:
      'Contact the Kinoform Tools editorial team for feature requests, guest blog partnerships, privacy inquiries, or support.',
  },
};

function parseRouteFromLocation(tools: ToolDefinition[], images: GalleryImageItem[]): ActiveRoute {
  if (typeof window === 'undefined') return { kind: 'static', page: 'home' };
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';

  // Legacy /?tool=... deep links map directly to dedicated tool pages
  if (pathname === '/') {
    const legacyTool = new URLSearchParams(window.location.search).get('tool');
    if (legacyTool) {
      const matched = tools.find((t) => t.slug === legacyTool || t.id === legacyTool);
      if (matched) return { kind: 'tool', slug: matched.slug };
    }
    return { kind: 'static', page: 'home' };
  }

  if (pathname.startsWith('/tools/')) {
    const slug = pathname.slice('/tools/'.length).split('/')[0];
    if (slug && tools.some((t) => t.slug === slug)) {
      return { kind: 'tool', slug };
    }
    return { kind: 'static', page: 'home' };
  }

  if (pathname.startsWith('/image/')) {
    const slug = pathname.slice('/image/'.length).split('/')[0];
    if (slug && images.some((img) => img.slug === slug)) {
      return { kind: 'image', slug };
    }
    return { kind: 'static', page: 'gallery' };
  }

  if (pathname.startsWith('/blog/')) {
    const slug = pathname.slice('/blog/'.length).split('/')[0].trim();
    if (slug) {
      return { kind: 'blog-post', slug };
    }
    return { kind: 'static', page: 'blog' };
  }

  switch (pathname) {
    case '/gallery':
      return { kind: 'static', page: 'gallery' };
    case '/stock':
      return { kind: 'static', page: 'stock' };
    case '/blog':
      return { kind: 'static', page: 'blog' };
    case '/maps':
      return { kind: 'static', page: 'maps' };
    case '/workspace':
      return { kind: 'static', page: 'workspace' };
    case '/about':
      return { kind: 'static', page: 'about' };
    case '/privacy-policy':
      return { kind: 'static', page: 'privacy-policy' };
    case '/disclaimer':
      return { kind: 'static', page: 'disclaimer' };
    case '/terms-and-conditions':
      return { kind: 'static', page: 'terms-and-conditions' };
    case '/contact':
      return { kind: 'static', page: 'contact' };
    default:
      return { kind: 'static', page: 'home' };
  }
}

function getRoutePath(route: ActiveRoute): string {
  if (route.kind === 'tool') return `/tools/${route.slug}`;
  if (route.kind === 'image') return `/image/${route.slug}`;
  if (route.kind === 'blog-post') return `/blog/${route.slug}`;
  return STATIC_ROUTE_PATHS[route.page];
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(selector) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

interface SubmitCustomToolModalProps {
  open: boolean;
  onClose: () => void;
  onAddTool: (tool: ToolDefinition) => void;
  nextIndex: string;
}

function SubmitCustomToolModal({
  open,
  onClose,
  onAddTool,
  nextIndex,
}: SubmitCustomToolModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Exclude<ToolCategory, 'All'>>('AI Writing');
  const [description, setDescription] = useState('');
  const [samplePrompt, setSamplePrompt] = useState('');
  const [coverPreview, setCoverPreview] = useState<string>('');
  const [coverFileName, setCoverFileName] = useState<string>('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid PNG, JPEG, or WebP cover image.');
      return;
    }
    setError('');
    setCoverFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError('Please enter both a tool name and a short description.');
      return;
    }

    const slugBase = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${slugBase || 'custom-tool'}-${Date.now().toString(36)}`;

    onAddTool({
      id: slug,
      slug,
      index: nextIndex,
      name: name.trim(),
      category,
      workspace: category === 'Image Studio' ? 'image-studio' : 'ai-writer',
      imageMode: category === 'Image Studio' ? 'enhance' : undefined,
      shortDescription: description.trim(),
      longDescription: `${description.trim()} Added as a custom creator workflow inside Kinoform Tools with full internal navigation across the suite.`,
      howToSteps: [
        'Enter your target topic, image, or source content in the interactive workspace.',
        'Adjust controls or tone settings to match your publishing channel.',
        'Copy, export, or jump directly to related tools linked below.',
      ],
      relatedSlugs: ['ai-photo-enhancer', 'seo-blog-writer', 'ai-meta-schema-generator', 'google-serp-preview'],
      seoTitle: `${name.trim()} — Kinoform Tools`,
      seoDescription: description.trim(),
      processingLabel: category === 'Image Studio' ? 'Browser Canvas' : 'Custom AI Tool',
      coverImage: coverPreview || undefined,
      coverAlt: `${name.trim()} custom cover visual`,
      samplePrompt:
        samplePrompt.trim() ||
        `Help me with ${name.trim()} for my website and target audience.`,
      inputPlaceholder: `Enter your details for ${name.trim()}...`,
      outputHint: description.trim(),
    });

    setName('');
    setDescription('');
    setSamplePrompt('');
    setCoverPreview('');
    setCoverFileName('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-tool-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F29]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#C8D6DE] bg-white p-6 sm:p-8 dark:border-[#18353F] dark:bg-[#0C1C23]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="custom-tool-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white"
            >
              Add Custom Tool or Category
            </h2>
            <p className="mt-1 text-sm text-[#5A7A8A] dark:text-[#84A5B4]">
              Create a dedicated tool page with an optional uploaded cover image.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#5A7A8A] hover:bg-[#DCE7EC] hover:text-[#0B1F29] dark:hover:bg-[#15303B] dark:hover:text-[#ECFDF5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="custom-tool-name"
              className="block text-sm font-medium text-[#193A4A] dark:text-[#D4E6EB]"
            >
              Tool or Category Name
            </label>
            <input
              id="custom-tool-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Product Description SEO Writer"
              className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
            />
          </div>

          <div>
            <label
              htmlFor="custom-tool-category"
              className="block text-sm font-medium text-[#193A4A] dark:text-[#D4E6EB]"
            >
              Category
            </label>
            <select
              id="custom-tool-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as Exclude<ToolCategory, 'All'>)
              }
              className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
            >
              <option value="Image Studio">Image Studio</option>
              <option value="AI Writing">AI Writing</option>
              <option value="SEO & Growth">SEO &amp; Growth</option>
              <option value="Utilities">Utilities</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="custom-tool-image"
              className="block text-sm font-medium text-[#193A4A] dark:text-[#D4E6EB]"
            >
              Upload Cover Image (Optional)
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <label
                htmlFor="custom-tool-image"
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#B0C4CF] bg-[#EAF0F3] px-3.5 py-2 text-xs font-semibold text-[#193A4A] transition-colors hover:border-[#8EA8B5] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{coverFileName ? 'Change Image' : 'Choose Image File'}</span>
              </label>
              <input
                id="custom-tool-image"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageUpload}
                className="sr-only"
              />
              {coverFileName && (
                <span className="truncate text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                  {coverFileName}
                </span>
              )}
            </div>
            {coverPreview && (
              <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#C8D6DE] dark:border-[#18353F]">
                <img
                  src={coverPreview}
                  alt="Uploaded preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setCoverPreview('');
                    setCoverFileName('');
                  }}
                  aria-label="Remove uploaded image"
                  className="absolute top-2 right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0B1F29]/75 text-white hover:bg-[#0B1F29]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="custom-tool-desc"
              className="block text-sm font-medium text-[#193A4A] dark:text-[#D4E6EB]"
            >
              Description
            </label>
            <textarea
              id="custom-tool-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what this tool helps creators or website owners achieve."
              className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
            />
          </div>

          <div>
            <label
              htmlFor="custom-tool-prompt"
              className="block text-sm font-medium text-[#193A4A] dark:text-[#D4E6EB]"
            >
              Default Prompt Template (Optional)
            </label>
            <input
              id="custom-tool-prompt"
              type="text"
              value={samplePrompt}
              onChange={(e) => setSamplePrompt(e.target.value)}
              placeholder="e.g., Write an SEO-optimized product listing for..."
              className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#B0C4CF] px-4 py-2 text-sm font-medium text-[#284C5E] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:bg-[#15303B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#0B1F29] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29] dark:hover:bg-[#0D9488] dark:hover:text-white"
            >
              Create Tool Page
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [tools, setTools] = useState<ToolDefinition[]>(TOOLS_CATALOG);
  const [route, setRoute] = useState<ActiveRoute>(() =>
    parseRouteFromLocation(TOOLS_CATALOG, GALLERY_IMAGES)
  );

  // Home inline hero workspace preview controls
  const [heroWorkspace, setHeroWorkspace] = useState<
    | 'image-studio'
    | 'webpage-converter'
    | 'ai-writer'
    | 'seo-utility'
    | 'translator'
    | 'site-audit'
    | 'off-page-seo'
    | 'technical-seo'
  >('image-studio');
  const [heroImageMode, setHeroImageMode] = useState<ImageStudioMode>('enhance');
  const [heroSeoMode, setHeroSeoMode] = useState<SeoUtilityMode>('serp-builder');
  const [heroAiToolId, setHeroAiToolId] = useState<string>('seo-article');

  // Pending image passed from Single Image page straight into any Image Studio tool page
  const [pendingImage, setPendingImage] = useState<{ url: string; name: string } | null>(null);

  const [activeCategory, setActiveCategory] = useState<ToolCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedToolIds, setSavedToolIds] = useState<string[]>(() => {
    try {
      const stored = window.localStorage.getItem('kinoform_saved_tools');
      return stored ? (JSON.parse(stored) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [communityBlogs, setCommunityBlogs] = useState<CommunityBlogPost[]>(EDITORIAL_BLOG_ARTICLES);
  const [blogsLoaded, setBlogsLoaded] = useState<boolean>(false);
  const [openBlogComposer, setOpenBlogComposer] = useState<boolean>(false);

  const [appSettings, setAppSettings] = useState<AppSettings>(() => loadAppSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const darkMode = appSettings.darkMode;
  const colorTheme = appSettings.colorTheme;

  const updateAppSettings = (patch: Partial<AppSettings>) => {
    setAppSettings((prev) => {
      const next = { ...prev, ...patch };
      applyAppSettings(next);
      dispatchSettingsChange(next);
      return next;
    });
  };

  const resetAppSettings = () => {
    const next = { ...DEFAULT_APP_SETTINGS };
    setAppSettings(next);
    applyAppSettings(next);
    dispatchSettingsChange(next);
  };

  const setColorTheme = (nextTheme: ColorThemeId) => updateAppSettings({ colorTheme: nextTheme });
  const toggleDarkMode = () => updateAppSettings({ darkMode: !appSettings.darkMode });

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  // Firebase Auth, Google Workspace in-memory token, and Google Maps quota banner state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const aiTools = useMemo(() => tools.filter((t) => t.workspace === 'ai-writer'), [tools]);
  const heroAiTool = useMemo(
    () => aiTools.find((t) => t.id === heroAiToolId) || aiTools[0],
    [aiTools, heroAiToolId]
  );

  const activeToolPage = useMemo(() => {
    if (route.kind !== 'tool') return null;
    return tools.find((t) => t.slug === route.slug) || tools[0];
  }, [route, tools]);

  const activeImagePage = useMemo(() => {
    if (route.kind !== 'image') return null;
    return GALLERY_IMAGES.find((img) => img.slug === route.slug) || GALLERY_IMAGES[0];
  }, [route]);

  const activeBlogPost = useMemo(() => {
    if (route.kind !== 'blog-post') return null;
    const target = route.slug.toLowerCase();
    return (
      communityBlogs.find(
        (b) => (b.slug || b.id).toLowerCase() === target || b.id.toLowerCase() === target
      ) || null
    );
  }, [route, communityBlogs]);

  // Listen to global Google Maps quota/auth error events (Case A Demo Key)
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Initialize Firebase Auth & load cloud-saved tools when signed in
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setAuthUser(signedInUser);
        setAccessToken(token);
        void loadSavedToolsFromCloud(signedInUser.uid)
          .then((cloudSlugs) => {
            if (cloudSlugs.length > 0) {
              const matchedIds = TOOLS_CATALOG
                .filter((t) => cloudSlugs.includes(t.slug) || cloudSlugs.includes(t.id))
                .map((t) => t.id);
              setSavedToolIds((prev) => Array.from(new Set([...prev, ...matchedIds])));
            }
          })
          .catch(() => {
            // Keep local list on transient load error
          });
      },
      () => {
        setAuthUser(null);
        setAccessToken(null);
      }
    );
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      setAuthUser(result.user);
      setAccessToken(result.accessToken);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setAuthUser(null);
    setAccessToken(null);
  };

  // Persist bookmarked tools locally
  useEffect(() => {
    try {
      window.localStorage.setItem('kinoform_saved_tools', JSON.stringify(savedToolIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedToolIds]);

  // Load community blogs from Express backend
  useEffect(() => {
    let active = true;
    fetch('/api/community/blogs')
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.blogs)) {
          setCommunityBlogs(data.blogs);
        }
      })
      .catch(() => {
        // Keep seeded editorial articles available offline
      })
      .finally(() => {
        if (active) setBlogsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Listen to browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRouteFromLocation(tools, GALLERY_IMAGES));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [tools]);

  // Keep DOM theme attributes synchronized on mount and settings changes
  useEffect(() => {
    applyAppSettings(appSettings);
  }, [appSettings]);

  // Dynamic SEO Title, Meta Description, OpenGraph, Twitter Card, Canonical & JSON-LD per route
  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = origin + window.location.pathname;
    let metaTitle = STATIC_ROUTE_SEO.home.title;
    let metaDesc = STATIC_ROUTE_SEO.home.description;
    let ogImage = `${origin}/src/assets/images/tool_seo_workspace_1798129506288.webp`;
    let ogType = 'website';
    let jsonLd: Record<string, unknown> | null = null;

    if (route.kind === 'tool' && activeToolPage) {
      metaTitle = activeToolPage.seoTitle;
      metaDesc = activeToolPage.seoDescription;
      if (activeToolPage.coverImage) {
        ogImage = activeToolPage.coverImage.startsWith('http')
          ? activeToolPage.coverImage
          : `${origin}${activeToolPage.coverImage}`;
      }
      jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            name: activeToolPage.name,
            applicationCategory: activeToolPage.category,
            operatingSystem: 'All',
            url: currentUrl,
            description: activeToolPage.seoDescription,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Tools', item: `${origin}/#tools` },
              { '@type': 'ListItem', position: 3, name: activeToolPage.name, item: currentUrl },
            ],
          },
        ],
      };
    } else if (route.kind === 'blog-post' && activeBlogPost) {
      ogType = 'article';
      metaTitle = activeBlogPost.seoTitle || `${activeBlogPost.title} | Kinoform Tools`;
      metaDesc = (activeBlogPost.seoDescription || activeBlogPost.excerpt).slice(0, 160);
      if (activeBlogPost.coverImage) {
        ogImage =
          activeBlogPost.coverImage.startsWith('http') ||
          activeBlogPost.coverImage.startsWith('data:')
            ? activeBlogPost.coverImage
            : `${origin}${activeBlogPost.coverImage}`;
      }
      const graphNodes: Record<string, unknown>[] = [
        {
          '@type': 'Article',
          headline: activeBlogPost.title,
          description: metaDesc,
          image: [ogImage],
          datePublished: activeBlogPost.publishedAt,
          dateModified: activeBlogPost.updatedAt || activeBlogPost.publishedAt,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': currentUrl,
          },
          author: {
            '@type': 'Person',
            name: activeBlogPost.authorName,
            ...(activeBlogPost.authorRole ? { jobTitle: activeBlogPost.authorRole } : {}),
            ...(activeBlogPost.authorWebsite ? { url: activeBlogPost.authorWebsite } : {}),
          },
          publisher: {
            '@type': 'Organization',
            name: 'Kinoform Tools',
            url: `${origin}/`,
          },
          wordCount: activeBlogPost.wordCount || undefined,
          articleSection: activeBlogPost.category,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${origin}/blog` },
            { '@type': 'ListItem', position: 3, name: activeBlogPost.title, item: currentUrl },
          ],
        },
      ];
      if (activeBlogPost.faqs && activeBlogPost.faqs.length > 0) {
        graphNodes.push({
          '@type': 'FAQPage',
          mainEntity: activeBlogPost.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }
      jsonLd = {
        '@context': 'https://schema.org',
        '@graph': graphNodes,
      };
    } else if (route.kind === 'image' && activeImagePage) {
      metaTitle = activeImagePage.seoTitle;
      metaDesc = activeImagePage.seoDescription;
      ogImage = activeImagePage.imageUrl.startsWith('http')
        ? activeImagePage.imageUrl
        : `${origin}${activeImagePage.imageUrl}`;
      jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ImageObject',
            name: activeImagePage.title,
            description: activeImagePage.seoDescription,
            contentUrl: ogImage,
            caption: activeImagePage.caption,
            alternateName: activeImagePage.altText,
            representativeOfPage: true,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Gallery', item: `${origin}/gallery` },
              { '@type': 'ListItem', position: 3, name: activeImagePage.title, item: currentUrl },
            ],
          },
        ],
      };
    } else if (route.kind === 'static') {
      metaTitle = STATIC_ROUTE_SEO[route.page].title;
      metaDesc = STATIC_ROUTE_SEO[route.page].description;
      if (route.page === 'gallery' || route.page === 'blog') {
        jsonLd = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: metaTitle,
              description: metaDesc,
              url: currentUrl,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: route.page === 'gallery' ? 'Image Gallery' : 'Community Blog',
                  item: currentUrl,
                },
              ],
            },
          ],
        };
      }
    }

    document.title = metaTitle;
    setMetaTag('meta[name="description"]', 'name', 'description', metaDesc);
    setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', metaTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', metaDesc);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', currentUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', metaTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', metaDesc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    const existingJsonLd = document.getElementById('dynamic-route-jsonld');
    if (jsonLd) {
      const script = existingJsonLd || document.createElement('script');
      script.id = 'dynamic-route-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingJsonLd) {
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [route, activeToolPage, activeImagePage, activeBlogPost]);

  const navigateRoute = (nextRoute: ActiveRoute, scrollToSection?: string) => {
    const targetPath = getRoutePath(nextRoute);
    if (window.location.pathname !== targetPath || window.location.search) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);

    if (scrollToSection) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollToSection);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToStatic = (page: StaticPageRoute, scrollToSection?: string) => {
    setPendingImage(null);
    navigateRoute({ kind: 'static', page }, scrollToSection);
  };

  const navigateToTool = (slug: string, preloadImage?: { url: string; name: string }) => {
    const matched = tools.find((t) => t.slug === slug || t.id === slug);
    const targetSlug = matched ? matched.slug : tools[0].slug;
    setPendingImage(preloadImage ?? null);
    navigateRoute({ kind: 'tool', slug: targetSlug });
  };

  const navigateToImage = (slug: string) => {
    setPendingImage(null);
    navigateRoute({ kind: 'image', slug });
  };

  const navigateToBlogPost = (slug: string) => {
    setPendingImage(null);
    setOpenBlogComposer(false);
    navigateRoute({ kind: 'blog-post', slug });
  };

  const handleOpenBlog = (postSlug?: string, composer = false) => {
    if (postSlug) {
      navigateToBlogPost(postSlug);
      return;
    }
    setOpenBlogComposer(composer);
    navigateToStatic('blog');
  };

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      if (showSavedOnly && !savedToolIds.includes(tool.id)) return false;
      if (activeCategory !== 'All' && tool.category !== activeCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.processingLabel.toLowerCase().includes(q)
      );
    });
  }, [tools, activeCategory, searchQuery, savedToolIds, showSavedOnly]);

  const handleToggleSaveTool = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const targetTool = tools.find((t) => t.id === id);
    const willRemove = savedToolIds.includes(id);
    setSavedToolIds((prev) =>
      willRemove ? prev.filter((item) => item !== id) : [...prev, id]
    );
    if (authUser && targetTool) {
      if (willRemove) {
        void removeSavedToolFromCloud(authUser.uid, targetTool.slug).catch(() => {});
      } else {
        void saveToolToCloud(authUser.uid, targetTool.slug, targetTool.name).catch(() => {});
      }
    }
  };

  const handleNewsletterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  const isHome = route.kind === 'static' && route.page === 'home';
  const isGallerySection =
    (route.kind === 'static' && route.page === 'gallery') || route.kind === 'image';
  const isBlog = route.kind === 'static' && route.page === 'blog';
  const isMaps = route.kind === 'static' && route.page === 'maps';
  const isWorkspace = route.kind === 'static' && route.page === 'workspace';
  const isAbout = route.kind === 'static' && route.page === 'about';
  const isContact = route.kind === 'static' && route.page === 'contact';
  const isToolsSection = route.kind === 'tool';

  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-[#EAF0F3] text-[#0B1F29] transition-colors duration-200 dark:bg-[#061015] dark:text-[#ECFDF5]"
    >
      {mapsQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Responsive 3-Zone Header with Tools Mega Menu & Color Picker */}
      <SiteHeader
        tools={tools}
        colorTheme={colorTheme}
        onSelectTheme={setColorTheme}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        onOpenSettings={() => setSettingsOpen(true)}
        activeNav={{
          isHome,
          isTools: isToolsSection,
          isGallery: isGallerySection,
          isStock: route.kind === 'static' && route.page === 'stock',
          isBlog,
          isMaps,
          isWorkspace,
          isAbout,
          isContact,
        }}
        onNavigateStatic={navigateToStatic}
        onNavigateTool={navigateToTool}
        onOpenBlog={() => handleOpenBlog(undefined, false)}
        onResetCategoryAll={() => setActiveCategory('All')}
      />

      {/* Main Routed Content */}
      <main className="flex-1">
        {isHome && (
          <>
            {/* Executive Showcase Hero Banner */}
            <section
              aria-labelledby="hero-heading"
              className="studio-hero-bg relative overflow-hidden border-b border-[#C8D6DE] dark:border-[#18353F]"
            >
              <div className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:px-8 lg:pt-14 lg:pb-16">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                  {/* Left: High-Impact Headline, CTAs & Trust Signals */}
                  <div className="lg:col-span-6">
                    <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-[#0F766E] uppercase dark:text-[#2DD4BF]">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                        aria-hidden="true"
                      />
                      <span>All-in-One Creative &amp; SEO Studio · {tools.length} Live Tools</span>
                    </p>

                    <h1
                      id="hero-heading"
                      className="font-display mt-4 text-balance text-[34px] leading-[1.08] font-bold tracking-[-0.03em] text-[#0B1F29] sm:text-5xl lg:text-[54px] dark:text-white"
                    >
                      Sharper Visuals. Faster Websites. Global SEO.
                    </h1>

                    <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#3B5968] sm:text-[17px] dark:text-[#B5CCD6]">
                      Enhance photos with real Before/After clarity, convert images to fast WebP
                      cards, translate 20+ languages including Arabic &amp; Urdu (RTL), and run live
                      website audits—instantly in your browser.
                    </p>

                    {/* Primary & Secondary Call-to-Action Buttons */}
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                      <a
                        href="/tools/ai-photo-enhancer"
                        onClick={(e) => {
                          e.preventDefault();
                          navigateToTool('ai-photo-enhancer');
                        }}
                        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0F766E]/20 transition-all hover:from-[#0D9488] hover:to-[#0EA5E9] hover:shadow-xl sm:w-auto"
                      >
                        <span>Enhance Photo Now</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          setHeroWorkspace('site-audit');
                          const el = document.getElementById('workspace');
                          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#B0C4CF] bg-white/90 px-5 py-3 text-sm font-semibold text-[#0B1F29] shadow-xs transition-colors hover:border-[#0F766E] hover:bg-white sm:w-auto dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-white dark:hover:border-[#2DD4BF]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                        <span>Run Live Site Audit</span>
                      </button>
                    </div>

                    {/* Trust Signal Strip */}
                    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-[#C8D6DE]/90 pt-6 sm:grid-cols-4 dark:border-[#18353F]">
                      {[
                        { value: `${tools.length}`, label: 'Live Tools' },
                        { value: '< 1s', label: 'Canvas Speed' },
                        { value: 'Free', label: 'No Signup Needed' },
                        { value: 'RTL', label: 'Arabic & Urdu Ready' },
                      ].map((stat) => (
                        <div key={stat.label}>
                          <p className="font-display text-xl font-bold tracking-tight text-[#0B1F29] sm:text-2xl dark:text-white">
                            {stat.value}
                          </p>
                          <p className="mt-0.5 text-[11.5px] font-medium text-[#4F6E7E] dark:text-[#84A5B4]">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Fresh Bespoke HD Architectural Studio Hero Image */}
                  <div className="relative lg:col-span-6">
                    <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-[#0B1F29] shadow-2xl shadow-[#0B1F29]/20 dark:border-[#1E414E] dark:shadow-black/60">
                      <SmartImage
                        src={HERO_STUDIO_IMG}
                        alt="Luxury modern creative studio overlooking Riyadh skyline at golden blue hour with calibrated photo enhancement monitor"
                        width={1280}
                        height={714}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        priority
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061015]/60 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2 sm:right-4 sm:bottom-4 sm:left-4">
                        <div className="rounded-xl border border-white/20 bg-[#061015]/75 px-3.5 py-2.5 text-white backdrop-blur-md">
                          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5EEAD4]">
                            <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Live HDR &amp; Technical SEO</span>
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-white/90">
                            Instant browser processing · Crisp WebP export · Zero watermarks
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Live Interactive Photo Enhancer, Translator, Audit & SEO Suite */}
            <section
              id="workspace"
              aria-labelledby="workspace-heading"
              className="border-b border-[#C8D6DE] bg-[#EAF0F3] dark:border-[#18353F] dark:bg-[#061015]"
            >
              <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
              <div className="flex flex-col justify-between gap-4 border-b border-[#C8D6DE] pb-6 lg:flex-row lg:items-end dark:border-[#18353F]">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-[#0F766E] uppercase dark:text-[#2DD4BF]">
                    Interactive Demo Workbench
                  </p>
                  <h2
                    id="workspace-heading"
                    className="font-display mt-1 text-2xl font-bold tracking-tight text-[#0B1F29] sm:text-3xl dark:text-white"
                  >
                    Try Our Core Tools Live Below
                  </h2>
                </div>

                {/* Mobile-Friendly Horizontally Scrollable Workspace Pillar Switcher */}
                <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                  <div
                    role="group"
                    aria-label="Quick workspace switcher"
                    className="inline-flex min-w-max items-center gap-1 rounded-xl border border-[#C8D6DE] bg-white p-1 sm:flex-wrap dark:border-[#18353F] dark:bg-[#0C1C23]"
                  >
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('image-studio')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'image-studio'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Image Enhancer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('ai-writer')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'ai-writer'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>AI SEO Writer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('seo-utility')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'seo-utility'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>SERP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('translator')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'translator'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <Languages className="h-3.5 w-3.5" />
                      <span>Translator</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('site-audit')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'site-audit'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Site Audit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('webpage-converter')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'webpage-converter'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Web Image</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('off-page-seo')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'off-page-seo'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Off-Page SEO</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('technical-seo')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'technical-seo'
                          ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                          : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>Tech SEO</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Inline Workspace */}
              <div className="mt-8">
                {heroWorkspace === 'image-studio' && (
                  <ImageStudio
                    activeMode={heroImageMode}
                    onModeChange={setHeroImageMode}
                    showModeTabs={true}
                  />
                )}

                {heroWorkspace === 'ai-writer' && heroAiTool && (
                  <AiToolWorkspace
                    tool={heroAiTool}
                    aiTools={aiTools}
                    onSelectTool={(nextTool) => setHeroAiToolId(nextTool.id)}
                  />
                )}

                {heroWorkspace === 'seo-utility' && (
                  <SeoUtilityTools
                    activeMode={heroSeoMode}
                    onModeChange={setHeroSeoMode}
                    showModeTabs={true}
                  />
                )}

                {heroWorkspace === 'translator' && <TranslatorTool />}

                {heroWorkspace === 'site-audit' && <WebsiteAuditTool />}

                {heroWorkspace === 'webpage-converter' && <WebPageImageConverter />}

                {heroWorkspace === 'off-page-seo' && <OffPageSeoToolkit />}

                {heroWorkspace === 'technical-seo' && <TechnicalSeoSuite />}
              </div>
              </div>
            </section>

            {/* Complete 21-Tool Directory (Each Card Opens Its Own Dedicated SEO Page) */}
            <section
              id="tools"
              aria-labelledby="tools-directory-heading"
              className="border-t border-[#C8D6DE] bg-[#DCE7EC]/75 dark:border-[#18353F] dark:bg-[#0A181F]"
            >
              <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                      Complete Tools Directory ({tools.length} Dedicated Pages)
                    </p>
                    <h2
                      id="tools-directory-heading"
                      className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-[#0B1F29] sm:text-3xl dark:text-white"
                    >
                      Every Image, AI Writing &amp; Technical SEO Tool on Its Own Page
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#426273] sm:text-base dark:text-[#84A5B4]">
                      Click any tool card to open its dedicated URL with tailored SEO schema,
                      step-by-step instructions, internal cross-links to related tools, and
                      comments.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(true)}
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-xl border border-[#B0C4CF] bg-white px-4 py-2 text-xs font-semibold text-[#0E2836] transition-colors hover:border-[#8EA8B5] hover:bg-[#EAF0F3] lg:self-auto dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5] dark:hover:bg-[#15303B]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Custom Tool</span>
                  </button>
                </div>

                {/* Filter Tabs + Search + Saved Filter */}
                <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div
                    role="group"
                    aria-label="Filter tools by category"
                    className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#C8D6DE] bg-white p-1 dark:border-[#18353F] dark:bg-[#0C1C23]"
                  >
                    {TOOL_CATEGORIES.map((category) => {
                      const active = activeCategory === category && !showSavedOnly;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setActiveCategory(category);
                            setShowSavedOnly(false);
                          }}
                          className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors ${
                            active
                              ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                              : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
                    <div className="relative flex-1 sm:w-64 sm:flex-initial">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#84A5B4]"
                        aria-hidden="true"
                      />
                      <label htmlFor="tool-directory-search" className="sr-only">
                        Search tools
                      </label>
                      <input
                        id="tool-directory-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search enhancer, watermark, SEO..."
                        className="min-h-[42px] w-full rounded-xl border border-[#C8D6DE] bg-white py-2 pr-9 pl-10 text-sm text-[#0B1F29] placeholder:text-[#84A5B4] focus:border-[#0F766E] focus:outline-none dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#ECFDF5] dark:placeholder:text-[#5A7A8A]"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-[#84A5B4] hover:text-[#284C5E] dark:hover:text-[#D4E6EB]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSavedOnly((prev) => !prev)}
                      aria-pressed={showSavedOnly}
                      className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                        showSavedOnly
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#B0C4CF] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#B5CCD6]'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${showSavedOnly ? 'fill-white' : ''}`} />
                      <span className="tabular-nums">Saved ({savedToolIds.length})</span>
                    </button>
                  </div>
                </div>

                {/* Responsive 3-Column Tool Cards Grid */}
                {filteredTools.length > 0 ? (
                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredTools.map((tool) => {
                      const isSaved = savedToolIds.includes(tool.id);

                      return (
                        <a
                          key={tool.id}
                          href={`/tools/${tool.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateToTool(tool.slug);
                          }}
                          className="studio-card group flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2DD4BF]/70 dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#0D9488]/50"
                        >
                          {tool.coverImage && (
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
                              <SmartImage
                                src={tool.coverImage}
                                alt={tool.coverAlt || tool.name}
                                width={800}
                                height={450}
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                              />
                            </div>
                          )}

                          <div className="flex flex-1 flex-col p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                                <span className="font-serif tabular-nums text-[#284C5E] dark:text-[#B5CCD6]">
                                  {tool.index}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{tool.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{tool.processingLabel}</span>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => handleToggleSaveTool(tool.id, e)}
                                aria-pressed={isSaved}
                                aria-label={
                                  isSaved
                                    ? `Remove ${tool.name} from saved`
                                    : `Save ${tool.name}`
                                }
                                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#84A5B4] transition-colors hover:bg-[#DCE7EC] hover:text-[#0E2836] dark:hover:bg-[#15303B] dark:hover:text-[#E6F7F5]"
                              >
                                <Bookmark
                                  className={`h-4 w-4 ${
                                    isSaved
                                      ? 'fill-[#0F766E] text-[#0F766E] dark:fill-[#2DD4BF] dark:text-[#2DD4BF]'
                                      : ''
                                  }`}
                                />
                              </button>
                            </div>

                            <h3 className="font-display mt-3 text-lg font-semibold tracking-tight text-[#0B1F29] transition-colors group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#2DD4BF]">
                              {tool.name}
                            </h3>

                            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                              {tool.shortDescription}
                            </p>

                            <div className="mt-5 flex items-center justify-between border-t border-[#DCE6EC] pt-4 text-xs dark:border-[#18353F]">
                              <span className="font-mono text-[11px] text-[#5A7A8A] dark:text-[#84A5B4]">
                                /tools/{tool.slug}
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                                <span>Open page</span>
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                              </span>
                            </div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-8 rounded-2xl border border-[#C8D6DE] bg-white px-6 py-14 text-center dark:border-[#18353F] dark:bg-[#0C1C23]">
                    <p className="font-display text-lg font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                      No matching tools found
                    </p>
                    <p className="mt-1.5 text-sm text-[#426273] dark:text-[#84A5B4]">
                      Clear your search query or switch back to all categories to view all{' '}
                      {tools.length} tools.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory('All');
                        setSearchQuery('');
                        setShowSavedOnly(false);
                      }}
                      className="mt-4 cursor-pointer rounded-lg bg-[#0B1F29] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29]"
                    >
                      Reset filters
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Showcase Image Gallery Band (Links to Individual Single-Image SEO Pages) */}
            <section
              id="gallery-preview"
              aria-labelledby="gallery-preview-heading"
              className="border-t border-[#C8D6DE] bg-[#EAF0F3] dark:border-[#18353F] dark:bg-[#061015]"
            >
              <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                      Sample Image Library ({GALLERY_IMAGES.length} Individual Pages)
                    </p>
                    <h2
                      id="gallery-preview-heading"
                      className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-[#0B1F29] sm:text-3xl dark:text-white"
                    >
                      Browse High-Resolution Visuals — Each With Its Own Single-Image Page
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#426273] sm:text-base dark:text-[#84A5B4]">
                      Open any image to inspect its dedicated SEO metadata, copyable HTML alt
                      snippet, dominant color palette, and launch it straight into the enhancer,
                      upscaler, or watermark studio.
                    </p>
                  </div>

                  <a
                    href="/gallery"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToStatic('gallery');
                    }}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-xl border border-[#B0C4CF] bg-white px-4 py-2 text-xs font-semibold text-[#0E2836] transition-colors hover:border-[#8EA8B5] hover:bg-[#EAF0F3] sm:self-auto dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5] dark:hover:bg-[#15303B]"
                  >
                    <span>View All {GALLERY_IMAGES.length} Images</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {GALLERY_IMAGES.slice(0, 6).map((img) => (
                    <a
                      key={img.slug}
                      href={`/image/${img.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToImage(img.slug);
                      }}
                      className="studio-card group flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2DD4BF]/70 dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#0D9488]/50"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
                        <SmartImage
                          src={img.imageUrl}
                          alt={img.altText}
                          width={800}
                          height={500}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                          {img.category} · {img.dimensionsLabel}
                        </p>
                        <h3 className="font-display mt-1.5 text-base font-semibold tracking-tight text-[#0B1F29] transition-colors group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#2DD4BF]">
                          {img.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                          {img.caption}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-[#DCE6EC] pt-3 text-xs font-semibold text-[#0E2836] dark:border-[#18353F] dark:text-[#ECFDF5]">
                          <span>Open single-image page</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </section>

            {/* Community Blog Preview + Live Site Comment Section */}
            <CommunityPreviewBand
              blogs={communityBlogs}
              onOpenBlogPage={(postId, composer) => handleOpenBlog(postId, Boolean(composer))}
            />

            {/* Editorial SEO Guides, Authoritative References & FAQ */}
            <TrustAndSeoSections onNavigate={(next) => navigateToStatic(next)} />
          </>
        )}

        {/* Dedicated Individual Tool Page (/tools/<slug>) */}
        {route.kind === 'tool' && activeToolPage && (
          <ToolDetailPage
            tool={activeToolPage}
            allTools={tools}
            initialImageUrl={pendingImage?.url}
            initialImageName={pendingImage?.name}
            onNavigateTool={(slug) => navigateToTool(slug)}
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {/* Full Image Showcase Gallery (/gallery) */}
        {route.kind === 'static' && route.page === 'gallery' && (
          <ImageGalleryPage
            images={GALLERY_IMAGES}
            onOpenImage={(slug) => navigateToImage(slug)}
            onNavigateTool={(slug) => navigateToTool(slug)}
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {/* Free HD Stock Photos & Motion Videos Library (/stock) */}
        {route.kind === 'static' && route.page === 'stock' && (
          <StockMediaPage
            photos={GALLERY_IMAGES}
            videos={STOCK_VIDEOS}
            onOpenImage={(slug) => navigateToImage(slug)}
            onOpenInTool={(toolSlug, img) => navigateToTool(toolSlug, img)}
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {/* Dedicated Single-Image SEO Page (/image/<slug>) */}
        {route.kind === 'image' && activeImagePage && (
          <SingleImagePage
            image={activeImagePage}
            allImages={GALLERY_IMAGES}
            allTools={tools}
            onOpenImage={(slug) => navigateToImage(slug)}
            onOpenInTool={(toolSlug, img) =>
              navigateToTool(toolSlug, { url: img.imageUrl, name: `${img.slug}.jpg` })
            }
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {/* Community Blog Index (/blog) */}
        {isBlog && (
          <CommunityBlogPage
            blogs={communityBlogs}
            initialComposerOpen={openBlogComposer}
            onOpenPost={(slug) => navigateToBlogPost(slug)}
            onBlogCreated={(created) => setCommunityBlogs((prev) => [created, ...prev])}
            onBackHome={() => navigateToStatic('home')}
          />
        )}

        {/* Dedicated Magazine Blog Article Page (/blog/<slug>) */}
        {route.kind === 'blog-post' && activeBlogPost && (
          <BlogArticleView
            post={activeBlogPost}
            allBlogs={communityBlogs}
            onNavigateBlogIndex={() => navigateToStatic('blog')}
            onNavigateBlogPost={(slug) => navigateToBlogPost(slug)}
            onNavigateTool={(slug) => navigateToTool(slug)}
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {route.kind === 'blog-post' && !activeBlogPost && (
          <div className="mx-auto max-w-2xl px-4 py-20 text-center">
            {!blogsLoaded ? (
              <p className="text-sm text-[#5A7A8A] dark:text-[#84A5B4]">Loading article...</p>
            ) : (
              <div className="rounded-2xl border border-[#C8D6DE] bg-white p-10 dark:border-[#18353F] dark:bg-[#0C1C23]">
                <h1 className="font-display text-2xl font-bold text-[#0B1F29] dark:text-white">
                  Article Not Found
                </h1>
                <p className="mt-2 text-sm text-[#426273] dark:text-[#84A5B4]">
                  We couldn&apos;t find an article at this URL. Browse all published guides in the
                  Kinoform Blog.
                </p>
                <button
                  type="button"
                  onClick={() => navigateToStatic('blog')}
                  className="mt-6 cursor-pointer rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
                >
                  Back to All Articles
                </button>
              </div>
            )}
          </div>
        )}

        {/* Interactive Google Maps & Saved Pins Page (/maps) */}
        {isMaps && (
          <GoogleMapsPage
            user={authUser}
            darkMode={darkMode}
            onSignIn={() => void handleGoogleSignIn()}
            signingIn={signingIn}
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {/* Google Workspace Hub (Calendar, Forms, Chat & Cloud Notes) (/workspace) */}
        {isWorkspace && (
          <WorkspaceHubPage
            user={authUser}
            accessToken={accessToken}
            authNotice={authNotice}
            signingIn={signingIn}
            onSignIn={() => void handleGoogleSignIn()}
            onSignOut={() => void handleGoogleSignOut()}
            onNavigateStatic={(page) => navigateToStatic(page)}
          />
        )}

        {/* AdSense & Publisher Compliance Pages */}
        {route.kind === 'static' &&
          route.page !== 'home' &&
          route.page !== 'gallery' &&
          route.page !== 'stock' &&
          route.page !== 'blog' &&
          route.page !== 'maps' &&
          route.page !== 'workspace' && (
            <PublisherPageView
              route={route.page}
              onNavigate={(next) => navigateToStatic(next)}
            />
          )}
      </main>

      {/* Comprehensive SEO & AdSense-Compliant Footer */}
      <footer className="border-t border-[#C8D6DE] bg-white transition-colors duration-200 dark:border-[#18353F] dark:bg-[#08141A]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStatic('home');
                }}
                className="font-display text-xl font-bold tracking-tight text-[#0B1F29] dark:text-white"
              >
                Kinoform Tools
              </a>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                {tools.length} internally linked photo enhancement, WebP compression, Arabic/Urdu
                translation, live site audit, and technical SEO tools—plus dedicated single-image
                pages and a community guest blog.
              </p>
            </div>

            {/* Popular Dedicated Tool Pages */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                Image &amp; SEO Tools
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { slug: 'ai-photo-enhancer', label: 'AI Photo Enhancer' },
                  { slug: 'image-upscaler-2x', label: '2x HD Upscaler' },
                  { slug: 'webp-image-compressor', label: 'WebP Compressor' },
                  { slug: 'image-watermark-studio', label: 'Watermark Studio' },
                  { slug: 'seo-blog-writer', label: 'SEO Blog Writer' },
                  { slug: 'robots-sitemap-generator', label: 'Robots & Sitemap' },
                ].map((item) => (
                  <li key={item.slug}>
                    <a
                      href={`/tools/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToTool(item.slug);
                      }}
                      className="text-[#426273] transition-colors hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#ECFDF5]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Required AdSense & Publisher Pages */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                Pages &amp; Policies
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {(
                  [
                    { id: 'home', label: 'Home' },
                    { id: 'gallery', label: 'Image Gallery' },
                    { id: 'stock', label: 'Stock Photos & Videos' },
                    { id: 'maps', label: 'Google Maps' },
                    { id: 'workspace', label: 'Workspace Hub' },
                    { id: 'blog', label: 'Community Blog' },
                    { id: 'about', label: 'About Us' },
                    { id: 'privacy-policy', label: 'Privacy Policy' },
                    { id: 'disclaimer', label: 'Disclaimer' },
                    { id: 'terms-and-conditions', label: 'Terms & Conditions' },
                    { id: 'contact', label: 'Contact Us' },
                  ] as const
                ).map((item) => (
                  <li key={item.id}>
                    <a
                      href={STATIC_ROUTE_PATHS[item.id]}
                      onClick={(e) => {
                        e.preventDefault();
                        if (item.id === 'blog') {
                          handleOpenBlog(undefined, false);
                        } else {
                          navigateToStatic(item.id);
                        }
                      }}
                      className="text-[#426273] transition-colors hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#ECFDF5]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="lg:col-span-4">
              <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                SEO &amp; Tools Updates
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                Receive new image enhancement presets, Core Web Vitals guides, and community blog
                highlights.
              </p>

              {newsletterSubscribed ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#C8D6DE] bg-[#EAF0F3] px-3.5 py-2.5 text-sm font-medium text-[#193A4A] dark:border-[#18353F] dark:bg-[#122933] dark:text-[#D4E6EB]">
                  <Check className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span>Subscribed to Kinoform Tools updates.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} noValidate className="mt-4">
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label htmlFor="footer-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="footer-email"
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError('');
                      }}
                      placeholder="you@domain.com"
                      className="min-h-[42px] flex-1 rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2 text-sm text-[#0B1F29] placeholder:text-[#84A5B4] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5] dark:placeholder:text-[#5A7A8A]"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#0B1F29] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29] dark:hover:bg-[#0D9488] dark:hover:text-white"
                    >
                      Subscribe
                    </button>
                  </div>
                  {newsletterError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]"
                    >
                      {newsletterError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#C8D6DE] pt-6 text-xs text-[#5A7A8A] sm:flex-row sm:items-center dark:border-[#18353F] dark:text-[#84A5B4]">
            <div className="flex flex-wrap items-center gap-4">
              <p>© {new Date().getFullYear()} Kinoform Tools. All rights reserved.</p>
              <div className="flex items-center gap-1.5" aria-label="Footer website color themes">
                {COLOR_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setColorTheme(theme.id)}
                    title={`Switch color theme: ${theme.name}`}
                    aria-label={`Switch website color theme to ${theme.name}`}
                    aria-pressed={colorTheme === theme.id}
                    className={`h-5 w-5 cursor-pointer rounded-full border transition-transform hover:scale-110 ${
                      colorTheme === theme.id
                        ? 'scale-110 border-[#0B1F29] ring-2 ring-[#0F766E]/40 dark:border-white'
                        : 'border-black/15'
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${theme.swatchPrimary}, ${theme.swatchSecondary})`,
                    }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#C8D6DE] bg-[#EAF0F3]/70 px-2.5 py-1 text-xs font-semibold text-[#284C5E] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#B5CCD6] dark:hover:text-[#2DD4BF]"
              >
                <SettingsIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Settings</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
              >
                robots.txt
              </a>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
              >
                sitemap.xml
              </a>
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStatic('privacy-policy');
                }}
                className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
              >
                Privacy Policy
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStatic('disclaimer');
                }}
                className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
              >
                Disclaimer
              </a>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
              >
                Back to top
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Custom Tool / Category Submission Modal with File Upload */}
      <SubmitCustomToolModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        nextIndex={String(tools.length + 1).padStart(2, '0')}
        onAddTool={(newTool) => {
          setTools((prev) => [newTool, ...prev]);
          navigateToTool(newTool.slug);
        }}
      />

      <SettingsModal
        open={settingsOpen}
        settings={appSettings}
        onUpdate={updateAppSettings}
        onReset={resetAppSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
