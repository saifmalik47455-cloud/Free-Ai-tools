import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, X } from 'lucide-react';
import {
  AUTHORITATIVE_RESOURCES,
  EDITORIAL_GUIDES,
  FAQ_ITEMS,
} from '../data/toolsCatalog';
import type { EditorialGuide, StaticPageRoute } from '../types/tools';
import { SmartImage } from './SmartImage';

interface TrustAndSeoSectionsProps {
  onNavigate: (route: StaticPageRoute) => void;
}

export function TrustAndSeoSections({ onNavigate }: TrustAndSeoSectionsProps) {
  const [selectedGuide, setSelectedGuide] = useState<EditorialGuide | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (!selectedGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedGuide(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedGuide]);

  return (
    <>
      {/* Original Editorial Guides Section */}
      <section
        id="guides"
        aria-labelledby="guides-heading"
        className="border-t border-[#C8D6DE] bg-white/70 dark:border-[#18353F] dark:bg-[#071318]"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
              Editorial Knowledge Base
            </p>
            <h2
              id="guides-heading"
              className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-[#0B1F29] sm:text-3xl dark:text-white"
            >
              Guides on Image Speed, Google SEO &amp; Publisher Compliance
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#426273] sm:text-base dark:text-[#84A5B4]">
              Practical playbooks written for creators, bloggers, and site owners optimizing
              visuals, structured data, backlinks, and ad-network eligibility.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            {EDITORIAL_GUIDES.map((guide) => (
              <article
                key={guide.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white transition-colors hover:border-[#B0C4CF] dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#326270]"
              >
                {guide.coverImage && (
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(guide)}
                    className="block aspect-[16/9] w-full cursor-pointer overflow-hidden bg-[#DCE7EC] text-left dark:bg-[#122933]"
                    aria-label={`Read guide: ${guide.title}`}
                  >
                    <SmartImage
                      src={guide.coverImage}
                      alt={guide.coverAlt || guide.title}
                      width={800}
                      height={450}
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>
                )}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                    <span className="font-serif tabular-nums text-[#284C5E] dark:text-[#B5CCD6]">
                      {guide.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime}</span>
                  </div>

                  <h3 className="font-display mt-3 text-xl font-semibold leading-snug tracking-tight text-[#0B1F29] dark:text-white">
                    <button
                      type="button"
                      onClick={() => setSelectedGuide(guide)}
                      className="cursor-pointer text-left transition-colors hover:text-[#0F766E] dark:hover:text-[#2DD4BF]"
                    >
                      {guide.title}
                    </button>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                    {guide.excerpt}
                  </p>
                </div>

                  <div className="mt-6 border-t border-[#DCE6EC] pt-4 dark:border-[#18353F]">
                    <button
                      type="button"
                      onClick={() => setSelectedGuide(guide)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0B1F29] transition-colors hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Read full guide</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Authoritative External References */}
          <div className="mt-14 border-t border-[#C8D6DE] pt-10 dark:border-[#18353F]">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <h3 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
                Authoritative SEO &amp; Web Standards References
              </h3>
              <span className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                Primary documentation for crawlability, page speed, and publisher trust
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AUTHORITATIVE_RESOURCES.map((ref) => (
                <a
                  key={ref.url}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-[#C8D6DE] bg-white p-4 transition-colors hover:border-[#8EA8B5] dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#2A6F72]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#5A7A8A] dark:text-[#84A5B4]">
                      <span>{ref.category}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-[#0B1F29] group-hover:text-[#0F766E] dark:text-[#ECFDF5] dark:group-hover:text-[#2DD4BF]">
                      {ref.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                    {ref.summary}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Section */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-[#C8D6DE] bg-[#EAF0F3] dark:border-[#18353F] dark:bg-[#061015]"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                Frequently Asked Questions
              </p>
              <h2
                id="faq-heading"
                className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-[#0B1F29] sm:text-3xl dark:text-white"
              >
                Privacy, Guest Blogs &amp; SEO Architecture
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                Need full legal details? Visit our dedicated{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy-policy')}
                  className="cursor-pointer font-medium text-[#0B1F29] underline underline-offset-4 hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]"
                >
                  Privacy Policy
                </button>
                ,{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('disclaimer')}
                  className="cursor-pointer font-medium text-[#0B1F29] underline underline-offset-4 hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]"
                >
                  Disclaimer
                </button>
                , or{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="cursor-pointer font-medium text-[#0B1F29] underline underline-offset-4 hover:text-[#0F766E] dark:text-[#ECFDF5] dark:hover:text-[#2DD4BF]"
                >
                  Contact Us
                </button>{' '}
                pages.
              </p>
            </div>

            <div className="divide-y divide-[#C8D6DE] rounded-2xl border border-[#C8D6DE] bg-white lg:col-span-8 dark:divide-[#18353F] dark:border-[#18353F] dark:bg-[#0C1C23]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question} className="p-5 sm:p-6">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    >
                      <span className="font-display text-base font-semibold text-[#0B1F29] dark:text-white">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#5A7A8A] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Full Editorial Guide Reader Modal */}
      {selectedGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guide-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F29]/75 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setSelectedGuide(null)}
        >
          <article
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#C8D6DE] bg-white dark:border-[#18353F] dark:bg-[#0C1C23]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-[#C8D6DE] bg-white/95 px-6 py-4 backdrop-blur-xs dark:border-[#18353F] dark:bg-[#0C1C23]/95">
              <div className="flex items-center gap-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                <span className="font-serif tabular-nums">{selectedGuide.index}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedGuide.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedGuide.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                aria-label="Close guide"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#426273] hover:bg-[#DCE7EC] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:bg-[#15303B] dark:hover:text-[#ECFDF5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {selectedGuide.coverImage && (
                <div className="mb-6 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#DCE7EC] dark:border-[#18353F] dark:bg-[#122933]">
                  <SmartImage
                    src={selectedGuide.coverImage}
                    alt={selectedGuide.coverAlt || selectedGuide.title}
                    width={1120}
                    height={630}
                    sizes="(max-width: 768px) 100vw, 768px"
                    priority
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <h2
                id="guide-modal-title"
                className="font-display text-balance text-2xl font-bold tracking-tight text-[#0B1F29] sm:text-3xl dark:text-white"
              >
                {selectedGuide.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                {selectedGuide.excerpt}
              </p>

              <div className="mt-8 space-y-6">
                {selectedGuide.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="font-display text-lg font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                      {section.heading}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[#284C5E] dark:text-[#B5CCD6]">
                      {section.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 border-t border-[#C8D6DE] pt-6 dark:border-[#18353F]">
                <h3 className="text-sm font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                  Key Action Checklist
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#284C5E] dark:text-[#B5CCD6]">
                  {selectedGuide.takeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </div>
      )}
    </>
  );
}
