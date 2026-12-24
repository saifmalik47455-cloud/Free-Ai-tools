import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Globe,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface AuditCheck {
  id: string;
  category: 'SEO' | 'Performance' | 'Security' | 'Accessibility';
  status: 'pass' | 'warn' | 'fail';
  label: string;
  detail: string;
}

interface WebsiteAuditReport {
  requestedUrl: string;
  finalUrl: string;
  statusCode: number;
  redirects: number;
  responseTimeMs: number;
  htmlSizeKb: number;
  isHttps: boolean;
  overallScore: number;
  scores: {
    seo: number;
    performance: number;
    security: number;
    accessibility: number;
  };
  metadata: {
    title: string;
    titleLength: number;
    description: string;
    descriptionLength: number;
    canonical: string;
    robots: string;
    viewport: string;
    lang: string;
    hasOpenGraph: boolean;
    hasTwitterCard: boolean;
    hasSchemaJsonLd: boolean;
  };
  content: {
    h1Count: number;
    h2Count: number;
    wordCount: number;
    totalImages: number;
    imagesMissingAlt: number;
    internalLinks: number;
    externalLinks: number;
    scriptTags: number;
    stylesheetTags: number;
  };
  securityHeaders: {
    hsts: boolean;
    csp: boolean;
    xContentTypeOptions: boolean;
    frameProtection: boolean;
    referrerPolicy: boolean;
  };
  checks: AuditCheck[];
  auditedAt: string;
}

function getScoreTone(score: number): { ring: string; text: string; bg: string; label: string } {
  if (score >= 85) {
    return {
      ring: 'stroke-emerald-500',
      text: 'text-emerald-700 dark:text-emerald-400',
      bg: 'bg-emerald-500',
      label: 'Excellent',
    };
  }
  if (score >= 65) {
    return {
      ring: 'stroke-amber-500',
      text: 'text-amber-700 dark:text-amber-400',
      bg: 'bg-amber-500',
      label: 'Needs Polish',
    };
  }
  return {
    ring: 'stroke-rose-500',
    text: 'text-rose-700 dark:text-rose-400',
    bg: 'bg-rose-500',
    label: 'Needs Attention',
  };
}

