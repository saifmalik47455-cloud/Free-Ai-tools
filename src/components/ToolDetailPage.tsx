import React from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { StaticPageRoute, ToolDefinition } from '../types/tools';
import { AiToolWorkspace } from './AiToolWorkspace';
import { CommentSection } from './CommunityHub';
import { ImageStudio } from './ImageStudio';
import { SeoUtilityTools } from './SeoUtilityTools';
import { WatermarkStudio } from './WatermarkStudio';

interface ToolDetailPageProps {
  tool: ToolDefinition;
  allTools: ToolDefinition[];
  initialImageUrl?: string;
  initialImageName?: string;
  onNavigateTool: (slug: string) => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

export function ToolDetailPage({
  tool,
  allTools,
  initialImageUrl,
  initialImageName,
  onNavigateTool,
  onNavigateStatic,
}: ToolDetailPageProps) {
  const aiTools = allTools.filter((t) => t.workspace === 'ai-writer');

  const relatedTools = tool.relatedSlugs
    .map((slug) => allTools.find((item) => item.slug === slug))
    .filter((item): item is ToolDefinition => Boolean(item));

  const fallbackRelated =
    relatedTools.length >= 4
      ? relatedTools
      : [
          ...relatedTools,
          ...allTools.filter(
            (item) =>
              item.slug !== tool.slug && !relatedTools.some((rel) => rel.slug === item.slug)
          ),
        ].slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Semantic Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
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
        <span>{tool.category}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">{tool.name}</span>
      </nav>

      {/* Dedicated Tool Page Header */}
      <header className="mt-5 border-b border-zinc-200 pb-7 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-serif tabular-nums text-zinc-800 dark:text-zinc-200">
            {tool.index}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-rose-600 dark:text-rose-400">{tool.category}</span>
          <span aria-hidden="true">·</span>
          <span>{tool.processingLabel}</span>
        </div>

        <h1 className="font-display mt-2 max-w-3xl text-balance text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
          {tool.name}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          {tool.longDescription}
        </p>
      </header>

      {/* Dedicated Interactive Tool Workspace */}
      <section aria-label={`${tool.name} workspace`} className="mt-8">
        {tool.workspace === 'image-studio' && (
          <ImageStudio
            key={tool.slug}
            activeMode={tool.imageMode || 'enhance'}
            initialImageUrl={initialImageUrl}
            initialImageName={initialImageName}
            showModeTabs={false}
          />
        )}

        {tool.workspace === 'watermark' && (
          <WatermarkStudio
            key={tool.slug}
            initialImageUrl={initialImageUrl}
            initialImageName={initialImageName}
          />
        )}

        {tool.workspace === 'ai-writer' && (
          <AiToolWorkspace
            tool={tool}
            aiTools={aiTools}
            onSelectTool={(nextTool) => onNavigateTool(nextTool.slug)}
          />
        )}

        {tool.workspace === 'seo-utility' && (
          <SeoUtilityTools
            activeMode={tool.seoMode || 'serp-builder'}
            showModeTabs={false}
          />
        )}
      </section>

      {/* Tool-Specific How-To Guide (Rich Original SEO Content per Tool URL) */}
      <section
        aria-labelledby="tool-howto-heading"
        className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800"
      >
        <h2
          id="tool-howto-heading"
          className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
        >
          How to Use {tool.name}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {tool.howToSteps.map((step, idx) => (
            <div
              key={step}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215]"
            >
              <span className="font-serif text-sm font-medium tabular-nums text-rose-600 dark:text-rose-400">
                0{idx + 1}.
              </span>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {step}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal Linking Network: Related & Next-Step Tools */}
      <section
        aria-labelledby="related-tools-heading"
        className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Connected Workflow
            </p>
            <h2
              id="related-tools-heading"
              className="font-display mt-1 text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              Related Tools You Can Use Next
            </h2>
          </div>
          <a
            href="/gallery"
            onClick={(e) => {
              e.preventDefault();
              onNavigateStatic('gallery');
            }}
            className="text-xs font-semibold text-zinc-700 underline underline-offset-4 hover:text-rose-600 dark:text-zinc-300 dark:hover:text-rose-400"
          >
            Browse Single-Image Showcase Gallery
          </a>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {fallbackRelated.map((rel) => (
            <a
              key={rel.slug}
              href={`/tools/${rel.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateTool(rel.slug);
              }}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-600"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-serif tabular-nums">{rel.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{rel.category}</span>
                </div>
                <h3 className="font-display mt-2.5 text-base font-semibold text-zinc-950 group-hover:text-rose-600 dark:text-zinc-50 dark:group-hover:text-rose-400">
                  {rel.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {rel.shortDescription}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                <span>Open tool page</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </div>

        {/* Full Cross-Link Directory Across All Tools */}
        <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-[#121215]">
          <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-zinc-100">
            All Kinoform Tools (Direct Links)
          </h3>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2.5 text-xs">
            {allTools.map((item) => (
              <a
                key={item.slug}
                href={`/tools/${item.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateTool(item.slug);
                }}
                className={`underline-offset-4 transition-colors hover:underline ${
                  item.slug === tool.slug
                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Per-Tool Discussion & Comments */}
      <section
        aria-label={`Comments for ${tool.name}`}
        className="mt-14 border-t border-zinc-200 pt-12 dark:border-zinc-800"
      >
        <CommentSection
          targetId={`tool-${tool.slug}`}
          heading={`Comments & Tips for ${tool.name}`}
          subheading="Share your workflow settings, request improvements, or link to an example on your site."
        />
      </section>
    </div>
  );
}
