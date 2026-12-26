import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Link2,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';

type OffPageTab = 'tracker' | 'anchors' | 'utm' | 'outreach';

interface BacklinkTask {
  id: string;
  domain: string;
  channel: string;
  status: 'Planned' | 'Outreach Sent' | 'Live';
  notes: string;
}

const DEFAULT_TASKS: BacklinkTask[] = [
  {
    id: 'bp-1',
    domain: 'medium.com',
    channel: 'Guest Article',
    status: 'Planned',
    notes: 'Publish original case study linking to main tool page.',
  },
  {
    id: 'bp-2',
    domain: 'dev.to',
    channel: 'Technical Tutorial',
    status: 'Planned',
    notes: 'Share WebP Core Web Vitals guide with canonical attribution.',
  },
  {
    id: 'bp-3',
    domain: 'producthunt.com',
    channel: 'Directory Listing',
    status: 'Planned',
    notes: 'Launch free browser tools suite with clean screenshots.',
  },
  {
    id: 'bp-4',
    domain: 'youtube.com',
    channel: 'Video Citation',
    status: 'Outreach Sent',
    notes: 'Pitch creators reviewing free online photo & SEO utilities.',
  },
];

const TRACKER_KEY = 'toolmira_offpage_tracker';

export function OffPageSeoToolkit() {
  const [activeTab, setActiveTab] = useState<OffPageTab>('tracker');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Backlink Tracker State
  const [tasks, setTasks] = useState<BacklinkTask[]>(() => {
    try {
      const saved = window.localStorage.getItem(TRACKER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_TASKS;
  });
  const [newDomain, setNewDomain] = useState('');
  const [newChannel, setNewChannel] = useState('Guest Post');
  const [newNotes, setNewNotes] = useState('');

  // Anchor Text Ratio Calculator State
  const [brandName, setBrandName] = useState('Toolmira');
  const [anchorList, setAnchorList] = useState(
    'Toolmira\nhttps://toolmira.ai.studio\nfree AI photo enhancer\nclick here\nToolmira Tools\nvisit site\nimage compressor tool\nbest image enhancer'
  );

  // UTM Builder State
  const [utmBase, setUtmBase] = useState('https://yourwebsite.com/tools/ai-photo-enhancer');
  const [utmSource, setUtmSource] = useState('guest_blog');
  const [utmMedium, setUtmMedium] = useState('referral');
  const [utmCampaign, setUtmCampaign] = useState('q1_backlink_outreach');
  const [utmContent, setUtmContent] = useState('author_bio');

  // AI Outreach State
  const [niche, setNiche] = useState('Free online photo editing & SEO tools website');
  const [targetSite, setTargetSite] = useState('Web design and blogging tutorial sites');
  const [aiOutreach, setAiOutreach] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const persistTasks = (next: BacklinkTask[]) => {
    setTasks(next);
    try {
      window.localStorage.setItem(TRACKER_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage failure
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;
    const item: BacklinkTask = {
      id: `bp-${Date.now()}`,
      domain: newDomain.trim().replace(/^https?:\/\//i, ''),
      channel: newChannel,
      status: 'Planned',
      notes: newNotes.trim(),
    };
    persistTasks([item, ...tasks]);
    setNewDomain('');
    setNewNotes('');
  };

  const handleCycleStatus = (id: string) => {
    const order: BacklinkTask['status'][] = ['Planned', 'Outreach Sent', 'Live'];
    persistTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, status: order[(order.indexOf(t.status) + 1) % order.length] } : t
      )
    );
  };

  const handleExportCsv = () => {
    const header = 'Domain,Channel,Status,Notes\n';
    const rows = tasks
      .map(
        (t) =>
          `"${t.domain.replace(/"/g, '""')}","${t.channel}","${t.status}","${t.notes.replace(/"/g, '""')}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'off-page-backlink-tracker.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const anchorStats = useMemo(() => {
    const lines = anchorList
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const total = lines.length || 1;
    const brand = brandName.trim().toLowerCase();
    const genericWords = ['click here', 'read more', 'visit site', 'here', 'website', 'link', 'learn more'];

    let branded = 0;
    let naked = 0;
    let generic = 0;
    let keyword = 0;

    lines.forEach((raw) => {
      const lower = raw.toLowerCase();
      if (/^https?:\/\//.test(lower) || /\.(com|org|net|io|tools|co)\b/.test(lower)) {
        naked++;
      } else if (brand && lower.includes(brand)) {
        branded++;
      } else if (genericWords.some((g) => lower === g || lower.includes(g))) {
        generic++;
      } else {
        keyword++;
      }
    });

    const pct = (n: number) => Math.round((n / total) * 100);
    return {
      total: lines.length,
      items: [
        { label: 'Branded', count: branded, pct: pct(branded), target: '40–60%', safe: pct(branded) >= 25 },
        { label: 'Naked URL', count: naked, pct: pct(naked), target: '15–25%', safe: true },
        { label: 'Generic', count: generic, pct: pct(generic), target: '10–20%', safe: pct(generic) <= 30 },
        { label: 'Keyword / Exact', count: keyword, pct: pct(keyword), target: '10–25%', safe: pct(keyword) <= 35 },
      ],
    };
  }, [anchorList, brandName]);

  const builtUtmUrl = useMemo(() => {
    try {
      const clean = /^https?:\/\//i.test(utmBase.trim()) ? utmBase.trim() : `https://${utmBase.trim()}`;
      const u = new URL(clean);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
      if (utmSource.trim()) u.searchParams.set('utm_source', utmSource.trim());
      if (utmMedium.trim()) u.searchParams.set('utm_medium', utmMedium.trim());
      if (utmCampaign.trim()) u.searchParams.set('utm_campaign', utmCampaign.trim());
      if (utmContent.trim()) u.searchParams.set('utm_content', utmContent.trim());
      return u.toString();
    } catch {
      return '';
    }
  }, [utmBase, utmCampaign, utmContent, utmMedium, utmSource]);

  const handleGenerateOutreach = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError('');
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId: 'backlink-outreach',
          prompt: `My Website Niche: ${niche}\nTarget Sites: ${targetSite}\nGenerate a complete white-hat off-page SEO plan including 2 personalized outreach email templates, 5 high-authority link-building opportunities, and safe anchor text tips.`,
          tone: 'Professional',
          length: 'Medium',
          language: 'English',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not generate outreach plan.');
      setAiOutreach(String(data.output || ''));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setAiLoading(false);
    }
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'tracker', label: 'Backlink Tracker' },
          { id: 'anchors', label: 'Anchor Text Ratio' },
          { id: 'utm', label: 'UTM Campaign Builder' },
          { id: 'outreach', label: 'AI Outreach Plan' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as OffPageTab)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-[#0F766E] text-white'
                : 'border border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#0F766E] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#B5CCD6]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Backlink Tracker */}
      {activeTab === 'tracker' && (
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#0B1F29] dark:text-white">
                Off-Page Backlink &amp; Citation Tracker
              </h3>
              <p className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                Track guest posts, niche directories, PR mentions, and outreach status locally in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <form onSubmit={handleAddTask} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="targetsite.com"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none sm:col-span-4 dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <select
              value={newChannel}
              onChange={(e) => setNewChannel(e.target.value)}
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs font-medium text-[#0B1F29] sm:col-span-3 dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            >
              <option>Guest Post</option>
              <option>Directory Listing</option>
              <option>Broken Link Fix</option>
              <option>Digital PR</option>
              <option>Community Q&amp;A</option>
              <option>Resource Page</option>
            </select>
            <input
              type="text"
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="Short pitch / note"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none sm:col-span-3 dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#0B1F29] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] sm:col-span-2 dark:bg-[#DCE7EC] dark:text-[#0B1F29]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </form>

          <div className="mt-5 divide-y divide-[#DCE6EC] rounded-xl border border-[#DCE6EC] dark:divide-[#18353F] dark:border-[#18353F]">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-2 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1F29] dark:text-white">
                    {task.domain}{' '}
                    <span className="ml-1.5 text-[11px] font-medium text-[#5A7A8A]">
                      · {task.channel}
                    </span>
                  </p>
                  {task.notes && (
                    <p className="truncate text-xs text-[#426273] dark:text-[#84A5B4]">
                      {task.notes}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCycleStatus(task.id)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                      task.status === 'Live'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : task.status === 'Outreach Sent'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-[#DCE7EC] text-[#284C5E] dark:bg-[#15303B] dark:text-[#B5CCD6]'
                    }`}
                  >
                    {task.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => persistTasks(tasks.filter((t) => t.id !== task.id))}
                    aria-label={`Remove ${task.domain}`}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5A7A8A] hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Anchor Text Ratio Calculator */}
      {activeTab === 'anchors' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 lg:col-span-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <label className="text-xs font-bold text-[#0B1F29] dark:text-white">Your Brand Name</label>
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <label className="mt-4 block text-xs font-bold text-[#0B1F29] dark:text-white">
              Backlink Anchor Texts (One per line)
            </label>
            <textarea
              rows={8}
              value={anchorList}
              onChange={(e) => setAnchorList(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white p-3 font-mono text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-5 lg:col-span-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <h3 className="font-display text-base font-bold text-[#0B1F29] dark:text-white">
              Anchor Profile Breakdown ({anchorStats.total} links)
            </h3>
            <div className="space-y-4">
              {anchorStats.items.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#0B1F29] dark:text-white">
                      {item.label}{' '}
                      <span className="font-normal text-[#5A7A8A]">({item.count} links)</span>
                    </span>
                    <span
                      className={
                        item.safe
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }
                    >
                      {item.pct}% · Target {item.target}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#DCE7EC] dark:bg-[#15303B]">
                    <div
                      className={`h-full rounded-full ${item.safe ? 'bg-[#0F766E]' : 'bg-amber-500'}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="rounded-xl bg-[#E6F7F5] p-3 text-xs leading-relaxed text-[#193A4A] dark:bg-[#0B2D2B]/50 dark:text-[#B5CCD6]">
              Tip: A natural backlink profile is mostly Branded + Naked URL + varied Partial-Match
              phrases. Avoid over-using identical exact-match commercial keywords.
            </p>
          </div>
        </div>
      )}

      {/* UTM Campaign Builder */}
      {activeTab === 'utm' && (
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <h3 className="font-display flex items-center gap-2 text-base font-bold text-[#0B1F29] dark:text-white">
            <Link2 className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
            <span>Off-Page UTM Referral Link Builder</span>
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={utmBase}
              onChange={(e) => setUtmBase(e.target.value)}
              placeholder="https://yourwebsite.com/page"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-sm text-[#0B1F29] sm:col-span-2 dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={utmSource}
              onChange={(e) => setUtmSource(e.target.value)}
              placeholder="utm_source (e.g., newsletter)"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={utmMedium}
              onChange={(e) => setUtmMedium(e.target.value)}
              placeholder="utm_medium (e.g., referral)"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="utm_campaign"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
            <input
              type="text"
              value={utmContent}
              onChange={(e) => setUtmContent(e.target.value)}
              placeholder="utm_content (optional)"
              className="rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-xs text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            />
          </div>
          <div className="mt-4 flex flex-col gap-3 rounded-xl bg-[#0B1F29] p-4 sm:flex-row sm:items-center sm:justify-between">
            <code className="break-all font-mono text-xs text-[#E6F7F5]">
              {builtUtmUrl || 'Enter a valid http:// or https:// URL above'}
            </code>
            <button
              type="button"
              disabled={!builtUtmUrl}
              onClick={() => void copyText('utm', builtUtmUrl)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0D9488] disabled:opacity-50"
            >
              {copiedId === 'utm' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'utm' ? 'Copied' : 'Copy URL'}</span>
            </button>
          </div>
        </div>
      )}

      {/* AI Outreach Generator */}
      {activeTab === 'outreach' && (
        <form
          onSubmit={handleGenerateOutreach}
          className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 dark:border-[#18353F] dark:bg-[#0C1C23]"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[#0B1F29] dark:text-white">Your Website / Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-sm text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#0B1F29] dark:text-white">Target Partner Sites</label>
              <input
                type="text"
                value={targetSite}
                onChange={(e) => setTargetSite(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2.5 text-sm text-[#0B1F29] dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={aiLoading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-5 py-2.5 text-xs font-semibold text-white hover:from-[#0D9488] hover:to-[#0EA5E9] disabled:opacity-60"
          >
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{aiLoading ? 'Generating Plan...' : 'Generate White-Hat Outreach Plan'}</span>
          </button>
          {aiError && <p className="text-xs font-medium text-rose-600">{aiError}</p>}
          {aiOutreach && (
            <div className="whitespace-pre-wrap rounded-xl border border-[#DCE6EC] bg-[#E6EFF3]/40 p-4 text-sm leading-relaxed text-[#0B1F29] dark:border-[#18353F] dark:bg-[#08141A] dark:text-[#ECFDF5]">
              {aiOutreach}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
