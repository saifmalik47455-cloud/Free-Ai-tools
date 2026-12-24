import type {
  EditorialGuide,
  FaqItem,
  GalleryImageItem,
  StockVideoItem,
  ToolCategory,
  ToolDefinition,
} from '../types/tools';

export const TOOL_CATEGORIES: ToolCategory[] = [
  'All',
  'Image Studio',
  'AI Writing',
  'SEO & Growth',
  'Utilities',
];

export const SAMPLE_PHOTOS = [
  {
    id: 'product',
    label: 'Product Photo',
    url: '/src/assets/images/tool_sample_product_1798129503849.webp',
  },
  {
    id: 'portrait',
    label: 'Creator Portrait',
    url: '/src/assets/images/tool_sample_portrait_1798129504871.webp',
  },
  {
    id: 'lifestyle',
    label: 'Cafe Flat-Lay',
    url: '/src/assets/images/tool_sample_lifestyle_1798129505390.webp',
  },
  {
    id: 'cinema',
    label: 'Low-Light Night',
    url: '/src/assets/images/category_cinematography_1796459126799.webp',
  },
];

export const TOOLS_CATALOG: ToolDefinition[] = [
  {
    id: 'image-enhancer',
    slug: 'ai-photo-enhancer',
    index: '01',
    name: 'AI Photo Enhancer & HDR Clarity',
    category: 'Image Studio',
    workspace: 'image-studio',
    imageMode: 'enhance',
    shortDescription:
      'Fix dark, hazy, or soft photos with true pixel auto-levels, shadow lift, 5×5 local clarity, sharpening, and live Before/After split view.',
    longDescription:
      'Kinoform AI Photo Enhancer applies multi-stage pixel processing directly in your browser: histogram auto-levels expansion, shadow recovery, wide-radius local clarity, fine-edge unsharp-mask sharpening, and optional Gemini Vision auto-retouch with SEO alt text.',
    howToSteps: [
      'Upload any JPG, PNG, or WebP photograph (or pick a sample photo below).',
      'Click a one-tap enhancement preset like HDR Clarity Pro or Night Shadow Rescue, or drag the pixel sliders.',
      'Slide the Before / After divider across the image to verify crisp improvements, then download in WebP, JPG, or PNG.',
    ],
    seoTitle: 'Free AI Photo Enhancer & HDR Clarity Online — Kinoform Tools',
    seoDescription:
      'Enhance blurry, flat, or dark photos with instant pixel clarity, shadow recovery, sharpening, and live Before/After comparison free online.',
    processingLabel: 'Pixel Engine + AI Vision',
    coverImage: '/src/assets/images/tool_fresh_enhancer_1798132851322.webp',
    coverAlt: 'Silver mirrorless camera beside calibrated monitor showing before and after mountain photo HDR enhancement',
    relatedSlugs: [
      'image-upscaler-2x',
      'webp-image-compressor',
      'image-watermark-studio',
      'social-image-resizer',
    ],
  },
  {
    id: 'image-upscaler',
    slug: 'image-upscaler-2x',
    index: '02',
    name: '2x HD Image Upscaler',
    category: 'Image Studio',
    workspace: 'image-studio',
    imageMode: 'upscale',
    shortDescription:
      'Double photo dimensions with high-quality resampling and multi-pass edge sharpening for crisp prints, blogs, and thumbnails.',
    longDescription:
      'Enlarge low-resolution product shots, portraits, and screenshots to 2× HD resolution right in your browser. Automatic post-upscale micro-contrast and edge sharpening restore crispness without muddy interpolation artifacts.',
    howToSteps: [
      'Upload the smaller image you want to enlarge.',
      'Review the doubled output dimensions and adjust Clarity or Sharpness to taste.',
      'Compare original vs. 2× HD output with the split slider and download.',
    ],
    seoTitle: 'Free 2x HD Image Upscaler Online — Kinoform Tools',
    seoDescription:
      'Upscale images 2x to high resolution with multi-pass sharpening and clarity boost directly in your browser without signup.',
    processingLabel: '2x Resampling Engine',
    coverImage: '/src/assets/images/tool_fresh_upscaler_1798132851092.webp',
    coverAlt: 'Optical magnifying loupe revealing fine high-resolution leaf texture detail on crisp print',
    relatedSlugs: [
      'ai-photo-enhancer',
      'webp-image-compressor',
      'social-image-resizer',
      'image-format-converter',
    ],
  },
  {
    id: 'image-compressor',
    slug: 'webp-image-compressor',
    index: '03',
    name: 'WebP / JPG / PNG Compressor',
    category: 'Image Studio',
    workspace: 'image-studio',
    imageMode: 'compress',
    shortDescription:
      'Shrink heavy images by up to 80% into WebP for faster Google Core Web Vitals with live KB savings and visual quality comparison.',
    longDescription:
      'Large images are the primary cause of slow Largest Contentful Paint (LCP). Compress PNG and JPEG photos into lightweight WebP with real-time byte-size reduction readouts while inspecting visual fidelity side-by-side.',
    howToSteps: [
      'Drop any heavy image into the compressor.',
      'Select WebP (recommended for SEO speed) and adjust the Quality slider between 72% and 86%.',
      'Verify the live Size Change percentage and download your web-ready asset.',
    ],
    seoTitle: 'Free WebP & JPEG Image Compressor for SEO Speed — Kinoform Tools',
    seoDescription:
      'Compress PNG, JPG, and WebP photos locally in your browser to slash file size and pass Google Core Web Vitals LCP checks.',
    processingLabel: 'Local Compression Engine',
    coverImage: '/src/assets/images/tool_fresh_compressor_1798132850667.webp',
    coverAlt: 'Layered translucent frosted glass image frames floating above an aluminum laptop symbolizing lightweight WebP compression',
    relatedSlugs: [
      'image-format-converter',
      'social-image-resizer',
      'ai-photo-enhancer',
      'google-serp-preview',
    ],
  },
  {
    id: 'social-resizer',
    slug: 'social-image-resizer',
    index: '04',
    name: 'Social Media & OpenGraph Resizer',
    category: 'Image Studio',
    workspace: 'image-studio',
    imageMode: 'resize',
    shortDescription:
      'Smart center-crop and resize photos to exact OpenGraph 1200×630, YouTube 1280×720, Instagram Square, Portrait, and X Header sizes.',
    longDescription:
      'Prevent awkward social media cropping and blurry link previews. Automatically frame your photograph to exact platform pixel specs while preserving crisp sharpness and optimal WebP/JPEG compression.',
    howToSteps: [
      'Upload your source photo.',
      'Choose a target preset such as OpenGraph 1200×630, YouTube 1280×720, or Instagram 1080×1080.',
      'Fine-tune lighting or sharpness if needed and export immediately.',
    ],
    seoTitle: 'Free Social Media & OpenGraph 1200x630 Image Resizer — Kinoform Tools',
    seoDescription:
      'Crop and resize photos to OpenGraph 1200x630, YouTube 1280x720, Instagram 1080x1080, and X Header dimensions instantly online.',
    processingLabel: 'Exact Pixel Presets',
    coverImage: '/src/assets/images/tool_fresh_resizer_1798132850121.webp',
    coverAlt: 'Widescreen 16:9, square 1:1, and vertical 4:5 photo crop ratio cards with brass ruler on cool stone desk',
    relatedSlugs: [
      'webp-image-compressor',
      'image-watermark-studio',
      'youtube-seo-optimizer',
      'google-serp-preview',
    ],
  },
  {
    id: 'watermark-studio',
    slug: 'image-watermark-studio',
    index: '05',
    name: 'Image Watermark & Brand Stamp Studio',
    category: 'Image Studio',
    workspace: 'watermark',
    shortDescription:
      'Protect original photos and blog graphics by adding clean corner, center, or diagonal tiled text watermarks with custom opacity and color.',
    longDescription:
      'Add crisp brand attribution to photography portfolios, e-commerce catalogs, and tutorial screenshots directly in the browser. Control placement, size, color, and opacity with instant full-resolution export.',
    howToSteps: [
      'Upload your photo or select a sample image.',
      'Type your brand name, domain, or copyright text and pick Bottom-Right, Center, or Diagonal Tile.',
      'Adjust opacity and text scale, then download your protected image.',
    ],
    seoTitle: 'Free Online Image Watermark Maker & Brand Stamp — Kinoform Tools',
    seoDescription:
      'Add custom corner, centered, or diagonal tiled text watermarks to your photos online for free with full-resolution WebP/PNG/JPG download.',
    processingLabel: 'Canvas Watermark Studio',
    coverImage: '/src/assets/images/category_industrial_1796459127803.webp',
    coverAlt: 'Studio hardware photograph protected with subtle brand watermark styling',
    relatedSlugs: [
      'ai-photo-enhancer',
      'webp-image-compressor',
      'social-image-resizer',
      'backlink-embed-generator',
    ],
  },
  {
    id: 'format-converter',
    slug: 'image-format-converter',
    index: '06',
    name: 'PNG ↔ JPG ↔ WebP Format Converter',
    category: 'Image Studio',
    workspace: 'image-studio',
    imageMode: 'convert',
    shortDescription:
      'Convert images seamlessly between WebP, JPEG, and lossless PNG while stripping bulky EXIF camera metadata for clean web publishing.',
    longDescription:
      'Switch between modern WebP, universal JPEG, and lossless PNG in one click. Re-encoding via browser Canvas automatically strips heavy camera EXIF metadata and lets you pick a clean backdrop color for transparent PNG-to-JPG exports.',
    howToSteps: [
      'Upload any PNG, JPG, WebP, or GIF image.',
      'Select your desired Output Format (WebP, JPEG, or PNG) and quality level.',
      'Click Download Output to save the clean, metadata-free converted file.',
    ],
    seoTitle: 'Free PNG to WebP & JPG Online Image Converter — Kinoform Tools',
    seoDescription:
      'Convert PNG, JPG, and WebP images instantaneously in your browser with automatic EXIF metadata stripping and zero file uploads.',
    processingLabel: 'EXIF-Clean Converter',
    coverImage: '/src/assets/images/category_documentary_1796459127238.webp',
    coverAlt: 'Monochrome architectural photograph converted cleanly between web formats',
    relatedSlugs: [
      'webp-image-compressor',
      'image-upscaler-2x',
      'ai-photo-enhancer',
      'color-palette-extractor',
    ],
  },
  {
    id: 'color-palette',
    slug: 'color-palette-extractor',
    index: '07',
    name: 'Photo Color Palette & HEX Extractor',
    category: 'Image Studio',
    workspace: 'image-studio',
    imageMode: 'palette',
    shortDescription:
      'Extract 6 balanced dominant colors from any photo with click-to-copy HEX codes, RGB values, and ready-to-use CSS variables.',
    longDescription:
      'Build cohesive brand palettes and matching website themes straight from photography. Our quantized color sampler isolates 6 visually distinct dominant swatches so designers can copy HEX values or CSS tokens in one click.',
    howToSteps: [
      'Upload a reference photo, moodboard image, or brand visual.',
      'Inspect the 6 automatically extracted dominant swatches below the preview.',
      'Click any swatch to copy its exact HEX code to your clipboard.',
    ],
    seoTitle: 'Free Image Color Palette & HEX Code Extractor — Kinoform Tools',
    seoDescription:
      'Extract dominant HEX and RGB color palettes from any uploaded photograph for web design, Tailwind themes, and branding.',
    processingLabel: 'Quantized Color Sampler',
    coverImage: '/src/assets/images/tool_fresh_palette_1798132852149.webp',
    coverAlt: 'Fanned matte color swatch decks in teal, sapphire, violet, amber, and forest sage on pale travertine stone',
    relatedSlugs: [
      'ai-photo-enhancer',
      'social-image-resizer',
      'image-watermark-studio',
      'google-serp-preview',
    ],
  },
  {
    id: 'seo-article',
    slug: 'seo-blog-writer',
    index: '08',
    name: 'SEO Blog Post & FAQ Writer',
    category: 'AI Writing',
    workspace: 'ai-writer',
    shortDescription:
      'Draft people-first, search-structured articles with H1/H2/H3 hierarchy, meta descriptions, and Google FAQ sections in English or Urdu.',
    longDescription:
      'Generate well-organized article drafts engineered around reader intent, semantic subheadings, scannable checklists, and FAQ answers. Choose English, Urdu, Roman Urdu, Arabic, Spanish, or French and export straight to Markdown.',
    howToSteps: [
      'Enter your target keyword, article angle, and audience.',
      'Pick your output language (English, Urdu, Roman Urdu, etc.), tone, and depth.',
      'Click Generate Now, review the draft, copy or export .md, or publish it in our Community Blog.',
    ],
    seoTitle: 'Free AI SEO Blog Post & FAQ Writer (English & Urdu) — Kinoform Tools',
    seoDescription:
      'Write search-structured SEO blog posts with H2/H3 headings, meta descriptions, and FAQ sections in English, Urdu, and more.',
    processingLabel: 'AI Editorial Engine',
    coverImage: '/src/assets/images/tools_seo_publishing_1798129337843.webp',
    coverAlt: 'Modern desktop computer displaying clean editorial blog layout grids',
    relatedSlugs: [
      'ai-meta-schema-generator',
      'keyword-density-analyzer',
      'google-serp-preview',
      'backlink-outreach-writer',
    ],
    samplePrompt:
      'Write a comprehensive guide on "How to Optimize Website Images for Google Core Web Vitals in 2026" targeting webmasters and bloggers.',
    inputPlaceholder:
      'Enter your target keyword, article topic, and intended reader audience...',
    outputHint: 'Includes H1, Meta Description, structured H2/H3 sections, and 3 FAQs.',
  },
  {
    id: 'meta-seo',
    slug: 'ai-meta-schema-generator',
    index: '09',
    name: 'AI Meta Tags & JSON-LD Schema Architect',
    category: 'SEO & Growth',
    workspace: 'ai-writer',
    shortDescription:
      'Generate search-optimized Title Tags, Meta Descriptions, OpenGraph tags, Twitter Cards, and valid Schema.org JSON-LD markup.',
    longDescription:
      'Eliminate missing metadata and weak search snippets. Describe any landing page, product, or blog post to receive properly sized titles (50–60 chars), meta descriptions (140–158 chars), OpenGraph tags, and JSON-LD structured data.',
    howToSteps: [
      'Describe your page URL, core subject, and primary keywords.',
      'Select your preferred tone and language.',
      'Generate and copy your ready-to-paste HTML metadata and Schema markup.',
    ],
    seoTitle: 'AI Meta Tags, OpenGraph & Schema.org JSON-LD Generator — Kinoform Tools',
    seoDescription:
      'Generate Google-optimized title tags, meta descriptions, OpenGraph cards, and JSON-LD Schema markup tailored to your webpage.',
    processingLabel: 'Technical SEO AI',
    coverImage: '/src/assets/images/tools_computer_workspace_1798129338100.webp',
    coverAlt: 'Laptop and desktop monitor workspace for metadata and schema architecture',
    relatedSlugs: [
      'google-serp-preview',
      'robots-sitemap-generator',
      'seo-blog-writer',
      'keyword-density-analyzer',
    ],
    samplePrompt:
      'Page URL: https://example.com/ai-image-enhancer | Page Purpose: Free online photo enhancer and WebP converter for e-commerce sellers and bloggers.',
    inputPlaceholder:
      'Describe your webpage topic, target keywords, and primary audience...',
    outputHint: 'Returns Title, Meta Description, OpenGraph tags, Twitter tags, and JSON-LD.',
  },
  {
    id: 'serp-builder',
    slug: 'google-serp-preview',
    index: '10',
    name: 'Live Google SERP & OpenGraph Tag Builder',
    category: 'SEO & Growth',
    workspace: 'seo-utility',
    seoMode: 'serp-builder',
    shortDescription:
      'Preview real-time Google search snippet truncation, validate character budgets, and copy clean HTML meta + OG + Twitter + JSON-LD tags.',
    longDescription:
      'Test exactly how your webpage title and description appear in Google Search before publishing. Live character counters warn against truncation while automatically compiling clean canonical, OpenGraph, Twitter Card, and Schema markup.',
    howToSteps: [
      'Type your SEO title, meta description, canonical URL, and OpenGraph image URL.',
      'Check the real-time Google Search snippet preview and length indicators.',
      'Click Copy Code to paste the complete HTML head tags into your site.',
    ],
    seoTitle: 'Free Live Google SERP Preview & OpenGraph HTML Builder — Kinoform Tools',
    seoDescription:
      'Preview Google search snippets in real time, verify title and description lengths, and export valid OpenGraph and JSON-LD HTML tags.',
    processingLabel: 'Instant HTML Generator',
    coverImage: '/src/assets/images/tool_seo_workspace_1798129506288.webp',
    coverAlt: 'Minimalist creator desk monitor showing web grid and OpenGraph snippet previews',
    relatedSlugs: [
      'ai-meta-schema-generator',
      'robots-sitemap-generator',
      'keyword-density-analyzer',
      'social-image-resizer',
    ],
  },
  {
    id: 'robots-sitemap',
    slug: 'robots-sitemap-generator',
    index: '11',
    name: 'Robots.txt & XML Sitemap Generator',
    category: 'SEO & Growth',
    workspace: 'seo-utility',
    seoMode: 'robots-sitemap',
    shortDescription:
      'Generate crawler-friendly robots.txt directives and clean XML sitemaps for Google Search Console submission in seconds.',
    longDescription:
      'Ensure Googlebot crawls your important tool pages, blog articles, and legal policies while skipping private admin or API paths. Enter your domain and routes to build downloadable robots.txt and sitemap.xml files.',
    howToSteps: [
      'Enter your website domain (e.g., https://yourdomain.com).',
      'List your key URL paths (one per line) and any disallowed private directories.',
      'Copy or download both robots.txt and sitemap.xml for your site root.',
    ],
    seoTitle: 'Free Robots.txt & XML Sitemap Generator for SEO — Kinoform Tools',
    seoDescription:
      'Generate valid robots.txt and XML sitemap files instantly for Google Search Console indexing and better technical SEO crawlability.',
    processingLabel: 'Technical Crawl Utility',
    coverImage: '/src/assets/images/category_architecture_1796459127222.webp',
    coverAlt: 'Structured architectural grid representing clean site crawl architecture',
    relatedSlugs: [
      'google-serp-preview',
      'ai-meta-schema-generator',
      'backlink-embed-generator',
      'seo-blog-writer',
    ],
  },
  {
    id: 'backlink-outreach',
    slug: 'backlink-outreach-writer',
    index: '12',
    name: 'White-Hat Backlink Outreach Writer',
    category: 'SEO & Growth',
    workspace: 'ai-writer',
    shortDescription:
      'Draft personalized resource-page and digital PR outreach pitches plus linkable asset ideas that comply with Google spam policies.',
    longDescription:
      'Earn authoritative editorial backlinks by pitching genuine utility rather than generic spam. Generate customized resource-page inclusion emails, broken-link outreach scripts, and natural anchor text recommendations.',
    howToSteps: [
      'Describe your website tool or guide and the target publisher blog.',
      'Select Professional or Conversational tone and click Generate Now.',
      'Personalize the recipient details and send clean value-first outreach.',
    ],
    seoTitle: 'White-Hat Backlink Outreach & PR Email Generator — Kinoform Tools',
    seoDescription:
      'Write personalized white-hat backlink outreach emails, resource page pitches, and linkable content angles for higher domain authority.',
    processingLabel: 'Digital PR AI',
    coverImage: '/src/assets/images/category_editorial_1796459128631.webp',
    coverAlt: 'Open editorial publications representing authoritative backlink outreach',
    relatedSlugs: [
      'backlink-embed-generator',
      'seo-blog-writer',
      'google-serp-preview',
      'ai-meta-schema-generator',
    ],
    samplePrompt:
      'Website: Free Online Image Optimizer & SEO Tools Hub | Target Site: Web design & WordPress tutorials blog with a "Free Webmaster Resources" page.',
    inputPlaceholder:
      'Describe your website/resource and the type of blog or directory you are pitching...',
    outputHint: 'Produces 2 outreach emails, 5 linkable asset angles, and anchor text advice.',
  },
  {
    id: 'backlink-embed',
    slug: 'backlink-embed-generator',
    index: '13',
    name: 'Backlink Attribution & Embed Widget',
    category: 'SEO & Growth',
    workspace: 'seo-utility',
    seoMode: 'backlink-embed',
    shortDescription:
      'Create clean HTML attribution credits and Markdown citation snippets so bloggers and creators can link back to your site cleanly.',
    longDescription:
      'Make it effortless for tutorial writers, newsletter curators, and GitHub repositories to cite your free tools or visual assets with semantic HTML and Markdown attribution code.',
    howToSteps: [
      'Enter your brand name, destination URL, and natural anchor text.',
      'Preview the clean HTML and Markdown credit blocks.',
      'Copy and place the snippet on your resource or press page.',
    ],
    seoTitle: 'Backlink Attribution & Embed Code Generator — Kinoform Tools',
    seoDescription:
      'Generate clean semantic HTML and Markdown resource attribution snippets to grow natural editorial backlinks.',
    processingLabel: 'Instant Embed Builder',
    coverImage: '/src/assets/images/tools_step_editing_1798129408442.webp',
    coverAlt: 'Creator computer workstation preparing clean resource attribution embeds',
    relatedSlugs: [
      'backlink-outreach-writer',
      'google-serp-preview',
      'robots-sitemap-generator',
      'image-watermark-studio',
    ],
  },
  {
    id: 'youtube-optimizer',
    slug: 'youtube-seo-optimizer',
    index: '14',
    name: 'YouTube Title, Hook & SEO Pack',
    category: 'AI Writing',
    workspace: 'ai-writer',
    shortDescription:
      'Create high-CTR titles, keyword-rich video descriptions, chapter templates, tags, and 15-second retention hooks.',
    longDescription:
      'Optimize YouTube uploads for both Browse CTR and YouTube Search. Receive 5 crisp title options under 65 characters, a structured description with timestamps, 15 discovery tags, and 3 strong opening hooks.',
    howToSteps: [
      'Enter your video topic, core takeaway, and target viewer.',
      'Pick your language (English, Urdu, Roman Urdu, etc.) and tone.',
      'Copy your favorite title, hook, and SEO description into YouTube Studio.',
    ],
    seoTitle: 'Free AI YouTube Title, Hook & SEO Description Generator — Kinoform Tools',
    seoDescription:
      'Generate clickable YouTube titles, SEO video descriptions, chapter templates, tags, and opening retention hooks free online.',
    processingLabel: 'Creator Growth AI',
    coverImage: '/src/assets/images/category_cinematography_1796459126799.webp',
    coverAlt: 'Cinematic night scene suited for high-CTR YouTube thumbnail optimization',
    relatedSlugs: [
      'social-image-resizer',
      'social-caption-generator',
      'seo-blog-writer',
      'ai-photo-enhancer',
    ],
    samplePrompt:
      'Video Topic: 5 Free Browser Tools Every Blogger Should Use to Speed Up Their Website and Improve AdSense Approval',
    inputPlaceholder: 'Enter your YouTube video topic, key points, or target audience...',
    outputHint: 'Delivers 5 titles, SEO description with chapters, 15 tags, and 3 opening hooks.',
  },
  {
    id: 'social-captions',
    slug: 'social-caption-generator',
    index: '15',
    name: 'Social Caption & Hashtag Studio',
    category: 'AI Writing',
    workspace: 'ai-writer',
    shortDescription:
      'Generate four engagement-ready caption styles and balanced hashtag groups for Instagram, LinkedIn, TikTok, and X.',
    longDescription:
      'Turn any product launch, photography post, or blog announcement into 4 tailored social copy angles—Short Punchy, Storytelling, Educational, and Question-Led—paired with 12 niche and broad hashtags.',
    howToSteps: [
      'Describe your image, product feature, or announcement.',
      'Choose language and voice tone.',
      'Copy the best caption variation and hashtag cluster directly into your post.',
    ],
    seoTitle: 'Free AI Social Media Caption & Hashtag Generator — Kinoform Tools',
    seoDescription:
      'Create engaging captions and balanced hashtag groups for Instagram, TikTok, LinkedIn, and X in English, Urdu, and more.',
    processingLabel: 'Social Copy AI',
    coverImage: '/src/assets/images/tool_sample_lifestyle_1798129505390.webp',
    coverAlt: 'Overhead creator flat-lay desk ready for social media captions and hashtags',
    relatedSlugs: [
      'social-image-resizer',
      'youtube-seo-optimizer',
      'ai-photo-enhancer',
      'seo-blog-writer',
    ],
    samplePrompt:
      'Launching a free online photo enhancer that sharpens blurry product photos in seconds with zero signup.',
    inputPlaceholder: 'Describe your photo, product launch, or post message...',
    outputHint: 'Returns 4 distinct caption formats and 12 curated hashtags.',
  },
  {
    id: 'keyword-analyzer',
    slug: 'keyword-density-analyzer',
    index: '16',
    name: 'SEO Readability & Keyword Density Analyzer',
    category: 'Utilities',
    workspace: 'seo-utility',
    seoMode: 'keyword-analyzer',
    shortDescription:
      'Audit word count, reading time, sentence length, and top semantic keyword density in real time before publishing.',
    longDescription:
      'Avoid accidental keyword stuffing and dense walls of text. Paste any blog draft or landing page copy to instantly inspect total words, estimated reading time, average sentence length, and top keyword distribution.',
    howToSteps: [
      'Paste your article or page copy into the text area.',
      'Review live word count, reading time, and sentence clarity metrics.',
      'Check the Top Semantic Keywords table to keep density balanced (1%–2.5%).',
    ],
    seoTitle: 'Free SEO Readability & Keyword Density Checker — Kinoform Tools',
    seoDescription:
      'Analyze word count, reading time, sentence length, and top keyword density instantly to polish articles for Google Search.',
    processingLabel: 'Live Text Telemetry',
    coverImage: '/src/assets/images/category_landscape_1796459127003.webp',
    coverAlt: 'Clean minimalist landscape evoking clear readability and balanced SEO copy',
    relatedSlugs: [
      'seo-blog-writer',
      'google-serp-preview',
      'ai-meta-schema-generator',
      'robots-sitemap-generator',
    ],
  },
  {
    id: 'ai-translator',
    slug: 'ai-language-translator',
    index: '17',
    name: 'AI Language Translator',
    category: 'AI Writing',
    workspace: 'translator',
    shortDescription:
      'Translate text accurately across 20+ languages including Urdu, Roman Urdu, Arabic, Hindi, English, and Spanish with RTL display and voice listen.',
    longDescription:
      'Translate articles, product descriptions, messages, and website copy across 20+ global and regional languages with natural tone preservation, automatic language detection, proper right-to-left (RTL) Urdu/Arabic formatting, speech playback, and one-click copy or download.',
    howToSteps: [
      'Choose your source language (or Auto Detect) and target language such as Urdu, English, or Arabic.',
      'Paste or type your text and select a Natural, Formal, Casual, or SEO-Friendly tone.',
      'Click Translate Now, then listen, copy, swap languages, or download the translated file.',
    ],
    seoTitle: 'Free AI Language Translator — Urdu, English, Roman Urdu & 20+ Languages',
    seoDescription:
      'Translate accurately between English, Urdu, Roman Urdu, Arabic, Hindi, Spanish, French, and 20+ languages with RTL support and instant voice playback.',
    processingLabel: 'Multilingual AI',
    coverImage: '/src/assets/images/tool_language_translator_1798130685257.webp',
    coverAlt: 'Modern laptop showing dual-column multilingual language translator interface on a bright desk',
    relatedSlugs: [
      'seo-blog-writer',
      'social-caption-generator',
      'website-seo-audit',
      'keyword-density-analyzer',
    ],
  },
  {
    id: 'website-audit',
    slug: 'website-seo-audit',
    index: '18',
    name: 'Website SEO & Speed Audit',
    category: 'SEO & Growth',
    workspace: 'site-audit',
    shortDescription:
      'Paste any public website URL to run a live SEO, response speed, HTTPS security headers, meta tag, and image ALT accessibility audit.',
    longDescription:
      'Check how healthy any website really is. Enter a public URL to measure live response time, HTML payload weight, HTTPS and security headers, title and meta description length, H1/H2 hierarchy, missing image ALT attributes, OpenGraph tags, and JSON-LD schema—plus an optional AI-generated prioritized fix plan.',
    howToSteps: [
      'Paste any public website URL starting with https:// or a domain name.',
      'Review your live 0–100 score across SEO, Speed & Weight, Security Headers, and Accessibility.',
      'Filter critical warnings, download the full report, or generate a step-by-step AI Fix Plan.',
    ],
    seoTitle: 'Free Website SEO, Speed & Security Audit Tool — Kinoform Tools',
    seoDescription:
      'Run an instant website audit checking SEO meta tags, response speed, HTTPS security headers, H1 structure, image ALT tags, OpenGraph, and schema markup.',
    processingLabel: 'Live Site Scanner',
    coverImage: '/src/assets/images/blog_audit_translate_1798130635243.webp',
    coverAlt: 'Desktop monitor displaying live website SEO audit score ring and technical checklist bars',
    relatedSlugs: [
      'google-serp-preview',
      'robots-sitemap-generator',
      'ai-meta-schema-generator',
      'keyword-density-analyzer',
    ],
  },
  {
    id: 'webpage-converter',
    slug: 'webpage-image-converter',
    index: '19',
    name: 'Web Page Image Converter',
    category: 'Image Studio',
    workspace: 'webpage-converter',
    shortDescription:
      'Convert any photo into a fast, SEO-ready web page image with browser mockup or framed card styles, WebP compression, ALT text, and copyable HTML.',
    longDescription:
      'Upload any image and transform it into a polished, web-ready visual sized for hero banners, blog covers, web cards, or OpenGraph previews. Choose pure image, framed web card, or browser mockup style, export lightweight WebP/JPEG/PNG with live size savings, generate AI ALT text, and copy the ready HTML <img> tag with width, height, and lazy loading.',
    howToSteps: [
      'Upload your image or load a sample photo, then select a web size preset such as 1200×630 or 1280×720.',
      'Choose Pure Image, Framed Web Card, or Browser Mockup style and tune WebP/JPEG quality to shrink file size.',
      'Generate SEO ALT text, download the optimized file, and copy the ready HTML <img> snippet for your page.',
    ],
    seoTitle: 'Free Web Page Image Converter — WebP, Browser Mockup & HTML Tag Generator',
    seoDescription:
      'Convert any uploaded image into a fast, SEO-friendly web page image with browser mockup frames, WebP compression, auto ALT text, and copyable HTML <img> code.',
    processingLabel: 'Canvas Web Export',
    coverImage: '/src/assets/images/tool_webp_converter_1798131311578.webp',
    coverAlt: 'Modern laptop displaying a web page image converter transforming photos into lightweight WebP assets with HTML code',
    relatedSlugs: [
      'webp-image-compressor',
      'image-format-converter',
      'social-image-resizer',
      'ai-photo-enhancer',
    ],
  },
  {
    id: 'off-page-seo',
    slug: 'off-page-seo-toolkit',
    index: '20',
    name: 'Off-Page SEO Toolkit',
    category: 'SEO & Growth',
    workspace: 'off-page-seo',
    shortDescription:
      'Plan white-hat backlinks with a saved tracker & CSV export, anchor text ratio checker, UTM campaign link builder, and AI outreach planner.',
    longDescription:
      'Grow domain authority the safe, Google-compliant way. Track guest posts, resource links, and citations with local persistence and CSV export, audit your anchor text distribution to prevent over-optimization, build clean UTM tracking URLs, and generate personalized AI outreach plans for any niche.',
    howToSteps: [
      'Log target domains, link channels, and status inside the Backlink Tracker and export to CSV anytime.',
      'Check your Branded, Exact, Partial, and Naked anchor text ratios to keep your backlink profile natural.',
      'Create UTM campaign links for guest posts or generate a tailored white-hat AI outreach plan.',
    ],
    seoTitle: 'Free Off-Page SEO Toolkit — Backlink Tracker, Anchor Ratio & UTM Builder',
    seoDescription:
      'Manage off-page SEO with a free backlink tracker, CSV export, anchor text ratio calculator, UTM campaign link builder, and AI white-hat outreach generator.',
    processingLabel: 'Authority & Links',
    coverImage: '/src/assets/images/tool_fresh_offpage_1798132853924.webp',
    coverAlt: 'Modern SEO strategist desk with two laptops and tablet showing interconnected backlink network wireframes',
    relatedSlugs: [
      'backlink-outreach-writer',
      'backlink-embed-generator',
      'website-seo-audit',
      'technical-seo-suite',
    ],
  },
  {
    id: 'technical-seo',
    slug: 'technical-seo-suite',
    index: '21',
    name: 'Technical SEO Suite',
    category: 'SEO & Growth',
    workspace: 'technical-seo',
    shortDescription:
      'Generate valid JSON-LD Schema, Canonical & Hreflang tags, 301 redirect rules (.htaccess, Nginx, Netlify, Vercel), and track your launch checklist.',
    longDescription:
      'Eliminate crawl, indexing, and structured-data errors before publishing. Build copy-ready FAQPage, Article, LocalBusiness, and Product JSON-LD markup, create canonical, meta robots, and multilingual hreflang tags (including EN/UR), export 301 redirects for four server platforms, and track your Core Web Vitals & technical SEO checklist.',
    howToSteps: [
      'Pick a Schema type (FAQPage, Article, LocalBusiness, or Product) and copy the validated JSON-LD script.',
      'Build canonical, meta robots, and hreflang tags or convert old-to-new paths into 301 redirect rules.',
      'Work through the saved Technical SEO Launch Checklist covering HTTPS, sitemap, Core Web Vitals, and headers.',
    ],
    seoTitle: 'Free Technical SEO Suite — Schema, Hreflang, 301 Redirects & Checklist',
    seoDescription:
      'Generate JSON-LD Schema markup, canonical and hreflang meta tags, 301 redirect rules for Apache/Nginx/Netlify/Vercel, and track a technical SEO checklist.',
    processingLabel: 'Crawl & Schema',
    coverImage: '/src/assets/images/tool_technical_seo_1798131314000.webp',
    coverAlt: 'Clean studio monitor displaying JSON-LD schema markup, canonical tags, and technical SEO launch checklist',
    relatedSlugs: [
      'robots-sitemap-generator',
      'website-seo-audit',
      'ai-meta-schema-generator',
      'off-page-seo-toolkit',
    ],
  },
];

