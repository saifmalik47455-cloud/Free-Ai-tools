import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/toolsCatalog';
import type {
  AiVisionAnalysis,
  ColorSwatch,
  ImageAdjustments,
  ImageStudioMode,
  OutputFormat,
  ResizePreset,
} from '../types/tools';
import {
  DEFAULT_ADJUSTMENTS,
  extractDominantPalette,
  formatBytes,
  prepareImageForAiVision,
  processImageOnCanvas,
} from '../utils/imageProcessor';

interface ImageStudioProps {
  activeMode: ImageStudioMode;
  onModeChange?: (mode: ImageStudioMode) => void;
  initialImageUrl?: string;
  initialImageName?: string;
  showModeTabs?: boolean;
}

const PRESETS: { id: string; label: string; values: ImageAdjustments }[] = [
  {
    id: 'hdr-pro',
    label: 'HDR Clarity Pro',
    values: {
      autoLevels: true,
      exposure: 6,
      shadows: 24,
      contrast: 26,
      clarity: 58,
      sharpness: 52,
      vibrance: 24,
      warmth: 4,
      vignette: 10,
      grayscale: false,
    },
  },
  {
    id: 'night-rescue',
    label: 'Night & Shadow Rescue',
    values: {
      autoLevels: true,
      exposure: 18,
      shadows: 50,
      contrast: 22,
      clarity: 48,
      sharpness: 44,
      vibrance: 20,
      warmth: 6,
      vignette: 0,
      grayscale: false,
    },
  },
  {
    id: 'vivid-pop',
    label: 'Vivid Color Pop',
    values: {
      autoLevels: true,
      exposure: 8,
      shadows: 18,
      contrast: 30,
      clarity: 50,
      sharpness: 46,
      vibrance: 48,
      warmth: 8,
      vignette: 8,
      grayscale: false,
    },
  },
  {
    id: 'studio-warm',
    label: 'Warm Editorial',
    values: {
      autoLevels: false,
      exposure: 8,
      shadows: 20,
      contrast: 18,
      clarity: 38,
      sharpness: 36,
      vibrance: 16,
      warmth: 22,
      vignette: 16,
      grayscale: false,
    },
  },
  {
    id: 'fine-mono',
    label: 'B&W Fine Art',
    values: {
      autoLevels: true,
      exposure: 4,
      shadows: 16,
      contrast: 42,
      clarity: 64,
      sharpness: 55,
      vibrance: 0,
      warmth: 0,
      vignette: 22,
      grayscale: true,
    },
  },
];

const RESIZE_OPTIONS: { value: ResizePreset; label: string }[] = [
  { value: 'original', label: 'Original Resolution' },
  { value: 'upscale-2x', label: '2x HD Upscale (Sharpened)' },
  { value: 'og-1200x630', label: 'OpenGraph SEO Card (1200 x 630)' },
  { value: 'youtube-1280x720', label: 'YouTube Thumbnail (1280 x 720)' },
  { value: 'square-1080', label: 'Instagram Square (1080 x 1080)' },
  { value: 'portrait-1080x1350', label: 'Instagram Portrait (1080 x 1350)' },
  { value: 'x-header-1500x500', label: 'X / Twitter Header (1500 x 500)' },
];

