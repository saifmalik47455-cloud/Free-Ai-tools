import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Languages,
  Loader2,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { loadAppSettings, type AppSettings } from '../lib/settings';

interface TranslationHistoryItem {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
  timestamp: string;
}

const LANGUAGES = [
  { code: 'auto', label: 'Auto Detect' },
  { code: 'English', label: 'English' },
  { code: 'Urdu', label: 'Urdu (اردو)' },
  { code: 'Roman Urdu', label: 'Roman Urdu' },
  { code: 'Arabic', label: 'Arabic (العربية)' },
  { code: 'Hindi', label: 'Hindi (हिन्दी)' },
  { code: 'Punjabi', label: 'Punjabi (پنجابی)' },
  { code: 'Persian', label: 'Persian (فارسی)' },
  { code: 'Turkish', label: 'Turkish' },
  { code: 'Spanish', label: 'Spanish' },
  { code: 'French', label: 'French' },
  { code: 'German', label: 'German' },
  { code: 'Italian', label: 'Italian' },
  { code: 'Portuguese', label: 'Portuguese' },
  { code: 'Russian', label: 'Russian' },
  { code: 'Chinese (Simplified)', label: 'Chinese (Simplified)' },
  { code: 'Japanese', label: 'Japanese' },
  { code: 'Korean', label: 'Korean' },
  { code: 'Dutch', label: 'Dutch' },
  { code: 'Bengali', label: 'Bengali' },
  { code: 'Indonesian', label: 'Indonesian' },
];

const RTL_LANGS = new Set(['Urdu', 'Arabic', 'Persian', 'Punjabi']);
const TONES = ['Natural', 'Formal', 'Casual', 'SEO-Friendly'];

const SPEECH_LANG_MAP: Record<string, string> = {
  English: 'en-US',
  Urdu: 'ur-PK',
  Arabic: 'ar-SA',
  Hindi: 'hi-IN',
  Turkish: 'tr-TR',
  Spanish: 'es-ES',
  French: 'fr-FR',
  German: 'de-DE',
  Italian: 'it-IT',
  Portuguese: 'pt-BR',
  Russian: 'ru-RU',
  Japanese: 'ja-JP',
  Korean: 'ko-KR',
  Dutch: 'nl-NL',
  Indonesian: 'id-ID',
  'Chinese (Simplified)': 'zh-CN',
  Bengali: 'bn-BD',
};

const QUICK_SAMPLES = [
  {
    label: 'EN → Arabic',
    source: 'English',
    target: 'Arabic',
    text: 'Fast, secure websites earn higher rankings and build instant trust with every customer across Saudi Arabia and the Gulf.',
  },
  {
    label: 'EN → Urdu',
    source: 'English',
    target: 'Urdu',
    text: 'Welcome to Kinoform Tools. Enhance your photos, optimize SEO, and audit any website in seconds.',
  },
  {
    label: 'Urdu → EN',
    source: 'Urdu',
    target: 'English',
    text: 'یہ ویب سائٹ تصاویر کو بہتر بنانے اور گوگل ایس ای او آڈٹ کے لیے بہترین مفت ٹولز فراہم کرتی ہے۔',
  },
  {
    label: 'Roman Urdu → EN',
    source: 'Roman Urdu',
    target: 'English',
    text: 'Meri website ki speed tez karni hai aur Google search ranking behtar banani hai.',
  },
];

const HISTORY_KEY = 'kinoform_translator_history';

