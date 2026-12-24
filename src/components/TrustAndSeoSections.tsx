import React, { useEffect, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, X } from 'lucide-react';
import {
  AUTHORITATIVE_RESOURCES,
  EDITORIAL_GUIDES,
  FAQ_ITEMS,
} from '../data/toolsCatalog';
import type { EditorialGuide, StaticPageRoute } from '../types/tools';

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
        className="border-t border-zinc-200 bg-white/70 dark:border-zinc-800 dark:bg-[#0D0D10]"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
              Editorial Knowledge Base
            </p>
            <h2
              id="guides-heading"
              className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
            >
              Guides on Image Speed, Google SEO &amp; Publisher Compliance
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              Practical playbooks written for creators, bloggers, and site owners optimizing
              visuals, structured data, backlinks, and ad-network eligibility.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            {EDITORIAL_GUIDES.map((guide) => (
              <article
                key={guide.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-700"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-serif tabular-nums text-zinc-700 dark:text-zinc-300">
                      {guide.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{guide.readTime}</span>
                  </div>

                  <h3 className="font-display mt-3 text-xl font-semibold leading-snug tracking-tight text-zinc-950 dark:text-zinc-50">
                    <button
                      type="button"
                      onClick={() => setSelectedGuide(guide)}
                      className="cursor-pointer text-left transition-colors hover:text-rose-600 dark:hover:text-rose-400"
                    >
                      {guide.title}
                    </button>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {guide.excerpt}
                  </p>
                </div>

                <div className="mt-6 border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(guide)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:text-rose-600 dark:text-zinc-100 dark:hover:text-rose-400"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Read full guide</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Authoritative External References */}
          <div className="mt-14 border-t border-zinc-200 pt-10 dark:border-zinc-800">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
              <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
                Authoritative SEO &amp; Web Standards References
              </h3>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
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
                  className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-600"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      <span>{ref.category}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <h4 className="mt-2 text-sm font-semibold text-zinc-950 group-hover:text-rose-600 dark:text-zinc-100 dark:group-hover:text-rose-400">
                      {ref.title}
                    </h4>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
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
        className="border-t border-zinc-200 bg-[#F8F9FA] dark:border-zinc-800 dark:bg-[#09090B]"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                Frequently Asked Questions
              </p>
              <h2
                id="faq-heading"
                className="font-display mt-1.5 text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
              >
                Privacy, Guest Blogs &amp; SEO Architecture
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Need full legal details? Visit our dedicated{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('privacy-policy')}
                  className="cursor-pointer font-medium text-zinc-950 underline underline-offset-4 hover:text-rose-600 dark:text-zinc-100 dark:hover:text-rose-400"
                >
                  Privacy Policy
                </button>
                ,{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('disclaimer')}
                  className="cursor-pointer font-medium text-zinc-950 underline underline-offset-4 hover:text-rose-600 dark:text-zinc-100 dark:hover:text-rose-400"
                >
                  Disclaimer
                </button>
                , or{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="cursor-pointer font-medium text-zinc-950 underline underline-offset-4 hover:text-rose-600 dark:text-zinc-100 dark:hover:text-rose-400"
                >
                  Contact Us
                </button>{' '}
                pages.
              </p>
            </div>

            <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white lg:col-span-8 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#121215]">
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
                      <span className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-xs sm:p-6"
          onClick={() => setSelectedGuide(null)}
        >
          <article
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#121215]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-zinc-200 bg-white/95 px-6 py-4 backdrop-blur-xs dark:border-zinc-800 dark:bg-[#121215]/95">
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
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
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <h2
                id="guide-modal-title"
                className="font-display text-balance text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50"
              >
                {selectedGuide.title}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                {selectedGuide.excerpt}
              </p>

              <div className="mt-8 space-y-6">
                {selectedGuide.sections.map((section) => (
                  <div key={section.heading}>
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-zinc-100">
                      {section.heading}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
                      {section.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                  Key Action Checklist
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-300">
                  {selectedGuide.takeaways.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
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
