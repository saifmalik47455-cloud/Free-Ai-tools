export type StaticPageRoute =
  | 'home'
  | 'gallery'
  | 'stock'
  | 'blog'
  | 'maps'
  | 'workspace'
  | 'about'
  | 'privacy-policy'
  | 'disclaimer'
  | 'terms-and-conditions'
  | 'contact';

export type ActiveRoute =
  | { kind: 'static'; page: StaticPageRoute }
  | { kind: 'tool'; slug: string }
  | { kind: 'image'; slug: string }
  | { kind: 'blog-post'; slug: string };

export type ToolCategory = 'All' | 'Image Studio' | 'AI Writing' | 'SEO & Growth' | 'Utilities';

export type WorkspaceKind =
  | 'image-studio'
  | 'watermark'
  | 'ai-writer'
  | 'seo-utility'
  | 'translator'
  | 'site-audit'
  | 'webpage-converter'
  | 'off-page-seo'
  | 'technical-seo';

export type ImageStudioMode = 'enhance' | 'upscale' | 'compress' | 'resize' | 'convert' | 'palette';

export type SeoUtilityMode =
  | 'serp-builder'
  | 'backlink-embed'
  | 'keyword-analyzer'
  | 'robots-sitemap';

export interface ToolDefinition {
  id: string;
  slug: string;
  index: string;
  name: string;
  category: Exclude<ToolCategory, 'All'>;
  workspace: WorkspaceKind;
  imageMode?: ImageStudioMode;
  seoMode?: SeoUtilityMode;
  shortDescription: string;
  longDescription: string;
  howToSteps: string[];
  seoTitle: string;
  seoDescription: string;
  processingLabel: string;
  coverImage?: string;
  coverAlt?: string;
  relatedSlugs: string[];
  samplePrompt?: string;
  inputPlaceholder?: string;
  outputHint?: string;
}

export interface GalleryImageItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
  caption: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  recommendedToolSlug: string;
  dimensionsLabel: string;
  aspectLabel: string;
  tags: string[];
}

export type StockVideoMotion = 'zoom-in' | 'zoom-out' | 'pan-right' | 'pan-left' | 'drift-up';

export interface StockVideoItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  posterUrl: string;
  altText: string;
  description: string;
  durationSec: number;
  resolutionLabel: string;
  motion: StockVideoMotion;
  tags: string[];
}

export interface ImageAdjustments {
  autoLevels: boolean;
  exposure: number; // -40 to 40
  shadows: number; // 0 to 60
  contrast: number; // -40 to 70
  clarity: number; // 0 to 100 (5x5 local micro-contrast)
  sharpness: number; // 0 to 100 (edge sharpening)
  vibrance: number; // -100 to 70
  warmth: number; // -35 to 35
  vignette: number; // 0 to 50
  grayscale: boolean;
}

export type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';

export type ResizePreset =
  | 'original'
  | 'upscale-2x'
  | 'og-1200x630'
  | 'youtube-1280x720'
  | 'square-1080'
  | 'portrait-1080x1350'
  | 'x-header-1500x500';

export interface ColorSwatch {
  hex: string;
  rgb: string;
  share: number;
}

export interface AiVisionAnalysis {
  adjustments: {
    exposure: number;
    contrast: number;
    saturation: number;
    sharpness: number;
    warmth: number;
  };
  assessment: string;
  seoAltText: string;
  seoFilename: string;
  caption: string;
  hashtags: string[];
  visualPrompt: string;
}

export interface EditorialGuide {
  id: string;
  index: string;
  topic: string;
  readTime: string;
  title: string;
  excerpt: string;
  coverImage?: string;
  coverAlt?: string;
  sections: {
    heading: string;
    body: string;
  }[];
  takeaways: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CommunityBlogPost {
  id: string;
  slug?: string;
  title: string;
  category: string;
  authorName: string;
  authorWebsite: string;
  authorRole?: string;
  authorBio?: string;
  authorInitials?: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  coverAlt?: string;
  publishedAt: string;
  updatedAt?: string;
  readTime: string;
  seoTitle?: string;
  seoDescription?: string;
  faqs?: FaqItem[];
  relatedPostIds?: string[];
  relatedToolSlugs?: string[];
  wordCount?: number;
}

export interface CommunityComment {
  id: string;
  targetId: string;
  authorName: string;
  authorWebsite: string;
  message: string;
  createdAt: string;
}
