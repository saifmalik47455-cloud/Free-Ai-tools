import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  Download,
  Image as ImageIcon,
  Palette,
  Sparkles,
} from 'lucide-react';
import type {
  ColorSwatch,
  GalleryImageItem,
  StaticPageRoute,
  ToolDefinition,
} from '../types/tools';
import { extractDominantPalette } from '../utils/imageProcessor';
import { CommentSection } from './CommunityHub';

interface ImageGalleryPageProps {
  images: GalleryImageItem[];
  onOpenImage: (slug: string) => void;
  onNavigateTool: (slug: string) => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

export function ImageGalleryPage({
  images,
  onOpenImage,
  onNavigateTool,
  onNavigateStatic,
}: ImageGalleryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(images.map((item) => item.category)))],
    [images]
  );

  const filteredImages = useMemo(
    () =>
      selectedCategory === 'All'
        ? images
        : images.filter((item) => item.category === selectedCategory),
    [images, selectedCategory]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">Image Gallery</span>
      </nav>

      {/* Header */}
      <header className="mt-5 flex flex-col justify-between gap-5 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end dark:border-zinc-800">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
            SEO Image Showcase · Single-Image Pages
          </p>
          <h1 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
            Sample &amp; Reference Image Gallery
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Every photograph has its own dedicated SEO page with factual alt text, extracted HEX
            color palette, structured ImageObject schema, and one-click links to enhance, upscale,
            compress, or watermark it.
          </p>
        </div>

        <a
          href="/tools/ai-photo-enhancer"
          onClick={(e) => {
            e.preventDefault();
            onNavigateTool('ai-photo-enhancer');
          }}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start whitespace-nowrap rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-600 lg:self-auto dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
        >
          <Sparkles className="h-4 w-4" />
          <span>Open Photo Enhancer</span>
        </a>
      </header>

      {/* Category Filter */}
      <div
        role="group"
        aria-label="Filter gallery images by category"
        className="mt-8 flex items-center gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#121215]"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Responsive Image Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredImages.map((img) => (
          <article
            key={img.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-600"
          >
            <a
              href={`/image/${img.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenImage(img.slug);
              }}
              className="block overflow-hidden bg-zinc-100 dark:bg-zinc-900"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={img.imageUrl}
                  alt={img.altText}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </a>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="font-medium text-rose-600 dark:text-rose-400">
                  {img.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{img.dimensionsLabel}</span>
              </div>

              <h2 className="font-display mt-2 text-lg font-semibold leading-snug text-zinc-950 dark:text-zinc-50">
                <a
                  href={`/image/${img.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenImage(img.slug);
                  }}
                  className="transition-colors group-hover:text-rose-600 dark:group-hover:text-rose-400"
                >
                  {img.title}
                </a>
              </h2>

              <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {img.caption}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs dark:border-zinc-800/80">
                <a
                  href={`/image/${img.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenImage(img.slug);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-zinc-950 hover:text-rose-600 dark:text-zinc-100 dark:hover:text-rose-400"
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open image page</span>
                </a>
                <a
                  href={`/tools/${img.recommendedToolSlug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateTool(img.recommendedToolSlug);
                  }}
                  className="inline-flex items-center gap-1 font-medium text-zinc-600 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
                >
                  <span>Edit photo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

interface SingleImagePageProps {
  image: GalleryImageItem;
  allImages: GalleryImageItem[];
  allTools: ToolDefinition[];
  onOpenImage: (slug: string) => void;
  onOpenInTool: (toolSlug: string, image: GalleryImageItem) => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

export function SingleImagePage({
  image,
  allImages,
  allTools,
  onOpenImage,
  onOpenInTool,
  onNavigateStatic,
}: SingleImagePageProps) {
  const [palette, setPalette] = useState<ColorSwatch[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) {
        setPalette(extractDominantPalette(img));
      }
    };
    img.src = image.imageUrl;

    return () => {
      active = false;
    };
  }, [image.imageUrl]);

  const currentIndex = allImages.findIndex((item) => item.slug === image.slug);
  const prevImage =
    currentIndex > 0 ? allImages[currentIndex - 1] : allImages[allImages.length - 1];
  const nextImage =
    currentIndex < allImages.length - 1 ? allImages[currentIndex + 1] : allImages[0];

  const relatedImages = useMemo(
    () => allImages.filter((item) => item.slug !== image.slug).slice(0, 3),
    [allImages, image.slug]
  );

  const imageActionTools = useMemo(
    () => allTools.filter((t) => t.category === 'Image Studio'),
    [allTools]
  );

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = image.imageUrl;
    a.download = `${image.slug}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const htmlEmbedTag = `<img src="${typeof window !== 'undefined' ? window.location.origin : ''}${image.imageUrl}" alt="${image.altText}" loading="lazy" />`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <a
          href="/gallery"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('gallery');
          }}
          className="transition-colors hover:text-zinc-950 dark:hover:text-zinc-100"
        >
          Image Gallery
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{image.title}</span>
      </nav>

      {/* Main Single-Image Showcase Layout */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: High-Res Image Plate + Prev/Next Navigation */}
        <div className="space-y-4 lg:col-span-7">
          <figure className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
            <img
              src={image.imageUrl}
              alt={image.altText}
              className="max-h-[620px] w-full object-contain"
            />
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 px-4 py-3 text-xs text-zinc-300">
              <span>{image.caption}</span>
              <span className="font-mono tabular-nums text-zinc-400">
                {image.dimensionsLabel} · {image.aspectLabel}
              </span>
            </figcaption>
          </figure>

          {/* Prev / Next Image Links */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={`/image/${prevImage.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenImage(prevImage.slug);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="max-w-[180px] truncate">{prevImage.title}</span>
            </a>

            <a
              href={`/image/${nextImage.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenImage(nextImage.slug);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-200"
            >
              <span className="max-w-[180px] truncate">{nextImage.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Right: Details, One-Click Open in Tools, Palette & SEO Metadata */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#121215]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold text-rose-600 dark:text-rose-400">
                {image.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{image.dimensionsLabel}</span>
            </div>

            <h1 className="font-display mt-2 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {image.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {image.description}
            </p>

            {/* Primary Actions */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onOpenInTool(image.recommendedToolSlug, image)}
                className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open &amp; Enhance This Photo</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>

            {/* Tags */}
            <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              {image.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-zinc-100 px-2.5 py-1 font-medium dark:bg-zinc-900"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Open This Image in Any Studio Tool (Internal Linking) */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215]">
            <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Open This Image Directly in Any Tool
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {imageActionTools.map((tool) => (
                <button
                  key={tool.slug}
                  type="button"
                  onClick={() => onOpenInTool(tool.slug, image)}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-xs font-medium text-zinc-800 transition-colors hover:border-rose-600 hover:text-rose-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-rose-500 dark:hover:text-rose-400"
                >
                  <span className="truncate pr-1">{tool.name}</span>
                  <ArrowRight className="h-3 w-3 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Extracted Dominant Color Palette */}
          {palette.length > 0 && (
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215]">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Dominant Color Palette
                </h2>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {palette.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleCopy(swatch.hex, swatch.hex)}
                    className="cursor-pointer rounded-lg border border-zinc-200 p-1.5 text-left hover:border-zinc-400 dark:border-zinc-800"
                  >
                    <div
                      className="h-8 w-full rounded border border-black/10"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="mt-1 block font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
                      {copiedKey === swatch.hex ? 'Copied' : swatch.hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SEO Alt Text & Embed Code */}
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 text-xs dark:border-zinc-800 dark:bg-[#121215]">
            <h2 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              SEO Alt Text &amp; HTML Image Markup
            </h2>

            <div className="flex items-start justify-between gap-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-900/70">
              <div className="min-w-0">
                <span className="block text-[11px] font-semibold text-zinc-500">Alt Text</span>
                <p className="mt-0.5 text-zinc-800 dark:text-zinc-200">{image.altText}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('alt-text', image.altText)}
                aria-label="Copy SEO alt text"
                className="shrink-0 cursor-pointer rounded p-1.5 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                {copiedKey === 'alt-text' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-start justify-between gap-2 rounded-lg bg-zinc-950 p-3 text-zinc-200">
              <code className="break-all font-mono text-[11px]">{htmlEmbedTag}</code>
              <button
                type="button"
                onClick={() => handleCopy('embed-img', htmlEmbedTag)}
                aria-label="Copy HTML img tag"
                className="shrink-0 cursor-pointer rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                {copiedKey === 'embed-img' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* More Showcase Images (Internal Linking) */}
      <section className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            More Images in Showcase
          </h2>
          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigateStatic('gallery');
            }}
            className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
          >
            View all {allImages.length} images
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {relatedImages.map((rel) => (
            <a
              key={rel.id}
              href={`/image/${rel.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenImage(rel.slug);
              }}
              className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                <img
                  src={rel.imageUrl}
                  alt={rel.altText}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {rel.category}
                </span>
                <h3 className="font-display mt-1 text-base font-semibold text-zinc-950 group-hover:text-rose-600 dark:text-zinc-50 dark:group-hover:text-rose-400">
                  {rel.title}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Per-Image Comment Section */}
      <section
        aria-label={`Comments for ${image.title}`}
        className="mt-14 border-t border-zinc-200 pt-12 dark:border-zinc-800"
      >
        <CommentSection
          targetId={`image-${image.slug}`}
          heading={`Discuss "${image.title}"`}
          subheading="Share editing preset notes, ask about compression ratios, or leave your website link."
        />
      </section>
    </div>
  );
}
