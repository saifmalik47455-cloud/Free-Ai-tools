import 'dotenv/config';
import express from 'express';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  buildArticleSlug,
  countArticleWords,
  EDITORIAL_BLOG_ARTICLES,
} from './src/data/editorialBlogArticles.ts';
import { GALLERY_IMAGES, TOOLS_CATALOG } from './src/data/toolsCatalog.ts';
import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE_URL,
  normalizePathname,
  SITE_ORIGIN,
  STATIC_ROUTE_PATHS,
  STATIC_ROUTE_SEO,
  toAbsoluteSiteUrl,
} from './src/lib/siteConfig.ts';
import type {
  CommunityBlogPost as StoredBlogPost,
  StaticPageRoute,
} from './src/types/tools.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your API key in Settings > Secrets to enable AI tools.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getBaseUrl(_req?: express.Request): string {
  return SITE_ORIGIN;
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(str: string): string {
  return escapeHtmlAttr(str).replace(/'/g, '&apos;');
}

function replaceOrInsertMeta(
  html: string,
  pattern: RegExp,
  replacement: string
): string {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function injectSeoIntoHtml(
  rawHtml: string,
  rawPathname: string,
  blogs: StoredBlogPost[]
): string {
  const normalizedPath = normalizePathname(rawPathname);
  const canonicalUrl = buildCanonicalUrl(normalizedPath);

  let title = STATIC_ROUTE_SEO.home.title;
  let description = STATIC_ROUTE_SEO.home.description;
  let ogType = 'website';
  let ogImage = DEFAULT_OG_IMAGE_URL;
  let jsonLd: Record<string, unknown> | null = null;
  let isHome = normalizedPath === '/';

  if (!isHome) {
    if (normalizedPath.startsWith('/tools/')) {
      const slug = normalizedPath.slice('/tools/'.length).split('/')[0].toLowerCase();
      const tool = TOOLS_CATALOG.find((t) => t.slug.toLowerCase() === slug);
      if (tool) {
        title = tool.seoTitle;
        description = tool.seoDescription;
        ogImage = toAbsoluteSiteUrl(tool.coverImage);
        jsonLd = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'SoftwareApplication',
              name: tool.name,
              applicationCategory: tool.category,
              operatingSystem: 'All',
              url: canonicalUrl,
              description: tool.seoDescription,
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_ORIGIN}/#tools` },
                { '@type': 'ListItem', position: 3, name: tool.name, item: canonicalUrl },
              ],
            },
          ],
        };
      }
    } else if (normalizedPath.startsWith('/blog/')) {
      const slug = normalizedPath.slice('/blog/'.length).split('/')[0].toLowerCase();
      const post = blogs.find(
        (b) => (b.slug || b.id).toLowerCase() === slug || b.id.toLowerCase() === slug
      );
      if (post) {
        ogType = 'article';
        title = post.seoTitle || `${post.title} | Toolmira`;
        description = (post.seoDescription || post.excerpt).slice(0, 160);
        ogImage = toAbsoluteSiteUrl(post.coverImage);
        const graphNodes: Record<string, unknown>[] = [
          {
            '@type': 'Article',
            headline: post.title,
            description,
            image: [ogImage],
            datePublished: post.publishedAt,
            dateModified: post.updatedAt || post.publishedAt,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
            author: {
              '@type': 'Person',
              name: post.authorName,
              ...(post.authorRole ? { jobTitle: post.authorRole } : {}),
              ...(post.authorWebsite ? { url: post.authorWebsite } : {}),
            },
            publisher: {
              '@type': 'Organization',
              name: 'Toolmira',
              url: `${SITE_ORIGIN}/`,
            },
            ...(post.wordCount ? { wordCount: post.wordCount } : {}),
            articleSection: post.category,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_ORIGIN}/blog` },
              { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
            ],
          },
        ];
        if (post.faqs && post.faqs.length > 0) {
          graphNodes.push({
            '@type': 'FAQPage',
            mainEntity: post.faqs.map((faq) => ({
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
      }
    } else if (normalizedPath.startsWith('/image/')) {
      const slug = normalizedPath.slice('/image/'.length).split('/')[0].toLowerCase();
      const image = GALLERY_IMAGES.find((img) => img.slug.toLowerCase() === slug);
      if (image) {
        title = image.seoTitle;
        description = image.seoDescription;
        ogImage = toAbsoluteSiteUrl(image.imageUrl);
        jsonLd = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'ImageObject',
              name: image.title,
              description: image.seoDescription,
              contentUrl: ogImage,
              caption: image.caption,
              alternateName: image.altText,
              representativeOfPage: true,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Gallery', item: `${SITE_ORIGIN}/gallery` },
                { '@type': 'ListItem', position: 3, name: image.title, item: canonicalUrl },
              ],
            },
          ],
        };
      }
    } else {
      const staticEntry = (Object.entries(STATIC_ROUTE_PATHS) as [StaticPageRoute, string][]).find(
        ([, routePath]) => routePath === normalizedPath
      );
      if (staticEntry) {
        const [pageKey] = staticEntry;
        title = STATIC_ROUTE_SEO[pageKey].title;
        description = STATIC_ROUTE_SEO[pageKey].description;
        if (pageKey === 'gallery' || pageKey === 'blog') {
          jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'CollectionPage',
                name: title,
                description,
                url: canonicalUrl,
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: pageKey === 'gallery' ? 'Image Gallery' : 'Community Blog',
                    item: canonicalUrl,
                  },
                ],
              },
            ],
          };
        } else {
          jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebPage',
                name: title,
                description,
                url: canonicalUrl,
                isPartOf: {
                  '@id': `${SITE_ORIGIN}/#website`,
                },
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
                  { '@type': 'ListItem', position: 2, name: title.replace(/\s+—\s+Toolmira$/, ''), item: canonicalUrl },
                ],
              },
            ],
          };
        }
      }
    }
  }

  const safeTitle = escapeHtmlAttr(title);
  const safeDesc = escapeHtmlAttr(description);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeOgImage = escapeHtmlAttr(ogImage);

  let html = rawHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = replaceOrInsertMeta(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/s,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/s,
    `<link rel="canonical" href="${safeCanonical}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/s,
    `<meta property="og:type" content="${ogType}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/s,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/s,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/s,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/s,
    `<meta property="og:image" content="${safeOgImage}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/s,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/s,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = replaceOrInsertMeta(
    html,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/s,
    `<meta name="twitter:image" content="${safeOgImage}" />`
  );

  if (!isHome && jsonLd) {
    const serialized = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    html = html.replace(
      /<script id="site-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="dynamic-route-jsonld" type="application/ld+json">${serialized}</script>`
    );
  }

  return html;
}

function sanitizeHttpUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

interface StoredComment {
  id: string;
  targetId: string; // 'site-general' or blog post id
  authorName: string;
  authorWebsite: string;
  message: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(__dirname, '.data');
const COMMUNITY_FILE = path.join(DATA_DIR, 'community.json');

const SEED_BLOGS: StoredBlogPost[] = EDITORIAL_BLOG_ARTICLES;

const SEED_COMMENTS: StoredComment[] = [
  {
    id: 'cmt-1',
    targetId: 'site-general',
    authorName: 'Bilal Ahmed',
    authorWebsite: 'https://web.dev',
    message:
      'The Before/After split slider and instant WebP compression saved me hours while optimizing blog thumbnails. Great tool suite!',
    createdAt: '2026-12-02T10:15:00.000Z',
  },
  {
    id: 'cmt-2',
    targetId: 'site-general',
    authorName: 'Sana Mir',
    authorWebsite: '',
    message:
      'Love that I can generate Urdu and English SEO articles plus copy OpenGraph HTML tags in one place without creating an account.',
    createdAt: '2026-12-03T14:40:00.000Z',
  },
  {
    id: 'cmt-3',
    targetId: 'webp-core-web-vitals-guide',
    authorName: 'Usman Khalid',
    authorWebsite: 'https://developers.google.com/search',
    message:
      'Resizing to 1200x630 and switching to 82% WebP brought our blog LCP under 1.6s. Appreciate the clear benchmark numbers.',
    createdAt: '2026-12-04T09:20:00.000Z',
  },
];

function loadCommunityStore(): { blogs: StoredBlogPost[]; comments: StoredComment[] } {
  try {
    if (fs.existsSync(COMMUNITY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(COMMUNITY_FILE, 'utf-8'));
      if (Array.isArray(parsed.blogs) && Array.isArray(parsed.comments)) {
        const seedById = new Map(SEED_BLOGS.map((b) => [b.id, b]));
        const hydratedIds = new Set<string>();
        const hydratedBlogs = parsed.blogs.map((blog: StoredBlogPost) => {
          const seed = seedById.get(blog.id);
          if (seed) {
            hydratedIds.add(seed.id);
            return seed;
          }
          return {
            ...blog,
            slug: blog.slug || blog.id,
            wordCount: blog.wordCount || countArticleWords(blog.content || ''),
          };
        });
        const missingSeeds = SEED_BLOGS.filter((seed) => !hydratedIds.has(seed.id));
        return { blogs: [...hydratedBlogs, ...missingSeeds], comments: parsed.comments };
      }
    }
  } catch {
    // Fall back to seed data if storage is unreadable
  }
  return { blogs: [...SEED_BLOGS], comments: [...SEED_COMMENTS] };
}

function saveCommunityStore(store: { blogs: StoredBlogPost[]; comments: StoredComment[] }) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(COMMUNITY_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Non-fatal in read-only environments; in-memory state remains active
  }
}

const communityStore = loadCommunityStore();