export const GALLERY_IMAGES: GalleryImageItem[] = [
  {
    id: 'img-product-headphones',
    slug: 'studio-headphones-watch-product',
    title: 'Matte Wireless Headphones & Brushed Steel Watch',
    category: 'E-Commerce Product',
    imageUrl: '/src/assets/images/tool_sample_product_1798129503849.webp',
    altText:
      'Commercial studio product photo of matte charcoal wireless headphones and brushed steel watch on light gray plinth',
    caption: 'Studio softbox product shot ideal for micro-contrast sharpening and WebP compression.',
    description:
      'A commercial e-commerce reference frame designed to test fine metallic dial sharpness, matte leatherette shadow texture, and clean neutral-gray WebP compression ratios.',
    seoTitle: 'Studio Headphones & Watch Product Photo — Kinoform Image Showcase',
    seoDescription:
      'Inspect and enhance this commercial studio product photograph of matte wireless headphones and steel watch using Kinoform Tools.',
    recommendedToolSlug: 'ai-photo-enhancer',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Landscape',
    tags: ['Product Photography', 'E-Commerce', 'Studio Lighting', 'WebP Test'],
  },
  {
    id: 'img-creator-portrait',
    slug: 'creator-natural-window-portrait',
    title: 'Natural Window-Light Creator Portrait',
    category: 'Portrait Retouch',
    imageUrl: '/src/assets/images/tool_sample_portrait_1798129504871.webp',
    altText:
      'Natural window-light studio portrait of a smiling photographer holding a compact black camera',
    caption: 'True-to-life skin tones framed for balanced exposure, warmth, and 2x HD upscaling.',
    description:
      'An editorial window-lit portrait ideal for testing subtle skin-safe vibrance, shadow recovery, and crisp eye detail without harsh over-processing.',
    seoTitle: 'Natural Window-Light Creator Portrait — Kinoform Image Showcase',
    seoDescription:
      'View full details, dominant color palette, and enhance this natural light creator portrait directly in Kinoform Tools.',
    recommendedToolSlug: 'image-upscaler-2x',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Portrait Studio',
    tags: ['Portrait', 'Natural Light', '2x Upscale', 'Retouching'],
  },
  {
    id: 'img-cafe-flatlay',
    slug: 'creator-cafe-flatlay-lens',
    title: 'Espresso, Prime Lens & Creative Sketchbook Flat-Lay',
    category: 'Lifestyle & Social',
    imageUrl: '/src/assets/images/tool_sample_lifestyle_1798129505390.webp',
    altText:
      'Overhead flat-lay of ceramic espresso cup, vintage prime camera lens, sketchbook, and eucalyptus on oak table',
    caption: 'Warm wood and glass textures built for color palette extraction and social cropping.',
    description:
      'An overhead creator lifestyle composition featuring warm oak grain, ceramic glaze, and optical glass—perfect for extracting earthy brand palettes or cropping to Instagram 1080×1080.',
    seoTitle: 'Creator Cafe Flat-Lay & Camera Lens Photo — Kinoform Image Showcase',
    seoDescription:
      'Explore color swatches, SEO alt text, and resize this overhead cafe camera flat-lay photo in Kinoform Tools.',
    recommendedToolSlug: 'social-image-resizer',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Overhead',
    tags: ['Flat-Lay', 'Lifestyle', 'Color Palette', 'Instagram Crop'],
  },
  {
    id: 'img-seo-workstation',
    slug: 'minimalist-creator-seo-workstation',
    title: 'Minimalist Digital Creator & Design Workstation',
    category: 'Editorial & SEO',
    imageUrl: '/src/assets/images/tool_seo_workspace_1798129506288.webp',
    altText:
      'Wide-angle photo of minimalist creator desk with silver laptop, color swatch cards, camera, and layout proofs',
    caption: '16:9 widescreen studio scene suited for OpenGraph 1200×630 cards and blog headers.',
    description:
      'A bright north-facing studio desk layout showcasing color swatch decks, print proofs, and digital workflow tools—sized natively for widescreen hero banners and OpenGraph social cards.',
    seoTitle: 'Minimalist Creator & Design Workstation — Kinoform Image Showcase',
    seoDescription:
      'Inspect high-resolution details, copy SEO alt text, or resize this widescreen workstation photo for OpenGraph cards.',
    recommendedToolSlug: 'webp-image-compressor',
    dimensionsLabel: '1344 × 768 px',
    aspectLabel: '16:9 Widescreen',
    tags: ['Workstation', 'OpenGraph', 'Blog Hero', 'Design'],
  },
  {
    id: 'img-concrete-pavilion',
    slug: 'concrete-pavilion-geometric-shadows',
    title: 'Minimalist Concrete Pavilion & Midday Shadows',
    category: 'Architecture',
    imageUrl: '/src/assets/images/category_architecture_1796459127222.webp',
    altText:
      'Minimalist concrete pavilion casting sharp geometric daylight shadows across a stone courtyard',
    caption: 'Architectural concrete geometry ideal for testing HDR clarity and shadow recovery.',
    description:
      'High-contrast architectural sunlight across raw board-formed concrete and stone paving—an ideal benchmark for evaluating shadow lift and crisp edge unsharp-mask clarity.',
    seoTitle: 'Concrete Pavilion Architectural Photo — Kinoform Image Showcase',
    seoDescription:
      'View full architectural plate, dominant stone HEX palette, and test HDR shadow recovery in Kinoform Tools.',
    recommendedToolSlug: 'ai-photo-enhancer',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Landscape',
    tags: ['Architecture', 'Concrete', 'HDR Clarity', 'Shadows'],
  },
  {
    id: 'img-nocturnal-tram',
    slug: 'nocturnal-rain-tram-station',
    title: 'Nocturnal Rain-Slicked Tram Stop in Fog',
    category: 'Low-Light & Cinema',
    imageUrl: '/src/assets/images/category_cinematography_1796459126799.webp',
    altText:
      'Atmospheric nocturnal film still of a rain-slicked European tram stop lit by warm streetlamps in mist',
    caption: 'Challenging low-light night frame tailored for Night Shadow Rescue and warmth tuning.',
    description:
      'Moody tungsten streetlamps against cool nocturnal fog and wet cobblestones—use this frame to see dramatic Before/After shadow rescue and highlight balance.',
    seoTitle: 'Nocturnal Rain Tram Station Film Still — Kinoform Image Showcase',
    seoDescription:
      'Test Night Shadow Rescue and low-light photo enhancement on this atmospheric nocturnal tram station frame.',
    recommendedToolSlug: 'ai-photo-enhancer',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Cinema Still',
    tags: ['Low-Light', 'Night Rescue', 'Cinematography', 'Warmth'],
  },
  {
    id: 'img-railway-monochrome',
    slug: 'historic-railway-concourse-monochrome',
    title: 'Vaulted Railway Concourse in Morning Light',
    category: 'Documentary B&W',
    imageUrl: '/src/assets/images/category_documentary_1796459127238.webp',
    altText:
      'Black and white documentary photograph of morning sunbeams streaming through historic vaulted railway arches',
    caption: 'High-contrast silver-gelatin tonal study ideal for watermarking and format conversion.',
    description:
      'Dramatic shafts of morning light slicing across iron railway arches and silhouetted travelers, showcasing fine monochrome tonal gradients.',
    seoTitle: 'Historic Railway Concourse Monochrome — Kinoform Image Showcase',
    seoDescription:
      'Inspect tonal range, copy factual SEO alt text, or add a photographer watermark to this documentary monochrome photo.',
    recommendedToolSlug: 'image-watermark-studio',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Monochrome',
    tags: ['Black & White', 'Documentary', 'Watermark', 'Contrast'],
  },
  {
    id: 'img-industrial-hardware',
    slug: 'anodized-audio-dial-desk-lamp',
    title: 'Machined Aluminum Audio Dial & Task Lamp',
    category: 'Industrial Design',
    imageUrl: '/src/assets/images/category_industrial_1796459127803.webp',
    altText:
      'Studio still life of machined anodized aluminum audio volume dial and matte black desk lamp on travertine block',
    caption: 'Precision metallic textures demonstrating fine knurled detail sharpening.',
    description:
      'An industrial design monograph still life contrasting knurled anodized aluminum, matte black powder coat, and porous travertine stone.',
    seoTitle: 'Anodized Aluminum Audio Dial & Lamp — Kinoform Image Showcase',
    seoDescription:
      'Examine fine knurled metallic detail, extract neutral studio colors, or convert this still life to lightweight WebP.',
    recommendedToolSlug: 'image-format-converter',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Studio',
    tags: ['Industrial Design', 'Product Detail', 'Sharpening', 'Minimalism'],
  },
  {
    id: 'img-nordic-basalt',
    slug: 'nordic-basalt-sea-cliffs-twilight',
    title: 'Misty Basalt Sea Cliffs at Blue Hour',
    category: 'Fine-Art Landscape',
    imageUrl: '/src/assets/images/category_landscape_1796459127003.webp',
    altText:
      'Fine-art landscape photo of misty basalt sea cliffs above calm slate-gray North Atlantic waters at blue hour',
    caption: 'Subtle cool mineral palette built for color extraction and 2x print upscaling.',
    description:
      'Blue-hour coastal mist drifting across volcanic basalt columns, offering a refined cool slate and mineral palette for designers and fine-art prints.',
    seoTitle: 'Misty Basalt Sea Cliffs Landscape — Kinoform Image Showcase',
    seoDescription:
      'Extract the blue-hour slate color palette or upscale this coastal basalt cliffs landscape photo 2x in Kinoform Tools.',
    recommendedToolSlug: 'color-palette-extractor',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Landscape',
    tags: ['Landscape', 'Blue Hour', 'Color Palette', 'Fine Art'],
  },
  {
    id: 'img-swiss-monographs',
    slug: 'swiss-typographic-monograph-spreads',
    title: 'Swiss Modernist Typography & Grid Monographs',
    category: 'Editorial Design',
    imageUrl: '/src/assets/images/category_editorial_1796459128631.webp',
    altText:
      'Overhead studio photo of open Swiss modernist hardcover typography monographs resting on dark slate table',
    caption: 'Crisp printed typography ideal for testing fine-edge unsharp-mask clarity.',
    description:
      'Open editorial book spreads displaying modular Swiss grid architecture and uncoated paper grain—an ideal sharpness stress test for printed text legibility.',
    seoTitle: 'Swiss Typography Monographs Photo — Kinoform Image Showcase',
    seoDescription:
      'Inspect crisp printed grid details, test unsharp-mask text legibility, or compress this editorial photograph to WebP.',
    recommendedToolSlug: 'webp-image-compressor',
    dimensionsLabel: '1200 × 900 px',
    aspectLabel: '4:3 Overhead',
    tags: ['Typography', 'Editorial', 'Grid Design', 'Text Clarity'],
  },
  {
    id: 'img-stock-business-team',
    slug: 'modern-startup-office-workspace',
    title: 'Modern Tech Startup Office & Collaborative Desk',
    category: 'Business & Tech',
    imageUrl: '/src/assets/images/stock_business_team_1798130020639.webp',
    altText:
      'Bright modern tech startup workspace with laptops, glass conference room, indoor plants, and natural daylight',
    caption: 'Royalty-free 16:9 corporate workspace shot ready for SaaS landing pages and blogs.',
    description:
      'A sunlit contemporary office environment with sleek laptops and collaborative meeting space—sized for hero banners, pitch decks, and business articles.',
    seoTitle: 'Modern Startup Office Workspace Stock Photo — Kinoform Tools',
    seoDescription:
      'Download free 16:9 modern tech startup office stock photography or open directly in Kinoform AI Photo Enhancer.',
    recommendedToolSlug: 'ai-photo-enhancer',
    dimensionsLabel: '1344 × 768 px',
    aspectLabel: '16:9 Widescreen',
    tags: ['Business', 'Startup', 'Workspace', 'Stock Photo'],
  },
  {
    id: 'img-stock-nature-mountains',
    slug: 'sunrise-alpine-mountain-lake-reflection',
    title: 'Sunrise Alpine Peaks & Turquoise Glacial Lake',
    category: 'Nature & Travel',
    imageUrl: '/src/assets/images/stock_nature_mountains_1798130020826.webp',
    altText:
      'Golden sunrise light illuminating snow-dusted alpine mountain peaks reflected in a calm turquoise glacial lake',
    caption: 'Crisp widescreen landscape ideal for travel blogs, YouTube backgrounds, and 2x prints.',
    description:
      'Golden-hour alpine peaks mirroring cleanly across a glassy glacial lake—ready for high-impact desktop wallpapers, travel articles, or animated stock loops.',
    seoTitle: 'Sunrise Alpine Mountains & Glacial Lake Stock Photo — Kinoform Tools',
    seoDescription:
      'Download free HD sunrise alpine mountain landscape stock photo or enhance and upscale it online in Kinoform Tools.',
    recommendedToolSlug: 'image-upscaler-2x',
    dimensionsLabel: '1344 × 768 px',
    aspectLabel: '16:9 Landscape',
    tags: ['Nature', 'Mountains', 'Travel', 'HD Wallpaper'],
  },
  {
    id: 'img-stock-city-skyline',
    slug: 'twilight-metropolitan-city-skyline-harbor',
    title: 'Metropolitan City Skyline at Blue Hour Twilight',
    category: 'Architecture',
    imageUrl: '/src/assets/images/stock_city_skyline_1798130019777.webp',
    altText:
      'Modern glass metropolitan city skyline lit up at blue hour twilight reflected across a calm harbor bay',
    caption: 'Sharp architectural skyline built for corporate headers, finance blogs, and motion pans.',
    description:
      'Warm office tower lights reflected across calm twilight harbor water—an authoritative widescreen backdrop for fintech, travel, and urban architecture features.',
    seoTitle: 'City Skyline Blue Hour Twilight Stock Photo — Kinoform Tools',
    seoDescription:
      'Download free 16:9 metropolitan city skyline stock photo at twilight or export it as a smooth WebM motion loop.',
    recommendedToolSlug: 'ai-photo-enhancer',
    dimensionsLabel: '1344 × 768 px',
    aspectLabel: '16:9 Widescreen',
    tags: ['Cityscape', 'Architecture', 'Twilight', 'Business'],
  },
  {
    id: 'img-stock-coffee-bakery',
    slug: 'artisan-latte-pour-cafe-counter',
    title: 'Artisan Latte Pour on Minimalist Marble Counter',
    category: 'Food & Cafe',
    imageUrl: '/src/assets/images/stock_coffee_bakery_1798130023350.webp',
    altText:
      'Barista pouring silky steamed milk into a ceramic cup of artisan latte on a pale marble cafe counter',
    caption: 'Bright lifestyle cafe scene perfect for hospitality websites, reels, and social posts.',
    description:
      'Soft morning light catching silky steamed milk poured into a speckled ceramic cup—tailored for cafe branding, food blogs, and social promo banners.',
    seoTitle: 'Artisan Latte Pour Cafe Stock Photo — Kinoform Tools',
    seoDescription:
      'Download free HD artisan coffee latte pour stock photography or resize it for Instagram and YouTube thumbnails.',
    recommendedToolSlug: 'social-image-resizer',
    dimensionsLabel: '1344 × 768 px',
    aspectLabel: '16:9 Lifestyle',
    tags: ['Coffee', 'Cafe', 'Food', 'Lifestyle'],
  },
];

