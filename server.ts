import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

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

function getBaseUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`;
  return `${protocol}://${host}`.replace(/\/+$/, '');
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

interface StoredBlogPost {
  id: string;
  title: string;
  category: string;
  authorName: string;
  authorWebsite: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  publishedAt: string;
  readTime: string;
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

const SEED_BLOGS: StoredBlogPost[] = [
  {
    id: 'webp-core-web-vitals-guide',
    title: 'How Converting Product Photos to WebP Cut Our Page Load Time by 68%',
    category: 'Image Optimization',
    authorName: 'Hamza Tariq',
    authorWebsite: 'https://web.dev/articles/vitals',
    excerpt:
      'A step-by-step walkthrough of sharpening e-commerce photos, resizing hero banners to 1200px, and compressing to 82% WebP for faster Google rankings.',
    content: `Large, unoptimized product photos are one of the fastest ways to fail Google Core Web Vitals on mobile connections. When we audited our catalog, average hero images exceeded 1.8 MB in PNG format—pushing Largest Contentful Paint above 4.2 seconds.

Using a simple three-step workflow made an immediate difference:
1. Resize each image to match its actual container width (1200px for featured headers, 800px for category cards).
2. Apply a light unsharp-mask pass (25%–35%) after resizing so product edges and watch dials remain crisp.
3. Export as WebP at 82% quality with descriptive kebab-case filenames and factual alt text.

Within two weeks of re-indexing, mobile LCP dropped to 1.4 seconds and organic impressions in Google Images increased steadily. You can run this exact pipeline inside Kinoform Tools without installing desktop software.`,
    coverImage: '/src/assets/images/tool_sample_product_1798129503849.jpg',
    publishedAt: '2026-11-18',
    readTime: '3 min read',
  },
  {
    id: 'adsense-publisher-checklist',
    title: 'Complete AdSense & Ad Network Readiness Checklist for New Tool Websites',
    category: 'SEO & Monetization',
    authorName: 'Amina Farooq',
    authorWebsite: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content',
    excerpt:
      'Why utility websites need original tutorials, transparent Privacy Policy, Disclaimer, Terms, and clean internal architecture before applying for ad approval.',
    content: `Many new online tool websites get rejected during AdSense review with a "Low Value Content" notice—even when their calculator or image tool works well. The reason is almost always insufficient editorial context and missing publisher pages.

Before submitting your domain to Google AdSense, Adsterra, or Monetag, verify these essentials:
- Publish dedicated, clearly linked About Us, Privacy Policy (with cookie & third-party vendor disclosure), Disclaimer, Terms & Conditions, and Contact Us pages.
- Pair every interactive tool with human-readable tutorials, realistic benchmarks, and an FAQ section backed by valid Schema.org JSON-LD.
- Ensure robots.txt and sitemap.xml are reachable and every route sets a distinct title tag and meta description.
- Encourage genuine community engagement through moderated comments and guest tutorials with proper rel="ugc" attribution links.`,
    coverImage: '/src/assets/images/tool_seo_workspace_1798129506288.jpg',
    publishedAt: '2026-11-24',
    readTime: '4 min read',
  },
  {
    id: 'natural-portrait-retouch-workflow',
    title: 'Balanced Portrait Enhancement: Fixing Flat Window Light Without Over-Editing',
    category: 'Photo Editing',
    authorName: 'Daniela Ortiz',
    authorWebsite: 'https://schema.org/WebApplication',
    excerpt:
      'How subtle +6 exposure, +14 contrast, and +28 sharpness preserve authentic skin tones while making creator headshots pop on social profiles.',
    content: `Heavy automatic filters often crush skin texture and push saturation too far. For creator portraits and LinkedIn or YouTube avatars, subtle calibration consistently outperforms aggressive presets.

Start by nudging exposure slightly upward (+4 to +8) to brighten midtones, add gentle local contrast (+12 to +16) for depth, and keep warmth near +4 to avoid orange casts. Finally, drag the Before/After comparison slider back and forth to verify eyes and hair stay crisp without halos.`,
    coverImage: '/src/assets/images/tool_sample_portrait_1798129504871.jpg',
    publishedAt: '2026-12-01',
    readTime: '3 min read',
  },
];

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
        return parsed;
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
    'You are an editorial blog coach. Expand and polish the user notes into a clear, original, publication-ready community blog article (350-600 words) with concise paragraphs, helpful takeaways, and natural prose. Do not include HTML tags.',
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Dynamic robots.txt for search engine crawlers
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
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