export function ImageStudio({
  activeMode,
  onModeChange,
  initialImageUrl,
  initialImageName,
  showModeTabs = false,
}: ImageStudioProps) {
  const defaultSample =
    activeMode === 'enhance' ? SAMPLE_PHOTOS[3] : SAMPLE_PHOTOS[0];

  const [sourceUrl, setSourceUrl] = useState<string>(
    initialImageUrl || defaultSample.url
  );
  const [sourceName, setSourceName] = useState<string>(
    initialImageName || `${defaultSample.id}.jpg`
  );
  const [sourceBytes, setSourceBytes] = useState<number>(0);
  const [sourceDims, setSourceDims] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const [activePresetId, setActivePresetId] = useState<string>('hdr-pro');
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(PRESETS[0].values);
  const [resizePreset, setResizePreset] = useState<ResizePreset>(
    activeMode === 'upscale'
      ? 'upscale-2x'
      : activeMode === 'resize'
        ? 'og-1200x630'
        : 'original'
  );
  const [outputFormat, setOutputFormat] = useState<OutputFormat>(
    activeMode === 'compress' || activeMode === 'convert' ? 'image/webp' : 'image/webp'
  );
  const [quality, setQuality] = useState<number>(activeMode === 'compress' ? 76 : 88);
  const [jpgBgHex, setJpgBgHex] = useState<string>('#ffffff');

  const [beforeUrl, setBeforeUrl] = useState<string>('');
  const [afterUrl, setAfterUrl] = useState<string>('');
  const [processedDims, setProcessedDims] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [processedBytes, setProcessedBytes] = useState<number>(0);
  const [palette, setPalette] = useState<ColorSwatch[]>([]);

  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [aiLanguage, setAiLanguage] = useState('English');
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AiVisionAnalysis | null>(null);
  const [aiError, setAiError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync deep-linked image from single-image gallery pages
  useEffect(() => {
    if (initialImageUrl) {
      setSourceUrl(initialImageUrl);
      if (initialImageName) setSourceName(initialImageName);
    }
  }, [initialImageUrl, initialImageName]);

  // Configure sensible defaults per mode
  useEffect(() => {
    if (activeMode === 'upscale') {
      setResizePreset('upscale-2x');
      setAdjustments((prev) => ({
        ...prev,
        clarity: Math.max(prev.clarity, 42),
        sharpness: Math.max(prev.sharpness, 54),
      }));
    } else if (activeMode === 'resize') {
      setResizePreset('og-1200x630');
    } else if (activeMode === 'compress') {
      setOutputFormat('image/webp');
      setQuality(74);
      setResizePreset('original');
    } else if (activeMode === 'enhance') {
      setResizePreset('original');
    }
  }, [activeMode]);

  const runProcessing = useCallback(
    async (
      img: HTMLImageElement,
      nextAdj: ImageAdjustments,
      nextPreset: ResizePreset,
      nextFormat: OutputFormat,
      nextQuality: number,
      nextBg: string
    ) => {
      setIsProcessing(true);
      try {
        const result = await processImageOnCanvas(
          img,
          nextAdj,
          nextPreset,
          nextFormat,
          nextQuality,
          nextBg
        );
        setBeforeUrl(result.beforeUrl);
        setAfterUrl(result.afterUrl);
        setProcessedDims({ width: result.width, height: result.height });
        setProcessedBytes(result.byteSize);
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : 'Unable to process image in this browser.'
        );
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  // Load source image when sourceUrl changes
  useEffect(() => {
    let active = true;
    setLoadError('');
    setAiAnalysis(null);
    setAiError('');

    const img = new Image();
    if (!sourceUrl.startsWith('data:') && !sourceUrl.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!active) return;
      loadedImgRef.current = img;
      setSourceDims({ width: img.naturalWidth, height: img.naturalHeight });
      setPalette(extractDominantPalette(img));

      if (!sourceUrl.startsWith('data:') && !sourceUrl.startsWith('blob:')) {
        fetch(sourceUrl)
          .then((r) => r.blob())
          .then((b) => {
            if (active) setSourceBytes(b.size);
          })
          .catch(() => {
            // Keep existing estimate
          });
      }

      runProcessing(img, adjustments, resizePreset, outputFormat, quality, jpgBgHex);
    };
    img.onerror = () => {
      if (!active) return;
      setLoadError('Could not load the selected image. Try uploading a PNG, JPG, or WebP file.');
    };
    img.src = sourceUrl;

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceUrl]);

  // Re-render canvas whenever any adjustment or export control updates
  useEffect(() => {
    const img = loadedImgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const timer = window.setTimeout(() => {
      runProcessing(img, adjustments, resizePreset, outputFormat, quality, jpgBgHex);
    }, 45);

    return () => window.clearTimeout(timer);
  }, [adjustments, resizePreset, outputFormat, quality, jpgBgHex, runProcessing]);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLoadError('Please select a valid image file (PNG, JPEG, WebP, or GIF).');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setLoadError('Please choose an image smaller than 20 MB.');
      return;
    }

    setLoadError('');
    setSourceName(file.name);
    setSourceBytes(file.size);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDraggingFile(false);
    handleFileSelected(event.dataTransfer.files?.[0]);
  };

  const handleAiVisionAnalyze = async () => {
    const img = loadedImgRef.current;
    if (!img) return;

    setIsAnalyzingAi(true);
    setAiError('');
    try {
      const { base64, mimeType } = prepareImageForAiVision(img);
      const response = await fetch('/api/ai/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          language: aiLanguage,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI Vision analysis failed.');
      }

      const analysis = data as AiVisionAnalysis;
      setAiAnalysis(analysis);
      setActivePresetId('ai-custom');
      setAdjustments((prev) => ({
        ...prev,
        autoLevels: true,
        exposure: analysis.adjustments.exposure,
        shadows: Math.max(18, analysis.adjustments.exposure > 0 ? 28 : 16),
        contrast: Math.max(14, analysis.adjustments.contrast),
        clarity: Math.max(42, analysis.adjustments.sharpness),
        sharpness: Math.max(38, analysis.adjustments.sharpness),
        vibrance: analysis.adjustments.saturation,
        warmth: analysis.adjustments.warmth,
        grayscale: false,
      }));
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to reach the AI vision service.'
      );
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleCopyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownload = () => {
    if (!afterUrl) return;
    const ext =
      outputFormat === 'image/webp'
        ? 'webp'
        : outputFormat === 'image/png'
          ? 'png'
          : 'jpg';
    const baseName = aiAnalysis?.seoFilename
      ? aiAnalysis.seoFilename.replace(/[^a-z0-9-]+/gi, '-').toLowerCase()
      : sourceName.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();

    const anchor = document.createElement('a');
    anchor.href = afterUrl;
    anchor.download = `${baseName || 'kinoform-enhanced'}-enhanced.${ext}`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const savingsPct =
    sourceBytes > 0 && processedBytes > 0
      ? Math.round(((sourceBytes - processedBytes) / sourceBytes) * 100)
      : 0;

  const cssPaletteSnippet = palette
    .map((swatch, idx) => `--palette-${idx + 1}: ${swatch.hex};`)
    .join('\n');

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        {showModeTabs && onModeChange ? (
          <div
            role="tablist"
            aria-label="Image Studio modes"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/70"
          >
            {(
              [
                { id: 'enhance', label: 'Enhance & HDR' },
                { id: 'upscale', label: '2x HD Upscale' },
                { id: 'compress', label: 'WebP Compress' },
                { id: 'resize', label: 'Social Resize' },
                { id: 'palette', label: 'Color Palette' },
              ] as const
            ).map(({ id, label }) => {
              const active = activeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onModeChange(id)}
                  className={`min-h-[36px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold text-zinc-950 dark:text-zinc-100">
              Active File:
            </span>
            <span className="max-w-[240px] truncate font-mono">{sourceName}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-600 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-rose-500 dark:hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload Your Photo</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!afterUrl}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-400 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Output</span>
          </button>
        </div>
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {loadError}
        </div>
      )}

      {/* Main Two-Column Studio Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Canvas & Pixel-Aligned Interactive Before/After Comparison */}
        <div className="space-y-4 lg:col-span-7">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={handleDrop}
            className={`relative overflow-hidden rounded-2xl border bg-zinc-950 transition-colors ${
              isDraggingFile
                ? 'border-rose-500 ring-2 ring-rose-500/30'
                : 'border-zinc-200 dark:border-zinc-800'
            }`}
          >
            <div className="relative aspect-[4/3] w-full select-none overflow-hidden bg-zinc-950">
              {afterUrl && beforeUrl ? (
                <>
                  {/* AFTER (Enhanced) full image */}
                  <img
                    src={afterUrl}
                    alt="Enhanced photograph preview"
                    className="h-full w-full object-contain"
                  />

                  {/* BEFORE (Pixel-aligned Original) clipped to left of splitPercent */}
                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                  >
                    <img
                      src={beforeUrl}
                      alt="Original photograph before enhancement"
                      className="h-full w-full object-contain"
                    />
                  </div>

                  {/* Crisp draggable divider handle */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-lg"
                    style={{ left: `${splitPercent}%` }}
                  >
                    <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-950/20 bg-white text-xs font-bold text-zinc-950 shadow-lg">
                      ↔
                    </div>
                  </div>

                  {/* Corner orientation labels */}
                  <span className="pointer-events-none absolute top-3 left-3 rounded bg-zinc-950/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    Before (Original)
                  </span>
                  <span className="pointer-events-none absolute top-3 right-3 rounded bg-rose-600/95 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                    After ({resizePreset === 'upscale-2x' ? '2x HD Enhanced' : 'Enhanced'})
                  </span>

                  {/* Full-surface interactive range slider */}
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPercent}
                    aria-label="Drag to compare original before and enhanced after image"
                    onChange={(e) => setSplitPercent(Number(e.target.value))}
                    className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                  />
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-zinc-400">
                  <ImageIcon className="mb-3 h-8 w-8 opacity-60" />
                  <p className="text-sm font-medium text-zinc-200">
                    Drop any photo here or click Upload Your Photo
                  </p>
                </div>
              )}

              {isProcessing && (
                <div className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded bg-zinc-950/85 px-2.5 py-1 text-xs text-zinc-100">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Enhancing pixels...</span>
                </div>
              )}
            </div>

            {/* Technical Output Readout Bar */}
            <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 bg-zinc-950 px-4 py-3 text-xs text-zinc-300 sm:grid-cols-4">
              <div>
                <span className="block text-zinc-500">Original</span>
                <span className="font-mono font-medium tabular-nums text-zinc-100">
                  {sourceDims.width} × {sourceDims.height}
                </span>
              </div>
              <div>
                <span className="block text-zinc-500">Output</span>
                <span className="font-mono font-medium tabular-nums text-zinc-100">
                  {processedDims.width} × {processedDims.height}
                </span>
              </div>
              <div>
                <span className="block text-zinc-500">File Weight</span>
                <span className="font-mono font-medium tabular-nums text-zinc-100">
                  {formatBytes(processedBytes)}
                </span>
              </div>
              <div>
                <span className="block text-zinc-500">Size Change</span>
                <span
                  className={`font-mono font-medium tabular-nums ${
                    savingsPct > 0 ? 'text-emerald-400' : 'text-zinc-200'
                  }`}
                >
                  {sourceBytes > 0
                    ? savingsPct >= 0
                      ? `-${savingsPct}% smaller`
                      : `+${Math.abs(savingsPct)}% larger`
                    : 'Ready'}
                </span>
              </div>
            </div>
          </div>

          {/* Sample Photo Strip + Split Quick Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <span>Test sample:</span>
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setSourceName(`${sample.id}.jpg`);
                    setSourceUrl(sample.url);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    sourceUrl === sample.url
                      ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setSplitPercent(100)}
                className="cursor-pointer rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Full Before
              </button>
              <button
                type="button"
                onClick={() => setSplitPercent(50)}
                className="cursor-pointer rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                50/50 Split
              </button>
              <button
                type="button"
                onClick={() => setSplitPercent(0)}
                className="cursor-pointer rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Full After
              </button>
            </div>
          </div>

          {/* Extracted Dominant Color Palette + Copy CSS Variables */}
          {palette.length > 0 && (
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Extracted Dominant Color Palette
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopyText('css-vars', `:root {\n${cssPaletteSnippet}\n}`)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                  {copiedKey === 'css-vars' ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied CSS Variables</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy CSS Variables</span>
                    </>
                  )}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {palette.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleCopyText(swatch.hex, swatch.hex)}
                    className="group cursor-pointer rounded-lg border border-zinc-200 p-1.5 text-left transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
                  >
                    <div
                      className="h-9 w-full rounded-md border border-black/10"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="mt-1.5 block font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
                      {copiedKey === swatch.hex ? 'Copied' : swatch.hex}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Controls: Presets, Pixel Enhancement Sliders, AI Vision & Export */}
        <div className="space-y-5 lg:col-span-5">
          {/* Precision Pixel Enhancement Controls */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
                Real-Time Pixel Enhancement
              </h3>
              <button
                type="button"
                onClick={() => {
                  setActivePresetId('none');
                  setAdjustments(DEFAULT_ADJUSTMENTS);
                  setResizePreset('original');
                }}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* One-Click Pro Enhancement Presets */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setActivePresetId(preset.id);
                      setAdjustments(preset.values);
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Auto-Levels Histogram Toggle */}
            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                Auto-Levels Dynamic Range Stretch
              </span>
              <input
                type="checkbox"
                checked={adjustments.autoLevels}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setAdjustments((prev) => ({ ...prev, autoLevels: e.target.checked }));
                }}
                className="h-4 w-4 accent-rose-600"
              />
            </label>

            {/* Pixel Sliders */}
            <div className="mt-4 space-y-3.5">
              {(
                [
                  { key: 'clarity', label: 'HDR Clarity & Dehaze (5x5)', min: 0, max: 100 },
                  { key: 'sharpness', label: 'Crisp Edge Sharpness', min: 0, max: 100 },
                  { key: 'shadows', label: 'Shadow Recovery (Dark Lift)', min: 0, max: 60 },
                  { key: 'exposure', label: 'Exposure Brightness', min: -35, max: 35 },
                  { key: 'contrast', label: 'Tone Contrast', min: -30, max: 60 },
                  { key: 'vibrance', label: 'Adaptive Color Vibrance', min: -100, max: 65 },
                  { key: 'warmth', label: 'Warmth / Temperature', min: -30, max: 30 },
                  { key: 'vignette', label: 'Edge Vignette', min: 0, max: 45 },
                ] as const
              ).map(({ key, label, min, max }) => (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor={`slider-${key}`}
                      className="font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      {label}
                    </label>
                    <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {adjustments[key] > 0 && min < 0 ? `+${adjustments[key]}` : adjustments[key]}
                    </span>
                  </div>
                  <input
                    id={`slider-${key}`}
                    type="range"
                    min={min}
                    max={max}
                    value={adjustments[key]}
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setAdjustments((prev) => ({
                        ...prev,
                        [key]: Number(e.target.value),
                        grayscale: key === 'vibrance' ? false : prev.grayscale,
                      }));
                    }}
                    className="mt-1 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 accent-rose-600 dark:bg-zinc-800"
                  />
                </div>
              ))}
            </div>

            {/* Export, Resize & Format Conversion */}
            <div className="mt-5 space-y-3.5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <div>
                <label
                  htmlFor="resize-preset"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Resize / Upscale Target
                </label>
                <select
                  id="resize-preset"
                  value={resizePreset}
                  onChange={(e) => setResizePreset(e.target.value as ResizePreset)}
                  className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-900 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {RESIZE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="output-format"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Output Format
                  </label>
                  <select
                    id="output-format"
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-900 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    <option value="image/webp">WebP (Best for SEO)</option>
                    <option value="image/jpeg">JPEG (Universal)</option>
                    <option value="image/png">PNG (Lossless)</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="quality-slider"
                      className="font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Quality
                    </label>
                    <span className="font-mono tabular-nums text-zinc-500">
                      {outputFormat === 'image/png' ? 'Lossless' : `${quality}%`}
                    </span>
                  </div>
                  <input
                    id="quality-slider"
                    type="range"
                    min={30}
                    max={100}
                    disabled={outputFormat === 'image/png'}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 accent-rose-600 disabled:opacity-40 dark:bg-zinc-800"
                  />
                </div>
              </div>

              {outputFormat === 'image/jpeg' && (
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="jpg-bg" className="font-medium text-zinc-700 dark:text-zinc-300">
                    Transparent PNG Fill Backdrop
                  </label>
                  <input
                    id="jpg-bg"
                    type="color"
                    value={jpgBgHex}
                    onChange={(e) => setJpgBgHex(e.target.value)}
                    className="h-7 w-10 cursor-pointer rounded border border-zinc-300 bg-transparent dark:border-zinc-700"
                  />
                </div>
              )}
            </div>
          </div>

          {/* AI Vision Smart Auto-Retouch & SEO Metadata Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#121215]">
            <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-zinc-50">
              AI Vision Auto-Retouch &amp; SEO Alt Text
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Analyze your photo with Gemini Vision to calibrate lighting automatically and generate
              Google Image SEO alt text, filename, and captions.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Caption language"
                value={aiLanguage}
                onChange={(e) => setAiLanguage(e.target.value)}
                className="min-h-[40px] rounded-lg border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-900 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="English">English</option>
                <option value="Urdu">Urdu</option>
                <option value="Roman Urdu">Roman Urdu</option>
                <option value="Arabic">Arabic</option>
                <option value="Spanish">Spanish</option>
              </select>

              <button
                type="button"
                onClick={handleAiVisionAnalyze}
                disabled={isAnalyzingAi || !afterUrl}
                className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isAnalyzingAi ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Analyzing Photo...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Run AI Auto-Enhance &amp; SEO</span>
                  </>
                )}
              </button>
            </div>

            {aiError && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
              >
                {aiError}
              </p>
            )}

            {aiAnalysis && (
              <div className="mt-4 space-y-3 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800">
                <p className="text-zinc-700 dark:text-zinc-300">
                  <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                    Retouch Note:{' '}
                  </span>
                  {aiAnalysis.assessment}
                </p>

                <div className="space-y-2">
                  {[
                    { key: 'alt', label: 'SEO Alt Text', value: aiAnalysis.seoAltText },
                    {
                      key: 'slug',
                      label: 'SEO Filename',
                      value: `${aiAnalysis.seoFilename}.webp`,
                    },
                    { key: 'caption', label: 'Social Caption', value: aiAnalysis.caption },
                    {
                      key: 'hashtags',
                      label: 'Hashtags',
                      value: aiAnalysis.hashtags.join(' '),
                    },
                  ].map((field) => (
                    <div
                      key={field.key}
                      className="flex items-start justify-between gap-2 rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-900/80"
                    >
                      <div className="min-w-0">
                        <span className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                          {field.label}
                        </span>
                        <p className="mt-0.5 break-words text-zinc-800 dark:text-zinc-200">
                          {field.value}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyText(field.key, field.value)}
                        aria-label={`Copy ${field.label}`}
                        className="shrink-0 cursor-pointer rounded p-1.5 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        {copiedKey === field.key ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
