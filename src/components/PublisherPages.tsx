import React, { useState } from 'react';
import { ArrowLeft, Check, Loader2, Mail, ShieldCheck } from 'lucide-react';
import type { StaticPageRoute } from '../types/tools';

interface PublisherPageViewProps {
  route: Exclude<StaticPageRoute, 'home' | 'blog' | 'gallery'>;
  onNavigate: (route: StaticPageRoute) => void;
}

const TRUST_TABS: { id: Exclude<StaticPageRoute, 'home' | 'blog' | 'gallery'>; label: string }[] = [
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
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Home</span>
      </button>

      {/* Clean Navigation Tabs Across All AdSense-Required Publisher Pages */}
      <nav
        aria-label="Publisher policy pages"
        className="mt-5 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-zinc-200 bg-white p-1.5 dark:border-zinc-800 dark:bg-[#121215]"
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
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Dedicated Full-Page Document Container */}
      <article className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 text-sm leading-7 text-zinc-700 sm:p-10 dark:border-zinc-800 dark:bg-[#121215] dark:text-zinc-300">
        {route === 'about' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Publisher Profile
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                About Kinoform Tools
              </h1>
            </div>

            <p>
              Kinoform Tools is an independent web utility and editorial publishing platform built
              for photographers, bloggers, marketers, e-commerce sellers, and small web teams. Our
              goal is to provide fast, dependable image enhancement, WebP compression, technical SEO
              metadata builders, and AI writing workflows directly in the browser—with zero signup
              friction.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              How Our Tools Work
            </h2>
            <p>
              Our flagship Image Enhancer Studio runs pixel-level sharpening, exposure and contrast
              calibration, 2× HD upscaling, WebP/JPEG/PNG compression, and dominant color extraction
              locally inside your browser via HTML5 Canvas. That means instant previews, transparent
              file-size metrics, and strong respect for user privacy. For editorial drafting and
              vision-assisted SEO alt text, our AI studio provides structured multilingual outputs
              designed to be reviewed and refined by human editors.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              Open Community Knowledge &amp; Editorial Standards
            </h2>
            <p>
              Beyond software utilities, Kinoform Tools hosts an open Community Blog and technical
              guides covering Core Web Vitals, search crawlability, and white-hat link building. We
              welcome original tutorials and practical discussions from creators worldwide.
            </p>

            <div className="flex flex-wrap gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => onNavigate('blog')}
                className="cursor-pointer rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950"
              >
                Explore Community Blog
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Contact Our Team
              </button>
            </div>
          </div>
        )}

        {route === 'privacy-policy' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Last Updated: December 2026
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                Privacy Policy
              </h1>
            </div>

            <p>
              At Kinoform Tools, protecting visitor privacy is fundamental to how we engineer our
              browser utilities and editorial platform. This Privacy Policy explains what
              information is collected, how it is processed, and what choices you have regarding
              cookies and third-party advertising networks.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              1. Local Image Processing &amp; Transient AI Requests
            </h2>
            <p>
              All standard photo enhancement, sharpening, 2× upscaling, resizing, format conversion,
              and color palette tools execute directly inside your browser&apos;s memory using HTML5
              Canvas. We do not upload or store your personal photos during local editing. When you
              explicitly click &ldquo;Run AI Auto-Enhance &amp; SEO&rdquo; or generate AI text, the
              submitted prompt or downscaled image is transmitted securely for real-time processing
              and is not retained in our database afterward.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              2. Community Blog Posts, Comments &amp; Voluntary Submissions
            </h2>
            <p>
              When you voluntarily publish a community blog post or leave a comment, the display
              name, message, and optional website URL you enter become publicly visible on the site.
              Please avoid posting private phone numbers, passwords, or sensitive personal data in
              public comment fields.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              3. Cookies, Google AdSense &amp; Third-Party Advertising Partners
            </h2>
            <p>
              To support free access to all tools, Kinoform Tools may display advertisements served
              by Google AdSense, Adsterra, Monetag, or similar third-party ad networks. Third-party
              vendors, including Google, use cookies (such as the DoubleClick cookie) to serve ads
              based on a user&apos;s prior visits to this website or other websites on the internet.
              You may opt out of personalized advertising at any time by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-rose-600 underline dark:text-rose-400"
              >
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-rose-600 underline dark:text-rose-400"
              >
                aboutads.info
              </a>
              .
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              4. Log Files, GDPR &amp; CCPA Data Rights
            </h2>
            <p>
              Standard server logs (such as anonymized request timestamps, browser type, and
              referring pages) may be used strictly to prevent abuse and monitor uptime. Visitors in
              the EEA, UK, California, and other jurisdictions may request deletion of any
              voluntarily submitted blog post, comment, or contact inquiry by reaching out via our{' '}
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="cursor-pointer font-medium text-rose-600 underline dark:text-rose-400"
              >
                Contact Us
              </button>{' '}
              page.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              5. Children&apos;s Information
            </h2>
            <p>
              Kinoform Tools does not knowingly collect personally identifiable information from
              children under the age of 13. If you believe a minor has submitted personal details in
              a public comment, please contact us immediately for prompt removal.
            </p>
          </div>
        )}

        {route === 'disclaimer' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Editorial &amp; Tool Notice
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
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

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              1. AI-Assisted Content Review
            </h2>
            <p>
              Outputs produced by our AI writing, SEO metadata, YouTube optimization, and vision
              analysis utilities are automated drafts intended to accelerate your workflow. Users
              are solely responsible for fact-checking, editing, and verifying originality before
              publishing any generated text on external websites or client channels.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              2. Community Submissions &amp; External Links
            </h2>
            <p>
              Articles and comments contributed by community members reflect the views of their
              respective authors. External website links shared by commenters or guest authors are
              marked with <code>rel=&quot;ugc noopener noreferrer&quot;</code>. Kinoform Tools does
              not control and cannot guarantee the ongoing content, availability, or privacy
              practices of external third-party websites.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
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
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Effective Date: December 2026
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                Terms &amp; Conditions
              </h1>
            </div>

            <p>
              By accessing or using Kinoform Tools, you agree to be bound by these Terms &amp;
              Conditions and our Privacy Policy. If you do not agree with any part of these terms,
              please discontinue use of the website.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              1. Acceptable Use &amp; Intellectual Property
            </h2>
            <p>
              You retain 100% ownership of the photographs you enhance and the drafts you export
              using Kinoform Tools. You agree not to upload unlawful, infringing, harmful, or
              explicit material, and not to disrupt our servers through automated scraping or
              denial-of-service behavior.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              2. Community Blog &amp; Comment Guidelines
            </h2>
            <p>
              When publishing a guest blog post or posting a comment with a website link, you
              warrant that your submission is original, constructive, and free of spam, malware
              links, or defamatory claims. We reserve the right to edit or remove any user-generated
              post or link that violates Google Search spam policies or community standards.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
              3. Limitation of Liability
            </h2>
            <p>
              Kinoform Tools is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
              basis without warranties of any kind. To the fullest extent permitted by law,
              Kinoform Tools shall not be liable for any indirect, incidental, or consequential
              damages resulting from the use or inability to use our tools or content.
            </p>

            <h2 className="font-display text-xl font-semibold text-zinc-950 dark:text-zinc-100">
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
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                Publisher Support &amp; Partnerships
              </p>
              <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                Contact Us
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Reach out for tool feature requests, guest blog inquiries, copyright/DMCA notices,
                advertising partnerships, or privacy requests. We review messages within 1–2
                business days.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <span className="block text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                    Editorial &amp; Support Desk
                  </span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
                    Use the verified form below for fastest routing.
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <span className="block text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                    Compliance &amp; Moderation
                  </span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">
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
                      className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                    >
                      Your Name
                    </label>
                    <input
                      id="page-contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="page-contact-email"
                      className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                    >
                      Email Address
                    </label>
                    <input
                      id="page-contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="page-contact-subject"
                    className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="page-contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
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
                    className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                  >
                    Message
                  </label>
                  <textarea
                    id="page-contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your question, partnership proposal, or feedback..."
                    className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white p-3.5 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>

                {contactError && (
                  <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {contactError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-600 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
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