  // Dynamic XML Sitemap listing all core pages, 16 dedicated tool pages, and 10 single-image pages
  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const toolSlugs = [
      'ai-photo-enhancer',
      'image-upscaler-2x',
      'webp-image-compressor',
      'social-image-resizer',
      'image-watermark-studio',
      'image-format-converter',
      'color-palette-extractor',
      'seo-blog-writer',
      'ai-meta-schema-generator',
      'google-serp-preview',
      'robots-sitemap-generator',
      'backlink-outreach-writer',
      'backlink-embed-generator',
      'youtube-seo-optimizer',
      'social-caption-generator',
      'keyword-density-analyzer',
    ];
    const imageSlugs = [
      'studio-headphones-watch-product',
      'creator-natural-window-portrait',
      'creator-cafe-flatlay-lens',
      'minimalist-creator-seo-workstation',
      'concrete-pavilion-geometric-shadows',
      'nocturnal-rain-tram-station',
      'historic-railway-concourse-monochrome',
      'anodized-audio-dial-desk-lamp',
      'nordic-basalt-sea-cliffs-twilight',
      'swiss-typographic-monograph-spreads',
      'modern-startup-office-workspace',
      'sunrise-alpine-mountain-lake-reflection',
      'twilight-metropolitan-city-skyline-harbor',
      'artisan-latte-pour-cafe-counter',
    ];
    const routes = [
      { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'daily' },
      { loc: `${baseUrl}/gallery`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/stock`, priority: '0.9', changefreq: 'weekly' },
      { loc: `${baseUrl}/blog`, priority: '0.9', changefreq: 'daily' },
      { loc: `${baseUrl}/maps`, priority: '0.85', changefreq: 'weekly' },
      { loc: `${baseUrl}/workspace`, priority: '0.8', changefreq: 'weekly' },
      ...toolSlugs.map((slug) => ({
        loc: `${baseUrl}/tools/${slug}`,
        priority: '0.9',
        changefreq: 'weekly',
      })),
      ...imageSlugs.map((slug) => ({
        loc: `${baseUrl}/image/${slug}`,
        priority: '0.8',
        changefreq: 'monthly',
      })),
      { loc: `${baseUrl}/about`, priority: '0.7', changefreq: 'monthly' },
      { loc: `${baseUrl}/privacy-policy`, priority: '0.6', changefreq: 'monthly' },
      { loc: `${baseUrl}/disclaimer`, priority: '0.6', changefreq: 'monthly' },
      { loc: `${baseUrl}/terms-and-conditions`, priority: '0.6', changefreq: 'monthly' },
      { loc: `${baseUrl}/contact`, priority: '0.7', changefreq: 'monthly' },
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${route.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Community Blogs API (Read & Publish Guest Blogs with optional Backlink)
  app.get('/api/community/blogs', (_req, res) => {
    res.json({ blogs: communityStore.blogs });
  });

  app.post('/api/community/blogs', (req, res) => {
    const { title, category, authorName, authorWebsite, content, coverImage } = req.body ?? {};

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

    const safeCover =
      typeof coverImage === 'string' &&
      (coverImage.startsWith('data:image/') || coverImage.startsWith('/src/assets/'))
        ? coverImage.slice(0, 3_500_000)
        : undefined;

    const cleanContent = content.trim();
    const words = cleanContent.split(/\s+/).length;
    const slugBase = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);

    const newPost: StoredBlogPost = {
      id: `${slugBase || 'community-post'}-${Date.now()}`,
      title: title.trim().slice(0, 140),
      category:
        typeof category === 'string' && category.trim()
          ? category.trim().slice(0, 40)
          : 'Creator Tips',
      authorName: authorName.trim().slice(0, 60),
      authorWebsite: safeWebsite,
      excerpt: cleanContent.replace(/\s+/g, ' ').slice(0, 175) + (cleanContent.length > 175 ? '...' : ''),
      content: cleanContent,
      coverImage: safeCover,
      publishedAt: new Date().toISOString().split('T')[0],
      readTime: `${Math.max(1, Math.ceil(words / 200))} min read`,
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
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: composedPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = response.text?.trim();
      if (!text) {
        res.status(502).json({ error: 'No output was returned by the AI model. Please retry.' });
        return;
      }

      res.json({ output: text });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unexpected server error while generating content.';
      const status =
        message.includes('API_KEY') || message.includes('GEMINI_API_KEY')
          ? 500
          : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 500;
      res.status(status).json({ error: message });
    }
  });

  // AI Image Vision Analyzer & Smart Auto-Enhance Advisor Endpoint
  app.post('/api/ai/analyze-image', async (req, res) => {
    try {
      const { imageBase64, mimeType, language } = req.body ?? {};

      if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
        res.status(400).json({ error: 'Please upload an image before running AI analysis.' });
        return;
      }

      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      const safeMime =
        typeof mimeType === 'string' && allowedMimes.includes(mimeType)
          ? mimeType
          : 'image/jpeg';

      const safeLanguage =
        typeof language === 'string' && language.trim() ? language.trim() : 'English';

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: imageBase64,
              },
            },
            {
              text: `Inspect this photograph as a senior photo retoucher and technical SEO specialist.
1. Recommend subtle, natural image enhancement adjustments (keep them balanced, never over-cooked):
   - exposure: integer from -25 to 25 (0 is unchanged)
   - contrast: integer from -20 to 35
   - saturation: integer from -20 to 30
   - sharpness: integer from 10 to 65
   - warmth: integer from -20 to 20
2. Write an accurate, descriptive SEO alt text (max 125 chars), a clean kebab-case SEO filename slug (no extension), a short lighting/quality assessment, a ready-to-post social caption in ${safeLanguage}, 8 relevant hashtags, and a detailed visual description prompt.`,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              adjustments: {
                type: Type.OBJECT,
                properties: {
                  exposure: { type: Type.INTEGER },
                  contrast: { type: Type.INTEGER },
                  saturation: { type: Type.INTEGER },
                  sharpness: { type: Type.INTEGER },
                  warmth: { type: Type.INTEGER },
                },
                required: ['exposure', 'contrast', 'saturation', 'sharpness', 'warmth'],
              },
              assessment: { type: Type.STRING },
              seoAltText: { type: Type.STRING },
              seoFilename: { type: Type.STRING },
              caption: { type: Type.STRING },
              hashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              visualPrompt: { type: Type.STRING },
            },
            required: [
              'adjustments',
              'assessment',
              'seoAltText',
              'seoFilename',
              'caption',
              'hashtags',
              'visualPrompt',
            ],
          },
        },
      });

      const raw = response.text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'The AI vision model returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to analyze the image right now.';
      res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kinoform Tools server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
