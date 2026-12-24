import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Loader2,
  MessageSquare,
  PenSquare,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { CommunityBlogPost, CommunityComment } from '../types/tools';

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getHostnameLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

interface CommentSectionProps {
  targetId: string;
  heading?: string;
  subheading?: string;
}

export function CommentSection({
  targetId,
  heading = 'Community Discussion & Comments',
  subheading = 'Share feedback, ask a question, or leave your website link alongside helpful tool tips.',
}: CommentSectionProps) {
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [authorName, setAuthorName] = useState('');
  const [authorWebsite, setAuthorWebsite] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successNote, setSuccessNote] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetch(`/api/community/comments?targetId=${encodeURIComponent(targetId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.comments)) {
          setComments(data.comments);
        }
      })
      .catch(() => {
        // Keep current list on transient error
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [targetId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccessNote('');

    if (authorName.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please write a comment of at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/community/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetId,
          authorName: authorName.trim(),
          authorWebsite: authorWebsite.trim(),
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not post comment.');
      }

      if (data.comment) {
        setComments((prev) => [data.comment as CommunityComment, ...prev]);
      }
      setAuthorName('');
      setAuthorWebsite('');
      setMessage('');
      setSuccessNote('Your comment has been published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post comment right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Write Comment Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-[#121215]"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400">
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>Open Discussion</span>
        </div>
        <h3 className="font-display mt-2 text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          {heading}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {subheading}
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={`comment-name-${targetId}`}
              className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
            >
              Your Name
            </label>
            <input
              id={`comment-name-${targetId}`}
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g., Bilal Ahmed"
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div>
            <label
              htmlFor={`comment-website-${targetId}`}
              className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
            >
              Website Link (Optional)
            </label>
            <input
              id={`comment-website-${targetId}`}
              type="url"
              value={authorWebsite}
              onChange={(e) => setAuthorWebsite(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Published cleanly with rel=&quot;ugc noopener noreferrer&quot; attribution.
            </p>
          </div>

          <div>
            <label
              htmlFor={`comment-message-${targetId}`}
              className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
            >
              Comment
            </label>
            <textarea
              id={`comment-message-${targetId}`}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your experience, feedback, or SEO tip..."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          {successNote && (
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="h-4 w-4 shrink-0" />
              <span>{successNote}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Posting...</span>
              </>
            ) : (
              <span>Post Comment</span>
            )}
          </button>
        </div>
      </form>

      {/* Comments Feed */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <h4 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Recent Comments
          </h4>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70" />
            <div className="h-24 animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70" />
          </div>
        ) : comments.length > 0 ? (
          <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#121215]">
            {comments.map((comment) => (
              <div key={comment.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                      {comment.authorName}
                    </span>
                    {comment.authorWebsite && (
                      <>
                        <span aria-hidden="true" className="text-zinc-400">
                          ·
                        </span>
                        <a
                          href={comment.authorWebsite}
                          target="_blank"
                          rel="ugc noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-rose-600 hover:underline dark:text-rose-400"
                        >
                          <span>{getHostnameLabel(comment.authorWebsite)}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      </>
                    )}
                  </div>
                  <time
                    dateTime={comment.createdAt}
                    className="tabular-nums text-zinc-500 dark:text-zinc-400"
                  >
                    {formatShortDate(comment.createdAt)}
                  </time>
                </div>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {comment.message}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-[#121215]">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No comments yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Start the conversation using the form on the left.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

interface CommunityPreviewBandProps {
  blogs: CommunityBlogPost[];
  onOpenBlogPage: (postId?: string, openComposer?: boolean) => void;
}

export function CommunityPreviewBand({
  blogs,
  onOpenBlogPage,
}: CommunityPreviewBandProps) {
  const featured = blogs.slice(0, 3);

  return (
    <section
      id="community"
      aria-labelledby="community-heading"
      className="border-t border-zinc-200 bg-[#F8F9FA] dark:border-zinc-800 dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        {/* Community Guest Blogs Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
              Community Blog &amp; Guest Publishing
            </p>
            <h2
              id="community-heading"
              className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
            >
              Publish Your Own Blog &amp; Share Your Website Link
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Read tutorials written by creators and webmasters—or contribute your own article with
              author credit and a website link.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenBlogPage(undefined, true)}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
            >
              <PenSquare className="h-4 w-4" />
              <span>Write a Blog Post</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenBlogPage(undefined, false)}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <span>Browse All Posts</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 3 Latest Community Blog Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featured.map((post) => (
            <article
              key={post.id}
              onClick={() => onOpenBlogPage(post.id, false)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-600"
            >
              {post.coverImage && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time>
                </div>
                <h3 className="font-display mt-2.5 text-lg font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-rose-600 dark:text-zinc-50 dark:group-hover:text-rose-400">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3.5 text-xs dark:border-zinc-800/80">
                  <span className="truncate pr-2 text-zinc-600 dark:text-zinc-400">
                    By <strong className="font-medium text-zinc-900 dark:text-zinc-200">{post.authorName}</strong>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-950 dark:text-zinc-100">
                    <span>Read</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Site-Wide Comment & Discussion Section */}
        <div className="mt-16 border-t border-zinc-200 pt-14 dark:border-zinc-800">
          <CommentSection
            targetId="site-general"
            heading="Leave a Comment & Share Your Site"
            subheading="Tell us which image or SEO tool you use most, request a new utility, or share your website link with the community."
          />
        </div>
      </div>
    </section>
  );
}

interface CommunityBlogPageProps {
  blogs: CommunityBlogPost[];
  initialSelectedId: string | null;
  initialComposerOpen: boolean;
  onBlogCreated: (blog: CommunityBlogPost) => void;
  onBackHome: () => void;
}

const BLOG_CATEGORIES = [
  'All',
  'Image Optimization',
  'SEO & Monetization',
  'Photo Editing',
  'Creator Tips',
  'Web Performance',
];

export function CommunityBlogPage({
  blogs,
  initialSelectedId,
  initialComposerOpen,
  onBlogCreated,
  onBackHome,
}: CommunityBlogPageProps) {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialSelectedId);
  const [composerOpen, setComposerOpen] = useState<boolean>(initialComposerOpen);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Composer Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('SEO & Monetization');
  const [authorName, setAuthorName] = useState('');
  const [authorWebsite, setAuthorWebsite] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [coverFileName, setCoverFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [polishing, setPolishing] = useState(false);
  const [formError, setFormError] = useState('');
  const [publishedBanner, setPublishedBanner] = useState('');

  useEffect(() => {
    setSelectedPostId(initialSelectedId);
  }, [initialSelectedId]);

  useEffect(() => {
    setComposerOpen(initialComposerOpen);
  }, [initialComposerOpen]);

  const selectedPost = useMemo(
    () => blogs.find((b) => b.id === selectedPostId) || null,
    [blogs, selectedPostId]
  );

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((post) => {
      if (categoryFilter !== 'All' && post.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q)
      );
    });
  }, [blogs, categoryFilter, searchQuery]);

  const handleCoverUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid PNG, JPG, or WebP cover image.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setFormError('Please upload a cover image smaller than 2.5 MB.');
      return;
    }
    setFormError('');
    setCoverFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAiPolish = async () => {
    if (!title.trim() && !content.trim()) {
      setFormError('Enter a blog title or rough notes first so AI can polish your article.');
      return;
    }
    setPolishing(true);
    setFormError('');
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId: 'guest-blog-polish',
          prompt: `Title: ${title.trim() || 'Creator Tips'}\nCategory: ${category}\nDraft Notes:\n${content.trim() || title.trim()}`,
          tone: 'Editorial',
          length: 'Medium',
          language: 'English',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not polish draft right now.');
      }
      if (data.output) {
        setContent(String(data.output));
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to polish draft.');
    } finally {
      setPolishing(false);
    }
  };

  const handlePublishBlog = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    setPublishedBanner('');

    if (title.trim().length < 5) {
      setFormError('Please enter a descriptive blog title (at least 5 characters).');
      return;
    }
    if (authorName.trim().length < 2) {
      setFormError('Please enter your author name.');
      return;
    }
    if (content.trim().length < 40) {
      setFormError('Please write at least 40 characters of original blog content.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/community/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          category,
          authorName: authorName.trim(),
          authorWebsite: authorWebsite.trim(),
          content: content.trim(),
          coverImage: coverImage || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not publish blog post.');
      }

      const created = data.blog as CommunityBlogPost;
      onBlogCreated(created);
      setTitle('');
      setAuthorName('');
      setAuthorWebsite('');
      setContent('');
      setCoverImage('');
      setCoverFileName('');
      setComposerOpen(false);
      setSelectedPostId(created.id);
      setPublishedBanner('Your blog post is now live in the Community Blog!');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to publish blog right now.');
    } finally {
      setSubmitting(false);
    }
  };

  // Single Blog Article Reader View + Per-Article Comments
  if (selectedPost) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedPostId(null);
              setPublishedBanner('');
            }}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Community Blog</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedPostId(null);
              setComposerOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950"
          >
            <PenSquare className="h-3.5 w-3.5" />
            <span>Write Your Own Blog</span>
          </button>
        </div>

        {publishedBanner && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <Check className="h-4 w-4 shrink-0" />
            <span>{publishedBanner}</span>
          </div>
        )}

        <article className="mt-8">
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-rose-600 dark:text-rose-400">
              {selectedPost.category}
            </span>
            <span aria-hidden="true">·</span>
            <span>{selectedPost.readTime}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={selectedPost.publishedAt}>
              Published {formatShortDate(selectedPost.publishedAt)}
            </time>
          </div>

          <h1 className="font-display mt-3 text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
            {selectedPost.title}
          </h1>

          {/* Author Attribution & Website Backlink Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-200 py-4 text-sm dark:border-zinc-800">
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Written by </span>
              <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
                {selectedPost.authorName}
              </strong>
            </div>

            {selectedPost.authorWebsite && (
              <a
                href={selectedPost.authorWebsite}
                target="_blank"
                rel="ugc noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                <span>Visit Author Website ({getHostnameLabel(selectedPost.authorWebsite)})</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          {selectedPost.coverImage && (
            <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              <img
                src={selectedPost.coverImage}
                alt={selectedPost.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="mt-8 space-y-5 text-base leading-8 text-zinc-700 dark:text-zinc-300">
            {selectedPost.content.split(/\n{2,}/).map((paragraph, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        {/* Per-Article Comment Section */}
        <div className="mt-14 border-t border-zinc-200 pt-12 dark:border-zinc-800">
          <CommentSection
            targetId={selectedPost.id}
            heading="Comments on This Article"
            subheading="Reply to the author, share additional insights, or link to a relevant resource."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end dark:border-zinc-800">
        <div className="max-w-2xl">
          <button
            type="button"
            onClick={onBackHome}
            className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Tools Home</span>
          </button>
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
            Open Creator Journal &amp; Guest Articles
          </p>
          <h1 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
            Community Blog &amp; Article Publisher
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Write and publish original tutorials on photo editing, SEO, or website growth—complete
            with author attribution and your website link.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 lg:self-auto"
        >
          {composerOpen ? <X className="h-4 w-4" /> : <PenSquare className="h-4 w-4" />}
          <span>{composerOpen ? 'Close Editor' : 'Write & Publish Blog'}</span>
        </button>
      </div>

      {/* Built-In Blog Writer & Publisher Form */}
      {composerOpen && (
        <form
          onSubmit={handlePublishBlog}
          className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-[#121215]"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center dark:border-zinc-800">
            <div>
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-zinc-50">
                Write a New Community Blog Post
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Publish original, helpful content. Author website links are attributed cleanly with
                rel=&quot;ugc noopener noreferrer&quot;.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAiPolish}
              disabled={polishing}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:border-zinc-400 hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              {polishing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Polishing Draft...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  <span>Polish Draft with AI</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="blog-title-input"
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                Blog Headline
              </label>
              <input
                id="blog-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 5 Ways WebP Compression Improved Our Mobile Search Traffic"
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label
                htmlFor="blog-author-input"
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                Author Name
              </label>
              <input
                id="blog-author-input"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your full name or studio"
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label
                htmlFor="blog-website-input"
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                Your Website Link (Optional Backlink)
              </label>
              <input
                id="blog-website-input"
                type="url"
                value={authorWebsite}
                onChange={(e) => setAuthorWebsite(e.target.value)}
                placeholder="https://yourblog.com"
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label
                htmlFor="blog-category-input"
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                Category
              </label>
              <select
                id="blog-category-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                {BLOG_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="blog-cover-upload"
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                Cover Photo (Optional)
              </label>
              <div className="mt-1.5 flex items-center gap-3">
                <label
                  htmlFor="blog-cover-upload"
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{coverFileName ? 'Change Cover' : 'Upload Cover Image'}</span>
                </label>
                <input
                  id="blog-cover-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCoverUpload}
                  className="sr-only"
                />
                {coverFileName && (
                  <span className="truncate text-xs text-zinc-500">{coverFileName}</span>
                )}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="blog-content-input"
                className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
              >
                Article Body
              </label>
              <textarea
                id="blog-content-input"
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your full tutorial, guide, or case study here (separate paragraphs with blank lines)..."
                className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white p-3.5 text-sm leading-relaxed text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-4 text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-zinc-950 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-600 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <span>Publish Blog Now</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Toolbar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter community blogs"
          className="flex items-center gap-1 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#121215]"
        >
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                categoryFilter === cat
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles or authors..."
            aria-label="Search community articles"
            className="min-h-[42px] w-full rounded-xl border border-zinc-200 bg-white py-2 pr-4 pl-10 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-rose-600 focus:outline-none dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Published Blog Posts Grid */}
      {filteredBlogs.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredBlogs.map((post) => (
            <article
              key={post.id}
              onClick={() => setSelectedPostId(post.id)}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-600"
            >
              {post.coverImage && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.publishedAt}>{formatShortDate(post.publishedAt)}</time>
                </div>

                <h2 className="font-display mt-3 text-xl font-semibold leading-snug text-zinc-950 transition-colors group-hover:text-rose-600 dark:text-zinc-50 dark:group-hover:text-rose-400">
                  {post.title}
                </h2>

                <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {post.excerpt}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs dark:border-zinc-800/80">
                  <div className="min-w-0 truncate pr-2 text-zinc-600 dark:text-zinc-400">
                    <span>By {post.authorName}</span>
                    {post.authorWebsite && (
                      <span className="ml-1.5 text-rose-600 dark:text-rose-400">
                        · {getHostnameLabel(post.authorWebsite)}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-950 dark:text-zinc-100">
                    <span>Read</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-[#121215]">
          <p className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-100">
            No articles match your filter
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Reset your search or publish the first article in this category.
          </p>
        </div>
      )}
    </div>
  );
}
