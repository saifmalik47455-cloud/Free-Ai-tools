import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  List,
  RefreshCw,
  Share2,
  Wrench,
} from 'lucide-react';
import { TOOLS_CATALOG } from '../data/toolsCatalog';
import { countArticleWords } from '../data/editorialBlogArticles';
import { buildCanonicalUrl } from '../lib/siteConfig';
import type { CommunityBlogPost, StaticPageRoute } from '../types/tools';
import { CommentSection } from './CommunityHub';
import { SmartImage } from './SmartImage';

interface BlogArticleViewProps {
  post: CommunityBlogPost;
  allBlogs: CommunityBlogPost[];
  onNavigateBlogIndex: () => void;
  onNavigateBlogPost: (slug: string) => void;
  onNavigateTool: (slug: string) => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

function getPostSlug(post: CommunityBlogPost): string {
  return post.slug || post.id;
}

function formatReadableDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function getAuthorInitials(post: CommunityBlogPost): string {
  if (post.authorInitials) return post.authorInitials.slice(0, 2).toUpperCase();
  const parts = post.authorName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (post.authorName.slice(0, 2) || 'KT').toUpperCase();
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getHostnameLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

type ArticleBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'blockquote'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; headers: string[]; aligns: ('left' | 'right' | 'center')[]; rows: string[][] };

function parseArticleContent(raw: string): {
  blocks: ArticleBlock[];
  toc: { id: string; text: string }[];
} {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleBlock[] = [];
  const toc: { id: string; text: string }[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    // H2
    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3).trim();
      const id = slugifyHeading(text) || `section-${toc.length + 1}`;
      blocks.push({ type: 'h2', id, text });
      toc.push({ id, text });
      i++;
      continue;
    }

    // H3
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4).trim() });
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i++;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') });
      continue;
    }

    // Markdown table
    if (
      trimmed.startsWith('|') &&
      i + 1 < lines.length &&
      lines[i + 1].trim().startsWith('|') &&
      /^\|[\s|:-]+\|$/.test(lines[i + 1].trim())
    ) {
      const splitRow = (rowLine: string) =>
        rowLine
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = splitRow(trimmed);
      const sepCells = splitRow(lines[i + 1]);
      const aligns: ('left' | 'right' | 'center')[] = sepCells.map((cell) => {
        if (cell.startsWith(':') && cell.endsWith(':')) return 'center';
        if (cell.endsWith(':')) return 'right';
        return 'left';
      });
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, aligns, rows });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, '').trim());
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (gather contiguous non-special lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith('## ') ||
        cur.startsWith('### ') ||
        cur.startsWith('> ') ||
        cur.startsWith('|') ||
        /^[-*]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i++;
    }
    if (paraLines.length) {
      blocks.push({ type: 'p', text: paraLines.join(' ') });
    }
  }

  return { blocks, toc };
}

