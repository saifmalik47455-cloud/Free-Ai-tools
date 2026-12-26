import type { StaticPageRoute } from '../types/tools.ts';

export const SITE_ORIGIN = 'https://toolmira.ai.studio';
export const SITE_URL = `${SITE_ORIGIN}/`;
export const DEFAULT_OG_IMAGE_PATH = '/src/assets/images/tool_seo_workspace_1798129506288.webp';
export const DEFAULT_OG_IMAGE_URL = `${SITE_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`;

export const STATIC_ROUTE_PATHS: Record<StaticPageRoute, string> = {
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

export const STATIC_ROUTE_SEO: Record<StaticPageRoute, { title: string; description: string }> = {
  home: {
    title: 'Toolmira — Free AI Tools for Images, SEO and Content',
    description:
      'Toolmira: Free AI Tools for Images, SEO and Content. Enhance photo clarity, convert images to WebP web cards, translate 20+ languages including Urdu, audit any website URL, and manage off-page & technical SEO in 21 free browser tools.',
  },
  gallery: {
    title: 'Image Showcase Gallery & Sample Photos — Toolmira',
    description:
      'Explore high-resolution sample photos with dedicated single-image SEO pages, extracted color palettes, copyable alt tags, and one-click editing in Toolmira.',
  },
  stock: {
    title: 'Free HD Stock Photos & Motion Videos Library — Toolmira',
    description:
      'Download high-resolution stock photos and smooth HD WebM motion video loops free in your browser, or turn your own photo into an animated clip.',
  },
  blog: {
    title: 'Community Blog & Guest Article Publisher — Toolmira',
    description:
      'Read creator tutorials on image speed and SEO, or write and publish your own community blog post with your website link.',
  },
  maps: {
    title: 'Interactive Google Maps & Location Pins — Toolmira',
    description:
      'Search real-world places with Google Maps Places autocomplete, inspect coordinates for local SEO and geotagging, and save personal map pins to your cloud account.',
  },
  workspace: {
    title: 'Google Workspace Hub — Calendar, Forms, Chat & Notes — Toolmira',
    description:
      'Connect your Google account to manage Calendar events, Google Forms and responses, Google Chat spaces, and synced private creator notes.',
  },
  about: {
    title: 'About Us — Toolmira',
    description:
      'Learn about Toolmira, our pixel-level HTML5 Canvas photo enhancement engine, editorial standards, and creator mission.',
  },
  'privacy-policy': {
    title: 'Privacy Policy — Toolmira',
    description:
      'Transparent Privacy Policy detailing browser-local image processing, cookies, Google AdSense / ad network disclosures, and user data rights.',
  },
  disclaimer: {
    title: 'Disclaimer — Toolmira',
    description:
      'Editorial and tool disclaimer covering AI-assisted drafts, community UGC links, external websites, and advertising disclosures.',
  },
  'terms-and-conditions': {
    title: 'Terms & Conditions — Toolmira',
    description:
      'Terms & Conditions governing image tools, intellectual property ownership, community blog publishing, and comment guidelines.',
  },
  contact: {
    title: 'Contact Us — Toolmira',
    description:
      'Contact the Toolmira editorial team for feature requests, guest blog partnerships, privacy inquiries, or support.',
  },
};

export function normalizePathname(pathname: string): string {
  const withoutQueryOrHash = pathname.split('?')[0].split('#')[0].trim();
  if (!withoutQueryOrHash || withoutQueryOrHash === '/') {
    return '/';
  }
  const withLeadingSlash = withoutQueryOrHash.startsWith('/')
    ? withoutQueryOrHash
    : `/${withoutQueryOrHash}`;
  return withLeadingSlash.replace(/\/+$/, '') || '/';
}

export function buildCanonicalUrl(pathname: string): string {
  const normalized = normalizePathname(pathname);
  return normalized === '/' ? SITE_URL : `${SITE_ORIGIN}${normalized}`;
}

export function toAbsoluteSiteUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) {
    return DEFAULT_OG_IMAGE_URL;
  }
  const trimmed = pathOrUrl.trim();
  if (!trimmed) {
    return DEFAULT_OG_IMAGE_URL;
  }
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }
  return `${SITE_ORIGIN}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}
