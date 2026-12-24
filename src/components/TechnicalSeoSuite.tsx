import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Code2, Copy, Download, Shield } from 'lucide-react';

type TechTab = 'schema' | 'hreflang' | 'redirects' | 'checklist';
type SchemaKind = 'FAQPage' | 'Article' | 'LocalBusiness' | 'Product';

const CHECKLIST_KEY = 'kinoform_tech_seo_checklist';

const TECH_CHECKLIST = [
  { id: 'https', group: 'Security & Crawl', label: 'Force HTTPS everywhere with clean 301 redirect from HTTP' },
  { id: 'sitemap', group: 'Security & Crawl', label: 'Valid XML sitemap submitted in Google Search Console' },
  { id: 'robots', group: 'Security & Crawl', label: 'Clean robots.txt allowing public pages and blocking /api/ or /admin/' },
  { id: 'canonical', group: 'Indexing', label: 'Self-referencing canonical tags on every indexable page' },
  { id: 'hreflang', group: 'Indexing', label: 'Hreflang tags added if serving multiple languages (e.g. EN / UR)' },
  { id: 'schema', group: 'Structured Data', label: 'Valid JSON-LD schema (WebSite, Article, FAQPage, or Product)' },
  { id: 'lcp', group: 'Core Web Vitals', label: 'Hero images resized & exported in WebP under 150 KB for fast LCP' },
  { id: 'cls', group: 'Core Web Vitals', label: 'Explicit width & height attributes on images to prevent CLS shifts' },
  { id: 'mobile', group: 'UX & Headers', label: 'Mobile viewport meta tag configured and responsive layout verified' },
  { id: 'sec-headers', group: 'UX & Headers', label: 'HSTS, X-Content-Type-Options: nosniff, and Referrer-Policy enabled' },
];

