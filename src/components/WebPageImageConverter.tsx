import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Code2, Copy, Download, Image as ImageIcon, Loader2, Sparkles, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/toolsCatalog';
import { loadAppSettings, type AppSettings } from '../lib/settings';
import { SmartImage } from './SmartImage';

type FrameStyle = 'plain' | 'web-card' | 'browser';
type TargetFormat = 'image/webp' | 'image/jpeg' | 'image/png';

interface WebPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  hint: string;
}

const WEB_PRESETS: WebPreset[] = [
  { id: 'og', label: 'Hero / OG Banner', width: 1200, height: 630, hint: '1200×630 (1.91:1)' },
  { id: 'blog', label: 'Blog Cover 16:9', width: 1200, height: 675, hint: '1200×675 (16:9)' },
  { id: 'card', label: 'Web Card 16:9', width: 800, height: 450, hint: '800×450 (Fast)' },
  { id: 'square', label: 'Square Feed', width: 1080, height: 1080, hint: '1080×1080 (1:1)' },
  { id: 'portrait', label: 'Mobile / Pin', width: 1080, height: 1350, hint: '1080×1350 (4:5)' },
  { id: 'custom', label: 'Custom Size', width: 1200, height: 675, hint: 'Enter W × H px' },
];

function slugifyName(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'webpage-image'
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function WebPageImageConverter() {
  const initialSettings = loadAppSettings();
  const [sourceUrl, setSourceUrl] = useState<string>(SAMPLE_PHOTOS[0].url);
  const [originalName, setOriginalName] = useState<string>('studio-headphones-showcase.jpg');
  const [originalBytes, setOriginalBytes] = useState<number>(0);
  const [presetId, setPresetId] = useState<string>('blog');
  const [customWidth, setCustomWidth] = useState<number>(1200);
  const [customHeight, setCustomHeight] = useState<number>(675);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>('browser');
  const [format, setFormat] = useState<TargetFormat>(initialSettings.defaultOutputFormat);
  const [quality, setQuality] = useState<number>(initialSettings.defaultImageQuality);
  const [seoFilename, setSeoFilename] = useState<string>('studio-headphones-webpage-cover');
  const [altText, setAltText] = useState<string>(
    'Optimized webpage hero banner displaying matte wireless headphones on a minimalist studio desk'
  );
  const [browserUrlLabel, setBrowserUrlLabel] = useState<string>('yourwebsite.com/blog');
  const [bgAccent, setBgAccent] = useState<string>('#0F766E');

  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [outputBytes, setOutputBytes] = useState<number>(0);
  const [processing, setProcessing] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const blobUrlRef = useRef<string>('');

  useEffect(() => {
    const onSettings = (event: Event) => {
      const next = (event as CustomEvent<AppSettings>).detail;
      if (!next) return;
      setFormat(next.defaultOutputFormat);
      setQuality(next.defaultImageQuality);
    };
    window.addEventListener('kinoform-settings-changed', onSettings);
    return () => window.removeEventListener('kinoform-settings-changed', onSettings);
  }, []);

  const basePreset = WEB_PRESETS.find((p) => p.id === presetId) || WEB_PRESETS[1];
  const activePreset =
    presetId === 'custom'
      ? {
          ...basePreset,
          width: Math.min(2400, Math.max(200, Math.round(customWidth || 1200))),
          height: Math.min(2400, Math.max(200, Math.round(customHeight || 675))),
        }
      : basePreset;
  const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';

  const renderCanvas = useCallback(() => {
    const img = loadedImageRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    setProcessing(true);
    const { width, height } = activePreset;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setProcessing(false);
      return;
    }

    ctx.clearRect(0, 0, width, height);

    const drawCoverImage = (
      dx: number,
      dy: number,
      dw: number,
      dh: number
    ) => {
      const srcRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      const dstRatio = dw / Math.max(1, dh);
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (srcRatio > dstRatio) {
        sw = img.naturalHeight * dstRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / dstRatio;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    };

    if (frameStyle === 'plain') {
      drawCoverImage(0, 0, width, height);
    } else {
      // Elegant studio backdrop gradient
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, bgAccent);
      grad.addColorStop(1, '#0B1F29');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft decorative ambient highlight
      const glow = ctx.createRadialGradient(
        width * 0.18,
        height * 0.15,
        10,
        width * 0.18,
        height * 0.15,
        width * 0.6
      );
      glow.addColorStop(0, 'rgba(255,255,255,0.22)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const padX = Math.round(width * 0.065);
      const padY = Math.round(height * 0.08);
      const cardX = padX;
      const cardY = padY;
      const cardW = width - padX * 2;
      const cardH = height - padY * 2;
      const radius = Math.max(14, Math.round(width * 0.018));

      // Drop shadow under web frame
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
      ctx.shadowBlur = Math.round(width * 0.032);
      ctx.shadowOffsetY = Math.round(height * 0.018);
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, radius);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, radius);
      ctx.clip();

      if (frameStyle === 'browser') {
        const barH = Math.max(36, Math.round(height * 0.075));
        ctx.fillStyle = '#F1F5F9';
        ctx.fillRect(cardX, cardY, cardW, barH);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(cardX, cardY + barH - 1, cardW, 1);

        // Window traffic dots
        const dotR = Math.max(4.5, Math.round(barH * 0.14));
        const dotY = cardY + barH / 2;
        ['#F87171', '#FBBF24', '#34D399'].forEach((c, idx) => {
          ctx.beginPath();
          ctx.arc(cardX + barH * 0.55 + idx * (dotR * 3.1), dotY, dotR, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
        });

        // Clean address bar pill
        const pillX = cardX + Math.round(barH * 2.3);
        const pillW = Math.min(cardW * 0.55, Math.max(140, cardW - barH * 3.1));
        const pillH = Math.round(barH * 0.56);
        const pillY = cardY + Math.round((barH - pillH) / 2);
        drawRoundedRect(ctx, pillX, pillY, pillW, pillH, Math.round(pillH / 2));
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.font = `500 ${Math.max(11, Math.round(barH * 0.31))}px "Plus Jakarta Sans", sans-serif`;
        ctx.textBaseline = 'middle';
        const cleanLabel = (browserUrlLabel.trim() || 'yourwebsite.com').slice(0, 46);
        ctx.fillText(cleanLabel, pillX + 12, pillY + pillH / 2 + 0.5);

        drawCoverImage(cardX, cardY + barH, cardW, cardH - barH);
      } else {
        drawCoverImage(cardX, cardY, cardW, cardH);
      }
      ctx.restore();
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setProcessing(false);
          return;
        }
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
        const nextUrl = URL.createObjectURL(blob);
        blobUrlRef.current = nextUrl;
        setPreviewUrl(nextUrl);
        setOutputBytes(blob.size);
        setProcessing(false);
      },
      format,
      format === 'image/png' ? undefined : quality / 100
    );
  }, [activePreset, bgAccent, browserUrlLabel, format, frameStyle, quality]);

  // Load image whenever sourceUrl changes
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      loadedImageRef.current = img;
      renderCanvas();
    };
    img.src = sourceUrl;

    if (sourceUrl.startsWith('http') || sourceUrl.startsWith('/')) {
      fetch(sourceUrl)
        .then((r) => r.blob())
        .then((b) => {
          if (active) setOriginalBytes(b.size);
        })
        .catch(() => {
          // Ignore size fetch error
        });
    }

    return () => {
      active = false;
    };
  }, [sourceUrl, renderCanvas]);

  useEffect(() => {
    if (loadedImageRef.current) {
      renderCanvas();
    }
  }, [renderCanvas]);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, []);

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setOriginalName(file.name);
    setOriginalBytes(file.size);
    setSeoFilename(slugifyName(file.name));
    setAiError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = `${slugifyName(seoFilename)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleAiAltText = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setAiLoading(true);
    setAiError('');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
      const base64 = dataUrl.split(',')[1];
      const response = await fetch('/api/ai/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: 'image/jpeg',
          language: 'English',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not generate ALT text.');
      if (data.seoAltText) setAltText(String(data.seoAltText));
      if (data.seoFilename) setSeoFilename(slugifyName(String(data.seoFilename)));
    } catch (err) {
      setAiError(
        err instanceof Error && err.name === 'AbortError'
          ? 'AI ALT text timed out. Please try again or type your ALT text manually.'
          : err instanceof Error
            ? err.message
            : 'Unable to reach AI analyzer.'
      );
    } finally {
      window.clearTimeout(timer);
      setAiLoading(false);
    }
  };

  const safeFile = `${slugifyName(seoFilename)}.${ext}`;
  const htmlSnippet = `<img\n  src="/images/${safeFile}"\n  alt="${altText.replace(/"/g, '&quot;')}"\n  width="${activePreset.width}"\n  height="${activePreset.height}"\n  loading="lazy"\n  decoding="async"\n/>`;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const savingsPct =
    originalBytes > 0 && outputBytes > 0
      ? Math.round(((originalBytes - outputBytes) / originalBytes) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {/* Left: Live Webpage Image Preview & HTML Snippet */}
      <div className="space-y-5 lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white p-4 shadow-sm sm:p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0B1F29] dark:text-white">
              Live Web Page Image Preview ({activePreset.width}×{activePreset.height})
            </span>
            <span className="text-[#5A7A8A] dark:text-[#84A5B4]">
              {processing ? 'Rendering...' : `${ext.toUpperCase()} · ${formatBytes(outputBytes)}`}
              {savingsPct > 0 && (
                <span className="ml-2 font-semibold text-emerald-600 dark:text-emerald-400">
                  (-{savingsPct}% smaller)
                </span>
              )}
            </span>
          </div>

          <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-[#DCE6EC] bg-[#E6EFF3] dark:border-[#18353F] dark:bg-[#08141A]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={altText || 'Converted webpage image preview'}
                className="max-h-[440px] w-auto object-contain"
              />
            ) : (
              <ImageIcon className="h-10 w-10 text-[#84A5B4]" />
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#B0C4CF] bg-[#EAF0F3] px-4 text-xs font-semibold text-[#0B1F29] hover:border-[#0F766E] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5]">
                <Upload className="h-4 w-4" />
                <span>Upload Your Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="sr-only"
                />
              </label>
              <span className="max-w-[180px] truncate text-xs text-[#5A7A8A]">{originalName}</span>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!previewUrl}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#0284C7] px-5 text-xs font-semibold text-white shadow-sm hover:from-[#0D9488] hover:to-[#0EA5E9] disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Download .{ext}</span>
            </button>
          </div>
        </div>

        {/* Copyable HTML <img> Tag */}
        <div className="rounded-2xl border border-[#C8D6DE] bg-white p-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display flex items-center gap-2 text-sm font-bold text-[#0B1F29] dark:text-white">
              <Code2 className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Ready HTML Snippet (With Width, Height &amp; ALT Text)</span>
            </h3>
            <button
              type="button"
              onClick={() => void handleCopy('html', htmlSnippet)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#DCE7EC] px-3 py-1.5 text-xs font-semibold text-[#193A4A] hover:bg-[#C8D8E0] dark:bg-[#15303B] dark:text-[#ECFDF5]"
            >
              {copiedId === 'html' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId === 'html' ? 'Copied' : 'Copy HTML'}</span>
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0B1F29] p-4 font-mono text-xs leading-relaxed text-[#E6F7F5]">
            {htmlSnippet}
          </pre>
        </div>
      </div>

      {/* Right: Conversion Controls */}
      <div className="space-y-5 rounded-2xl border border-[#C8D6DE] bg-white p-5 shadow-sm lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
        <div>
          <label className="text-xs font-bold text-[#0B1F29] dark:text-white">
            1. Web Page Size Preset
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {WEB_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setPresetId(preset.id)}
                className={`cursor-pointer rounded-xl border px-3 py-2 text-left transition-colors ${
                  presetId === preset.id
                    ? 'border-[#0F766E] bg-[#E6F7F5] text-[#0B1F29] dark:border-[#2DD4BF] dark:bg-[#0B2D2B]/60 dark:text-white'
                    : 'border-[#DCE6EC] bg-white text-[#426273] hover:border-[#B0C4CF] dark:border-[#18353F] dark:bg-[#08141A] dark:text-[#B5CCD6]'
                }`}
              >
                <span className="block text-xs font-semibold">{preset.label}</span>
                <span className="block text-[10px] text-[#5A7A8A] dark:text-[#84A5B4]">{preset.hint}</span>
              </button>
            ))}
          </div>
          {presetId === 'custom' && (
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="wp-custom-w" className="block text-[11px] font-medium text-[#5A7A8A]">
                  Width (px)
                </label>
                <input
                  id="wp-custom-w"
                  type="number"
                  min={200}
                  max={2400}
                  value={customWidth}
                  onChange={(e) => setCustomWidth(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-1.5 font-mono text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
                />
              </div>
              <div>
                <label htmlFor="wp-custom-h" className="block text-[11px] font-medium text-[#5A7A8A]">
                  Height (px)
                </label>
                <input
                  id="wp-custom-h"
                  type="number"
                  min={200}
                  max={2400}
                  value={customHeight}
                  onChange={(e) => setCustomHeight(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-1.5 font-mono text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
                />
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="text-xs font-bold text-[#0B1F29] dark:text-white">
            2. Webpage Presentation Style
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              { id: 'browser', label: 'Browser Mockup' },
              { id: 'web-card', label: 'Framed Card' },
              { id: 'plain', label: 'Pure Image' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFrameStyle(s.id as FrameStyle)}
                className={`cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-semibold ${
                  frameStyle === s.id
                    ? 'border-[#0F766E] bg-[#0F766E] text-white'
                    : 'border-[#DCE6EC] bg-white text-[#284C5E] dark:border-[#18353F] dark:bg-[#08141A] dark:text-[#B5CCD6]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {frameStyle !== 'plain' && (
            <div className="mt-3 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-[#5A7A8A]">Backdrop:</span>
                {['#0F766E', '#1D4ED8', '#6D28D9', '#B45309', '#15803D', '#334155'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setBgAccent(hex)}
                    aria-label={`Set backdrop color ${hex}`}
                    className={`h-6 w-6 cursor-pointer rounded-full border-2 ${
                      bgAccent === hex ? 'border-[#0B1F29] scale-110 dark:border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              {frameStyle === 'browser' && (
                <input
                  type="text"
                  value={browserUrlLabel}
                  onChange={(e) => setBrowserUrlLabel(e.target.value)}
                  maxLength={48}
                  placeholder="yourwebsite.com/blog"
                  aria-label="Address bar text in browser mockup"
                  className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
                />
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="wp-format" className="text-xs font-bold text-[#0B1F29] dark:text-white">
              3. Output Format
            </label>
            <select
              id="wp-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as TargetFormat)}
              className="mt-1.5 w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs font-semibold text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
            >
              <option value="image/webp">WebP (Best SEO)</option>
              <option value="image/jpeg">JPEG (Standard)</option>
              <option value="image/png">PNG (Lossless)</option>
            </select>
          </div>
          <div>
            <label htmlFor="wp-quality" className="text-xs font-bold text-[#0B1F29] dark:text-white">
              Quality ({quality}%)
            </label>
            <input
              id="wp-quality"
              type="range"
              min={45}
              max={98}
              value={quality}
              disabled={format === 'image/png'}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-3 w-full accent-[#0F766E] disabled:opacity-40"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-[#DCE6EC] pt-4 dark:border-[#18353F]">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="wp-alt" className="text-xs font-bold text-[#0B1F29] dark:text-white">
              4. SEO Filename &amp; ALT Text
            </label>
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleAiAltText()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#E6F7F5] px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] hover:bg-[#CCFBF1] disabled:opacity-50 dark:bg-[#0B2D2B]/70 dark:text-[#2DD4BF]"
            >
              {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
              <span>AI Write ALT</span>
            </button>
          </div>
          <input
            type="text"
            value={seoFilename}
            onChange={(e) => setSeoFilename(e.target.value)}
            placeholder="seo-friendly-filename"
            aria-label="SEO filename slug"
            className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 font-mono text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
          />
          <textarea
            id="wp-alt"
            rows={2}
            maxLength={160}
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="Clear, factual image description for Google Images & screen readers"
            className="w-full rounded-xl border border-[#B0C4CF] bg-white px-3 py-2 text-xs text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#08141A] dark:text-[#ECFDF5]"
          />
          {aiError && <p className="text-[11px] text-rose-600 dark:text-rose-400">{aiError}</p>}
        </div>

        {/* Sample Photos Switcher */}
        <div className="border-t border-[#DCE6EC] pt-3 dark:border-[#18353F]">
          <p className="text-[11px] font-medium text-[#5A7A8A]">Or try a sample photo:</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {SAMPLE_PHOTOS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSourceUrl(p.url);
                  setOriginalName(`${p.id}.jpg`);
                  setSeoFilename(`${p.id}-webpage`);
                }}
                className="overflow-hidden rounded-lg border border-[#C8D6DE] hover:border-[#0F766E] cursor-pointer dark:border-[#18353F]"
              >
                <SmartImage
                  src={p.url}
                  alt={p.label}
                  width={160}
                  height={96}
                  sizes="120px"
                  className="h-12 w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