export const STOCK_VIDEOS: StockVideoItem[] = [
  {
    id: 'vid-alpine-sunrise',
    slug: 'alpine-peaks-sunrise-pan',
    title: 'Alpine Peaks & Glacial Lake Slow Pan',
    category: 'Nature & Travel',
    posterUrl: '/src/assets/images/stock_nature_mountains_1798130020826.webp',
    altText: 'Slow cinematic camera pan across sunrise alpine peaks reflected in a calm glacial lake',
    description: 'Smooth 6-second widescreen HD motion loop ideal for YouTube intros, hero backgrounds, and travel reels.',
    durationSec: 6,
    resolutionLabel: '1280 × 720 HD · WebM',
    motion: 'pan-right',
    tags: ['Nature', 'Landscape', 'Pan', 'Background Loop'],
  },
  {
    id: 'vid-city-twilight',
    slug: 'city-skyline-twilight-zoom',
    title: 'Metropolitan Skyline Twilight Push-In',
    category: 'Architecture',
    posterUrl: '/src/assets/images/stock_city_skyline_1798130019777.webp',
    altText: 'Cinematic zoom-in motion clip of a glowing metropolitan city skyline at twilight',
    description: 'Crisp blue-hour skyline push-in rendered live in HD WebM for corporate videos, SaaS headers, and news intros.',
    durationSec: 6,
    resolutionLabel: '1280 × 720 HD · WebM',
    motion: 'zoom-in',
    tags: ['City', 'Twilight', 'Corporate', 'Intro'],
  },
  {
    id: 'vid-startup-office',
    slug: 'startup-workspace-editorial-drift',
    title: 'Modern Startup Office Team Drift',
    category: 'Business & Tech',
    posterUrl: '/src/assets/images/stock_business_team_1798130020639.webp',
    altText: 'Smooth tracking motion loop over a bright modern tech startup office workspace',
    description: 'Clean executive office motion background suited for presentations, product demos, and landing page hero banners.',
    durationSec: 6,
    resolutionLabel: '1280 × 720 HD · WebM',
    motion: 'pan-left',
    tags: ['Business', 'Startup', 'SaaS', 'Office'],
  },
  {
    id: 'vid-latte-pour',
    slug: 'artisan-coffee-pour-zoom',
    title: 'Artisan Cafe Latte Pour Slow Zoom',
    category: 'Food & Cafe',
    posterUrl: '/src/assets/images/stock_coffee_bakery_1798130023350.webp',
    altText: 'Gentle zoom-out motion loop of a barista pouring silky latte art on a marble counter',
    description: 'Warm morning hospitality clip ready for cafe promos, recipe intros, and Instagram or TikTok video backdrops.',
    durationSec: 6,
    resolutionLabel: '1280 × 720 HD · WebM',
    motion: 'zoom-out',
    tags: ['Coffee', 'Food', 'Cafe', 'Promo'],
  },
  {
    id: 'vid-nocturnal-tram',
    slug: 'nocturnal-tram-station-atmosphere',
    title: 'Rainy Nocturnal Tram Stop Cinematic Drift',
    category: 'Low-Light & Cinema',
    posterUrl: '/src/assets/images/category_cinematography_1796459126799.webp',
    altText: 'Moody cinematic slow push-in on a rain-slicked nocturnal European tram stop',
    description: 'Atmospheric misty night visual built for lo-fi music videos, storytelling shorts, and moody title sequences.',
    durationSec: 6,
    resolutionLabel: '1280 × 720 HD · WebM',
    motion: 'drift-up',
    tags: ['Night', 'Cinema', 'Lo-Fi', 'Atmosphere'],
  },
  {
    id: 'vid-nordic-cliffs',
    slug: 'nordic-basalt-cliffs-blue-hour',
    title: 'Nordic Basalt Sea Cliffs Mist Pan',
    category: 'Nature & Travel',
    posterUrl: '/src/assets/images/category_landscape_1796459127003.webp',
    altText: 'Slow sweeping camera pan across misty volcanic basalt sea cliffs at blue hour',
    description: 'Tranquil coastal mist loop ideal for meditation channels, editorial intros, and minimalist web headers.',
    durationSec: 6,
    resolutionLabel: '1280 × 720 HD · WebM',
    motion: 'pan-right',
    tags: ['Ocean', 'Cliffs', 'Minimal', 'Loop'],
  },
];

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    id: 'guide-cwv-images',
    index: '01',
    topic: 'Performance & SEO',
    readTime: '4 min read',
    title: 'How Image Enhancement & WebP Compression Directly Improve Google Rankings',
    excerpt:
      'Uncompressed hero images are the number-one cause of slow Largest Contentful Paint (LCP). Learn the exact resolution, sharpening, and WebP budget that keeps pages crisp and fast.',
    coverImage: '/src/assets/images/guide_webp_speed_1798133202671.webp',
    coverAlt: 'Silver laptop on minimalist glass desk showing emerald-teal speed optimization waveforms beside crisp mountain photography',
    sections: [
      {
        heading: 'Why Core Web Vitals Reward Properly Sized Visuals',
        body: 'Search engines evaluate real user loading experience through Largest Contentful Paint (LCP) and Cumulative Layout Shift (CLS). Serving a 4,000px camera original inside a 1,200px article container forces mobile visitors to download megabytes of unused pixels. Resizing to exact display geometry and exporting as WebP at 80–86% quality typically cuts file weight by 65% to 82% with virtually imperceptible visual loss.',
      },
      {
        heading: 'Sharpening After Resizing Preserves Micro-Contrast',
        body: 'Downscaling or upscaling an image inevitably softens fine edges. Applying a measured local clarity and unsharp-mask pass after resizing restores crispness to typography, product edges, and portraits without introducing halo artifacts.',
      },
      {
        heading: 'Descriptive Filenames and Alt Text Unlock Google Images Traffic',
        body: 'Replacing generic filenames like IMG_4821.jpg with descriptive kebab-case names paired with concise, factual alt text helps both screen readers and Google Images understand the subject of your page.',
      },
    ],
    takeaways: [
      'Target under 150 KB for blog hero images and under 60 KB for grid thumbnails.',
      'Use 1200x630px WebP or JPEG assets for OpenGraph and Twitter social share cards.',
      'Write natural, factual alt text under 125 characters without keyword stuffing.',
    ],
  },
  {
    id: 'guide-adsense-quality',
    index: '02',
    topic: 'Publisher Readiness',
    readTime: '5 min read',
    title: 'Building a Tool Website That Passes Google AdSense, Adsterra & Monetag Review',
    excerpt:
      'Thin single-button utility pages routinely get rejected for "Low Value Content." Here is the architectural blueprint for turning a multi-tool site into an approvable publisher.',
    coverImage: '/src/assets/images/guide_publisher_arch_1798133204085.webp',
    coverAlt: 'Editorial studio desk with strategy wireframe notebook beside a monitor displaying clean publisher grid layouts',
    sections: [
      {
        heading: 'Give Every Tool Its Own Dedicated SEO Page',
        body: 'Instead of burying 15 tools behind unindexed tabs, give every utility its own clean URL, unique Title and Meta Description, step-by-step instructions, internal links to related tools, and valid SoftwareApplication JSON-LD.',
      },
      {
        heading: 'Mandatory Trust Pages and Clear Navigation',
        body: 'Before submitting any domain to Google AdSense or ad networks, ensure your header and footer expose dedicated About Us, Privacy Policy (disclosing cookies and third-party ad partners), Disclaimer, Terms & Conditions, and Contact Us pages.',
      },
      {
        heading: 'Internal Linking & Single-Image Pages Multiply Indexable Depth',
        body: 'Connecting every tool page and every single-image showcase page through semantic breadcrumbs, related tool cards, and an updated XML sitemap helps search engines discover and rank your full site hierarchy.',
      },
    ],
    takeaways: [
      'Publish dedicated About, Privacy Policy, Disclaimer, Terms & Conditions, and Contact pages.',
      'Give every individual tool and showcase image its own URL, metadata, and internal links.',
      'Keep ad slots clearly separated from action buttons to prevent accidental clicks.',
    ],
  },
  {
    id: 'guide-whitehat-backlinks',
    index: '03',
    topic: 'Authority & Backlinks',
    readTime: '4 min read',
    title: 'White-Hat Backlink Strategy: Earning Natural Links to Free Online Tools',
    excerpt:
      'Free browser tools and community guest blogs are reliable link magnets. Discover how creators earn editorial links from tutorials, newsletters, and resource directories.',
    coverImage: '/src/assets/images/guide_link_authority_1798133202343.webp',
    coverAlt: 'Interconnected brushed brass nodes and frosted emerald spheres on dark slate representing trusted white-hat backlink authority',
    sections: [
      {
        heading: 'Why Resource Pages Link to No-Signup Utilities',
        body: 'Bloggers, educators, and newsletter editors constantly curate lists of free utilities for their readers. Tools that work immediately in the browser without paywalls or mandatory registration convert dramatically better during resource-page outreach.',
      },
      {
        heading: 'Community Guest Contributions With Transparent Attribution',
        body: 'Allowing vetted guest writers and commenters to publish helpful tutorials with proper rel="ugc noopener noreferrer" author links builds a collaborative ecosystem while staying compliant with Google Search spam policies.',
      },
      {
        heading: 'Build Topical Authority Through Authoritative Outbound Citations',
        body: 'Linking out to primary technical standards—such as Google Search Central, Web.dev Core Web Vitals, and Schema.org—grounds your guides in verifiable documentation and signals editorial rigor.',
      },
    ],
    takeaways: [
      'Submit each individual tool URL to curated webmaster directories and creator lists.',
      'Use rel="ugc noopener noreferrer" on community comments and guest author links.',
      'Pair every backlink pitch with a genuine improvement or helpful guide for the host site.',
    ],
  },
];

