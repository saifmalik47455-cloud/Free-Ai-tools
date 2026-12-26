import React from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { StaticPageRoute, ToolDefinition } from '../types/tools';
import { AiToolWorkspace } from './AiToolWorkspace';
import { CommentSection } from './CommunityHub';
import { ImageStudio } from './ImageStudio';
import { OffPageSeoToolkit } from './OffPageSeoToolkit';
import { SeoUtilityTools } from './SeoUtilityTools';
import { TechnicalSeoSuite } from './TechnicalSeoSuite';
import { TranslatorTool } from './TranslatorTool';
import { WatermarkStudio } from './WatermarkStudio';
import { WebPageImageConverter } from './WebPageImageConverter';
import { WebsiteAuditTool } from './WebsiteAuditTool';
import { SmartImage } from './SmartImage';

interface ToolDetailPageProps {
  tool: ToolDefinition;
  allTools: ToolDefinition[];
  initialImageUrl?: string;
  initialImageName?: string;
  onNavigateTool: (slug: string) => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

const STEP_IMAGES = [
  {
    src: '/src/assets/images/tools_computer_workspace_1798129338100.webp',
    alt: 'Computer workspace displaying image enhancement controls and setup',
  },
  {
    src: '/src/assets/images/tools_step_editing_1798129408442.webp',
    alt: 'Creator fine-tuning visual clarity and settings on a desktop monitor',
  },
  {
    src: '/src/assets/images/tools_seo_publishing_1798129337843.webp',
    alt: 'Modern desktop screen showing finished editorial layout ready to publish',
  },
];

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
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#E6F7F5]"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{tool.category}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[#0E2836] dark:text-[#ECFDF5]">{tool.name}</span>
      </nav>

      {/* Dedicated Tool Page Header */}
      <header className="mt-5 grid grid-cols-1 items-center gap-6 border-b border-[#C8D6DE] pb-8 lg:grid-cols-12 dark:border-[#18353F]">
        <div className={tool.coverImage ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
            <span className="font-serif tabular-nums text-[#193A4A] dark:text-[#D4E6EB]">
              {tool.index}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF]">{tool.category}</span>
            <span aria-hidden="true">·</span>
            <span>{tool.processingLabel}</span>
          </div>

          <h1 className="font-display mt-2 max-w-3xl text-balance text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
            {tool.name}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#426273] dark:text-[#84A5B4]">
            {tool.longDescription}
          </p>
        </div>

        {tool.coverImage && (
          <div className="lg:col-span-5">
            <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#DCE7EC] dark:border-[#18353F] dark:bg-[#122933]">
              <SmartImage
                src={tool.coverImage}
                alt={tool.coverAlt || tool.name}
                width={800}
                height={450}
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}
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

        {tool.workspace === 'translator' && <TranslatorTool />}

        {tool.workspace === 'site-audit' && <WebsiteAuditTool />}

        {tool.workspace === 'webpage-converter' && <WebPageImageConverter />}

        {tool.workspace === 'off-page-seo' && <OffPageSeoToolkit />}

        {tool.workspace === 'technical-seo' && <TechnicalSeoSuite />}
      </section>

      {/* Tool-Specific How-To Guide (Rich Original SEO Content per Tool URL) */}
      <section
        aria-labelledby="tool-howto-heading"
        className="mt-14 border-t border-[#C8D6DE] pt-10 dark:border-[#18353F]"
      >
        <h2
          id="tool-howto-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white"
        >
          How to Use {tool.name}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {tool.howToSteps.map((step, idx) => {
            const stepVisual = STEP_IMAGES[idx % STEP_IMAGES.length];
            return (
              <div
                key={step}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white dark:border-[#18353F] dark:bg-[#0C1C23]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
                  <SmartImage
                    src={stepVisual.src}
                    alt={stepVisual.alt}
                    width={800}
                    height={500}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <span className="font-serif text-sm font-medium tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
                    Step 0{idx + 1}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-[#284C5E] dark:text-[#B5CCD6]">
                    {step}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Internal Linking Network: Related & Next-Step Tools */}
      <section
        aria-labelledby="related-tools-heading"
        className="mt-14 border-t border-[#C8D6DE] pt-10 dark:border-[#18353F]"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Connected Workflow
            </p>
            <h2
              id="related-tools-heading"
              className="font-display mt-1 text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white"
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
            className="text-xs font-semibold text-[#284C5E] underline underline-offset-4 hover:text-[#0F766E] dark:text-[#B5CCD6] dark:hover:text-[#2DD4BF]"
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
              className="group flex flex-col justify-between rounded-2xl border border-[#C8D6DE] bg-white p-5 transition-colors hover:border-[#8EA8B5] dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#2A6F72]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                  <span className="font-serif tabular-nums">{rel.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{rel.category}</span>
                </div>
                <h3 className="font-display mt-2.5 text-base font-semibold text-[#0B1F29] group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#2DD4BF]">
                  {rel.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                  {rel.shortDescription}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                <span>Open tool page</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </div>

        {/* Full Cross-Link Directory Across All Tools */}
        <div className="mt-10 rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <h3 className="font-display text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
            All Toolmira Tools (Direct Links)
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
                    ? 'font-semibold text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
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
        className="mt-14 border-t border-[#C8D6DE] pt-12 dark:border-[#18353F]"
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