const TOOL_SYSTEM_PROMPTS: Record<string, string> = {
  'seo-article':
    'You are an expert SEO content strategist and editor. Write helpful, original, people-first articles structured for Google Search ranking: include a compelling H1 title, meta description suggestion, clear H2/H3 hierarchy, scannable bullet points, actionable examples, and a 3-question FAQ section at the end. Keep prose natural, accurate, and free of fluff.',
  'meta-seo':
    'You are a technical SEO specialist. Generate complete, search-optimized HTML metadata for the topic: SEO Title (50-60 chars), Meta Description (140-158 chars), 8-10 semantic keywords, OpenGraph tags, Twitter Card tags, and a clean JSON-LD Schema block. Format clearly with copyable code snippets.',
  'youtube-optimizer':
    'You are a YouTube growth strategist. Provide 5 high-CTR non-clickbait titles (under 65 chars), an SEO-rich video description with natural keywords and timestamp template, 15 relevant tags, and 3 strong 15-second opening hooks.',
  'social-captions':
    'You are a social media copywriter. Produce 4 distinct caption variations (Short Punchy, Storytelling, Educational, and Question-Led) plus a balanced set of 12 niche and broad hashtags tailored to the user topic.',
  'email-writer':
    'You are an executive communications writer. Write a crisp, persuasive, well-structured email with 3 subject line options, natural greeting, concise body, and a clear single call-to-action.',
  'backlink-outreach':
    'You are a white-hat digital PR and SEO outreach specialist. Craft 2 personalized, value-first outreach email templates (Resource Page Inclusion & Guest Contribution / Broken Link Replacement), plus 5 linkable asset ideas and target anchor text guidelines that strictly comply with Google Search spam policies.',
  'guest-blog-polish':
    'You are an experienced human magazine editor. Expand and polish the user notes into an engaging, original, practical 850-1000 word article with H2/H3 markdown headings, short conversational paragraphs, bullet lists, one markdown comparison table where relevant, and a natural voice. Avoid AI clichés like "in today\'s fast-paced world", "delve", "furthermore", "unleash", "seamless", or "game-changer". Do not output HTML tags.',
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), microphone=(), camera=()');
    next();
  });

  // Long-lived immutable caching for optimized WebP assets (before Vite middleware)
  const localAssetsDir = path.resolve(__dirname, 'src/assets/images');
  app.use(
    '/src/assets/images',
    express.static(localAssetsDir, {
      maxAge: '365d',
      immutable: true,
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.webp')) {
          res.setHeader('Content-Type', 'image/webp');
        }
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Dynamic robots.txt for search engine crawlers
  app.get('/robots.txt', (_req, res) => {
    const baseUrl = getBaseUrl();
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Dynamic XML Sitemap listing homepage, all 21 tool pages, blog index, all blog articles, gallery/image pages, and policy pages
  app.get('/sitemap.xml', (_req, res) => {
    const baseUrl = getBaseUrl();
    const today = new Date().toISOString().split('T')[0];

    const seenBlogSlugs = new Set<string>();
    const blogEntries = communityStore.blogs
      .map((post) => {
        const slug = (post.slug || post.id).trim();
        if (!slug || seenBlogSlugs.has(slug.toLowerCase())) return null;
        seenBlogSlugs.add(slug.toLowerCase());
        return {
          loc: `${baseUrl}/blog/${slug}`,
          lastmod: post.updatedAt || post.publishedAt || today,
          priority: '0.85',
          changefreq: 'weekly',
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const routes = [
      { loc: `${baseUrl}/`, lastmod: today, priority: '1.0', changefreq: 'daily' },
      { loc: `${baseUrl}/gallery`, lastmod: today, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/stock`, lastmod: today, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/blog`, lastmod: today, priority: '0.9', changefreq: 'daily' },
      { loc: `${baseUrl}/maps`, lastmod: today, priority: '0.85', changefreq: 'weekly' },
      { loc: `${baseUrl}/workspace`, lastmod: today, priority: '0.8', changefreq: 'weekly' },
      ...TOOLS_CATALOG.map((tool) => ({
        loc: `${baseUrl}/tools/${tool.slug}`,
        lastmod: today,
        priority: '0.9',
        changefreq: 'weekly',
      })),
      ...GALLERY_IMAGES.map((image) => ({
        loc: `${baseUrl}/image/${image.slug}`,
        lastmod: today,
        priority: '0.8',
        changefreq: 'monthly',
      })),
      ...blogEntries,
      { loc: `${baseUrl}/about`, lastmod: today, priority: '0.7', changefreq: 'monthly' },
      { loc: `${baseUrl}/contact`, lastmod: today, priority: '0.7', changefreq: 'monthly' },
      { loc: `${baseUrl}/privacy-policy`, lastmod: today, priority: '0.6', changefreq: 'monthly' },
      { loc: `${baseUrl}/disclaimer`, lastmod: today, priority: '0.6', changefreq: 'monthly' },
      { loc: `${baseUrl}/terms-and-conditions`, lastmod: today, priority: '0.6', changefreq: 'monthly' },
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${escapeXml(route.loc)}</loc>
    <lastmod>${escapeXml(route.lastmod)}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Community Blogs API (Read Index, Read Single Article by Slug, & Publish Guest Blogs)
  app.get('/api/community/blogs', (_req, res) => {
    res.json({ blogs: communityStore.blogs });
  });

  app.get('/api/community/blogs/:slug', (req, res) => {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const post = communityStore.blogs.find(
      (b) => (b.slug || b.id).toLowerCase() === slug || b.id.toLowerCase() === slug
    );
    if (!post) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ blog: post });
  });

  app.post('/api/community/blogs', (req, res) => {
    const { title, category, authorName, authorWebsite, content, coverImage, coverAlt } =
      req.body ?? {};

    if (typeof title !== 'string' || title.trim().length < 5) {
      res.status(400).json({ error: 'Blog title must be at least 5 characters long.' });
      return;
    }
    if (typeof authorName !== 'string' || authorName.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your author name.' });
      return;
    }
    if (typeof content !== 'string' || content.trim().length < 40) {
      res.status(400).json({ error: 'Please write at least 40 characters of blog content.' });
      return;
    }
    if (content.length > 20000) {
      res.status(400).json({ error: 'Blog post exceeds the 20,000-character limit.' });
      return;
    }

    const safeWebsite = sanitizeHttpUrl(authorWebsite);
    if (typeof authorWebsite === 'string' && authorWebsite.trim() && !safeWebsite) {
      res.status(400).json({
        error: 'Please enter a valid website URL starting with https:// or http://.',
      });
      return;
    }

    const DEFAULT_BLOG_COVERS = [
      '/src/assets/images/guide_webp_speed_1798133202671.webp',
      '/src/assets/images/guide_publisher_arch_1798133204085.webp',
      '/src/assets/images/guide_link_authority_1798133202343.webp',
    ];
    const autoCover =
      DEFAULT_BLOG_COVERS[communityStore.blogs.length % DEFAULT_BLOG_COVERS.length];
    const safeCover =
      typeof coverImage === 'string' &&
      (coverImage.startsWith('data:image/') || coverImage.startsWith('/src/assets/'))
        ? coverImage.slice(0, 3_500_000)
        : autoCover;

    const cleanContent = content.trim();
    const words = countArticleWords(cleanContent);
    const slugBase = buildArticleSlug(title);
    const existingSlugs = new Set(communityStore.blogs.map((b) => (b.slug || b.id).toLowerCase()));
    const uniqueSlug = existingSlugs.has(slugBase) ? `${slugBase}-${Date.now().toString().slice(-4)}` : slugBase;
    const today = new Date().toISOString().split('T')[0];
    const cleanTitle = title.trim().slice(0, 140);
    const nameParts = authorName.trim().split(/\s+/).filter(Boolean);
    const initials =
      nameParts.length >= 2
        ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
        : (authorName.trim().slice(0, 2) || 'KT').toUpperCase();
    const cleanExcerpt =
      cleanContent.replace(/^#+\s+/gm, '').replace(/\s+/g, ' ').slice(0, 175) +
      (cleanContent.length > 175 ? '...' : '');

    const newPost: StoredBlogPost = {
      id: uniqueSlug,
      slug: uniqueSlug,
      title: cleanTitle,
      category:
        typeof category === 'string' && category.trim()
          ? category.trim().slice(0, 40)
          : 'Creator Tips',
      authorName: authorName.trim().slice(0, 60),
      authorRole: 'Community Contributor',
      authorInitials: initials,
      authorBio: `${authorName.trim().slice(0, 60)} contributes practical tutorials and workflows to the Toolmira editorial blog.`,
      authorWebsite: safeWebsite,
      excerpt: cleanExcerpt,
      content: cleanContent,
      coverImage: safeCover,
      coverAlt:
        typeof coverAlt === 'string' && coverAlt.trim()
          ? coverAlt.trim().slice(0, 160)
          : cleanTitle,
      publishedAt: today,
      updatedAt: today,
      readTime: `${Math.max(1, Math.ceil(words / 200))} min read`,
      seoTitle: `${cleanTitle.slice(0, 56)} | Toolmira`,
      seoDescription: cleanExcerpt.slice(0, 158),
      wordCount: words,
    };

    communityStore.blogs = [newPost, ...communityStore.blogs].slice(0, 60);
    saveCommunityStore(communityStore);

    res.status(201).json({ blog: newPost });
  });

  // Community Comments API (with optional validated Author Website URL)
  app.get('/api/community/comments', (req, res) => {
    const targetId = typeof req.query.targetId === 'string' ? req.query.targetId : '';
    const filtered = targetId
      ? communityStore.comments.filter((c) => c.targetId === targetId)
      : communityStore.comments;
    res.json({ comments: filtered });
  });

  app.post('/api/community/comments', (req, res) => {
    const { targetId, authorName, authorWebsite, message } = req.body ?? {};

    if (typeof authorName !== 'string' || authorName.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 5) {
      res.status(400).json({ error: 'Please write a comment (at least 5 characters).' });
      return;
    }
    if (message.length > 2000) {
      res.status(400).json({ error: 'Comments must be under 2,000 characters.' });
      return;
    }

    const safeWebsite = sanitizeHttpUrl(authorWebsite);
    if (typeof authorWebsite === 'string' && authorWebsite.trim() && !safeWebsite) {
      res.status(400).json({
        error: 'Website URL must be a valid http:// or https:// address.',
      });
      return;
    }

    const newComment: StoredComment = {
      id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetId:
        typeof targetId === 'string' && targetId.trim() ? targetId.trim() : 'site-general',
      authorName: authorName.trim().slice(0, 60),
      authorWebsite: safeWebsite,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    communityStore.comments = [newComment, ...communityStore.comments].slice(0, 200);
    saveCommunityStore(communityStore);

    res.status(201).json({ comment: newComment });
  });

  // Contact Inquiry Endpoint
  app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof email !== 'string' ||
      !email.includes('@') ||
      typeof message !== 'string' ||
      message.trim().length < 10
    ) {
      res.status(400).json({
        error: 'Please enter your name, a valid email address, and a message of at least 10 characters.',
      });
      return;
    }

    res.status(201).json({
      received: true,
      referenceId: `KFT-${Date.now().toString().slice(-6)}`,
      subject: typeof subject === 'string' && subject.trim() ? subject.trim() : 'General Inquiry',
    });
  });

  // AI Content, SEO & Creator Generation Endpoint
  app.post('/api/ai/generate', async (req, res) => {
    try {
      const { toolId, prompt, tone, length, language } = req.body ?? {};

      if (typeof prompt !== 'string' || prompt.trim().length < 2) {
        res.status(400).json({ error: 'Please provide a clear topic or input prompt.' });
        return;
      }

      if (prompt.length > 6000) {
        res.status(400).json({ error: 'Input prompt is too long (maximum 6,000 characters).' });
        return;
      }

      const systemInstruction =
        TOOL_SYSTEM_PROMPTS[typeof toolId === 'string' ? toolId : ''] ||
        'You are a helpful, precise editorial and creative assistant. Deliver clean, practical, well-structured output.';

      const safeTone = typeof tone === 'string' && tone.trim() ? tone.trim() : 'Professional';
      const safeLength = typeof length === 'string' && length.trim() ? length.trim() : 'Medium';
      const safeLanguage =
        typeof language === 'string' && language.trim() ? language.trim() : 'English';

      const composedPrompt = [
        `Output Language: ${safeLanguage}`,
        `Tone: ${safeTone}`,
        `Target Length: ${safeLength}`,
        '',
        'User Request:',
        prompt.trim(),
      ].join('\n');

      const ai = getGeminiClient();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('AI_TIMEOUT')), 18000)
      );
      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: composedPrompt,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        timeoutPromise,
      ]);

      const text = interaction.output_text?.trim();
      if (!text) {
        res.status(502).json({ error: 'No output was returned by the AI model. Please retry.' });
        return;
      }

      res.json({ output: text });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unexpected server error while generating content.';
      if (message === 'AI_TIMEOUT') {
        res.status(504).json({ error: 'The AI service took too long to respond. Please click Generate Now to retry.' });
        return;
      }
      const status =
        message.includes('API_KEY') || message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(status).json({ error: message });
    }
  });

  // AI Language Translator Endpoint (20+ languages including Urdu, Roman Urdu, Arabic & Hindi)
  app.post("/api/ai/translate", async (req, res) => {
    try {
      const { text, sourceLang, targetLang, tone } = req.body ?? {};
      if (typeof text !== "string" || text.trim().length < 1) {
        res.status(400).json({ error: "Please enter text to translate." });
        return;
      }
      if (text.length > 5000) {
        res.status(400).json({ error: "Text exceeds the 5,000-character limit." });
        return;
      }
      if (typeof targetLang !== "string" || !targetLang.trim()) {
        res.status(400).json({ error: "Please select a target language." });
        return;
      }

      const safeSource =
        typeof sourceLang === "string" && sourceLang.trim() && sourceLang !== "auto"
          ? sourceLang.trim()
          : "Auto-detect";
      const safeTarget = targetLang.trim().slice(0, 60);
      const safeTone =
        typeof tone === "string" && tone.trim() ? tone.trim().slice(0, 40) : "Natural";

      const ai = getGeminiClient();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("AI_TIMEOUT")), 16000)
      );
      const interaction = await Promise.race([
        ai.interactions.create({
          model: "gemini-3.5-flash-lite",
          system_instruction:
            "You are a professional multilingual translator. Translate accurately while preserving meaning, formatting, line breaks, and natural phrasing. For Urdu use proper Urdu script. For Arabic use natural Modern Standard Arabic. For Roman Urdu use natural Latin-script Urdu. Return valid JSON only matching the schema.",
          input: "Source language: " + safeSource + "\nTarget language: " + safeTarget + "\nTone: " + safeTone + "\n\nText to translate:\n" + text.trim(),
          generation_config: { thinking_level: "low" },
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                detectedLanguage: { type: "string" },
                translation: { type: "string" },
              },
              required: ["detectedLanguage", "translation"],
            },
          },
        }),
        timeoutPromise,
      ]);

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "No translation was returned. Please retry." });
        return;
      }
      const parsed = JSON.parse(raw);
      res.json({
        detectedLanguage: String(parsed.detectedLanguage || safeSource),
        translation: String(parsed.translation || ""),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to translate text right now.";
      if (message === "AI_TIMEOUT") {
        res.status(504).json({ error: "Translation timed out. Please click Translate Now to retry." });
        return;
      }
      const status = message.includes("429") || message.includes("RESOURCE_EXHAUSTED") ? 429 : 500;
      res.status(status).json({ error: message });
    }
  });

  // SSRF Guard Helpers for Website Audit
  const isBlockedIp = (ip: string): boolean => {
    const clean = ip.toLowerCase().trim();
    if (net.isIPv4(clean)) {
      const parts = clean.split(".").map(Number);
      if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
      const [a, b] = parts;
      if (a === 0 || a === 10 || a === 127) return true;
      if (a === 169 && b === 254) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
      if (a === 192 && b === 168) return true;
      if (a === 100 && b >= 64 && b <= 127) return true;
      if (a >= 224) return true;
      return false;
    }
    if (net.isIPv6(clean)) {
      if (clean === "::" || clean === "::1") return true;
      if (clean.startsWith("fc") || clean.startsWith("fd")) return true;
      if (
        clean.startsWith("fe8") ||
        clean.startsWith("fe9") ||
        clean.startsWith("fea") ||
        clean.startsWith("feb")
      ) {
        return true;
      }
      if (clean.startsWith("::ffff:")) return isBlockedIp(clean.slice(7));
      return false;
    }
    return true;
  };

  const validatePublicUrl = async (raw: string): Promise<URL> => {
    const trimmed = raw.trim();
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : "https://" + trimmed;
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Only http:// and https:// public website URLs can be audited.");
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.endsWith(".localhost") ||
      host === "metadata.google.internal"
    ) {
      throw new Error("Local or internal hostnames cannot be audited.");
    }
    if (net.isIP(host)) {
      if (isBlockedIp(host)) {
        throw new Error("Private or loopback IP addresses cannot be audited.");
      }
      return parsed;
    }
    const records = await dns.lookup(host, { all: true });
    if (!records.length || records.some((r) => isBlockedIp(r.address))) {
      throw new Error("This hostname does not resolve to a public internet address.");
    }
    return parsed;
  };

  const stripHtmlText = (html: string): string =>
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

  const extractAttr = (tag: string, name: string): string => {
    const regex = new RegExp(name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i");
    const match = tag.match(regex);
    return (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
  };

  // Live Website SEO, Performance, Security & Accessibility Audit Endpoint
  app.post("/api/audit", async (req, res) => {
    try {
      const rawUrl = req.body?.url;
      if (typeof rawUrl !== "string" || rawUrl.trim().length < 3 || rawUrl.length > 2048) {
        res.status(400).json({ error: "Please enter a valid website URL (e.g., https://example.com)." });
        return;
      }

      const rawReqHost = String(req.headers['x-forwarded-host'] || req.get('host') || '').toLowerCase();
      const ownHost = rawReqHost.split(',')[0].trim().split(':')[0];
      const ownAppBaseMatch = ownHost.match(/^ais-(?:dev|pre)-(.+)$/);
      const isSelfUrl = (u: URL): boolean => {
        const h = u.hostname.toLowerCase();
        if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || net.isIP(h)) return false;
        if (ownHost && h === ownHost) return true;
        if (ownAppBaseMatch) {
          const suffix = ownAppBaseMatch[1];
          if (h === `ais-dev-${suffix}` || h === `ais-pre-${suffix}`) return true;
        }
        return false;
      };

      const rawParsedInput = new URL(
        /^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : 'https://' + rawUrl.trim()
      );
      if (rawParsedInput.protocol !== 'http:' && rawParsedInput.protocol !== 'https:') {
        res.status(400).json({ error: 'Only http:// and https:// public website URLs can be audited.' });
        return;
      }

      const requestedUrl = rawParsedInput.toString();
      const startTime = Date.now();
      let currentUrl: URL = rawParsedInput;
      let redirects = 0;
      let response: Response | null = null;
      let usedSelfAudit = false;

      if (isSelfUrl(rawParsedInput)) {
        const safePath = `${rawParsedInput.pathname || '/'}${rawParsedInput.search || ''}`;
        const localUrl = `http://127.0.0.1:${PORT}${safePath.startsWith('/') ? safePath : '/' + safePath}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        try {
          response = await fetch(localUrl, {
            method: 'GET',
            signal: controller.signal,
            headers: { Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8' },
          });
          usedSelfAudit = true;
        } finally {
          clearTimeout(timeout);
        }
      } else {
        currentUrl = await validatePublicUrl(rawUrl);
        for (let hop = 0; hop <= 3; hop++) {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 10000);
          try {
            const attempt = await fetch(currentUrl.toString(), {
              method: 'GET',
              redirect: 'manual',
              signal: controller.signal,
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (compatible; ToolmiraSiteAudit/2.0; +https://developers.google.com/search)',
                Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
              },
            });
            if ([301, 302, 303, 307, 308].includes(attempt.status)) {
              const loc = attempt.headers.get('location');
              if (!loc || hop === 3) {
                response = attempt;
                break;
              }
              const nextUrl = new URL(loc, currentUrl);
              if (nextUrl.pathname === '/__cookie_check.html' && isSelfUrl(currentUrl)) {
                const safePath = `${currentUrl.pathname || '/'}${currentUrl.search || ''}`;
                response = await fetch(`http://127.0.0.1:${PORT}${safePath}`, {
                  method: 'GET',
                  headers: { Accept: 'text/html,application/xhtml+xml' },
                });
                usedSelfAudit = true;
                break;
              }
              currentUrl = await validatePublicUrl(nextUrl.toString());
              redirects++;
              continue;
            }
            response = attempt;
            break;
          } finally {
            clearTimeout(timeout);
          }
        }
      }

      if (!response) {
        res.status(502).json({ error: 'Could not reach the target website.' });
        return;
      }

      const responseTimeMs = Math.max(1, Date.now() - startTime);
      const rawBuffer = await response.arrayBuffer();
      const maxBytes = 1_500_000;
      const truncated = rawBuffer.byteLength > maxBytes;
      const slice = truncated ? rawBuffer.slice(0, maxBytes) : rawBuffer;
      const html = new TextDecoder("utf-8", { fatal: false }).decode(slice);
      const htmlSizeKb = Number((rawBuffer.byteLength / 1024).toFixed(1));
      const finalUrl = currentUrl.toString();
      const isHttps = currentUrl.protocol === "https:";

      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? stripHtmlText(titleMatch[1]).slice(0, 200) : "";
      const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
      let description = "";
      let robots = "";
      let viewport = "";
      let hasOpenGraph = false;
      let hasTwitterCard = false;

      for (const tag of metaTags) {
        const name = extractAttr(tag, "name").toLowerCase();
        const prop = extractAttr(tag, "property").toLowerCase();
        const content = extractAttr(tag, "content");
        if (name === "description" && content && !description) description = content;
        if (name === "robots" && content && !robots) robots = content;
        if (name === "viewport" && content && !viewport) viewport = content;
        if (prop.startsWith("og:")) hasOpenGraph = true;
        if (name.startsWith("twitter:")) hasTwitterCard = true;
      }

      const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
      let canonical = "";
      for (const tag of linkTags) {
        if (extractAttr(tag, "rel").toLowerCase() === "canonical") {
          canonical = extractAttr(tag, "href");
          break;
        }
      }
      const stylesheetTags = linkTags.filter(
        (tag) => extractAttr(tag, "rel").toLowerCase() === "stylesheet"
      ).length;
      const scriptTags = (html.match(/<script\b[^>]*>/gi) ?? []).length;
      const hasSchemaJsonLd = /application\/ld\+json/i.test(html);
      const htmlTagMatch = html.match(/<html\b[^>]*>/i);
      const lang = htmlTagMatch ? extractAttr(htmlTagMatch[0], "lang") : "";

      const h1Count = (html.match(/<h1\b[^>]*>/gi) ?? []).length;
      const h2Count = (html.match(/<h2\b[^>]*>/gi) ?? []).length;
      const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
      const imagesMissingAlt = imgTags.filter(
        (tag) => !/\balt\s*=/i.test(tag) || extractAttr(tag, "alt") === ""
      ).length;

      const anchorTags = html.match(/<a\b[^>]*>/gi) ?? [];
      let internalLinks = 0;
      let externalLinks = 0;
      for (const tag of anchorTags) {
        const href = extractAttr(tag, "href");
        if (
          !href ||
          href.startsWith("#") ||
          href.startsWith("mailto:") ||
          href.startsWith("tel:") ||
          href.startsWith("javascript:")
        ) {
          continue;
        }
        try {
          const resolved = new URL(href, currentUrl);
          if (resolved.hostname === currentUrl.hostname) internalLinks++;
          else externalLinks++;
        } catch {
          // Ignore malformed href
        }
      }

      const textBody = stripHtmlText(html);
      const wordCount = textBody ? textBody.split(/\s+/).length : 0;

      const hsts = Boolean(response.headers.get("strict-transport-security"));
      const csp = Boolean(response.headers.get("content-security-policy"));
      const xContentTypeOptions =
        (response.headers.get("x-content-type-options") || "").toLowerCase() === "nosniff";
      const frameProtection =
        Boolean(response.headers.get("x-frame-options")) ||
        /frame-ancestors/i.test(response.headers.get("content-security-policy") || "");
      const referrerPolicy = Boolean(response.headers.get("referrer-policy"));

      type AuditCheckItem = {
        id: string;
        category: "SEO" | "Performance" | "Security" | "Accessibility";
        status: "pass" | "warn" | "fail";
        label: string;
        detail: string;
        fix?: string;
      };
      const safeTitle = title ? title.slice(0, 60) : "Your Brand — Main Keyword & Clear Value";
      const safeOrigin = finalUrl.replace(/\/+$/, "");
      const checks: AuditCheckItem[] = [
        {
          id: "title",
          category: "SEO",
          status: !title ? "fail" : title.length >= 25 && title.length <= 68 ? "pass" : "warn",
          label: "Page Title Tag",
          detail: !title
            ? "No <title> tag found. Add a descriptive 50-60 character title."
            : "Found \"" + title.slice(0, 75) + "\" (" + title.length + " chars; ideal is 30-65 chars).",
          fix: !title || title.length < 25 || title.length > 68
            ? `<title>${safeTitle.slice(0, 58)} | Official Site</title>`
            : undefined,
        },
        {
          id: "meta-desc",
          category: "SEO",
          status: !description
            ? "fail"
            : description.length >= 70 && description.length <= 165
              ? "pass"
              : "warn",
          label: "Meta Description",
          detail: !description
            ? "Missing meta description. Add a 120-160 character summary for Google snippets."
            : description.length + " characters found (ideal is 120-160 characters).",
          fix: !description || description.length < 70 || description.length > 165
            ? `<meta name="description" content="Write a clear 140-155 character summary explaining what visitors get on this page and include your main keyword naturally." />`
            : undefined,
        },
        {
          id: "h1",
          category: "SEO",
          status: h1Count === 1 ? "pass" : h1Count === 0 ? "fail" : "warn",
          label: "H1 Heading Structure",
          detail:
            h1Count === 1
              ? "Exactly 1 primary <h1> heading detected."
              : h1Count === 0
                ? usedSelfAudit
                  ? "No raw <h1> in initial HTML (client-rendered SPA renders <h1> after JavaScript mounts)."
                  : "No <h1> heading found on the page."
                : h1Count + " <h1> headings found. Aim for a single clear main heading.",
          fix:
            h1Count === 1
              ? undefined
              : `<h1>${safeTitle}</h1>\n<!-- Keep exactly 1 H1 per page and use H2/H3 for sub-sections -->`,
        },
        {
          id: "canonical",
          category: "SEO",
          status: canonical ? "pass" : "warn",
          label: "Canonical URL Tag",
          detail: canonical ? "Canonical set to " + canonical : "No canonical link tag found.",
          fix: canonical ? undefined : `<link rel="canonical" href="${safeOrigin}/" />`,
        },
        {
          id: "social",
          category: "SEO",
          status: hasOpenGraph && hasTwitterCard ? "pass" : "warn",
          label: "OpenGraph & Social Cards",
          detail:
            hasOpenGraph && hasTwitterCard
              ? "Both OpenGraph and Twitter Card metadata detected."
              : hasOpenGraph
                ? "OpenGraph present, Twitter Card tags missing."
                : "Add og:title, og:description, og:image, and Twitter card meta tags.",
          fix:
            hasOpenGraph && hasTwitterCard
              ? undefined
              : `<meta property="og:title" content="${safeTitle}" />\n<meta property="og:description" content="Short engaging summary for social previews." />\n<meta property="og:image" content="${safeOrigin}/og-image.jpg" />\n<meta name="twitter:card" content="summary_large_image" />`,
        },
        {
          id: "schema",
          category: "SEO",
          status: hasSchemaJsonLd ? "pass" : "warn",
          label: "Structured Data (JSON-LD)",
          detail: hasSchemaJsonLd
            ? "Schema.org JSON-LD markup detected."
            : "No JSON-LD structured data detected.",
          fix: hasSchemaJsonLd
            ? undefined
            : `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: safeTitle, url: safeOrigin }, null, 2)}\n</script>`,
        },
        {
          id: "robots-index",
          category: "SEO",
          status: /noindex/i.test(robots) ? "fail" : "pass",
          label: "Search Indexing Directive",
          detail: /noindex/i.test(robots)
            ? "Page contains noindex directive (" + robots + ")."
            : robots
              ? "Robots directive: " + robots
              : "No blocking noindex directive found.",
          fix: /noindex/i.test(robots)
            ? `<meta name="robots" content="index, follow" />`
            : undefined,
        },
        {
          id: "ttfb",
          category: "Performance",
          status: responseTimeMs <= 900 ? "pass" : responseTimeMs <= 2200 ? "warn" : "fail",
          label: "Server Response Speed",
          detail: "Fetched in " + responseTimeMs + " ms (target under 900 ms).",
          fix:
            responseTimeMs <= 900
              ? undefined
              : `Enable CDN caching (Cloudflare / Cache-Control: public, max-age=3600), Gzip/Brotli compression, and optimize database queries to cut TTFB under 900 ms.`,
        },
        {
          id: "html-size",
          category: "Performance",
          status: htmlSizeKb <= 150 ? "pass" : htmlSizeKb <= 400 ? "warn" : "fail",
          label: "HTML Document Size",
          detail: htmlSizeKb + " KB HTML payload" + (truncated ? " (capped at 1.5 MB)." : "."),
          fix:
            htmlSizeKb <= 150
              ? undefined
              : `Minify HTML, move large inline CSS/JS into cached external files, and convert oversized embedded images to WebP.`,
        },
        {
          id: "redirects",
          category: "Performance",
          status: redirects <= 1 ? "pass" : "warn",
          label: "Redirect Chain",
          detail: redirects + " HTTP redirect(s) followed.",
          fix:
            redirects <= 1
              ? undefined
              : `Update internal links and canonical URLs to point directly to ${finalUrl} to eliminate extra redirect hops.`,
        },
        {
          id: "http-status",
          category: "Performance",
          status: response.status >= 200 && response.status < 300 ? "pass" : "fail",
          label: "HTTP Status Code",
          detail: "Server returned HTTP " + response.status + ".",
          fix:
            response.status >= 200 && response.status < 300
              ? undefined
              : response.status === 403
                ? `HTTP 403 usually means a firewall/CDN (like Cloudflare) blocked automated bots. Whitelist search crawler bots and verify the page loads normally in a browser.`
                : `Check your server logs and routing rules so public pages return HTTP 200 OK instead of ${response.status}.`,
        },
        {
          id: "https",
          category: "Security",
          status: isHttps ? "pass" : "fail",
          label: "HTTPS Encryption",
          detail: isHttps ? "Site loads securely over HTTPS." : "Site is not using HTTPS.",
          fix: isHttps
            ? undefined
            : `Install a free SSL certificate (Let's Encrypt / Cloudflare) and add a 301 redirect from http:// to https://.`,
        },
        {
          id: "hsts",
          category: "Security",
          status: hsts ? "pass" : "warn",
          label: "HSTS Header",
          detail: hsts
            ? "Strict-Transport-Security header present."
            : "Consider enabling Strict-Transport-Security header.",
          fix: hsts
            ? undefined
            : `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`,
        },
        {
          id: "csp",
          category: "Security",
          status: csp ? "pass" : "warn",
          label: "Content-Security-Policy",
          detail: csp ? "CSP header is configured." : "No Content-Security-Policy header detected.",
          fix: csp
            ? undefined
            : `Content-Security-Policy: default-src 'self' https: data: 'unsafe-inline'; img-src * data: blob:;`,
        },
        {
          id: "nosniff",
          category: "Security",
          status: xContentTypeOptions ? "pass" : "warn",
          label: "X-Content-Type-Options",
          detail: xContentTypeOptions
            ? "nosniff protection enabled."
            : "Missing X-Content-Type-Options: nosniff header.",
          fix: xContentTypeOptions ? undefined : `X-Content-Type-Options: nosniff`,
        },
        {
          id: "referrer",
          category: "Security",
          status: referrerPolicy ? "pass" : "warn",
          label: "Referrer-Policy Header",
          detail: referrerPolicy
            ? "Referrer-Policy configured (" + response.headers.get("referrer-policy") + ")."
            : "Consider adding a Referrer-Policy header.",
          fix: referrerPolicy ? undefined : `Referrer-Policy: strict-origin-when-cross-origin`,
        },
        {
          id: "viewport",
          category: "Accessibility",
          status: viewport ? "pass" : "fail",
          label: "Mobile Viewport Meta",
          detail: viewport
            ? "Responsive viewport meta tag detected."
            : "Missing <meta name=\"viewport\"> for mobile devices.",
          fix: viewport
            ? undefined
            : `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`,
        },
        {
          id: "lang",
          category: "Accessibility",
          status: lang ? "pass" : "warn",
          label: "HTML Language Attribute",
          detail: lang
            ? "<html lang=\"" + lang + "\"> attribute detected."
            : "Add a lang attribute (e.g. lang=\"en\") on the <html> tag.",
          fix: lang ? undefined : `<html lang="en">`,
        },
        {
          id: "img-alt",
          category: "Accessibility",
          status: imagesMissingAlt === 0 ? "pass" : imagesMissingAlt <= 2 ? "warn" : "fail",
          label: "Image ALT Text Coverage",
          detail:
            imgTags.length === 0
              ? "No <img> tags found in raw HTML."
              : imagesMissingAlt === 0
                ? "All " + imgTags.length + " image(s) include ALT attributes."
                : imagesMissingAlt + " of " + imgTags.length + " image(s) are missing descriptive ALT text.",
          fix:
            imagesMissingAlt === 0
              ? undefined
              : `<img src="your-image.webp" alt="Clear factual description of the image" width="1200" height="630" loading="lazy" />`,
        },
      ];

      const scoreCategory = (cat: AuditCheckItem["category"]): number => {
        const items = checks.filter((c) => c.category === cat);
        if (!items.length) return 100;
        const total = items.reduce(
          (sum, c) => sum + (c.status === "pass" ? 100 : c.status === "warn" ? 60 : 15),
          0
        );
        return Math.round(total / items.length);
      };

      const scores = {
        seo: scoreCategory("SEO"),
        performance: scoreCategory("Performance"),
        security: scoreCategory("Security"),
        accessibility: scoreCategory("Accessibility"),
      };
      const overallScore = Math.round(
        scores.seo * 0.35 + scores.performance * 0.25 + scores.security * 0.2 + scores.accessibility * 0.2
      );

      res.json({
        requestedUrl,
        finalUrl,
        statusCode: response.status,
        redirects,
        responseTimeMs,
        htmlSizeKb,
        isHttps,
        overallScore,
        scores,
        metadata: {
          title,
          titleLength: title.length,
          description,
          descriptionLength: description.length,
          canonical,
          robots,
          viewport,
          lang,
          hasOpenGraph,
          hasTwitterCard,
          hasSchemaJsonLd,
        },
        content: {
          h1Count,
          h2Count,
          wordCount,
          totalImages: imgTags.length,
          imagesMissingAlt,
          internalLinks,
          externalLinks,
          scriptTags,
          stylesheetTags,
        },
        securityHeaders: {
          hsts,
          csp,
          xContentTypeOptions,
          frameProtection,
          referrerPolicy,
        },
        checks,
        auditedAt: new Date().toISOString(),
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unable to audit this website.";
      const isAbort = error instanceof Error && error.name === "AbortError";
      const isClientErr =
        msg.includes("http://") ||
        msg.includes("Local or internal") ||
        msg.includes("Private or loopback") ||
        msg.includes("public internet") ||
        msg.includes("Invalid URL");
      res.status(isClientErr ? 400 : isAbort ? 504 : 502).json({
        error: isAbort ? "The website took too long to respond (10s timeout)." : msg,
      });
    }
  });

  // AI Prioritized Fix Plan for Website Audit (with fast timeout + instant fallback)
  app.post("/api/audit/ai-tips", async (req, res) => {
    const { url, overallScore, scores, responseTimeMs, htmlSizeKb, issues } = req.body ?? {};
    if (typeof url !== "string" || !url.trim()) {
      res.status(400).json({ error: "Missing audit URL context." });
      return;
    }

    const issueList: string[] = Array.isArray(issues)
      ? issues.slice(0, 12).map((item) => String(item))
      : [];

    const buildInstantFallbackPlan = () => {
      const lines = [
        `Prioritized Fix Plan for ${url.slice(0, 200)} (Score: ${Number(overallScore) || 0}/100)`,
        "",
      ];
      if (issueList.length === 0) {
        lines.push(
          "1. Your core checks passed! Keep monitoring Core Web Vitals (LCP, INP, CLS) in Google Search Console.",
          "2. Convert new hero and blog images to WebP under 150 KB before uploading.",
          "3. Publish fresh topical guides and earn white-hat backlinks to raise domain authority."
        );
      } else {
        issueList.slice(0, 7).forEach((issue, idx) => {
          lines.push(`${idx + 1}. ${issue}`);
        });
        lines.push(
          "",
          `Next Step: Copy the ready-made HTML/header fixes shown inside each check below, redeploy, then re-run the audit to confirm your score rises (current response: ${Number(responseTimeMs) || 0} ms, HTML: ${Number(htmlSizeKb) || 0} KB).`
        );
      }
      return lines.join("\n");
    };

    try {
      const ai = getGeminiClient();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("AI timeout")), 10000)
      );
      const interaction = await Promise.race([
        ai.interactions.create({
          model: "gemini-3.5-flash-lite",
          system_instruction:
            "You are a senior technical SEO and web performance engineer. Produce a crisp, practical, prioritized action plan (5-7 numbered steps) tailored specifically to the reported audit issues. Include exact HTML or HTTP header snippets where helpful. No fluff.",
          input:
            "Website: " + url.slice(0, 300) +
            "\nOverall Score: " + (Number(overallScore) || 0) + "/100" +
            "\nCategory Scores: " + JSON.stringify(scores ?? {}) +
            "\nResponse Time: " + (Number(responseTimeMs) || 0) + " ms" +
            "\nHTML Size: " + (Number(htmlSizeKb) || 0) + " KB" +
            "\nIssues Found:\n" + (issueList.length ? issueList.join("\n") : "None reported"),
          generation_config: { thinking_level: "low" },
          store: false,
        }),
        timeoutPromise,
      ]);
      const tips = interaction.output_text?.trim();
      res.json({ tips: tips || buildInstantFallbackPlan(), source: tips ? "ai" : "instant" });
    } catch {
      res.json({ tips: buildInstantFallbackPlan(), source: "instant" });
    }
  });

  // AI Image Vision Analyzer & Smart Auto-Enhance Advisor Endpoint
  app.post("/api/ai/analyze-image", async (req, res) => {
    try {
      const { imageBase64, mimeType, language } = req.body ?? {};
      if (typeof imageBase64 !== "string" || !imageBase64.trim()) {
        res.status(400).json({ error: "Please upload an image before running AI analysis." });
        return;
      }
      const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      const safeMime =
        typeof mimeType === "string" && allowedMimes.includes(mimeType)
          ? mimeType
          : "image/jpeg";
      const safeLanguage =
        typeof language === "string" && language.trim() ? language.trim() : "English";

      const ai = getGeminiClient();
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("AI_TIMEOUT")), 15000)
      );
      const interaction = await Promise.race([
        ai.interactions.create({
          model: "gemini-3.5-flash-lite",
          input: [
            {
              type: "image",
              mime_type: safeMime,
              data: imageBase64,
            },
            {
              type: "text",
              text:
                "Inspect this photograph as a senior photo retoucher and technical SEO specialist.\n" +
                "1. Recommend subtle, natural image enhancement adjustments (exposure -25..25, contrast -20..35, saturation -20..30, sharpness 10..65, warmth -20..20).\n" +
                "2. Write an accurate, descriptive SEO alt text (max 125 chars), kebab-case SEO filename slug (no extension), short lighting assessment, social caption in " + safeLanguage + ", 8 relevant hashtags, and a visual description prompt.",
            },
          ],
          generation_config: { thinking_level: "low" },
          store: false,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                adjustments: {
                  type: "object",
                  properties: {
                    exposure: { type: "integer" },
                    contrast: { type: "integer" },
                    saturation: { type: "integer" },
                    sharpness: { type: "integer" },
                    warmth: { type: "integer" },
                  },
                  required: ["exposure", "contrast", "saturation", "sharpness", "warmth"],
                },
                assessment: { type: "string" },
                seoAltText: { type: "string" },
                seoFilename: { type: "string" },
                caption: { type: "string" },
                hashtags: {
                  type: "array",
                  items: { type: "string" },
                },
                visualPrompt: { type: "string" },
              },
              required: [
                "adjustments",
                "assessment",
                "seoAltText",
                "seoFilename",
                "caption",
                "hashtags",
                "visualPrompt",
              ],
            },
          },
        }),
        timeoutPromise,
      ]);

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "The AI vision model returned an empty response." });
        return;
      }
      res.json(JSON.parse(raw));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to analyze the image right now.";
      if (message === "AI_TIMEOUT") {
        res.status(504).json({ error: "AI image analysis timed out. Please retry in a moment." });
        return;
      }
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/@') ||
        req.path.startsWith('/src/') ||
        req.path.startsWith('/node_modules/') ||
        /\.[a-zA-Z0-9]+$/.test(req.path)
      ) {
        next();
        return;
      }
      try {
        const template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const injected = injectSeoIntoHtml(transformed, req.path, communityStore.blogs);
        res.status(200).setHeader('Cache-Control', 'no-cache').type('html').send(injected);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '365d',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(404).send('Build output not found. Run npm run build first.');
        return;
      }
      const rawHtml = fs.readFileSync(indexFile, 'utf-8');
      const injected = injectSeoIntoHtml(rawHtml, req.path, communityStore.blogs);
      res.setHeader('Cache-Control', 'no-cache');
      res.type('html').send(injected);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Toolmira server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