export const AUTHORITATIVE_RESOURCES = [
  {
    title: 'Google Search Central — Creating Helpful Content',
    url: 'https://developers.google.com/search/docs/fundamentals/creating-helpful-content',
    category: 'Search Guidelines',
    summary: 'Official documentation on people-first content, E-E-A-T signals, and ranking quality.',
  },
  {
    title: 'Web.dev — Core Web Vitals & Image Optimization',
    url: 'https://web.dev/articles/vitals',
    category: 'Page Speed',
    summary: 'Engineering standards for LCP, INP, CLS, and modern WebP image delivery.',
  },
  {
    title: 'Schema.org — SoftwareApplication & ImageObject',
    url: 'https://schema.org/SoftwareApplication',
    category: 'Structured Data',
    summary: 'Reference specification for rich JSON-LD markup recognized by search engines.',
  },
  {
    title: 'Google AdSense Program Policies & Eligibility',
    url: 'https://support.google.com/adsense/answer/48182',
    category: 'Monetization',
    summary: 'Publisher quality standards, required legal disclosures, and layout compliance.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How does the Before / After photo enhancement engine work?',
    answer:
      'Kinoform Tools runs true pixel-level histogram auto-levels, shadow recovery, 5×5 wide-radius local clarity, fine-edge unsharp-mask sharpening, and vibrance directly on HTML5 Canvas. Both Before and After layers render at matching pixel geometry so dragging the split slider shows unmistakable real-time improvements.',
  },
  {
    question: 'Does every tool and every showcase image have its own SEO page?',
    answer:
      'Yes. Clicking any of the 21 tools opens its own dedicated /tools/<slug> page with unique title, meta description, canonical URL, step-by-step instructions, internal links to related tools, and comments. Every showcase image also has its own /image/<slug> page with ImageObject JSON-LD and one-click links to edit it.',
  },
  {
    question: 'Can users publish their own blog posts and include their website link?',
    answer:
      'Yes. Open the Community Blog page to write and publish original tutorials, upload a cover image, and include your website link with Google-compliant rel="ugc noopener noreferrer" attribution. Visitors can also leave comments across the site, on individual tools, and on single image pages.',
  },
  {
    question: 'Are all required Google AdSense pages included on this website?',
    answer:
      'Yes. Dedicated Home, Image Gallery, Community Blog, About Us, Privacy Policy, Disclaimer, Terms & Conditions, and Contact Us pages are fully navigable and listed in /sitemap.xml.',
  },
  {
    question: 'Are my uploaded images stored on external servers?',
    answer:
      'All standard enhancements, 2x upscaling, WebP/PNG/JPEG compression, watermarking, resizing, and color palette extraction run locally inside your browser. Your image is only sent transiently when you explicitly click "Run AI Auto-Enhance & SEO", and it is never saved.',
  },
];
