import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import type { ToolDefinition } from '../types/tools';

interface AiToolWorkspaceProps {
  tool: ToolDefinition;
  aiTools: ToolDefinition[];
  onSelectTool: (tool: ToolDefinition) => void;
}

interface HistoryEntry {
  id: string;
  toolName: string;
  prompt: string;
  output: string;
  timestamp: string;
}

const TONES = ['Professional', 'Editorial', 'Conversational', 'Persuasive', 'Technical'];
const LENGTHS = ['Concise', 'Medium', 'Comprehensive'];
const LANGUAGES = ['English', 'Urdu', 'Roman Urdu', 'Arabic', 'Spanish', 'French'];

export function AiToolWorkspace({ tool, aiTools, onSelectTool }: AiToolWorkspaceProps) {
  const [prompt, setPrompt] = useState(tool.samplePrompt || '');
  const [tone, setTone] = useState('Professional');
  const [length, setLength] = useState('Medium');
  const [language, setLanguage] = useState('English');

  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setPrompt(tool.samplePrompt || '');
    setError('');
  }, [tool.id, tool.samplePrompt]);

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!prompt.trim()) {
      setError('Enter a topic, keyword, or brief to generate output.');
      return;
    }

    setIsLoading(true);
    setError('');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          toolId: tool.id,
          prompt: prompt.trim(),
          tone,
          length,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate content. Please retry.');
      }

      const generatedText = String(data.output || '');
      if (!generatedText.trim()) {
        throw new Error('The AI returned an empty response. Please click Generate Now to retry.');
      }
      setOutput(generatedText);
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          toolName: tool.name,
          prompt: prompt.trim().slice(0, 90),
          output: generatedText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.slice(0, 4),
      ]);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Generation timed out after 20 seconds. Please click Generate Now to retry.');
      } else {
        setError(
          err instanceof Error ? err.message : 'Unable to reach the generation service.'
        );
      }
    } finally {
      window.clearTimeout(timer);
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard fallback errors
    }
  };

  const handleDownloadMarkdown = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${tool.id}-${Date.now()}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const wordCount = output.trim() ? output.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      {/* Tool Switcher Strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#C8D6DE] pb-4 dark:border-[#18353F]">
        {aiTools.map((item) => {
          const active = item.id === tool.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTool(item)}
              className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#0B1F29] bg-[#0B1F29] text-white dark:border-[#DCE6EC] dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                  : 'border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#B0C4CF] hover:text-[#0B1F29] dark:border-[#18353F] dark:bg-[#122933] dark:text-[#B5CCD6] dark:hover:text-[#ECFDF5]'
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>

      {/* Input / Output Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleGenerate}
          className="flex flex-col justify-between rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]"
        >
          <div className="space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-[#0B1F29] dark:text-white">
                {tool.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                {tool.outputHint || tool.shortDescription}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="ai-prompt-input"
                  className="text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]"
                >
                  Topic, Keywords, or Brief
                </label>
                {tool.samplePrompt && (
                  <button
                    type="button"
                    onClick={() => setPrompt(tool.samplePrompt || '')}
                    className="cursor-pointer text-xs font-medium text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                  >
                    Load Example
                  </button>
                )}
              </div>
              <textarea
                id="ai-prompt-input"
                rows={6}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  tool.inputPlaceholder || 'Describe what you want to generate...'
                }
                className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white p-3.5 text-sm leading-relaxed text-[#0B1F29] placeholder:text-[#84A5B4] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5] dark:placeholder:text-[#5A7A8A]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="ai-language"
                  className="block text-xs font-medium text-[#284C5E] dark:text-[#B5CCD6]"
                >
                  Language
                </label>
                <select
                  id="ai-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-2.5 py-2 text-xs font-medium text-[#0E2836] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ai-tone"
                  className="block text-xs font-medium text-[#284C5E] dark:text-[#B5CCD6]"
                >
                  Tone
                </label>
                <select
                  id="ai-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-2.5 py-2 text-xs font-medium text-[#0E2836] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ai-length"
                  className="block text-xs font-medium text-[#284C5E] dark:text-[#B5CCD6]"
                >
                  Depth
                </label>
                <select
                  id="ai-length"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#B0C4CF] bg-white px-2.5 py-2 text-xs font-medium text-[#0E2836] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
                >
                  {LENGTHS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-[#99DFD7] bg-[#E6F7F5] px-3 py-2 text-xs font-medium text-[#115E59] dark:border-[#155E58]/60 dark:bg-[#0B2D2B]/30 dark:text-[#5EEAD4]"
              >
                {error}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Now</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setPrompt('');
                setOutput('');
                setError('');
              }}
              aria-label="Clear prompt and output"
              className="inline-flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#B0C4CF] text-[#426273] transition-colors hover:bg-[#DCE7EC] hover:text-[#0B1F29] dark:border-[#244B58] dark:text-[#84A5B4] dark:hover:bg-[#15303B] dark:hover:text-[#ECFDF5]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Result Pane */}
        <div className="flex flex-col rounded-2xl border border-[#C8D6DE] bg-white lg:col-span-7 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C8D6DE] px-5 py-3.5 dark:border-[#18353F]">
            <div className="flex items-center gap-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
              <span className="font-semibold text-[#0E2836] dark:text-[#ECFDF5]">
                Generated Draft
              </span>
              {output && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{wordCount} words</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{output.length} chars</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!output}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C8D6DE] px-3 py-1 text-xs font-medium text-[#284C5E] transition-colors hover:bg-[#DCE7EC] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:bg-[#15303B]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                disabled={!output}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C8D6DE] px-3 py-1 text-xs font-medium text-[#284C5E] transition-colors hover:bg-[#DCE7EC] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#244B58] dark:text-[#B5CCD6] dark:hover:bg-[#15303B]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export .md</span>
              </button>
            </div>
          </div>

          <div className="min-h-[340px] flex-1 p-5 sm:p-6">
            {isLoading ? (
              <div className="space-y-3" aria-label="Generating content">
                <div className="h-4 w-2/3 animate-pulse rounded bg-[#D1DEE5] dark:bg-[#15303B]" />
                <div className="h-4 w-full animate-pulse rounded bg-[#D1DEE5] dark:bg-[#15303B]" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-[#D1DEE5] dark:bg-[#15303B]" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-[#D1DEE5] dark:bg-[#15303B]" />
                <div className="h-4 w-full animate-pulse rounded bg-[#D1DEE5] dark:bg-[#15303B]" />
              </div>
            ) : output ? (
              <div
                dir={language === 'Urdu' || language === 'Arabic' ? 'rtl' : 'ltr'}
                className="whitespace-pre-wrap text-sm leading-7 text-[#193A4A] dark:text-[#D4E6EB]"
              >
                {output}
              </div>
            ) : (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center text-center">
                <p className="font-display text-base font-semibold text-[#0E2836] dark:text-[#ECFDF5]">
                  Ready to draft structured output
                </p>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#5A7A8A] dark:text-[#84A5B4]">
                  Enter your topic on the left or click &ldquo;Generate Now&rdquo; with the loaded
                  example to preview search-ready output.
                </p>
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="border-t border-[#C8D6DE] px-5 py-3 dark:border-[#18353F]">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-[#5A7A8A] dark:text-[#84A5B4]">
                  Recent drafts:
                </span>
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOutput(item.output)}
                    className="max-w-[200px] cursor-pointer truncate rounded-md border border-[#C8D6DE] px-2.5 py-1 text-[#284C5E] transition-colors hover:border-[#8EA8B5] dark:border-[#18353F] dark:text-[#B5CCD6]"
                  >
                    {item.timestamp} · {item.toolName}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
