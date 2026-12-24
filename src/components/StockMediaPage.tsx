import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type {
  GalleryImageItem,
  StaticPageRoute,
  StockVideoItem,
  StockVideoMotion,
} from '../types/tools';
import { SmartImage } from './SmartImage';

interface StockMediaPageProps {
  photos: GalleryImageItem[];
  videos: StockVideoItem[];
  onOpenImage: (slug: string) => void;
  onOpenInTool: (toolSlug: string, image: { url: string; name: string }) => void;
  onNavigateStatic: (page: StaticPageRoute) => void;
}

async function triggerFileDownload(url: string, filename: string) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}

async function recordMotionVideoWebm(
  imageUrl: string,
  motion: StockVideoMotion,
  durationSec: number,
  onProgress: (pct: number) => void
): Promise<Blob | null> {
  if (typeof MediaRecorder === 'undefined') return null;

  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const supportedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));
  if (!supportedMime) return null;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Could not load source image for video export.'));
    img.src = imageUrl;
  });

  const width = 1280;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function') return null;

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType: supportedMime,
    videoBitsPerSecond: 3_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const fps = 30;
  const totalFrames = Math.max(30, Math.round(durationSec * fps));
  const frameIntervalMs = 1000 / fps;

  // Base cover crop dimensions so there are zero black bars at any zoom/pan offset
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const targetAspect = width / height;
  let baseW = width;
  let baseH = height;
  if (imgAspect > targetAspect) {
    baseH = height;
    baseW = height * imgAspect;
  } else {
    baseW = width;
    baseH = width / imgAspect;
  }

  recorder.start();

  await new Promise<void>((resolve) => {
    let frame = 0;
    const renderNext = () => {
      const t = frame / totalFrames;
      // Smooth ease-in-out
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      let scale = 1.12;
      let offsetX = 0;
      let offsetY = 0;

      switch (motion) {
        case 'zoom-in':
          scale = 1.0 + ease * 0.16;
          break;
        case 'zoom-out':
          scale = 1.16 - ease * 0.16;
          break;
        case 'pan-right':
          scale = 1.14;
          offsetX = (ease - 0.5) * (baseW * 0.1);
          break;
        case 'pan-left':
          scale = 1.14;
          offsetX = (0.5 - ease) * (baseW * 0.1);
          break;
        case 'drift-up':
          scale = 1.15;
          offsetY = (0.5 - ease) * (baseH * 0.08);
          break;
      }

      const drawW = baseW * scale;
      const drawH = baseH * scale;
      const dx = (width - drawW) / 2 - offsetX;
      const dy = (height - drawH) / 2 - offsetY;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, dx, dy, drawW, drawH);

      onProgress(Math.min(99, Math.round((frame / totalFrames) * 100)));
      frame += 1;

      if (frame <= totalFrames) {
        window.setTimeout(renderNext, frameIntervalMs);
      } else {
        recorder.onstop = () => resolve();
        recorder.stop();
      }
    };
    renderNext();
  });

  onProgress(100);
  return new Blob(chunks, { type: 'video/webm' });
}

function getMotionClass(motion: StockVideoMotion, playing: boolean): string {
  if (!playing) return 'scale-100 translate-x-0 translate-y-0';
  switch (motion) {
    case 'zoom-in':
      return 'scale-115';
    case 'zoom-out':
      return 'scale-100';
    case 'pan-right':
      return 'scale-115 -translate-x-4';
    case 'pan-left':
      return 'scale-115 translate-x-4';
    case 'drift-up':
      return 'scale-115 -translate-y-3';
  }
}

