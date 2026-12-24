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
import { ImageStudio } from './components/ImageStudio';
import { PublisherPageView } from './components/PublisherPages';
import { SeoUtilityTools } from './components/SeoUtilityTools';
import { TrustAndSeoSections } from './components/TrustAndSeoSections';
import { TOOL_CATEGORIES, TOOLS_CATALOG } from './data/toolsCatalog';
import type {
  CommunityBlogPost,
  ImageStudioMode,
  PageRoute,
  SeoUtilityMode,
  ToolCategory,
  ToolDefinition,
} from './types/tools';

const ROUTE_PATHS: Record<PageRoute, string> = {
  home: '/',
  blog: '/blog',
  about: '/about',
  'privacy-policy': '/privacy-policy',
  disclaimer: '/disclaimer',
  'terms-and-conditions': '/terms-and-conditions',
  contact: '/contact',
};

const ROUTE_SEO: Record<Exclude<PageRoute, 'home'>, { title: string; description: string }> = {
  blog: {
    title: 'Community Blog & Guest Article Publisher — Kinoform Tools',
    description:
      'Read creator tutorials on image speed and SEO, or write and publish your own community blog post with your website link.',
  },
  about: {
    title: 'About Us — Kinoform Tools',
    description:
      'Learn about Kinoform Tools, our local HTML5 Canvas photo enhancement engine, editorial standards, and creator mission.',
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

function parseRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  switch (pathname) {
    case '/blog':
      return 'blog';
    case '/about':
      return 'about';
    case '/privacy-policy':
      return 'privacy-policy';
    case '/disclaimer':
      return 'disclaimer';
    case '/terms-and-conditions':
      return 'terms-and-conditions';
    case '/contact':
      return 'contact';
    default:
      return 'home';
  }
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

    const slug = `${name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;

    onAddTool({
      id: slug,
      index: nextIndex,
      name: name.trim(),
      category,
      workspace: category === 'Image Studio' ? 'image-studio' : 'ai-writer',
      imageMode: category === 'Image Studio' ? 'enhance' : undefined,
      shortDescription: description.trim(),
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
              Create a reusable AI workflow card with an optional uploaded cover image.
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
              Add to Directory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(parseRouteFromLocation);
  const [tools, setTools] = useState<ToolDefinition[]>(TOOLS_CATALOG);
  const [activeToolId, setActiveToolId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('tool');
      if (param && TOOLS_CATALOG.some((t) => t.id === param)) {
        return param;
      }
    }
    return 'image-enhancer';
  });

  const [imageMode, setImageMode] = useState<ImageStudioMode>('enhance');
  const [seoMode, setSeoMode] = useState<SeoUtilityMode>('serp-builder');

  const [activeCategory, setActiveCategory] = useState<ToolCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedToolIds, setSavedToolIds] = useState<string[]>([]);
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

  const activeTool = useMemo(
    () => tools.find((t) => t.id === activeToolId) || tools[0],
    [tools, activeToolId]
  );

  const aiTools = useMemo(
    () => tools.filter((t) => t.workspace === 'ai-writer'),
    [tools]
  );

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
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Dynamic SEO Title, Meta Description, OpenGraph URL & Canonical link sync per route/tool
  useEffect(() => {
    const metaTitle =
      route === 'home' ? activeTool.seoTitle : ROUTE_SEO[route].title;
    const metaDesc =
      route === 'home' ? activeTool.seoDescription : ROUTE_SEO[route].description;

    document.title = metaTitle;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', metaDesc);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', metaTitle);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', metaDesc);

    const currentUrl = window.location.origin + window.location.pathname;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = currentUrl;
  }, [route, activeTool]);

  const navigateTo = (nextRoute: PageRoute, scrollToSection?: string) => {
    const targetPath = ROUTE_PATHS[nextRoute];
    if (window.location.pathname !== targetPath) {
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

  const handleSelectTool = (tool: ToolDefinition, scrollToWorkspace = true) => {
    setActiveToolId(tool.id);
    if (tool.workspace === 'image-studio' && tool.imageMode) {
      setImageMode(tool.imageMode);
    }
    if (tool.workspace === 'seo-utility' && tool.seoMode) {
      setSeoMode(tool.seoMode);
    }
    if (route !== 'home') {
      navigateTo('home', scrollToWorkspace ? 'workspace' : undefined);
      return;
    }
    if (scrollToWorkspace) {
      const el = document.getElementById('workspace');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleOpenBlog = (postId?: string, composer = false) => {
    setSelectedBlogId(postId ?? null);
    setOpenBlogComposer(composer);
    navigateTo('blog');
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

  return (
    <div
      id="top"
      className="flex min-h-screen flex-col bg-[#F8F9FA] text-zinc-950 transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100"
    >
      {/* Responsive 3-Zone Top Navigation Header (100% Tools-Focused) */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-[#F8F9FA]/95 backdrop-blur-sm transition-colors duration-200 dark:border-zinc-800/90 dark:bg-[#09090B]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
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
                navigateTo('home');
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                route === 'home'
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
                setActiveCategory('Image Studio');
                navigateTo('home', 'tools');
              }}
              className="shrink-0 whitespace-nowrap py-1 text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              Image Tools
            </a>
            <a
              href="/#tools"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('SEO & Growth');
                navigateTo('home', 'tools');
              }}
              className="shrink-0 whitespace-nowrap py-1 text-sm font-medium text-zinc-600 underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              SEO Tools
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                handleOpenBlog(undefined, false);
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                route === 'blog'
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              Community Blog
            </a>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('about');
              }}
              className={`shrink-0 whitespace-nowrap py-1 text-sm font-medium underline-offset-8 transition-colors hover:text-zinc-950 hover:underline dark:hover:text-zinc-50 ${
                route !== 'home' && route !== 'blog'
                  ? 'text-zinc-950 underline dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              About
            </a>
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => handleSelectTool(tools[0], true)}
              className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 sm:inline-flex dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
            >
              Enhance Photo
            </button>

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
                { label: 'Home', action: () => navigateTo('home') },
                {
                  label: 'Image Tools',
                  action: () => {
                    setActiveCategory('Image Studio');
                    navigateTo('home', 'tools');
                  },
                },
                {
                  label: 'SEO Tools',
                  action: () => {
                    setActiveCategory('SEO & Growth');
                    navigateTo('home', 'tools');
                  },
                },
                { label: 'Community Blog', action: () => handleOpenBlog(undefined, false) },
                { label: 'About Us', action: () => navigateTo('about') },
                { label: 'Privacy Policy', action: () => navigateTo('privacy-policy') },
                { label: 'Disclaimer', action: () => navigateTo('disclaimer') },
                { label: 'Terms & Conditions', action: () => navigateTo('terms-and-conditions') },
                { label: 'Contact Us', action: () => navigateTo('contact') },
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
                  onClick={() => handleSelectTool(tools[0], true)}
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
        {route === 'home' && (
          <>
            {/* Hero & Live Interactive Tools Workspace */}
            <section
              id="workspace"
              aria-labelledby="hero-heading"
              className="mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6 sm:pt-12 lg:px-8 lg:pb-20"
            >
              <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end dark:border-zinc-800">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                    All-in-One Online Photo &amp; SEO Tools · No Signup
                  </p>
                  <h1
                    id="hero-heading"
                    className="font-display mt-2 text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-zinc-50"
                  >
                    AI Image Enhancer, WebP Optimizer &amp; SEO Tools
                  </h1>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Upload any product photo, portrait, or thumbnail to enhance clarity, upscale 2×
                    HD, compress for Core Web Vitals, or generate Google-ready SEO articles and
                    OpenGraph meta tags instantly.
                  </p>
                </div>

                {/* Workspace Pillar Switcher + Theme Control */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div
                    role="group"
                    aria-label="Active workspace switcher"
                    className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#121215]"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectTool(tools[0], false)}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTool.workspace === 'image-studio'
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Image Enhancer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const firstAi = tools.find((t) => t.id === 'seo-article') || aiTools[0];
                        if (firstAi) handleSelectTool(firstAi, false);
                      }}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTool.workspace === 'ai-writer'
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>AI SEO Writer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const serp = tools.find((t) => t.id === 'serp-builder');
                        if (serp) handleSelectTool(serp, false);
                      }}
                      className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        activeTool.workspace === 'seo-utility'
                          ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>SERP &amp; Backlinks</span>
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

              {/* Active Workspace Container */}
              <div className="mt-8">
                {activeTool.workspace === 'image-studio' && (
                  <ImageStudio activeMode={imageMode} onModeChange={setImageMode} />
                )}

                {activeTool.workspace === 'ai-writer' && (
                  <AiToolWorkspace
                    tool={activeTool}
                    aiTools={aiTools}
                    onSelectTool={(nextTool) => handleSelectTool(nextTool, false)}
                  />
                )}

                {activeTool.workspace === 'seo-utility' && (
                  <SeoUtilityTools activeMode={seoMode} onModeChange={setSeoMode} />
                )}
              </div>
            </section>

            {/* Main Content Grid for All Tool Categories */}
            <section
              id="tools"
              aria-labelledby="tools-directory-heading"
              className="border-t border-zinc-200 bg-white/50 dark:border-zinc-800 dark:bg-[#0B0B0E]"
            >
              <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="max-w-2xl">
                    <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                      Complete Tools Directory
                    </p>
                    <h2
                      id="tools-directory-heading"
                      className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
                    >
                      Browse All Image, AI Writing &amp; SEO Growth Tools
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
                      Click any tool card to launch it instantly in the workspace above, bookmark
                      your daily utilities, or add a custom workflow.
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
                        placeholder="Search enhancer, SEO, YouTube..."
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
                      const isActive = tool.id === activeTool.id;
                      const isSaved = savedToolIds.includes(tool.id);

                      return (
                        <article
                          key={tool.id}
                          onClick={() => handleSelectTool(tool, true)}
                          className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition-colors duration-200 dark:bg-[#121215] ${
                            isActive
                              ? 'border-rose-600 dark:border-rose-500'
                              : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600'
                          }`}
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
                              <span
                                className={`font-medium ${
                                  isActive
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-zinc-500 dark:text-zinc-400'
                                }`}
                              >
                                {isActive ? 'Active in workspace' : 'Free instant access'}
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-zinc-100">
                                <span>Open tool</span>
                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                              </span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-8 rounded-2xl border border-zinc-200 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-[#121215]">
                    <p className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-100">
                      No matching tools found
                    </p>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                      Clear your search query or switch back to all categories to view the complete
                      suite.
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

            {/* Community Blog Preview + Live Site Comment Section */}
            <CommunityPreviewBand
              blogs={communityBlogs}
              onOpenBlogPage={(postId, composer) => handleOpenBlog(postId, Boolean(composer))}
            />

            {/* Editorial SEO Guides, Authoritative References & FAQ */}
            <TrustAndSeoSections onNavigate={(next) => navigateTo(next)} />
          </>
        )}

        {route === 'blog' && (
          <CommunityBlogPage
            blogs={communityBlogs}
            initialSelectedId={selectedBlogId}
            initialComposerOpen={openBlogComposer}
            onBlogCreated={(created) => setCommunityBlogs((prev) => [created, ...prev])}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {route !== 'home' && route !== 'blog' && (
          <PublisherPageView route={route} onNavigate={(next) => navigateTo(next)} />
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
                  navigateTo('home');
                }}
                className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
              >
                Kinoform Tools
              </a>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Fast, browser-first AI image enhancement, WebP compression, technical SEO metadata,
                and community guest publishing built for creators and webmasters.
              </p>
            </div>

            {/* Core Tools Links */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                Core Tools
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { id: 'image-enhancer', label: 'AI Photo Enhancer' },
                  { id: 'image-upscaler', label: '2x HD Upscaler' },
                  { id: 'image-compressor', label: 'WebP Compressor' },
                  { id: 'seo-article', label: 'SEO Blog Writer' },
                  { id: 'serp-builder', label: 'SERP & Meta Builder' },
                ].map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        const found = tools.find((t) => t.id === item.id);
                        if (found) handleSelectTool(found, true);
                      }}
                      className="cursor-pointer text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
                    >
                      {item.label}
                    </button>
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
                      href={ROUTE_PATHS[item.id]}
                      onClick={(e) => {
                        e.preventDefault();
                        if (item.id === 'blog') {
                          handleOpenBlog(undefined, false);
                        } else {
                          navigateTo(item.id);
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
                  navigateTo('privacy-policy');
                }}
                className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
              >
                Privacy Policy
              </a>
              <a
                href="/disclaimer"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('disclaimer');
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
          handleSelectTool(newTool, true);
        }}
      />
    </div>
  );
}