export function TechnicalSeoSuite() {
  const [activeTab, setActiveTab] = useState<TechTab>('schema');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Schema Builder
  const [schemaKind, setSchemaKind] = useState<SchemaKind>('FAQPage');
  const [name, setName] = useState('Kinoform Tools');
  const [url, setUrl] = useState('https://yourwebsite.com');
  const [description, setDescription] = useState(
    'Free browser-based photo enhancer, WebP converter, and full SEO audit toolkit.'
  );
  const [extraA, setExtraA] = useState('Are these SEO tools free to use?');
  const [extraB, setExtraB] = useState('Yes, all core browser image and SEO utilities are free with no signup.');

  // Canonical + Hreflang Builder
  const [canonicalUrl, setCanonicalUrl] = useState('https://yourwebsite.com/en/page');
  const [robotsIndex, setRobotsIndex] = useState('index, follow');
  const [hreflangRows, setHreflangRows] = useState(
    'en|https://yourwebsite.com/en/page\nur|https://yourwebsite.com/ur/page\nx-default|https://yourwebsite.com/en/page'
  );

  // 301 Redirects Generator
  const [redirectPairs, setRedirectPairs] = useState(
    '/old-blog-post|/blog/new-guide\n/photo-tool|/tools/ai-photo-enhancer\n/services|/tools'
  );
  const [serverTarget, setServerTarget] = useState<'htaccess' | 'nginx' | 'netlify' | 'vercel'>('htaccess');

  // Checklist
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(CHECKLIST_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return ['https', 'sitemap', 'robots'];
  });

  const toggleCheck = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((item) => item !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const generatedSchema = useMemo(() => {
    let payload: Record<string, unknown>;
    if (schemaKind === 'FAQPage') {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: extraA,
            acceptedAnswer: { '@type': 'Answer', text: extraB },
          },
        ],
      };
    } else if (schemaKind === 'Article') {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: name,
        description,
        mainEntityOfPage: url,
        author: { '@type': 'Person', name: extraA || 'Editorial Team' },
        datePublished: new Date().toISOString().split('T')[0],
      };
    } else if (schemaKind === 'LocalBusiness') {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name,
        url,
        description,
        telephone: extraA || '+1-555-0100',
        address: extraB || '123 Main Street, City',
      };
    } else {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name,
        url,
        description,
        offers: {
          '@type': 'Offer',
          price: extraA || '0',
          priceCurrency: extraB || 'USD',
          availability: 'https://schema.org/InStock',
        },
      };
    }
    return `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
  }, [description, extraA, extraB, name, schemaKind, url]);

  const generatedHeadTags = useMemo(() => {
    const lines = [
      `<link rel="canonical" href="${canonicalUrl.trim()}" />`,
      `<meta name="robots" content="${robotsIndex}" />`,
    ];
    hreflangRows
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean)
      .forEach((row) => {
        const [lang, href] = row.split('|').map((s) => s.trim());
        if (lang && href) {
          lines.push(`<link rel="alternate" hreflang="${lang}" href="${href}" />`);
        }
      });
    return lines.join('\n');
  }, [canonicalUrl, hreflangRows, robotsIndex]);

  const generatedRedirects = useMemo(() => {
    const pairs = redirectPairs
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line) => line.split('|').map((p) => p.trim()))
      .filter(([from, to]) => from && to);

    if (serverTarget === 'htaccess') {
      return [
        'RewriteEngine On',
        ...pairs.map(([from, to]) => `Redirect 301 ${from} ${to}`),
      ].join('\n');
    }
    if (serverTarget === 'nginx') {
      return pairs
        .map(([from, to]) => `rewrite ^${from.replace(/\./g, '\\.')}$ ${to} permanent;`)
        .join('\n');
    }
    if (serverTarget === 'netlify') {
      return pairs.map(([from, to]) => `${from}  ${to}  301`).join('\n');
    }
    return JSON.stringify(
      {
        redirects: pairs.map(([source, destination]) => ({
          source,
          destination,
          permanent: true,
        })),
      },
      null,
      2
    );
  }, [redirectPairs, serverTarget]);

  const copyCode = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = link;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(link);
  };

  const progressPct = Math.round((checkedIds.length / TECH_CHECKLIST.length) * 100);

  return (
    <div className="space-y-6">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'schema', label: 'JSON-LD Schema Builder' },
          { id: 'hreflang', label: 'Canonical & Hreflang' },
          { id: 'redirects', label: '301 Redirect Rules' },
          { id: 'checklist', label: `Tech SEO Checklist (${progressPct}%)` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as TechTab)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#0F766E] text-white'
                : 'border border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#0F766E] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#B5CCD6]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* JSON-LD Schema Builder */}
      {activeTab === 'schema' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-[#C8D6DE] bg-white p-5 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <label className="text-xs font-bold text-[#0B1F29] dark:text-white">Schema Type</label>
            <select
              value={schemaKind}
              onChange={(e) => setSchemaKind(e.target.value as SchemaKind)}
              className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-sm font-medium text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            >
              <option value="FAQPage">FAQPage Schema</option>
              <option value="Article">Article / Blog Schema</option>
              <option value="LocalBusiness">LocalBusiness Schema</option>
              <option value="Product">Product / Tool Offer Schema</option>
            </select>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Title / Business / Product Name"
              className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={extraA}
              onChange={(e) => setExtraA(e.target.value)}
              placeholder={schemaKind === 'FAQPage' ? 'Question' : schemaKind === 'Article' ? 'Author Name' : schemaKind === 'Product' ? 'Price (e.g. 0)' : 'Phone'}
              className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={extraB}
              onChange={(e) => setExtraB(e.target.value)}
              placeholder={schemaKind === 'FAQPage' ? 'Answer' : schemaKind === 'Product' ? 'Currency (USD)' : 'Address / Extra'}
              className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
          </div>

          <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display flex items-center gap-2 text-sm font-bold text-[#0B1F29] dark:text-white">
                <Code2 className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Generated JSON-LD Output</span>
              </h3>
              <button
                type="button"
                onClick={() => void copyCode('schema', generatedSchema)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59]"
              >
                {copiedId === 'schema' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedId === 'schema' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="mt-3 max-h-[340px] overflow-auto rounded-xl bg-[#0B1F29] p-4 font-mono text-xs leading-relaxed text-[#E6F7F5]">
              {generatedSchema}
            </pre>
          </div>
        </div>
      )}

      {/* Canonical & Hreflang */}
      {activeTab === 'hreflang' && (
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#0B1F29] dark:text-white">Canonical URL</label>
              <input
                type="text"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0B1F29] dark:text-white">Meta Robots Directive</label>
              <select
                value={robotsIndex}
                onChange={(e) => setRobotsIndex(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs font-medium text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
              >
                <option value="index, follow">index, follow (Recommended)</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#0B1F29] dark:text-white">
                Hreflang Alternates (format: lang|https://url)
              </label>
              <textarea
                rows={4}
                value={hreflangRows}
                onChange={(e) => setHreflangRows(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white p-3 font-mono text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5A7A8A]">Paste inside your page &lt;head&gt;:</span>
            <button
              type="button"
              onClick={() => void copyCode('head', generatedHeadTags)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white"
            >
              {copiedId === 'head' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'head' ? 'Copied' : 'Copy Tags'}</span>
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-[#0B1F29] p-4 font-mono text-xs leading-relaxed text-[#E6F7F5]">
            {generatedHeadTags}
          </pre>
        </div>
      )}

      {/* 301 Redirect Generator */}
      {activeTab === 'redirects' && (
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-[#0B1F29] dark:text-white">
              Redirect Pairs (format: /old-path|/new-path)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(['htaccess', 'nginx', 'netlify', 'vercel'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setServerTarget(t)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase ${
                    serverTarget === t
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#DCE7EC] text-[#284C5E] dark:bg-[#15303B] dark:text-[#B5CCD6]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <textarea
            rows={4}
            value={redirectPairs}
            onChange={(e) => setRedirectPairs(e.target.value)}
            className="mt-2 w-full rounded-xl border border-[#B0C4CF] bg-white p-3 font-mono text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
          />
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => void copyCode('redirects', generatedRedirects)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#DCE7EC] px-3 py-1.5 text-xs font-semibold text-[#193A4A] dark:bg-[#15303B] dark:text-[#ECFDF5]"
            >
              {copiedId === 'redirects' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'redirects' ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  serverTarget === 'vercel'
                    ? 'vercel.json'
                    : serverTarget === 'netlify'
                      ? '_redirects'
                      : serverTarget === 'nginx'
                        ? 'redirects.conf'
                        : '.htaccess',
                  generatedRedirects
                )
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download File</span>
            </button>
          </div>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-[#0B1F29] p-4 font-mono text-xs leading-relaxed text-[#E6F7F5]">
            {generatedRedirects}
          </pre>
        </div>
      )}

      {/* Technical SEO Checklist */}
      {activeTab === 'checklist' && (
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display flex items-center gap-2 text-base font-bold text-[#0B1F29] dark:text-white">
              <Shield className="h-4.5 w-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Technical SEO Launch Checklist</span>
            </h3>
            <span className="text-xs font-bold text-[#0F766E] dark:text-[#2DD4BF]">
              {checkedIds.length} / {TECH_CHECKLIST.length} Complete ({progressPct}%)
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DCE7EC] dark:bg-[#15303B]">
            <div
              className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-5 divide-y divide-[#DCE6EC] rounded-xl border border-[#DCE6EC] dark:divide-[#18353F] dark:border-[#18353F]">
            {TECH_CHECKLIST.map((item) => {
              const done = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className="flex w-full cursor-pointer items-center gap-3 p-3.5 text-left transition-colors hover:bg-[#E6EFF3]/50 dark:hover:bg-[#122933]/60"
                >
                  <CheckCircle2
                    className={`h-5 w-5 shrink-0 ${
                      done ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#B0C4CF] dark:text-[#326270]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        done
                          ? 'text-[#5A7A8A] line-through'
                          : 'text-[#0B1F29] dark:text-[#ECFDF5]'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#5A7A8A]">{item.group}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