export function StockMediaPage({
  photos,
  videos,
  onOpenImage,
  onOpenInTool,
  onNavigateStatic,
}: StockMediaPageProps) {
  const [activeTab, setActiveTab] = useState<'photos' | 'videos'>('photos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [previewPhoto, setPreviewPhoto] = useState<GalleryImageItem | null>(null);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(videos[0]?.id ?? null);
  const [exportingVideoId, setExportingVideoId] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState('');

  // Custom Photo -> Stock Video Loop state
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [customVideoName, setCustomVideoName] = useState('custom-motion-clip');
  const [customMotion, setCustomMotion] = useState<StockVideoMotion>('zoom-in');
  const [customExporting, setCustomExporting] = useState(false);
  const [customProgress, setCustomProgress] = useState(0);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const categories = useMemo(() => {
    const list = activeTab === 'photos' ? photos : videos;
    return ['All', ...Array.from(new Set(list.map((item) => item.category)))];
  }, [activeTab, photos, videos]);

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return photos.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [photos, searchQuery, selectedCategory]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [videos, searchQuery, selectedCategory]);

  const handleTabSwitch = (next: 'photos' | 'videos') => {
    setActiveTab(next);
    setSelectedCategory('All');
    setSearchQuery('');
    setExportStatus('');
  };

  const handleDownloadVideo = async (video: StockVideoItem) => {
    if (exportingVideoId) return;
    setExportingVideoId(video.id);
    setExportProgress(5);
    setExportStatus(`Rendering HD WebM clip for "${video.title}"...`);
    try {
      const blob = await recordMotionVideoWebm(
        video.posterUrl,
        video.motion,
        video.durationSec,
        (pct) => setExportProgress(pct)
      );
      if (blob && blob.size > 0) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${video.slug}-hd.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setExportStatus(`Downloaded "${video.slug}-hd.webm" successfully.`);
      } else {
        await triggerFileDownload(video.posterUrl, `${video.slug}-poster.jpg`);
        setExportStatus(
          'Your browser does not support WebM recording — downloaded the HD poster frame instead.'
        );
      }
    } catch {
      setExportStatus('Could not export video right now. Please try downloading the photo frame.');
    } finally {
      setExportingVideoId(null);
      setExportProgress(0);
    }
  };

  const handleCustomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-');
    setCustomVideoName(baseName || 'custom-motion-clip');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCustomVideoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleExportCustomVideo = async () => {
    if (!customVideoUrl || customExporting) return;
    setCustomExporting(true);
    setCustomProgress(5);
    setExportStatus('Rendering your custom HD WebM motion video...');
    try {
      const blob = await recordMotionVideoWebm(customVideoUrl, customMotion, 5, (pct) =>
        setCustomProgress(pct)
      );
      if (blob && blob.size > 0) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${customVideoName}-${customMotion}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setExportStatus(`Saved "${customVideoName}-${customMotion}.webm" to your device.`);
      } else {
        setExportStatus('WebM export is not supported in this browser.');
      }
    } finally {
      setCustomExporting(false);
      setCustomProgress(0);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A7A8A] dark:text-[#84A5B4]"
      >
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateStatic('home');
          }}
          className="transition-colors hover:text-[#0B1F29] dark:hover:text-[#ECFDF5]"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[#0E2836] dark:text-[#ECFDF5]">
          Stock Photos &amp; Videos
        </span>
      </nav>

      {/* Header */}
      <header className="mt-5 flex flex-col justify-between gap-6 border-b border-[#C8D6DE] pb-8 lg:flex-row lg:items-end dark:border-[#18353F]">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            Free HD Downloads · Instant Browser Export
          </p>
          <h1 className="font-display mt-1.5 text-balance text-3xl font-bold tracking-tight text-[#0B1F29] sm:text-4xl dark:text-white">
            Stock Photos &amp; Motion Videos Library
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#426273] dark:text-[#84A5B4]">
            Download high-resolution stock photos or export smooth HD WebM motion video loops right
            in your browser. Load any photo straight into our AI Photo Enhancer, Upscaler, or
            Watermark Studio in one click.
          </p>
        </div>

        {/* Media Type Switcher */}
        <div
          role="tablist"
          aria-label="Stock media type"
          className="flex shrink-0 items-center gap-1 rounded-xl border border-[#C8D6DE] bg-white p-1 dark:border-[#18353F] dark:bg-[#0C1C23]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'photos'}
            onClick={() => handleTabSwitch('photos')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'photos'
                ? 'bg-[#0F766E] text-white'
                : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#B5CCD6] dark:hover:text-white'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Stock Photos ({photos.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'videos'}
            onClick={() => handleTabSwitch('videos')}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'videos'
                ? 'bg-[#0F766E] text-white'
                : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#B5CCD6] dark:hover:text-white'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Stock Videos ({videos.length})</span>
          </button>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter stock media by category"
          className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#C8D6DE] bg-white p-1 dark:border-[#18353F] dark:bg-[#0C1C23]"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#0B1F29] text-white dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                    : 'text-[#426273] hover:text-[#0B1F29] dark:text-[#84A5B4] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#84A5B4]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'photos' ? 'Search stock photos...' : 'Search stock videos...'
            }
            className="min-h-[42px] w-full rounded-xl border border-[#C8D6DE] bg-white py-2 pr-9 pl-10 text-sm text-[#0B1F29] placeholder:text-[#84A5B4] focus:border-[#0F766E] focus:outline-none dark:border-[#18353F] dark:bg-[#0C1C23] dark:text-[#ECFDF5]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-[#84A5B4] hover:text-[#284C5E] dark:hover:text-[#D4E6EB]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {exportStatus && (
        <div
          role="status"
          className="mt-5 rounded-xl border border-[#99DFD7] bg-[#E6F7F5] px-4 py-2.5 text-xs font-medium text-[#134E4A] dark:border-[#155E58]/60 dark:bg-[#0B2D2B]/40 dark:text-[#99F6E4]"
        >
          {exportStatus}
        </div>
      )}

      {/* TAB 1: Stock Photos */}
      {activeTab === 'photos' && (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPhotos.map((photo, idx) => (
            <article
              key={photo.id}
              className="studio-card group flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2DD4BF]/70 dark:border-[#18353F] dark:bg-[#0C1C23] dark:hover:border-[#0D9488]/60"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#DCE7EC] dark:bg-[#122933]">
                <SmartImage
                  src={photo.imageUrl}
                  alt={photo.altText}
                  width={800}
                  height={500}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  priority={idx < 3}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(photo)}
                  aria-label={`Preview ${photo.title} fullscreen`}
                  className="absolute top-3 right-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#061015]/70 text-white opacity-90 backdrop-blur-xs transition-opacity hover:bg-[#061015]"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                  <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    {photo.category}
                  </span>
                  <span className="font-mono tabular-nums">{photo.dimensionsLabel}</span>
                </div>

                <h2 className="font-display mt-2 text-base font-semibold leading-snug text-[#0B1F29] dark:text-white">
                  <a
                    href={`/image/${photo.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenImage(photo.slug);
                    }}
                    className="hover:text-[#0F766E] dark:hover:text-[#2DD4BF]"
                  >
                    {photo.title}
                  </a>
                </h2>

                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                  {photo.caption}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#DCE6EC] pt-3.5 dark:border-[#18353F]">
                  <button
                    type="button"
                    onClick={() => void triggerFileDownload(photo.imageUrl, `${photo.slug}.jpg`)}
                    className="inline-flex min-h-[36px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download HD</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInTool('ai-photo-enhancer', {
                        url: photo.imageUrl,
                        name: `${photo.slug}.jpg`,
                      })
                    }
                    className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#B0C4CF] bg-white px-3 py-1.5 text-xs font-semibold text-[#193A4A] transition-colors hover:bg-[#DCE7EC] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5] dark:hover:bg-[#15303B]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Enhance</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: Stock Videos + Create Your Own Motion Clip */}
      {activeTab === 'videos' && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((video, idx) => {
              const isPlaying = playingVideoId === video.id;
              const isExporting = exportingVideoId === video.id;

              return (
                <article
                  key={video.id}
                  className="studio-card flex flex-col overflow-hidden rounded-2xl border border-[#C8D6DE] bg-white dark:border-[#18353F] dark:bg-[#0C1C23]"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#061015]">
                    <SmartImage
                      src={video.posterUrl}
                      alt={video.altText}
                      width={800}
                      height={450}
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      priority={idx < 3}
                      className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-in-out ${getMotionClass(
                        video.motion,
                        isPlaying
                      )}`}
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#061015]/80 to-transparent" />

                    <button
                      type="button"
                      onClick={() => setPlayingVideoId(isPlaying ? null : video.id)}
                      aria-label={isPlaying ? `Pause ${video.title}` : `Preview ${video.title}`}
                      className="absolute bottom-3 left-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#0B1F29] shadow-sm hover:bg-white"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 pl-0.5" />}
                    </button>

                    <span className="absolute right-3 bottom-3 rounded-md bg-[#061015]/80 px-2 py-1 font-mono text-[11px] font-medium text-white">
                      {video.durationSec}s · 720p
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5A7A8A] dark:text-[#84A5B4]">
                      <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        {video.category}
                      </span>
                      <span className="font-mono text-[11px]">{video.resolutionLabel}</span>
                    </div>
                    <h2 className="font-display mt-2 text-base font-semibold text-[#0B1F29] dark:text-white">
                      {video.title}
                    </h2>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                      {video.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#DCE6EC] pt-3.5 dark:border-[#18353F]">
                      <button
                        type="button"
                        disabled={Boolean(exportingVideoId)}
                        onClick={() => void handleDownloadVideo(video)}
                        className="inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] disabled:opacity-60"
                      >
                        {isExporting ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Exporting {exportProgress}%</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3.5 w-3.5" />
                            <span>Download Video (.webm)</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void triggerFileDownload(video.posterUrl, `${video.slug}-hd.jpg`)
                        }
                        className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-lg border border-[#B0C4CF] px-3 py-1.5 text-xs font-semibold text-[#284C5E] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:text-[#D4E6EB] dark:hover:bg-[#15303B]"
                      >
                        Poster JPG
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Turn Any Uploaded Photo Into a Downloadable HD Stock Video Loop */}
          <section className="rounded-2xl border border-[#C8D6DE] bg-white p-6 sm:p-8 dark:border-[#18353F] dark:bg-[#0C1C23]">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Instant Browser Video Maker
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#0B1F29] dark:text-white">
                  Create a Stock Video Clip From Your Own Photo
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#426273] dark:text-[#84A5B4]">
                  Upload any JPG, PNG, or WebP photo, choose a smooth camera movement, and export a
                  5-second 1280×720 HD WebM video clip directly on your computer or phone.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => uploadInputRef.current?.click()}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#B0C4CF] bg-[#E6EFF3] px-4 py-2 text-xs font-semibold text-[#0E2836] hover:bg-[#DCE7EC] dark:border-[#244B58] dark:bg-[#122933] dark:text-[#ECFDF5]"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{customVideoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleCustomPhotoUpload}
                    className="sr-only"
                  />

                  <select
                    value={customMotion}
                    onChange={(e) => setCustomMotion(e.target.value as StockVideoMotion)}
                    aria-label="Camera motion style"
                    className="min-h-[42px] rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-xs font-semibold text-[#0E2836] dark:border-[#244B58] dark:bg-[#0A181F] dark:text-[#ECFDF5]"
                  >
                    <option value="zoom-in">Slow Zoom In</option>
                    <option value="zoom-out">Slow Zoom Out</option>
                    <option value="pan-right">Smooth Pan Right</option>
                    <option value="pan-left">Smooth Pan Left</option>
                    <option value="drift-up">Subtle Drift Up</option>
                  </select>

                  {customVideoUrl && (
                    <button
                      type="button"
                      disabled={customExporting}
                      onClick={() => void handleExportCustomVideo()}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-60"
                    >
                      {customExporting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Exporting {customProgress}%</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          <span>Download HD Video</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#C8D6DE] bg-[#061015] dark:border-[#244B58]">
                  {customVideoUrl ? (
                    <img
                      src={customVideoUrl}
                      alt="Uploaded photo preview for motion video export"
                      className={`h-full w-full object-cover transition-transform duration-[4000ms] ease-in-out ${getMotionClass(
                        customMotion,
                        true
                      )}`}
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-xs text-[#84A5B4]">
                      <Film className="mb-2 h-8 w-8 text-[#5A7A8A]" />
                      <span>Upload any image to preview and export an HD WebM video loop</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Fullscreen Photo Preview Modal */}
      {previewPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewPhoto.title}
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061015]/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#244B58] bg-[#0A181F] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#18353F] px-5 py-3">
              <div className="min-w-0">
                <h2 className="truncate font-display text-sm font-semibold text-white">
                  {previewPhoto.title}
                </h2>
                <p className="text-xs text-[#84A5B4]">
                  {previewPhoto.category} · {previewPhoto.dimensionsLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Close preview"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#84A5B4] hover:bg-[#15303B] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[65vh] items-center justify-center bg-[#061015]">
              <SmartImage
                src={previewPhoto.imageUrl}
                alt={previewPhoto.altText}
                width={1200}
                height={800}
                sizes="(max-width: 896px) 100vw, 896px"
                priority
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#18353F] px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  const target = previewPhoto;
                  setPreviewPhoto(null);
                  onOpenInTool('ai-photo-enhancer', {
                    url: target.imageUrl,
                    name: `${target.slug}.jpg`,
                  });
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#326270] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15303B]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Open in AI Photo Enhancer</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  void triggerFileDownload(previewPhoto.imageUrl, `${previewPhoto.slug}.jpg`)
                }
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0D9488]"
              >
                <Download className="h-4 w-4" />
                <span>Download Full HD Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