export function WebsiteAuditTool() {
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<WebsiteAuditReport | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'fail' | 'warn' | 'pass'>('all');
  const [aiTips, setAiTips] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [copied, setCopied] = useState(false);

  const runAudit = async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setError('Please enter a website URL (for example: https://example.com).');
      return;
    }

    setIsLoading(true);
    setError('');
    setAiTips('');
    setAiError('');

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not audit this website right now.');
      }
      setReport(data as WebsiteAuditReport);
      setActiveFilter('all');
    } catch (err) {
      setReport(null);
      setError(err instanceof Error ? err.message : 'Unable to reach the audit service.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void runAudit(urlInput);
  };

  const handleGenerateAiTips = async () => {
    if (!report) return;
    setAiLoading(true);
    setAiError('');
    try {
      const response = await fetch('/api/audit/ai-tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: report.finalUrl,
          overallScore: report.overallScore,
          scores: report.scores,
          responseTimeMs: report.responseTimeMs,
          htmlSizeKb: report.htmlSizeKb,
          issues: report.checks
            .filter((c) => c.status !== 'pass')
            .map((c) => `[${c.category}/${c.status.toUpperCase()}] ${c.label}: ${c.detail}`),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate AI fix recommendations.');
      }
      setAiTips(String(data.tips || ''));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI recommendations.');
    } finally {
      setAiLoading(false);
    }
  };

  const buildTextReport = (r: WebsiteAuditReport) => {
    const lines = [
      `Website Audit Report — ${r.finalUrl}`,
      `Audited At: ${new Date(r.auditedAt).toLocaleString()}`,
      `Overall Score: ${r.overallScore}/100`,
      `SEO: ${r.scores.seo} | Performance: ${r.scores.performance} | Security: ${r.scores.security} | Accessibility: ${r.scores.accessibility}`,
      `HTTP Status: ${r.statusCode} | Response Time: ${r.responseTimeMs} ms | HTML Size: ${r.htmlSizeKb} KB | HTTPS: ${r.isHttps ? 'Yes' : 'No'}`,
      `Title (${r.metadata.titleLength} chars): ${r.metadata.title || 'Missing'}`,
      `Description (${r.metadata.descriptionLength} chars): ${r.metadata.description || 'Missing'}`,
      `Images: ${r.content.totalImages} total, ${r.content.imagesMissingAlt} missing ALT`,
      '',
      '--- Detailed Checks ---',
      ...r.checks.map((c) => `[${c.status.toUpperCase()}] (${c.category}) ${c.label} — ${c.detail}`),
    ];
    if (aiTips) {
      lines.push('', '--- AI Action Plan ---', aiTips);
    }
    return lines.join('\n');
  };

  const handleCopyReport = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(buildTextReport(report));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const text = buildTextReport(report);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeHost = new URL(report.finalUrl).hostname.replace(/[^a-z0-9.-]+/gi, '-');
    a.download = `site-audit-${safeHost}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredChecks = report
    ? report.checks.filter((c) => activeFilter === 'all' || c.status === activeFilter)
    : [];

  const failCount = report?.checks.filter((c) => c.status === 'fail').length ?? 0;
  const warnCount = report?.checks.filter((c) => c.status === 'warn').length ?? 0;
  const passCount = report?.checks.filter((c) => c.status === 'pass').length ?? 0;

  return (
    <div className="space-y-6">
      {/* URL Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C8D6DE] bg-white p-5 shadow-sm sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]"
      >
        <label
          htmlFor="audit-url-input"
          className="block text-sm font-semibold text-[#0B1F29] dark:text-white"
        >
          Enter Any Website URL to Run a Live Audit
        </label>
        <p className="mt-1 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
          Inspects HTTPS &amp; security headers, response speed, HTML weight, meta tags, H1/H2 structure, image ALT coverage, OpenGraph, and JSON-LD schema.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Globe className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#84A5B4]" />
            <input
              id="audit-url-input"
              type="text"
              inputMode="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              className="min-h-[46px] w-full rounded-xl border border-[#B0C4CF] bg-white pr-4 pl-10 text-sm text-[#0B1F29] placeholder:text-[#84A5B4] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-6 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#0D9488] hover:to-[#0EA5E9] disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Auditing Site...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Audit Website</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#5A7A8A] dark:text-[#84A5B4]">Quick test:</span>
          {['https://example.com', 'https://web.dev'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setUrlInput(sample);
                void runAudit(sample);
              }}
              className="cursor-pointer rounded-full border border-[#C8D6DE] px-2.5 py-0.5 font-medium text-[#284C5E] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:text-[#2DD4BF]"
            >
              {sample.replace('https://', '')}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
          >
            {error}
          </div>
        )}
      </form>

      {/* Audit Results Dashboard */}
      {report && (
        <div className="space-y-6">
          {/* Overall Score + 4 Pillars */}
          <div className="rounded-2xl border border-[#C8D6DE] bg-white p-6 shadow-sm dark:border-[#18353F] dark:bg-[#0C1C23]">
            <div className="flex flex-col justify-between gap-4 border-b border-[#DCE6EC] pb-5 md:flex-row md:items-center dark:border-[#18353F]">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Live Audit Result · HTTP {report.statusCode} · {report.responseTimeMs} ms
                </p>
                <h3 className="font-display mt-1 truncate text-xl font-bold text-[#0B1F29] dark:text-white">
                  {report.finalUrl}
                </h3>
                <p className="mt-0.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                  {report.htmlSizeKb} KB HTML · {report.redirects} redirect(s) · Checked{' '}
                  {new Date(report.auditedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyReport()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C8D6DE] bg-white px-3 py-2 text-xs font-semibold text-[#284C5E] hover:border-[#0F766E] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#D4E6EB]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Report'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              {/* Circular Score Gauge */}
              <div className="flex items-center gap-5 lg:col-span-4">
                <div className="relative h-28 w-28 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      strokeWidth="10"
                      className="stroke-[#DCE7EC] dark:stroke-[#15303B]"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(report.overallScore / 100) * 264} 264`}
                      className={getScoreTone(report.overallScore).ring}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-3xl font-bold text-[#0B1F29] dark:text-white">
                      {report.overallScore}
                    </span>
                    <span className="text-[10px] font-medium text-[#5A7A8A]">/ 100</span>
                  </div>
                </div>
                <div>
                  <p className={`text-sm font-bold ${getScoreTone(report.overallScore).text}`}>
                    {getScoreTone(report.overallScore).label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                    {passCount} passed · {warnCount} warnings · {failCount} critical
                  </p>
                </div>
              </div>

              {/* 4 Category Progress Bars */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
                {[
                  { label: 'SEO Readiness', value: report.scores.seo },
                  { label: 'Speed & Weight', value: report.scores.performance },
                  { label: 'Security Headers', value: report.scores.security },
                  { label: 'Accessibility', value: report.scores.accessibility },
                ].map((metric) => {
                  const tone = getScoreTone(metric.value);
                  return (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-[#DCE6EC] bg-[#E6EFF3]/45 p-3.5 dark:border-[#18353F] dark:bg-[#08141A]"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#284C5E] dark:text-[#B5CCD6]">{metric.label}</span>
                        <span className={tone.text}>{metric.value}/100</span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#D1DEE5] dark:bg-[#15303B]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${tone.bg}`}
                          style={{ width: `${metric.value}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Technical Snapshot Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Response Time', value: `${report.responseTimeMs} ms` },
              { label: 'HTML Size', value: `${report.htmlSizeKb} KB` },
              {
                label: 'Images Missing ALT',
                value: `${report.content.imagesMissingAlt} / ${report.content.totalImages}`,
              },
              {
                label: 'Headings / Words',
                value: `${report.content.h1Count} H1 · ${report.content.wordCount}w`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#C8D6DE] bg-white p-4 dark:border-[#18353F] dark:bg-[#0C1C23]"
              >
                <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">{stat.label}</p>
                <p className="font-display mt-1 text-lg font-bold text-[#0B1F29] dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          {/* AI Action Plan Box */}
          <div className="rounded-2xl border border-[#99DFD7] bg-[#E6F7F5]/65 p-5 dark:border-[#155E58]/70 dark:bg-[#0B2D2B]/40">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h4 className="font-display flex items-center gap-2 text-sm font-bold text-[#0B1F29] dark:text-white">
                  <Sparkles className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span>AI Prioritized Fix Plan</span>
                </h4>
                <p className="mt-0.5 text-xs text-[#426273] dark:text-[#B5CCD6]">
                  Turn these audit findings into a clear step-by-step improvement checklist.
                </p>
              </div>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void handleGenerateAiTips()}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{aiTips ? 'Refresh AI Plan' : 'Generate AI Fix Plan'}</span>
                  </>
                )}
              </button>
            </div>
            {aiError && (
              <p className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-300">{aiError}</p>
            )}
            {aiTips && (
              <div className="mt-4 whitespace-pre-wrap rounded-xl border border-[#C8D6DE] bg-white p-4 text-sm leading-relaxed text-[#193A4A] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#D4E6EB]">
                {aiTips}
              </div>
            )}
          </div>

          {/* Filterable Checklist */}
          <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white dark:border-[#18353F] dark:bg-[#0C1C23]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8D6DE] p-4 sm:px-6 dark:border-[#18353F]">
              <h4 className="font-display flex items-center gap-2 text-base font-bold text-[#0B1F29] dark:text-white">
                <ShieldCheck className="h-4.5 w-4.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                <span>Detailed Audit Checks</span>
              </h4>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {[
                  { id: 'all', label: `All (${report.checks.length})` },
                  { id: 'fail', label: `Critical (${failCount})` },
                  { id: 'warn', label: `Warnings (${warnCount})` },
                  { id: 'pass', label: `Passed (${passCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                      activeFilter === tab.id
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#DCE7EC] text-[#284C5E] hover:bg-[#C8D8E0] dark:bg-[#15303B] dark:text-[#B5CCD6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#DCE6EC] dark:divide-[#18353F]">
              {filteredChecks.map((check) => (
                <div key={check.id} className="flex items-start gap-3.5 p-4 sm:px-6">
                  {check.status === 'pass' ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : check.status === 'warn' ? (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#0B1F29] dark:text-white">
                        {check.label}
                      </span>
                      <span className="rounded-md bg-[#E6EFF3] px-2 py-0.5 text-[10px] font-semibold text-[#426273] dark:bg-[#15303B] dark:text-[#84A5B4]">
                        {check.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                      {check.detail}
                    </p>
                  </div>
                </div>
              ))}
              {filteredChecks.length === 0 && (
                <p className="p-6 text-center text-sm text-[#5A7A8A]">
                  No checks in this filter category.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