export function BlogArticleView({
  post,
  allBlogs,
  onNavigateBlogIndex,
  onNavigateBlogPost,
  onNavigateTool,
  onNavigateStatic,
}: BlogArticleViewProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const postSlug = getPostSlug(post);
  const { blocks, toc } = useMemo(() => parseArticleContent(post.content), [post.content]);
  const computedWords = useMemo(() => post.wordCount || countArticleWords(post.content), [post]);

  const relatedTools = useMemo(() => {
    const slugs = post.relatedToolSlugs || [];
    if (!slugs.length) return TOOLS_CATALOG.slice(0, 3);
    return slugs
      .map((slug) => TOOLS_CATALOG.find((t) => t.slug === slug))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [post.relatedToolSlugs]);

  const relatedArticles = useMemo(() => {
    const explicit = (post.relatedPostIds || [])
      .map((id) => allBlogs.find((b) => b.id === id || b.slug === id))
      .filter((b): b is CommunityBlogPost => b !== undefined && getPostSlug(b) !== postSlug);
    if (explicit.length >= 2) return explicit.slice(0, 3);
    const extras = allBlogs.filter(
      (b) => getPostSlug(b) !== postSlug && !explicit.some((e) => e.id === b.id)
    );
    return [...explicit, ...extras].slice(0, 3);
  }, [allBlogs, post.relatedPostIds, postSlug]);

  const renderInline = (text: string): React.ReactNode[] => {
    const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
    const parts = text.split(pattern);
    return parts.map((part, idx) => {
      if (!part) return null;

      // Link [label](url)
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith('/tools/')) {
          const slug = href.slice('/tools/'.length);
          return (
            <a
              key={idx}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                onNavigateTool(slug);
              }}
              className="font-semibold text-[#0F766E] underline decoration-[#0F766E]/35 underline-offset-4 transition-colors hover:decoration-[#0F766E] dark:text-[#2DD4BF] dark:decoration-[#2DD4BF]/40"
            >
              {label}
            </a>
          );
        }
        if (href.startsWith('/blog/')) {
          const slug = href.slice('/blog/'.length);
          return (
            <a
              key={idx}
              href={href}
              onClick={(e) => {
                e.preventDefault();
                onNavigateBlogPost(slug);
              }}
              className="font-semibold text-[#0F766E] underline decoration-[#0F766E]/35 underline-offset-4 transition-colors hover:decoration-[#0F766E] dark:text-[#2DD4BF] dark:decoration-[#2DD4BF]/40"
            >
              {label}
            </a>
          );
        }
        if (href.startsWith('http://') || href.startsWith('https://')) {
          return (
            <a
              key={idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0F766E] underline decoration-[#0F766E]/35 underline-offset-4 hover:decoration-[#0F766E] dark:text-[#2DD4BF]"
            >
              {label}
            </a>
          );
        }
      }

      // Bold **text**
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-[#0B1F29] dark:text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }

      // Inline code `code`
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="rounded bg-[#DCE7EC] px-1.5 py-0.5 font-mono text-[0.88em] text-[#0E2836] dark:bg-[#15303B] dark:text-[#99F6E4]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // Italic *text*
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={idx} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }

      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const handleCopyShareUrl = async () => {
    const shareUrl = buildCanonicalUrl(`/blog/${postSlug}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Clipboard blocked in restricted iframe contexts
    }
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileTocOpen(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="hover:text-[#0B1F29] dark:hover:text-white"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onNavigateBlogIndex();
          }}
          className="hover:text-[#0B1F29] dark:hover:text-white"
        >
          Blog
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF]">{post.category}</span>
      </nav>

      {/* Back Link */}
      <div className="mt-4">
        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onNavigateBlogIndex();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#426273] transition-colors hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to All Articles</span>
        </a>
      </div>

      {/* Magazine Article Header */}
      <article className="mt-6">
        <header className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            <span>{post.category}</span>
            <span aria-hidden="true" className="text-[#9AB1BE]">
              ·
            </span>
            <span className="font-mono font-medium tabular-nums text-[#5A7A8A] dark:text-[#84A5B4]">
              {computedWords.toLocaleString()} words
            </span>
          </div>

          <h1 className="font-display mt-3 text-balance text-3xl font-bold leading-[1.16] tracking-tight text-[#0B1F29] sm:text-4xl lg:text-[2.65rem] dark:text-white">
            {post.title}
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-[#385768] sm:text-xl dark:text-[#A5C1CE]">
            {post.excerpt}
          </p>

          {/* Editorial Byline & Dates Row */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-y border-[#C8D6DE] py-4 sm:flex-row sm:items-center dark:border-[#18353F]">
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F766E] font-display text-sm font-bold text-white"
              >
                {getAuthorInitials(post)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0B1F29] dark:text-white">
                  {post.authorName}
                  {post.authorRole && (
                    <span className="ml-1.5 font-normal text-[#5A7A8A] dark:text-[#84A5B4]">
                      — {post.authorRole}
                    </span>
                  )}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={post.publishedAt}>
                      Published {formatReadableDate(post.publishedAt)}
                    </time>
                  </span>
                  {post.updatedAt && post.updatedAt !== post.publishedAt && (
                    <span className="inline-flex items-center gap-1">
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <time dateTime={post.updatedAt}>
                        Updated {formatReadableDate(post.updatedAt)}
                      </time>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{post.readTime}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleCopyShareUrl()}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#193A4A] transition-colors hover:bg-[#EAF0F3] sm:self-auto dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5] dark:hover:bg-[#15303B]"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Copy Article Link</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Hero Cover Image (Eager + High Priority + Explicit Aspect Ratio) */}
        {post.coverImage && (
          <figure className="mx-auto mt-8 max-w-4xl">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#DCE7EC] shadow-sm dark:border-[#18353F] dark:bg-[#122933]">
              <SmartImage
                src={post.coverImage}
                alt={post.coverAlt || post.title}
                width={1120}
                height={630}
                sizes="(max-width: 896px) 100vw, 896px"
                priority
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
            {post.coverAlt && (
              <figcaption className="mt-2.5 text-center text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                {post.coverAlt}
              </figcaption>
            )}
          </figure>
        )}

        {/* Two-Column Editorial Reading Layout: Sticky ToC + Body */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Desktop Sticky Table of Contents & Quick Tools Sidebar */}
          {toc.length > 0 && (
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-24 space-y-6">
                <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0B1F29] dark:text-white">
                    <List className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                    <span>In This Guide</span>
                  </p>
                  <nav aria-label="Table of contents" className="mt-3.5">
                    <ul className="space-y-2 border-l border-[#DCE6EC] pl-3 dark:border-[#18353F]">
                      {toc.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => scrollToHeading(item.id)}
                            className="cursor-pointer text-left text-xs leading-snug text-[#426273] transition-colors hover:text-[#0F766E] dark:text-[#84A5B4] dark:hover:text-[#2DD4BF]"
                          >
                            {item.text}
                          </button>
                        </li>
                      ))}
                      {post.faqs && post.faqs.length > 0 && (
                        <li>
                          <button
                            type="button"
                            onClick={() => scrollToHeading('article-faq')}
                            className="cursor-pointer text-left text-xs leading-snug text-[#426273] transition-colors hover:text-[#0F766E] dark:text-[#84A5B4] dark:hover:text-[#2DD4BF]"
                          >
                            Frequently Asked Questions
                          </button>
                        </li>
                      )}
                    </ul>
                  </nav>
                </div>

                {relatedTools.length > 0 && (
                  <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0B1F29] dark:text-white">
                      <Wrench className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                      <span>Tools Used</span>
                    </p>
                    <ul className="mt-3 space-y-2">
                      {relatedTools.slice(0, 4).map((tool) => (
                        <li key={tool.slug}>
                          <a
                            href={`/tools/${tool.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigateTool(tool.slug);
                            }}
                            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#193A4A] transition-colors hover:bg-[#EAF0F3] hover:text-[#0F766E] dark:text-[#D4E6EB] dark:hover:bg-[#122933] dark:hover:text-[#2DD4BF]"
                          >
                            <span className="truncate">{tool.name}</span>
                            <ArrowRight className="h-3 w-3 shrink-0" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* Main Reading Column */}
          <div className={toc.length > 0 ? 'lg:col-span-9' : 'mx-auto max-w-3xl lg:col-span-12'}>
            {/* Mobile Collapsible Table of Contents */}
            {toc.length > 0 && (
              <div className="mb-8 rounded-xl border border-[#C8D6DE] bg-white lg:hidden dark:border-[#18353F] dark:bg-[#0C1C23]">
                <button
                  type="button"
                  aria-expanded={mobileTocOpen}
                  onClick={() => setMobileTocOpen((prev) => !prev)}
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-xs font-semibold text-[#0B1F29] dark:text-white"
                >
                  <span className="flex items-center gap-2">
                    <List className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                    <span>Jump to Section ({toc.length})</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileTocOpen && (
                  <ul className="space-y-1.5 border-t border-[#DCE6EC] px-4 py-3 dark:border-[#18353F]">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => scrollToHeading(item.id)}
                          className="cursor-pointer py-1 text-left text-xs text-[#426273] hover:text-[#0F766E] dark:text-[#84A5B4] dark:hover:text-[#2DD4BF]"
                        >
                          {item.text}
                        </button>
                      </li>
                    ))}
                    {post.faqs && post.faqs.length > 0 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => scrollToHeading('article-faq')}
                          className="cursor-pointer py-1 text-left text-xs text-[#426273] hover:text-[#0F766E] dark:text-[#84A5B4] dark:hover:text-[#2DD4BF]"
                        >
                          Frequently Asked Questions
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            )}

            {/* Editorial Prose Body */}
            <div className="mx-auto max-w-[72ch] space-y-6 text-[1.06rem] leading-[1.82] text-[#223F4F] dark:text-[#C0D5DF]">
              {blocks.map((block, idx) => {
                if (block.type === 'h2') {
                  return (
                    <h2
                      key={idx}
                      id={block.id}
                      className="font-display scroll-mt-24 pt-6 text-2xl font-bold leading-snug tracking-tight text-[#0B1F29] sm:text-[1.7rem] dark:text-white"
                    >
                      {block.text}
                    </h2>
                  );
                }

                if (block.type === 'h3') {
                  return (
                    <h3
                      key={idx}
                      className="font-display pt-3 text-xl font-semibold leading-snug text-[#0E2836] dark:text-[#E6F7F5]"
                    >
                      {block.text}
                    </h3>
                  );
                }

                if (block.type === 'blockquote') {
                  return (
                    <blockquote
                      key={idx}
                      className="my-6 rounded-r-xl border-l-4 border-[#0F766E] bg-white px-5 py-4 font-serif text-[1.08rem] leading-relaxed text-[#0E2836] shadow-xs dark:border-[#2DD4BF] dark:bg-[#0C1C23] dark:text-[#E6F7F5]"
                    >
                      {renderInline(block.text)}
                    </blockquote>
                  );
                }

                if (block.type === 'ul') {
                  return (
                    <ul
                      key={idx}
                      className="my-4 list-disc space-y-2.5 pl-6 marker:text-[#0F766E] dark:marker:text-[#2DD4BF]"
                    >
                      {block.items.map((item, j) => (
                        <li key={j} className="pl-1">
                          {renderInline(item)}
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === 'ol') {
                  return (
                    <ol
                      key={idx}
                      className="my-4 list-decimal space-y-2.5 pl-6 marker:font-semibold marker:text-[#0F766E] dark:marker:text-[#2DD4BF]"
                    >
                      {block.items.map((item, j) => (
                        <li key={j} className="pl-1">
                          {renderInline(item)}
                        </li>
                      ))}
                    </ol>
                  );
                }

                if (block.type === 'table') {
                  return (
                    <div
                      key={idx}
                      className="my-8 overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white shadow-xs dark:border-[#18353F] dark:bg-[#0C1C23]"
                    >
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b border-[#C8D6DE] bg-[#0B1F29] text-white dark:border-[#244B58] dark:bg-[#122933]">
                              {block.headers.map((header, hIdx) => (
                                <th
                                  key={hIdx}
                                  scope="col"
                                  className={`px-4 py-3 text-xs font-semibold tracking-wide ${
                                    block.aligns[hIdx] === 'right'
                                      ? 'text-right'
                                      : block.aligns[hIdx] === 'center'
                                        ? 'text-center'
                                        : 'text-left'
                                  }`}
                                >
                                  {header}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
                            {block.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className={
                                  rIdx % 2 === 1
                                    ? 'bg-[#F4F8FA] dark:bg-[#0F232C]/60'
                                    : 'bg-white dark:bg-[#0C1C23]'
                                }
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-4 py-3 text-[13.5px] leading-snug text-[#223F4F] dark:text-[#C0D5DF] ${
                                      cIdx === 0
                                        ? 'font-medium text-[#0B1F29] dark:text-white'
                                        : ''
                                    } ${
                                      block.aligns[cIdx] === 'right'
                                        ? 'text-right font-mono tabular-nums'
                                        : block.aligns[cIdx] === 'center'
                                          ? 'text-center'
                                          : 'text-left'
                                    }`}
                                  >
                                    {renderInline(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                }

                return <p key={idx}>{renderInline(block.text)}</p>;
              })}
            </div>

            {/* Mobile/End Quick Tools Banner */}
            {relatedTools.length > 0 && (
              <section
                aria-label="Tools referenced in this guide"
                className="mx-auto mt-10 max-w-[72ch] rounded-2xl border border-[#C8D6DE] bg-[#EAF0F3]/80 p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0F232C]/70"
              >
                <h2 className="font-display text-base font-bold text-[#0B1F29] dark:text-white">
                  Free Toolmira Tools Mentioned in This Article
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {relatedTools.map((tool) => (
                    <a
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateTool(tool.slug);
                      }}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#C8D6DE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0E2836] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-[#ECFDF5] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
                    >
                      <span className="truncate">{tool.name}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Expandable FAQ Accordion Section */}
            {post.faqs && post.faqs.length > 0 && (
              <section
                id="article-faq"
                aria-labelledby="article-faq-heading"
                className="mx-auto mt-12 max-w-[72ch] scroll-mt-24 border-t border-[#C8D6DE] pt-10 dark:border-[#18353F]"
              >
                <h2
                  id="article-faq-heading"
                  className="font-display text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white"
                >
                  Frequently Asked Questions
                </h2>
                <div className="mt-5 divide-y divide-[#C8D6DE] overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white dark:divide-[#18353F] dark:border-[#18353F] dark:bg-[#0C1C23]">
                  {post.faqs.map((faq, idx) => {
                    const isOpen = openFaqIdx === idx;
                    return (
                      <div key={idx}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${idx}`}
                          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0B1F29] transition-colors hover:bg-[#F4F8FA] sm:text-[15px] dark:text-white dark:hover:bg-[#122933]/70"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-[#0F766E] transition-transform duration-200 dark:text-[#2DD4BF] ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div
                            id={`faq-panel-${idx}`}
                            className="px-5 pb-5 text-sm leading-relaxed text-[#385768] dark:text-[#B5CCD6]"
                          >
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Editorial Author Box */}
            <section
              aria-label="About the author"
              className="mx-auto mt-12 max-w-[72ch] rounded-2xl border border-[#C8D6DE] bg-white p-6 dark:border-[#18353F] dark:bg-[#0C1C23]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0F766E] font-display text-lg font-bold text-white"
                >
                  {getAuthorInitials(post)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF]">
                    Written by
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                    <h3 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                      {post.authorName}
                    </h3>
                    {post.authorRole && (
                      <span className="text-xs font-medium text-[#5A7A8A] dark:text-[#84A5B4]">
                        {post.authorRole}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#426273] dark:text-[#A5C1CE]">
                    {post.authorBio ||
                      'Contributing writer at Toolmira sharing practical guides on image optimization, web performance, and search-friendly publishing.'}
                  </p>
                  {post.authorWebsite && (
                    <a
                      href={post.authorWebsite}
                      target="_blank"
                      rel="ugc noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                    >
                      <span>Reference / Website ({getHostnameLabel(post.authorWebsite)})</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </article>

      {/* Related Articles Grid */}
      {relatedArticles.length > 0 && (
        <section
          aria-labelledby="related-articles-heading"
          className="mt-16 border-t border-[#C8D6DE] pt-12 dark:border-[#18353F]"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="related-articles-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white"
            >
              Related Articles You Might Enjoy
            </h2>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onNavigateBlogIndex();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
            >
              <span>View All Guides</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedArticles.map((rel) => {
              const relSlug = getPostSlug(rel);
              return (
                <a
                  key={rel.id}
                  href={`/blog/${relSlug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateBlogPost(relSlug);
                  }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white transition-colors hover:border-[#0F766E]/60 dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#2DD4BF]/50"
                >
                  {rel.coverImage && (
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
                      <SmartImage
                        src={rel.coverImage}
                        alt={rel.coverAlt || rel.title}
                        width={800}
                        height={500}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                      <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        {rel.category}
                      </span>{' '}
                      · {rel.readTime}
                    </p>
                    <h3 className="font-display mt-2 text-base font-semibold leading-snug text-[#0B1F29] group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#2DD4BF]">
                      {rel.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                      {rel.excerpt}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Per-Article Community Discussion */}
      <div className="mt-16 border-t border-[#C8D6DE] pt-12 dark:border-[#18353F]">
        <CommentSection
          targetId={post.id}
          heading="Comments on This Article"
          subheading="Ask a question, share your own benchmark, or add a helpful resource for readers."
        />
      </div>
    </div>
  );
}
