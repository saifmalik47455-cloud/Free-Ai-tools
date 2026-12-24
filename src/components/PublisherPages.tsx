import React, { useState } from 'react';
import { ArrowLeft, Check, Loader2, Mail, ShieldCheck } from 'lucide-react';
import type { StaticPageRoute } from '../types/tools';
import { SmartImage } from './SmartImage';

interface PublisherPageViewProps {
  route: Exclude<StaticPageRoute, 'home' | 'blog' | 'gallery' | 'stock' | 'maps' | 'workspace'>;
  onNavigate: (route: StaticPageRoute) => void;
}

const TRUST_TABS: { id: Exclude<StaticPageRoute, 'home' | 'blog' | 'gallery' | 'stock' | 'maps' | 'workspace'>; label: string }[] = [
  { id: 'about', label: 'About Us' },
  { id: 'privacy-policy', label: 'Privacy Policy' },
  { id: 'disclaimer', label: 'Disclaimer' },
  { id: 'terms-and-conditions', label: 'Terms & Conditions' },
  { id: 'contact', label: 'Contact Us' },
];

export function PublisherPageView({ route, onNavigate }: PublisherPageViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [referenceId, setReferenceId] = useState('');
  const [contactError, setContactError] = useState('');

  const handleContactSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setContactError('');
    setReferenceId('');

    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setContactError(
        'Please enter your name, a valid email address, and a message of at least 10 characters.'
      );
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not submit inquiry.');
      }
      setReferenceId(String(data.referenceId || 'KFT-RECEIVED'));
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5A7A8A] transition-colors hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </button>

      {/* Clean Navigation Tabs Across All AdSense-Required Publisher Pages */}
      <nav
        aria-label="Publisher policy pages"
        className="mt-5 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[#C8D6DE] bg-white p-1.5 dark:border-[#18353F] dark:bg-[#0C1C23]"
      >
        {TRUST_TABS.map((tab) => {
          const active = route === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                  : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-[#E6F7F5]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Dedicated Full-Page Document Container */}
      <article className="mt-8 rounded-2xl border border-[#C8D6DE] bg-white p-6 text-sm leading-7 text-[#284C5E] sm:p-10 dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#B5CCD6]">
        {route === 'about' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Publisher Profile
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
                About Kinoform Tools
              </h1>
            </div>

            <div className="aspect-[21/9] w-full overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#DCE7EC] dark:border-[#18353F] dark:bg-[#122933]">
              <SmartImage
                src="/src/assets/images/tools_computer_workspace_1798129338100.webp"
                alt="Minimalist computer editing studio where Kinoform Tools utilities are designed"
                width={1120}
                height={480}
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <p>
              Kinoform Tools is an independent web utility and editorial publishing platform built
              for photographers, bloggers, marketers, e-commerce sellers, and small web teams. Our
              mission is to provide fast, dependable photo enhancement, WebP compression, technical
              SEO metadata builders, single-image showcase pages, and creative workspace tools
              directly in the browser—free of paywalls and clutter.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              What You Can Use on Kinoform Tools
            </h2>
            <p>
              Our platform brings together 21 dedicated tool pages across Image Studio (AI Photo
              Enhancer with live Before/After split view, Web Page Image Converter, 2× HD Upscaler,
              WebP Compressor, Social Media &amp; OpenGraph Resizer, Watermark Studio, Format
              Converter, and Color Palette Extractor), AI Writing &amp; Translation (AI Language
              Translator with 20+ languages including Arabic &amp; Urdu RTL, SEO Blog Post Writer,
              YouTube SEO Pack, and Social Caption Studio), SEO &amp; Growth (Live Website SEO
              &amp; Speed Audit, Off-Page SEO Toolkit, Technical SEO Suite, Meta &amp; JSON-LD
              Architect, Google SERP Preview, Robots.txt &amp; XML Sitemap Builder, Backlink
              Outreach Writer, and Backlink Embed Widget), and Readability Utilities—plus a
              14-photo Image Gallery where every photograph has its own SEO page, a Free Stock
              Photos &amp; Videos library, a Community Blog, an interactive Google Maps Location
              Explorer, and a connected Google Workspace Hub.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              How Our Privacy-First Engine Works
            </h2>
            <p>
              Standard photo editing runs locally inside your browser via HTML5 Canvas. Your images
              stay on your device while you adjust clarity, sharpness, exposure, resizing, format
              conversion, or watermarks. Optional cloud sign-in enables private synced notes, saved
              tools, and saved map pins, while Google Workspace integrations (Calendar, Forms, Chat)
              keep authorization tokens strictly in memory for the current session only.
            </p>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#C8D6DE] bg-[#EAF0F3] p-4 sm:grid-cols-2 dark:border-[#18353F] dark:bg-[#122933]/50">
              <div>
                <span className="block text-xs font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                  Direct Publisher Email
                </span>
                <a
                  href="mailto:saifmalik47455@gmail.com"
                  className="text-xs font-medium text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                >
                  saifmalik47455@gmail.com
                </a>
              </div>
              <div>
                <span className="block text-xs font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                  Editorial Standards
                </span>
                <span className="text-xs text-[#426273] dark:text-[#84A5B4]">
                  Original guides, human-reviewed tools, and transparent ad policies.
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-[#C8D6DE] pt-6 dark:border-[#18353F]">
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="cursor-pointer rounded-lg bg-[#0B1F29] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] dark:bg-[#DCE7EC] dark:text-[#0B1F29]"
              >
                Browse Image Gallery
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="cursor-pointer rounded-lg border border-[#B0C4CF] px-4 py-2 text-xs font-semibold text-[#193A4A] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
              >
                Contact Our Team
              </button>
              <button
                type="button"
                onClick={() => onNavigate('privacy-policy')}
                className="cursor-pointer rounded-lg border border-[#B0C4CF] px-4 py-2 text-xs font-semibold text-[#193A4A] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
              >
                Read Privacy Policy
              </button>
            </div>
          </div>
        )}

        {route === 'privacy-policy' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Last Updated: December 2026
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
                Privacy Policy
              </h1>
            </div>

            <p>
              Kinoform Tools respects your privacy and keeps data collection minimal, transparent,
              and strictly tied to features you choose to use. This original Privacy Policy explains
              how information is handled across our browser image studio, AI tools, image gallery,
              Google Sign-In / Workspace integrations, Google Maps explorer, community features, and
              advertising placements.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              1. Local Image Processing &amp; Transient AI Requests
            </h2>
            <p>
              All standard photo enhancements, HDR clarity adjustments, sharpening, 2× upscaling,
              WebP/JPEG/PNG compression, watermarking, resizing, format conversion, and color palette
              extraction run directly inside your browser using HTML5 Canvas. We do not upload or
              retain personal photos during local editing. When you explicitly click an AI action
              (such as AI Auto-Enhance or AI SEO writing), only the prompt or downscaled image for
              that request is transmitted securely for real-time generation and is never stored in
              our database afterward.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              2. Browser Local Storage (Preferences &amp; Bookmarks)
            </h2>
            <p>
              We store your Light/Dark mode theme preference (<code>kinoform_theme</code>) and
              bookmarked tool shortcuts (<code>kinoform_saved_tools</code>) locally in your
              browser&apos;s <code>localStorage</code> so the site remembers your display choices
              between visits. You may clear this data anytime through your browser settings.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              3. Google Sign-In, Cloud Database &amp; Google Workspace Permissions
            </h2>
            <p>
              Signing in with Google via Firebase Authentication is completely optional. When you
              choose to sign in, your user ID scopes private cloud records—saved tools, personal
              creator notes, and saved map pins—in Cloud Firestore so only your account can read or
              modify them. If you connect the Workspace Hub (Google Calendar, Google Drive/Forms,
              and Google Chat), requests run directly from your browser using short-lived OAuth
              access tokens held strictly in memory (never written to <code>localStorage</code> or
              our server database). Every Workspace write action requires an explicit confirmation
              click, and you can revoke access anytime at{' '}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0F766E] underline dark:text-[#2DD4BF]"
              >
                Google Account Permissions
              </a>
              .
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              4. Google Maps Platform &amp; Optional Location Access
            </h2>
            <p>
              When you visit the Maps &amp; Pins page, search queries and place selections are
              processed directly by the Google Maps JavaScript API and Places API (New). Browser
              geolocation is only requested when you explicitly press &ldquo;Use My Location&rdquo;
              and can be declined at any time. Use of Google Maps is also subject to the{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0F766E] underline dark:text-[#2DD4BF]"
              >
                Google Privacy Policy
              </a>
              .
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              5. Community Blog Posts, Comments &amp; Voluntary Contact Form
            </h2>
            <p>
              Display names, messages, and optional website URLs submitted in the Community Blog or
              public comment forms become publicly visible and mark outbound links with{' '}
              <code>rel=&quot;ugc noopener noreferrer&quot;</code>. Please never post passwords,
              phone numbers, or sensitive private details publicly. Messages submitted via our
              Contact Us form are used exclusively to respond to your inquiry.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              6. Cookies, Google AdSense &amp; Third-Party Advertising Partners
            </h2>
            <p>
              To help keep all browser tools free, Kinoform Tools may display advertisements served
              by Google AdSense or similar third-party ad networks. Third-party vendors, including
              Google, may use cookies (such as the DoubleClick cookie) to serve ads based on your
              prior visits to this website or other websites. You can manage or opt out of
              personalized ads at any time via{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0F766E] underline dark:text-[#2DD4BF]"
              >
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0F766E] underline dark:text-[#2DD4BF]"
              >
                aboutads.info
              </a>
              .
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              7. GDPR, CCPA Rights, Data Deletion &amp; Children&apos;s Privacy
            </h2>
            <p>
              Visitors in the EEA, UK, California, and worldwide may request access to or deletion
              of any voluntarily submitted blog post, comment, cloud note, map pin, or contact
              inquiry. You may delete saved notes and map pins directly inside the app or email us
              at{' '}
              <a
                href="mailto:saifmalik47455@gmail.com"
                className="font-medium text-[#0F766E] underline dark:text-[#2DD4BF]"
              >
                saifmalik47455@gmail.com
              </a>{' '}
              (or use our{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="cursor-pointer font-medium text-[#0F766E] underline dark:text-[#2DD4BF]"
              >
                Contact Us
              </button>{' '}
              page). Kinoform Tools does not knowingly collect personal information from children
              under age 13; if you believe a minor has posted personal data, contact us for prompt
              removal.
            </p>
          </div>
        )}

        {route === 'disclaimer' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Editorial &amp; Tool Notice
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
                Disclaimer
              </h1>
            </div>

            <p>
              All tools, tutorials, SEO benchmarks, and community blog posts published on Kinoform
              Tools are provided in good faith for general informational, educational, and creative
              productivity purposes. While we strive for accuracy and high technical quality, we
              make no guarantees regarding completeness, search engine ranking outcomes, or ad
              network approval decisions.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              1. AI-Assisted Content Review
            </h2>
            <p>
              Outputs produced by our AI writing, SEO metadata, YouTube optimization, and vision
              analysis utilities are automated drafts intended to accelerate your workflow. Users
              are solely responsible for fact-checking, editing, and verifying originality before
              publishing any generated text on external websites or client channels.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              2. Community Submissions &amp; External Links
            </h2>
            <p>
              Articles and comments contributed by community members reflect the views of their
              respective authors. External website links shared by commenters or guest authors are
              marked with <code>rel=&quot;ugc noopener noreferrer&quot;</code>. Kinoform Tools does
              not control and cannot guarantee the ongoing content, availability, or privacy
              practices of external third-party websites.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              3. Advertising &amp; Professional Advice
            </h2>
            <p>
              Nothing on this website constitutes legal, financial, or official Google Search /
              AdSense representation. Any advertising banners or sponsored placements displayed on
              the site are clearly distinguished from editorial copy and interactive controls.
            </p>
          </div>
        )}

        {route === 'terms-and-conditions' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Effective Date: December 2026
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
                Terms &amp; Conditions
              </h1>
            </div>

            <p>
              By accessing or using Kinoform Tools, you agree to be bound by these Terms &amp;
              Conditions and our Privacy Policy. If you do not agree with any part of these terms,
              please discontinue use of the website.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              1. Acceptable Use &amp; Intellectual Property
            </h2>
            <p>
              You retain 100% ownership of the photographs you enhance and the drafts you export
              using Kinoform Tools. You agree not to upload unlawful, infringing, harmful, or
              explicit material, and not to disrupt our servers through automated scraping or
              denial-of-service behavior.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              2. Community Blog &amp; Comment Guidelines
            </h2>
            <p>
              When publishing a guest blog post or posting a comment with a website link, you
              warrant that your submission is original, constructive, and free of spam, malware
              links, or defamatory claims. We reserve the right to edit or remove any user-generated
              post or link that violates Google Search spam policies or community standards.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              3. Limitation of Liability
            </h2>
            <p>
              Kinoform Tools is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
              basis without warranties of any kind. To the fullest extent permitted by law,
              Kinoform Tools shall not be liable for any indirect, incidental, or consequential
              damages resulting from the use or inability to use our tools or content.
            </p>

            <h2 className="font-display text-xl font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
              4. Updates to Terms
            </h2>
            <p>
              We may revise these Terms &amp; Conditions periodically as new tools and community
              features launch. Continued use of the website after updates are posted constitutes
              acceptance of the revised terms.
            </p>
          </div>
        )}

        {route === 'contact' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                Publisher Support &amp; Partnerships
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
                Contact Us
              </h1>
              <p className="mt-2 text-sm text-[#426273] dark:text-[#84A5B4]">
                Reach out for tool feature requests, guest blog inquiries, copyright/DMCA notices,
                advertising partnerships, or privacy requests. We review messages within 1–2
                business days.
              </p>
            </div>

            <div className="aspect-[21/8] w-full overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#DCE7EC] dark:border-[#18353F] dark:bg-[#122933]">
              <SmartImage
                src="/src/assets/images/tools_seo_publishing_1798129337843.webp"
                alt="Desktop studio setup representing Kinoform editorial support and partnerships"
                width={1120}
                height={426}
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#C8D6DE] bg-[#EAF0F3] p-4 sm:grid-cols-2 dark:border-[#18353F] dark:bg-[#122933]/50">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                <div>
                  <span className="block text-xs font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                    Direct Email Support
                  </span>
                  <a
                    href="mailto:saifmalik47455@gmail.com"
                    className="text-xs font-medium text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                  >
                    saifmalik47455@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                <div>
                  <span className="block text-xs font-semibold text-[#0B1F29] dark:text-[#ECFDF5]">
                    Compliance &amp; Moderation
                  </span>
                  <span className="text-xs text-[#426273] dark:text-[#84A5B4]">
                    DMCA, privacy deletion, and UGC comment reports handled promptly.
                  </span>
                </div>
              </div>
            </div>

            {referenceId ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                <Check className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-semibold">Message received successfully</p>
                  <p className="mt-1 text-xs">
                    Reference ID: <span className="font-mono font-semibold">{referenceId}</span>.
                    Our editorial team will follow up via email.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="page-contact-name"
                      className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]"
                    >
                      Your Name
                    </label>
                    <input
                      id="page-contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="page-contact-email"
                      className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]"
                    >
                      Email Address
                    </label>
                    <input
                      id="page-contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="page-contact-subject"
                    className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="page-contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Tool Feature Request">Tool Feature Request</option>
                    <option value="Guest Blog & Backlink Partnership">
                      Guest Blog &amp; Backlink Partnership
                    </option>
                    <option value="Privacy / Data Removal Request">
                      Privacy / Data Removal Request
                    </option>
                    <option value="Advertising / Publisher Inquiry">
                      Advertising / Publisher Inquiry
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="page-contact-message"
                    className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]"
                  >
                    Message
                  </label>
                  <textarea
                    id="page-contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your question, partnership proposal, or feedback..."
                    className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white p-3.5 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                  />
                </div>

                {contactError && (
                  <p role="alert" className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                    {contactError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-[#0B1F29] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60 dark:bg-[#DCE7EC] dark:text-[#0B1F29] dark:hover:bg-[#0D9488] dark:hover:text-white"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Message</span>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