export function TranslatorTool() {
  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState(() => loadAppSettings().defaultLanguage || 'Urdu');
  const [tone, setTone] = useState('Natural');
  const [sourceText, setSourceText] = useState(() => {
    const initialTarget = loadAppSettings().defaultLanguage || 'Urdu';
    return initialTarget === 'Arabic' ? QUICK_SAMPLES[0].text : QUICK_SAMPLES[1].text;
  });
  const [translatedText, setTranslatedText] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 6);
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  useEffect(() => {
    const handleSettingsChange = (event: Event) => {
      const detail = (event as CustomEvent<AppSettings>).detail;
      if (detail?.defaultLanguage && LANGUAGES.some((l) => l.code === detail.defaultLanguage)) {
        setTargetLang(detail.defaultLanguage);
      }
    };
    window.addEventListener('kinoform-settings-changed', handleSettingsChange);
    return () => window.removeEventListener('kinoform-settings-changed', handleSettingsChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 6)));
    } catch {
      // Ignore storage write errors
    }
  }, [history]);

  const handleSwap = () => {
    if (sourceLang === 'auto') {
      setSourceLang(targetLang);
      setTargetLang(detectedLanguage && detectedLanguage !== 'auto' ? detectedLanguage : 'English');
    } else {
      setSourceLang(targetLang);
      setTargetLang(sourceLang);
    }
    if (translatedText) {
      setSourceText(translatedText);
      setTranslatedText(sourceText);
    }
  };

  const handleTranslate = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const cleaned = sourceText.trim();
    if (!cleaned) {
      setError('Please enter text to translate.');
      return;
    }

    setIsLoading(true);
    setError('');
    setDetectedLanguage('');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 18000);

    try {
      const response = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          text: cleaned,
          sourceLang,
          targetLang,
          tone,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Translation failed. Please try again.');
      }

      const result = String(data.translation || '').trim();
      if (!result) throw new Error('Empty translation received. Please retry.');

      setTranslatedText(result);
      if (data.detectedLanguage) {
        setDetectedLanguage(String(data.detectedLanguage));
      }

      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          sourceLang: sourceLang === 'auto' ? data.detectedLanguage || 'Auto' : sourceLang,
          targetLang,
          sourceText: cleaned.slice(0, 120),
          translatedText: result.slice(0, 140),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.slice(0, 5),
      ]);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Translation timed out after 18 seconds. Please click Translate Now to retry.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to reach translation service.');
      }
    } finally {
      window.clearTimeout(timer);
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const blob = new Blob([translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `translation-${targetLang.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleSpeak = (text: string, lang: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = SPEECH_LANG_MAP[lang] || 'en-US';
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis may be unavailable in some browsers
    }
  };

  const isSourceRtl = RTL_LANGS.has(sourceLang);
  const isTargetRtl = RTL_LANGS.has(targetLang);

  return (
    <div className="space-y-6">
      {/* Quick Sample Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#5A7A8A] dark:text-[#84A5B4]">
          Try quick sample:
        </span>
        {QUICK_SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setSourceLang(sample.source);
              setTargetLang(sample.target);
              setSourceText(sample.text);
              setTranslatedText('');
              setError('');
            }}
            className="cursor-pointer rounded-full border border-[#C8D6DE] bg-white px-3 py-1 text-xs font-semibold text-[#284C5E] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#B5CCD6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
          >
            {sample.label}
          </button>
        ))}
      </div>

      {/* Main Translator Card */}
      <form
        onSubmit={handleTranslate}
        className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white shadow-sm dark:border-[#18353F] dark:bg-[#0C1C23]"
      >
        {/* Top Language Controls Bar */}
        <div className="flex flex-col gap-3 border-b border-[#C8D6DE] bg-[#E6EFF3]/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#18353F] dark:bg-[#0A181F]">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <select
              aria-label="Source language"
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="min-h-[42px] flex-1 rounded-xl border border-[#B0C4CF] bg-white px-3 text-sm font-medium text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-[#ECFDF5]"
            >
              {LANGUAGES.map((lang) => (
                <option key={`src-${lang.code}`} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwap}
              title="Swap languages"
              aria-label="Swap source and target languages"
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center self-center rounded-xl border border-[#C8D6DE] bg-white text-[#284C5E] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#D4E6EB] dark:hover:text-[#2DD4BF]"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <select
              aria-label="Target language"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="min-h-[42px] flex-1 rounded-xl border border-[#B0C4CF] bg-white px-3 text-sm font-medium text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-[#ECFDF5]"
            >
              {LANGUAGES.filter((l) => l.code !== 'auto').map((lang) => (
                <option key={`dst-${lang.code}`} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="translator-tone" className="sr-only">
              Translation tone
            </label>
            <select
              id="translator-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#B0C4CF] bg-white px-3 text-xs font-semibold text-[#284C5E] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-[#B5CCD6]"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t} Tone
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dual Pane Editor */}
        <div className="grid grid-cols-1 divide-y divide-[#C8D6DE] lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-[#18353F]">
          {/* Source Input */}
          <div className="flex flex-col p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#426273] dark:text-[#84A5B4]">
                Source Text
                {detectedLanguage && sourceLang === 'auto' && (
                  <span className="ml-2 text-[#0F766E] dark:text-[#2DD4BF]">
                    (Detected: {detectedLanguage})
                  </span>
                )}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleSpeak(sourceText, sourceLang === 'auto' ? 'English' : sourceLang)}
                  disabled={!sourceText.trim()}
                  title="Listen"
                  aria-label="Listen to source text"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5A7A8A] hover:bg-[#DCE7EC] hover:text-[#0B1F29] disabled:opacity-40 dark:hover:bg-[#15303B] dark:hover:text-[#ECFDF5]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSourceText('');
                    setTranslatedText('');
                    setError('');
                  }}
                  title="Clear text"
                  aria-label="Clear source text"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5A7A8A] hover:bg-[#DCE7EC] hover:text-[#0B1F29] dark:hover:bg-[#15303B] dark:hover:text-[#ECFDF5]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <textarea
              dir={isSourceRtl ? 'rtl' : 'ltr'}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              maxLength={5000}
              rows={7}
              placeholder="Type or paste text in any language..."
              className="w-full flex-1 resize-y rounded-xl border border-[#DCE6EC] bg-[#E6EFF3]/35 p-3.5 text-base leading-relaxed text-[#0B1F29] placeholder:text-[#84A5B4] focus:border-[#0F766E] focus:bg-white focus:outline-none dark:border-[#18353F] dark:bg-[#08141A] dark:text-[#ECFDF5] dark:focus:bg-[#0A181F]"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                {sourceText.length} / 5,000 chars
              </span>

              <button
                type="submit"
                disabled={isLoading || !sourceText.trim()}
                className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#0D9488] hover:to-[#0EA5E9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Translating...</span>
                  </>
                ) : (
                  <>
                    <Languages className="h-4 w-4" />
                    <span>Translate Now</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Translation Output */}
          <div className="flex flex-col bg-[#E6EFF3]/25 p-5 dark:bg-[#08141A]/60">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                {targetLang} Translation
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleSpeak(translatedText, targetLang)}
                  disabled={!translatedText}
                  title="Listen to translation"
                  aria-label="Listen to translated text"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#5A7A8A] hover:bg-[#DCE7EC] hover:text-[#0B1F29] disabled:opacity-40 dark:hover:bg-[#15303B] dark:hover:text-[#ECFDF5]"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  disabled={!translatedText}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#C8D6DE] bg-white px-2.5 text-xs font-semibold text-[#284C5E] hover:border-[#0F766E] disabled:opacity-40 dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-[#D4E6EB]"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!translatedText}
                  title="Download translation (.txt)"
                  aria-label="Download translation as text file"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#C8D6DE] bg-white text-[#284C5E] hover:border-[#0F766E] disabled:opacity-40 dark:border-[#244B58] dark:bg-[#0C1C23] dark:text-[#D4E6EB]"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
              >
                {error}
              </div>
            )}

            <div
              dir={isTargetRtl ? 'rtl' : 'ltr'}
              className="min-h-[192px] flex-1 rounded-xl border border-[#DCE6EC] bg-white p-3.5 text-base leading-relaxed whitespace-pre-wrap text-[#0B1F29] dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#ECFDF5]"
            >
              {isLoading ? (
                <div className="space-y-2.5 py-2">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-[#DCE7EC] dark:bg-[#15303B]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[#DCE7EC] dark:bg-[#15303B]" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-[#DCE7EC] dark:bg-[#15303B]" />
                </div>
              ) : translatedText ? (
                translatedText
              ) : (
                <span className="text-sm text-[#84A5B4]">
                  Your translated text will appear here. Click &ldquo;Translate Now&rdquo; to convert instantly.
                </span>
              )}
            </div>

            <div className="mt-3 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
              {translatedText
                ? `${translatedText.trim().split(/\s+/).length} words · ${translatedText.length} chars`
                : 'Supports 20+ languages including Urdu, Roman Urdu, Arabic & Hindi'}
            </div>
          </div>
        </div>
      </form>

      {/* Recent Translation History */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-[#0B1F29] dark:text-white">
              Recent Translations (Saved on This Device)
            </h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="cursor-pointer text-xs font-medium text-[#5A7A8A] hover:text-[#0F766E] dark:hover:text-[#2DD4BF]"
            >
              Clear history
            </button>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSourceLang(item.sourceLang === 'Auto' ? 'auto' : item.sourceLang);
                  setTargetLang(item.targetLang);
                  setSourceText(item.sourceText);
                  setTranslatedText(item.translatedText);
                }}
                className="cursor-pointer rounded-xl border border-[#DCE6EC] bg-[#E6EFF3]/40 p-3 text-left transition-colors hover:border-[#0F766E] dark:border-[#18353F] dark:bg-[#08141A] dark:hover:border-[#2DD4BF]"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  <span>
                    {item.sourceLang} → {item.targetLang}
                  </span>
                  <span className="font-normal text-[#5A7A8A]">{item.timestamp}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-[#284C5E] dark:text-[#B5CCD6]">
                  {item.sourceText}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#0B1F29] dark:text-white">
                  {item.translatedText}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
