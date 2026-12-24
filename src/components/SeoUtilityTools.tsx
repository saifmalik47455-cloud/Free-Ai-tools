import React, { useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, FileCode, FileText, Globe, Link2 } from 'lucide-react';
import type { SeoUtilityMode } from '../types/tools';

interface SeoUtilityToolsProps {
  activeMode: SeoUtilityMode;
  onModeChange?: (mode: SeoUtilityMode) => void;
  showModeTabs?: boolean;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'that',
  'with',
  'this',
  'from',
  'your',
  'have',
  'are',
  'was',
  'were',
  'will',
  'can',
  'you',
  'our',
  'all',
  'into',
  'about',
  'more',
  'when',
  'what',
  'how',
  'not',
  'but',
  'they',
  'their',
  'them',
  'then',
  'than',
  'been',
  'also',
  'each',
  'which',
  'only',
  'use',
  'using',
]);

export function SeoUtilityTools({
  activeMode,
  onModeChange,
  showModeTabs = false,
}: SeoUtilityToolsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // SERP & OpenGraph Builder State
  const [pageTitle, setPageTitle] = useState(
    'Free AI Image Enhancer & WebP Compressor — Fast Online Studio'
  );
  const [metaDesc, setMetaDesc] = useState(
    'Sharpen blurry photos, upscale 2x HD images, compress WebP assets for Core Web Vitals, and generate Google SEO metadata in seconds.'
  );
  const [pageUrl, setPageUrl] = useState('https://your-domain.com/tools/ai-photo-enhancer');
  const [siteName, setSiteName] = useState('Kinoform Tools');
  const [ogImageUrl, setOgImageUrl] = useState('https://your-domain.com/og-cover-1200x630.jpg');
  const [schemaType, setSchemaType] = useState<
    'WebApplication' | 'Article' | 'SoftwareApplication'
  >('WebApplication');

  // Backlink Attribution Builder State
  const [targetBrand, setTargetBrand] = useState('Kinoform Tools');
  const [targetUrl, setTargetUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : 'https://your-domain.com'
  );
  const [anchorText, setAnchorText] = useState('Free AI Image Enhancer & SEO Tools');

  // Readability & Keyword Analyzer State
  const [draftText, setDraftText] = useState(
    'Optimizing images for Google Search requires balancing visual sharpness with lightweight WebP delivery. When website owners resize hero graphics to exact container widths and write clear descriptive alt text, Largest Contentful Paint improves measurably while Google Images surfaces pages for high-intent queries. Pairing practical browser tools with thorough guides also builds natural editorial backlinks and improves AdSense publisher quality.'
  );

  // Robots.txt & XML Sitemap Generator State
  const [crawlDomain, setCrawlDomain] = useState('https://your-domain.com');
  const [disallowPaths, setDisallowPaths] = useState('/api/\n/admin/\n/private/');
  const [sitemapRoutes, setSitemapRoutes] = useState(
    '/\n/tools/ai-photo-enhancer\n/tools/webp-image-compressor\n/gallery\n/blog\n/about\n/privacy-policy\n/disclaimer\n/terms-and-conditions\n/contact'
  );

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadText = (filename: string, content: string, mime = 'text/plain') => {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generatedMetaCode = useMemo(() => {
    const escapedTitle = pageTitle.replace(/"/g, '&quot;');
    const escapedDesc = metaDesc.replace(/"/g, '&quot;');
    const escapedSite = siteName.replace(/"/g, '&quot;');
    const escapedUrl = pageUrl.replace(/"/g, '&quot;');
    const escapedImg = ogImageUrl.replace(/"/g, '&quot;');

    return `<title>${pageTitle}</title>
<meta name="description" content="${escapedDesc}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${escapedUrl}" />

<!-- OpenGraph Tags -->
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${escapedSite}" />
<meta property="og:title" content="${escapedTitle}" />
<meta property="og:description" content="${escapedDesc}" />
<meta property="og:url" content="${escapedUrl}" />
<meta property="og:image" content="${escapedImg}" />

<!-- Twitter / X Card -->
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapedTitle}" />
<meta name="twitter:description" content="${escapedDesc}" />
<meta name="twitter:image" content="${escapedImg}" />

<!-- Schema.org JSON-LD -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "${schemaType}",
  "name": ${JSON.stringify(pageTitle)},
  "description": ${JSON.stringify(metaDesc)},
  "url": ${JSON.stringify(pageUrl)},
  "publisher": {
    "@type": "Organization",
    "name": ${JSON.stringify(siteName)}
  }
}
</script>`;
  }, [pageTitle, metaDesc, pageUrl, siteName, ogImageUrl, schemaType]);

  const htmlBacklinkSnippet = useMemo(
    () =>
      `<p>Image optimized with <a href="${targetUrl}" target="_blank" rel="noopener">${anchorText}</a> by ${targetBrand}.</p>`,
    [targetUrl, anchorText, targetBrand]
  );

  const markdownBacklinkSnippet = useMemo(
    () => `Resource credit: [${anchorText}](${targetUrl}) — ${targetBrand}`,
    [targetUrl, anchorText, targetBrand]
  );

  const generatedRobotsTxt = useMemo(() => {
    const cleanDomain = crawlDomain.trim().replace(/\/+$/, '') || 'https://your-domain.com';
    const disallows = disallowPaths
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((p) => `Disallow: ${p.startsWith('/') ? p : `/${p}`}`);

    return [
      'User-agent: *',
      'Allow: /',
      ...disallows,
      '',
      `Sitemap: ${cleanDomain}/sitemap.xml`,
    ].join('\n');
  }, [crawlDomain, disallowPaths]);

  const generatedSitemapXml = useMemo(() => {
    const cleanDomain = crawlDomain.trim().replace(/\/+$/, '') || 'https://your-domain.com';
    const today = new Date().toISOString().split('T')[0];
    const paths = sitemapRoutes
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const urls = paths
      .map((routePath) => {
        const normalized = routePath.startsWith('/') ? routePath : `/${routePath}`;
        const priority = normalized === '/' ? '1.0' : normalized.startsWith('/tools/') ? '0.9' : '0.7';
        return `  <url>
    <loc>${cleanDomain}${normalized}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
      })
      .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  }, [crawlDomain, sitemapRoutes]);

  const textStats = useMemo(() => {
    const clean = draftText.trim();
    if (!clean) {
      return {
        words: 0,
        chars: 0,
        sentences: 0,
        readTimeMin: 0,
        avgWordsPerSentence: 0,
        topKeywords: [] as { word: string; count: number; density: string }[],
      };
    }

    const wordsArr = clean.match(/[a-zA-Z0-9'-]+/g) || [];
    const sentencesArr = clean.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const freq = new Map<string, number>();

    for (const raw of wordsArr) {
      const w = raw.toLowerCase();
      if (w.length < 3 || STOP_WORDS.has(w)) continue;
      freq.set(w, (freq.get(w) || 0) + 1);
    }

    const topKeywords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([word, count]) => ({
        word,
        count,
        density: ((count / Math.max(1, wordsArr.length)) * 100).toFixed(1),
      }));

    return {
      words: wordsArr.length,
      chars: clean.length,
      sentences: Math.max(1, sentencesArr.length),
      readTimeMin: Math.max(1, Math.ceil(wordsArr.length / 220)),
      avgWordsPerSentence: Math.round(wordsArr.length / Math.max(1, sentencesArr.length)),
      topKeywords,
    };
  }, [draftText]);

  const titleStatus =
    pageTitle.length >= 30 && pageTitle.length <= 60
      ? 'Optimal (30–60 chars)'
      : pageTitle.length > 60
        ? 'May truncate (>60 chars)'
        : 'Too short (<30 chars)';

  const descStatus =
    metaDesc.length >= 120 && metaDesc.length <= 160
      ? 'Optimal (120–160 chars)'
      : metaDesc.length > 160
        ? 'May truncate (>160 chars)'
        : 'Could be fuller (<120 chars)';

  return (
    <div className="space-y-6">
      {showModeTabs && onModeChange && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#C8D6DE] pb-4 dark:border-[#18353F]">
          {(
            [
              { id: 'serp-builder', label: 'Google SERP & Meta Builder', icon: Globe },
              { id: 'robots-sitemap', label: 'Robots.txt & XML Sitemap', icon: FileCode },
              { id: 'backlink-embed', label: 'Backlink Attribution & Embed', icon: Link2 },
              { id: 'keyword-analyzer', label: 'Readability & Keyword Density', icon: FileText },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onModeChange(id)}
                className={`inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0B1F29] bg-[#0B1F29] text-white dark:border-[#DCE6EC] dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                    : 'border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#B0C4CF] hover:text-[#0B1F29] dark:border-[#18353F] dark:bg-[#122933] dark:text-[#B5CCD6]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Mode 1: SERP & OpenGraph HTML Builder */}
      {activeMode === 'serp-builder' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <h3 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
              Page Metadata Parameters
            </h3>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="serp-title" className="font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                  SEO Title Tag
                </label>
                <span className="font-mono tabular-nums text-[#5A7A8A]">
                  {pageTitle.length} · {titleStatus}
                </span>
              </div>
              <input
                id="serp-title"
                type="text"
                value={pageTitle}
                onChange={(e) => setPageTitle(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="serp-desc" className="font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                  Meta Description
                </label>
                <span className="font-mono tabular-nums text-[#5A7A8A]">
                  {metaDesc.length} · {descStatus}
                </span>
              </div>
              <textarea
                id="serp-desc"
                rows={3}
                value={metaDesc}
                onChange={(e) => setMetaDesc(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="serp-url" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                  Canonical URL
                </label>
                <input
                  id="serp-url"
                  type="url"
                  value={pageUrl}
                  onChange={(e) => setPageUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                />
              </div>
              <div>
                <label htmlFor="serp-site" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                  Site / Brand Name
                </label>
                <input
                  id="serp-site"
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="serp-ogimg" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                  OpenGraph Image URL
                </label>
                <input
                  id="serp-ogimg"
                  type="url"
                  value={ogImageUrl}
                  onChange={(e) => setOgImageUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                />
              </div>
              <div>
                <label htmlFor="serp-schema" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                  JSON-LD Schema Type
                </label>
                <select
                  id="serp-schema"
                  value={schemaType}
                  onChange={(e) =>
                    setSchemaType(
                      e.target.value as 'WebApplication' | 'Article' | 'SoftwareApplication'
                    )
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                >
                  <option value="WebApplication">WebApplication</option>
                  <option value="SoftwareApplication">SoftwareApplication</option>
                  <option value="Article">Article</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
              <p className="text-xs font-semibold text-[#5A7A8A] dark:text-[#84A5B4]">
                Google Search Result Preview
              </p>
              <div className="mt-3 rounded-xl border border-[#DCE6EC] bg-[#EAF0F3]/80 p-4 dark:border-[#18353F] dark:bg-[#0B1F29]/70">
                <div className="text-xs text-[#426273] dark:text-[#84A5B4]">
                  <span className="font-medium text-[#0E2836] dark:text-[#D4E6EB]">
                    {siteName || 'Your Site'}
                  </span>
                  <span className="mx-1.5">·</span>
                  <span className="break-all">{pageUrl}</span>
                </div>
                <p className="mt-1 text-lg font-medium text-[#115E59] dark:text-[#2DD4BF]">
                  {pageTitle.slice(0, 62) || 'Your SEO Page Title'}
                  {pageTitle.length > 62 ? '...' : ''}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                  {metaDesc.slice(0, 160) || 'Your meta description preview appears here.'}
                  {metaDesc.length > 160 ? '...' : ''}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#0B1F29] text-[#E6F7F5] dark:border-[#18353F]">
              <div className="flex items-center justify-between border-b border-[#18353F] px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#B5CCD6]">
                  <Code2 className="h-4 w-4 text-[#2DD4BF]" />
                  <span>Copy-Ready HTML Head Tags &amp; JSON-LD</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('meta-html', generatedMetaCode)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#15303B] px-3 py-1 text-xs font-medium text-[#E6F7F5] transition-colors hover:bg-[#0F766E]"
                >
                  {copiedId === 'meta-html' ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied HTML</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-72 overflow-auto p-4 font-mono text-xs leading-relaxed text-[#D4E6EB]">
                <code>{generatedMetaCode}</code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Robots.txt & XML Sitemap Generator */}
      {activeMode === 'robots-sitemap' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <h3 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
              Crawlability Configuration
            </h3>
            <div>
              <label htmlFor="crawl-domain" className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]">
                Website Base URL
              </label>
              <input
                id="crawl-domain"
                type="url"
                value={crawlDomain}
                onChange={(e) => setCrawlDomain(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>

            <div>
              <label htmlFor="disallow-paths" className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]">
                Disallowed Paths (one per line)
              </label>
              <textarea
                id="disallow-paths"
                rows={3}
                value={disallowPaths}
                onChange={(e) => setDisallowPaths(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white p-3 font-mono text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>

            <div>
              <label htmlFor="sitemap-routes" className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]">
                Indexable URL Paths for Sitemap (one per line)
              </label>
              <textarea
                id="sitemap-routes"
                rows={7}
                value={sitemapRoutes}
                onChange={(e) => setSitemapRoutes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white p-3 font-mono text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#0B1F29] text-[#E6F7F5] dark:border-[#18353F]">
              <div className="flex items-center justify-between border-b border-[#18353F] px-4 py-3">
                <span className="text-xs font-semibold text-[#D4E6EB]">robots.txt</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('robots-txt', generatedRobotsTxt)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#15303B] px-2.5 py-1 text-xs font-medium text-[#E6F7F5] hover:bg-[#0F766E]"
                  >
                    {copiedId === 'robots-txt' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === 'robots-txt' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadText('robots.txt', generatedRobotsTxt)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#15303B] px-2.5 py-1 text-xs font-medium text-[#E6F7F5] hover:bg-[#244B58]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#D4E6EB]">
                <code>{generatedRobotsTxt}</code>
              </pre>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#0B1F29] text-[#E6F7F5] dark:border-[#18353F]">
              <div className="flex items-center justify-between border-b border-[#18353F] px-4 py-3">
                <span className="text-xs font-semibold text-[#D4E6EB]">sitemap.xml</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('sitemap-xml', generatedSitemapXml)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#15303B] px-2.5 py-1 text-xs font-medium text-[#E6F7F5] hover:bg-[#0F766E]"
                  >
                    {copiedId === 'sitemap-xml' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedId === 'sitemap-xml' ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadText('sitemap.xml', generatedSitemapXml, 'application/xml')
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#15303B] px-2.5 py-1 text-xs font-medium text-[#E6F7F5] hover:bg-[#244B58]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <pre className="max-h-64 overflow-auto p-4 font-mono text-xs leading-relaxed text-[#D4E6EB]">
                <code>{generatedSitemapXml}</code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Backlink Attribution & Embed Builder */}
      {activeMode === 'backlink-embed' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <h3 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
              Attribution Link Parameters
            </h3>
            <p className="text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
              Generate clean, Google-compliant HTML and Markdown credits so blogs, tutorials, and
              resource directories can cite your website accurately.
            </p>

            <div>
              <label htmlFor="bl-brand" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                Website / Brand Name
              </label>
              <input
                id="bl-brand"
                type="text"
                value={targetBrand}
                onChange={(e) => setTargetBrand(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>

            <div>
              <label htmlFor="bl-url" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                Destination URL
              </label>
              <input
                id="bl-url"
                type="url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>

            <div>
              <label htmlFor="bl-anchor" className="block text-xs font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                Natural Anchor Text
              </label>
              <input
                id="bl-anchor"
                type="text"
                value={anchorText}
                onChange={(e) => setAnchorText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                  HTML Resource Attribution Snippet
                </h4>
                <button
                  type="button"
                  onClick={() => handleCopy('html-bl', htmlBacklinkSnippet)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#B0C4CF] px-3 py-1 text-xs font-medium text-[#193A4A] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
                >
                  {copiedId === 'html-bl' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy HTML</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0B1F29] p-3.5 font-mono text-xs text-[#D4E6EB]">
                <code>{htmlBacklinkSnippet}</code>
              </pre>
            </div>

            <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                  Markdown Citation (GitHub, Substack, Docs)
                </h4>
                <button
                  type="button"
                  onClick={() => handleCopy('md-bl', markdownBacklinkSnippet)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#B0C4CF] px-3 py-1 text-xs font-medium text-[#193A4A] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
                >
                  {copiedId === 'md-bl' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0B1F29] p-3.5 font-mono text-xs text-[#D4E6EB]">
                <code>{markdownBacklinkSnippet}</code>
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Mode 4: SEO Readability & Keyword Density Analyzer */}
      {activeMode === 'keyword-analyzer' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <label
              htmlFor="keyword-draft"
              className="font-display block text-base font-bold text-[#0B1F29] dark:text-white"
            >
              Paste Article or Landing Page Copy
            </label>
            <textarea
              id="keyword-draft"
              rows={10}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              placeholder="Paste your article draft here to analyze word count, reading time, and top keyword density..."
              className="mt-3 w-full rounded-xl border border-[#B0C4CF] bg-white p-3.5 text-sm leading-relaxed text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
              <div>
                <span className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">Words</span>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#0B1F29] dark:text-white">
                  {textStats.words}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">Reading Time</span>
                <p className="font-mono text-2xl font-bold tabular-nums text-[#0B1F29] dark:text-white">
                  {textStats.readTimeMin} min
                </p>
              </div>
              <div>
                <span className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">Sentences</span>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#0E2836] dark:text-[#ECFDF5]">
                  {textStats.sentences}
                </p>
              </div>
              <div>
                <span className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">Avg. Words / Sent.</span>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#0E2836] dark:text-[#ECFDF5]">
                  {textStats.avgWordsPerSentence}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
              <h4 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                Top Semantic Keywords
              </h4>
              {textStats.topKeywords.length > 0 ? (
                <div className="mt-3 divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                  {textStats.topKeywords.map((kw) => (
                    <div
                      key={kw.word}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <span className="font-medium text-[#193A4A] dark:text-[#D4E6EB]">
                        {kw.word}
                      </span>
                      <span className="font-mono tabular-nums text-[#5A7A8A] dark:text-[#84A5B4]">
                        {kw.count}× · {kw.density}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#5A7A8A]">
                  Type or paste text to view keyword density distribution.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
