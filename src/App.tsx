/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Globe,
  Image as ImageIcon,
  Menu,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { AiToolWorkspace } from './components/AiToolWorkspace';
import { CommunityBlogPage, CommunityPreviewBand } from './components/CommunityHub';
import { ImageGalleryPage, SingleImagePage } from './components/ImageGalleryPages';
import { ImageStudio } from './components/ImageStudio';
import { PublisherPageView } from './components/PublisherPages';
import { SeoUtilityTools } from './components/SeoUtilityTools';
import { ToolDetailPage } from './components/ToolDetailPage';
import { TrustAndSeoSections } from './components/TrustAndSeoSections';
import { GALLERY_IMAGES, TOOL_CATEGORIES, TOOLS_CATALOG } from './data/toolsCatalog';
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
  blog: '/blog',
  about: '/about',
  'privacy-policy': '/privacy-policy',
  disclaimer: '/disclaimer',
  'terms-and-conditions': '/terms-and-conditions',
  contact: '/contact',
};

const STATIC_ROUTE_SEO: Record<StaticPageRoute, { title: string; description: string }> = {
  home: {
    title: 'Kinoform Tools — Free AI Image Enhancer, Photo & SEO Suite',
    description:
      'Enhance photo clarity, upscale 2× HD, compress WebP, add watermarks, inspect single-image SEO pages, and write Google-ready SEO content in 16 free browser tools.',
  },
  gallery: {
    title: 'Image Showcase Gallery & Sample Photos — Kinoform Tools',
    description:
      'Explore high-resolution sample photos with dedicated single-image SEO pages, extracted color palettes, copyable alt tags, and one-click editing in Kinoform Tools.',
  },
  blog: {
    title: 'Community Blog & Guest Article Publisher — Kinoform Tools',
    description:
      'Read creator tutorials on image speed and SEO, or write and publish your own community blog post with your website link.',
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

  switch (pathname) {
    case '/gallery':
      return { kind: 'static', page: 'gallery' };
    case '/blog':
      return { kind: 'static', page: 'blog' };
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-[#121215]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="custom-tool-modal-title"
              className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              Add Custom Tool or Category
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Create a dedicated tool page with an optional uploaded cover image.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="custom-tool-name"
              className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Tool or Category Name
            </label>
            <input
              id="custom-tool-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Product Description SEO Writer"
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="custom-tool-category"
              className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Category
            </label>
            <select
              id="custom-tool-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as Exclude<ToolCategory, 'All'>)
              }
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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
              className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Upload Cover Image (Optional)
            </label>
            <div className="mt-1.5 flex items-center gap-3">
              <label
                htmlFor="custom-tool-image"
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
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
                <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                  {coverFileName}
                </span>
              )}
            </div>
            {coverPreview && (
              <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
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
                  className="absolute top-2 right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-zinc-950/75 text-white hover:bg-zinc-950"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="custom-tool-desc"
              className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Description
            </label>
            <textarea
              id="custom-tool-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what this tool helps creators or website owners achieve."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor="custom-tool-prompt"
              className="block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Default Prompt Template (Optional)
            </label>
            <input
              id="custom-tool-prompt"
              type="text"
              value={samplePrompt}
              onChange={(e) => setSamplePrompt(e.target.value)}
              placeholder="e.g., Write an SEO-optimized product listing for..."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-zinc-950 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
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
  const [heroWorkspace, setHeroWorkspace] = useState<'image-studio' | 'ai-writer' | 'seo-utility'>(
    'image-studio'
  );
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

  const [communityBlogs, setCommunityBlogs] = useState<CommunityBlogPost[]>([]);
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);
  const [openBlogComposer, setOpenBlogComposer] = useState<boolean>(false);

  const [darkMode, setDarkMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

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
        // Keep graceful empty list if offline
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

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Dynamic SEO Title, Meta Description, OpenGraph, Twitter Card, Canonical & JSON-LD per route
  useEffect(() => {
    const origin = window.location.origin;
    const currentUrl = origin + window.location.pathname;
    let metaTitle = STATIC_ROUTE_SEO.home.title;
    let metaDesc = STATIC_ROUTE_SEO.home.description;
    let ogImage = `${origin}/src/assets/images/tool_seo_workspace_1796463007247.jpg`;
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
  }, [route, activeToolPage, activeImagePage]);

  const navigateRoute = (nextRoute: ActiveRoute, scrollToSection?: string) => {
    const targetPath = getRoutePath(nextRoute);
    if (window.location.pathname !== targetPath || window.location.search) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    setMobileNavOpen(false);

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

  const handleOpenBlog = (postId?: string, composer = false) => {
    setSelectedBlogId(postId ?? null);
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
    setSavedToolIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
  const isToolsSection = route.kind === 'tool';
  const isPublisherPage =
    route.kind === 'static' &&
    route.page !== 'home' &&
    route.page !== 'gallery' &&
    route.page !== 'blog';

  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-[#F8F9FA] text-zinc-950 transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100"
    >
      {/* Responsive 3-Zone Top Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-[#F8F9FA]/95 backdrop-blur-sm transition-colors duration-200 dark:border-zinc-800/90 dark:bg-[#09090B]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateToStatic('home');
            }}
            className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-zinc-950 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-600 dark:text-zinc-50"
          >
            Kinoform Tools
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateToStatic('home');
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                isHome
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Home
            </a>
            <a
              href="/#tools"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('All');
                navigateToStatic('home', 'tools');
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                isToolsSection
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Tools
            </a>
            <a
              href="/gallery"
              onClick={(e) => {
                e.preventDefault();
                navigateToStatic('gallery');
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                isGallerySection
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Gallery
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                handleOpenBlog(undefined, false);
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                isBlog
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Blog
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateToStatic('about');
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                isPublisherPage
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              About
            </a>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="/tools/ai-photo-enhancer"
              onClick={(e) => {
                e.preventDefault();
                navigateToTool('ai-photo-enhancer');
              }}
              className="hidden shrink-0 whitespace-nowrap rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:inline-flex dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
            >
              Enhance Photo
            </a>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 md:hidden dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-zinc-200 bg-[#F8F9FA] px-4 py-4 sm:px-6 md:hidden dark:border-zinc-800 dark:bg-[#09090B]"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {[
                { label: 'Home', action: () => navigateToStatic('home') },
                {
                  label: 'All 16 Tools',
                  action: () => {
                    setActiveCategory('All');
                    navigateToStatic('home', 'tools');
                  },
                },
                { label: 'Image Gallery', action: () => navigateToStatic('gallery') },
                { label: 'Community Blog', action: () => handleOpenBlog(undefined, false) },
                { label: 'About Us', action: () => navigateToStatic('about') },
                { label: 'Privacy Policy', action: () => navigateToStatic('privacy-policy') },
                { label: 'Disclaimer', action: () => navigateToStatic('disclaimer') },
                {
                  label: 'Terms & Conditions',
                  action: () => navigateToStatic('terms-and-conditions'),
                },
                { label: 'Contact Us', action: () => navigateToStatic('contact') },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex min-h-[44px] w-full cursor-pointer items-center rounded-lg px-3 text-left text-base font-medium text-zinc-700 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
                >
                  {item.label}
                </button>
              ))}
              <div className="mt-3 border-t border-zinc-200 pt-3 sm:hidden dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => navigateToTool('ai-photo-enhancer')}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950"
                >
                  Enhance Photo
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Routed Content */}
      <main className="flex-1">
        {isHome && (
          <>
            {/* Hero & Live Interactive Photo Enhancer / SEO Suite */}
            <section
              id="workspace"
              aria-labelledby="hero-heading"
              className="mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20"
            >
              <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end dark:border-zinc-800">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                    16 Dedicated Creator &amp; SEO Tools · Free &amp; Browser-First
                  </p>
                  <h1
                    id="hero-heading"
                    className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-zinc-50"
                  >
                    AI Image Enhancer, Photo Studio &amp; Full SEO Suite
                  </h1>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Real pixel-level Before/After photo enhancement with Auto-Levels, HDR clarity,
                    2× HD upscaling, WebP compression, watermarks, dedicated single-image SEO pages,
                    and AI writing tools—every tool linked on its own indexable page.
                  </p>
                </div>

                {/* Inline Workspace Pillar Switcher + Theme Toggle */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Quick workspace switcher"
                    className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#121215]"
                  >
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('image-studio')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'image-studio'
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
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
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>AI SEO Writer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroWorkspace('seo-utility')}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        heroWorkspace === 'seo-utility'
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>SERP &amp; Sitemap</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDarkMode((prev) => !prev)}
                    aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="inline-flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
                  >
                    {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </button>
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
              </div>
            </section>

            {/* Complete 16-Tool Directory (Each Card Opens Its Own Dedicated SEO Page) */}
            <section
              id="tools"
              aria-labelledby="tools-directory-heading"
              className="border-t border-zinc-200 bg-white/50 dark:border-zinc-800 dark:bg-[#0B0B0E]"
            >
              <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                      Complete Tools Directory ({tools.length} Dedicated Pages)
                    </p>
                    <h2
                      id="tools-directory-heading"
                      className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
                    >
                      Every Image, AI Writing &amp; Technical SEO Tool on Its Own Page
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                      Click any tool card to open its dedicated URL with tailored SEO schema,
                      step-by-step instructions, internal cross-links to related tools, and
                      comments.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(true)}
                    className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-50 lg:self-auto dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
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
                    className="flex items-center gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#121215]"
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
                              ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                              : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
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
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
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
                        className="min-h-[42px] w-full rounded-xl border border-zinc-200 bg-white py-2 pr-9 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-100 dark:placeholder:text-zinc-500"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="Clear search"
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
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
                          ? 'border-rose-600 bg-rose-600 text-white'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300'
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
                          className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors duration-200 hover:border-rose-500/70 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-rose-500/60"
                        >
                          {tool.coverImage && (
                            <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                              <img
                                src={tool.coverImage}
                                alt={tool.coverAlt || tool.name}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                              />
                            </div>
                          )}

                          <div className="flex flex-1 flex-col p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
                                <span className="font-serif tabular-nums text-zinc-700 dark:text-zinc-300">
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
                                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                              >
                                <Bookmark
                                  className={`h-4 w-4 ${
                                    isSaved
                                      ? 'fill-rose-600 text-rose-600 dark:fill-rose-400 dark:text-rose-400'
                                      : ''
                                  }`}
                                />
                              </button>
                            </div>

                            <h3 className="font-display mt-3 text-lg font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-rose-600 dark:text-zinc-50 dark:group-hover:text-rose-400">
                              {tool.name}
                            </h3>

                            <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                              {tool.shortDescription}
                            </p>

                            <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs dark:border-zinc-800/80">
                              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                                /tools/{tool.slug}
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-950 dark:text-zinc-100">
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
                  <div className="mt-8 rounded-2xl border border-zinc-200 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-[#121215]">
                    <p className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-100">
                      No matching tools found
                    </p>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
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
                      className="mt-4 cursor-pointer rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950"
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
              className="border-t border-zinc-200 bg-[#F8F9FA] dark:border-zinc-800 dark:bg-[#09090B]"
            >
              <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                      Sample Image Library ({GALLERY_IMAGES.length} Individual Pages)
                    </p>
                    <h2
                      id="gallery-preview-heading"
                      className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
                    >
                      Browse High-Resolution Visuals — Each With Its Own Single-Image Page
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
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
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-50 sm:self-auto dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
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
                      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-rose-500/70 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-rose-500/60"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                        <img
                          src={img.imageUrl}
                          alt={img.altText}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {img.category} · {img.dimensionsLabel}
                        </p>
                        <h3 className="font-display mt-1.5 text-base font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-rose-600 dark:text-zinc-50 dark:group-hover:text-rose-400">
                          {img.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                          {img.caption}
                        </p>
                        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs font-semibold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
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

        {/* Community Blog & Guest Publisher Page (/blog) */}
        {isBlog && (
          <CommunityBlogPage
            blogs={communityBlogs}
            initialSelectedId={selectedBlogId}
            initialComposerOpen={openBlogComposer}
            onBlogCreated={(created) => setCommunityBlogs((prev) => [created, ...prev])}
            onBackHome={() => navigateToStatic('home')}
          />
        )}

        {/* AdSense & Publisher Compliance Pages */}
        {route.kind === 'static' &&
          route.page !== 'home' &&
          route.page !== 'gallery' &&
          route.page !== 'blog' && (
            <PublisherPageView
              route={route.page}
              onNavigate={(next) => navigateToStatic(next)}
            />
          )}
      </main>

      {/* Comprehensive SEO & AdSense-Compliant Footer */}
      <footer className="border-t border-zinc-200 bg-white transition-colors duration-200 dark:border-zinc-800 dark:bg-[#0C0C0F]">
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
                className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                Kinoform Tools
              </a>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                16 internally linked photo enhancement, WebP compression, watermark, and technical
                SEO tools—plus dedicated single-image pages and a community guest blog.
              </p>
            </div>

            {/* Popular Dedicated Tool Pages */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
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
                      className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Required AdSense & Publisher Pages */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Pages &amp; Policies
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {(
                  [
                    { id: 'home', label: 'Home' },
                    { id: 'gallery', label: 'Image Gallery' },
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
                      className="text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="lg:col-span-4">
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                SEO &amp; Tools Updates
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Receive new image enhancement presets, Core Web Vitals guides, and community blog
                highlights.
              </p>

              {newsletterSubscribed ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-sm font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                  <Check className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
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
                      className="min-h-[42px] flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
                    >
                      Subscribe
                    </button>
                  </div>
                  {newsletterError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400"
                    >
                      {newsletterError}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center dark:border-zinc-800 dark:text-zinc-400">
            <p>© {new Date().getFullYear()} Kinoform Tools. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                robots.txt
              </a>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                sitemap.xml
              </a>
              <a
                href="/privacy-policy"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStatic('privacy-policy');
                }}
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                Privacy Policy
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStatic('disclaimer');
                }}
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                Disclaimer
              </a>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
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
    </div>
  );
}
