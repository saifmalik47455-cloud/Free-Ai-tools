import type {
  ColorSwatch,
  ImageAdjustments,
  OutputFormat,
  ResizePreset,
} from '../types/tools';

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  autoLevels: false,
  exposure: 0,
  shadows: 0,
  contrast: 0,
  clarity: 0,
  sharpness: 0,
  vibrance: 0,
  warmth: 0,
  vignette: 0,
  grayscale: false,
};

export interface ProcessedImageResult {
  beforeUrl: string;
  afterUrl: string;
  width: number;
  height: number;
  byteSize: number;
  actualFormat?: OutputFormat;
  actualQuality?: number;
  keptOriginal?: boolean;
  autoAdjusted?: boolean;
  optimizationNote?: string;
}

export function measureDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const base64 = dataUrl.slice(commaIdx + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function getTargetDimensions(
  sourceWidth: number,
  sourceHeight: number,
  preset: ResizePreset
): { width: number; height: number; cropToFit: boolean } {
  switch (preset) {
    case 'upscale-2x': {
      const maxEdge = 2800;
      const desiredW = sourceWidth * 2;
      const desiredH = sourceHeight * 2;
      const scale = Math.min(1, maxEdge / Math.max(desiredW, desiredH));
      return {
        width: Math.max(1, Math.round(desiredW * scale)),
        height: Math.max(1, Math.round(desiredH * scale)),
        cropToFit: false,
      };
    }
    case 'og-1200x630':
      return { width: 1200, height: 630, cropToFit: true };
    case 'youtube-1280x720':
      return { width: 1280, height: 720, cropToFit: true };
    case 'square-1080':
      return { width: 1080, height: 1080, cropToFit: true };
    case 'portrait-1080x1350':
      return { width: 1080, height: 1350, cropToFit: true };
    case 'x-header-1500x500':
      return { width: 1500, height: 500, cropToFit: true };
    case 'original':
    default: {
      const maxEdge = 1800;
      const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
      return {
        width: Math.max(1, Math.round(sourceWidth * scale)),
        height: Math.max(1, Math.round(sourceHeight * scale)),
        cropToFit: false,
      };
    }
  }
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

/**
 * Computes 1st and 99th luminance percentiles and stretches dynamic range
 * so flat, hazy, or underexposed photos immediately gain crisp depth.
 */
function computeAutoLevelsBounds(data: Uint8ClampedArray): { low: number; high: number } {
  const hist = new Uint32Array(256);
  const pixelCount = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
    hist[lum]++;
  }

  const lowTarget = Math.floor(pixelCount * 0.015);
  const highTarget = Math.floor(pixelCount * 0.985);

  let cumulative = 0;
  let low = 0;
  let high = 255;

  for (let i = 0; i < 256; i++) {
    cumulative += hist[i];
    if (cumulative >= lowTarget) {
      low = i;
      break;
    }
  }

  cumulative = 0;
  for (let i = 0; i < 256; i++) {
    cumulative += hist[i];
    if (cumulative >= highTarget) {
      high = i;
      break;
    }
  }

  if (high - low < 20) {
    return { low: 0, high: 255 };
  }
  return { low, high };
}

/**
 * Multi-stage pixel tone adjustment:
 * Auto-levels stretch, exposure gain, shadow lift, S-curve contrast,
 * adaptive vibrance, warmth grading, grayscale, and vignette.
 */
function applyPixelTonePipeline(
  imageData: ImageData,
  adj: ImageAdjustments
): void {
  const { width, height, data } = imageData;

  const { low, high } = adj.autoLevels
    ? computeAutoLevelsBounds(data)
    : { low: 0, high: 255 };
  const autoScale = adj.autoLevels && high > low ? 255 / (high - low) : 1;

  // Exposure multiplier (visible, photographic stops feel)
  const expFactor = Math.pow(2, adj.exposure / 32);
  // Shadow lift amount (0..1)
  const shadowLift = adj.shadows / 100;
  // Contrast factor
  const contrastFactor = Math.pow((100 + adj.contrast * 1.15) / 100, 1.45);
  // Vibrance / saturation factor
  const vibFactor = adj.vibrance / 55;
  // Warmth color temperature shift
  const warmthShift = adj.warmth * 1.35;
  // Vignette strength
  const vigStrength = (adj.vignette / 100) * 0.95;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const maxDistSq = halfW * halfW + halfH * halfH;

  for (let y = 0; y < height; y++) {
    const dy = y - halfH;
    const dySq = dy * dy;
    const rowOffset = y * width * 4;

    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4;
      let r = data[idx];
      let g = data[idx + 1];
      let b = data[idx + 2];

      // 1. Auto-Levels dynamic range expansion
      if (adj.autoLevels) {
        r = (r - low) * autoScale;
        g = (g - low) * autoScale;
        b = (b - low) * autoScale;
      }

      // 2. Exposure
      if (adj.exposure !== 0) {
        r *= expFactor;
        g *= expFactor;
        b *= expFactor;
      }

      // 3. Shadow Recovery (lifts dark tones without blowing out highlights)
      if (shadowLift > 0) {
        const lumNorm = Math.min(1, Math.max(0, (0.299 * r + 0.587 * g + 0.114 * b) / 255));
        const lift = Math.pow(1 - lumNorm, 2.1) * shadowLift * 95;
        r += lift;
        g += lift;
        b += lift;
      }

      // 4. Contrast around mid-gray (128)
      if (adj.contrast !== 0) {
        r = (r - 128) * contrastFactor + 128;
        g = (g - 128) * contrastFactor + 128;
        b = (b - 128) * contrastFactor + 128;
      }

      // 5. Warmth / Temperature
      if (warmthShift !== 0) {
        r += warmthShift;
        g += warmthShift * 0.22;
        b -= warmthShift * 0.95;
      }

      // 6. Vibrance or Grayscale
      if (adj.grayscale) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray;
        g = gray;
        b = gray;
      } else if (adj.vibrance !== 0) {
        const avg = (r + g + b) / 3;
        const maxCh = Math.max(r, g, b);
        const minCh = Math.min(r, g, b);
        const satEst = maxCh > 0 ? (maxCh - minCh) / maxCh : 0;
        // Boost muted colors slightly more than already saturated colors
        const adaptiveBoost =
          vibFactor > 0 ? vibFactor * (1.2 - satEst * 0.55) : vibFactor;
        r = avg + (r - avg) * (1 + adaptiveBoost);
        g = avg + (g - avg) * (1 + adaptiveBoost);
        b = avg + (b - avg) * (1 + adaptiveBoost);
      }

      // 7. Subtle Edge Vignette
      if (vigStrength > 0) {
        const dx = x - halfW;
        const distNorm = (dx * dx + dySq) / maxDistSq;
        const factor = Math.max(0.32, 1 - distNorm * distNorm * vigStrength);
        r *= factor;
        g *= factor;
        b *= factor;
      }

      data[idx] = clampByte(r);
      data[idx + 1] = clampByte(g);
      data[idx + 2] = clampByte(b);
    }
  }
}

/**
 * Wide-radius Local Micro-Contrast ("Clarity") + Crisp Edge Sharpening.
 * Uses a fast separable box blur difference (unsharp mask) at radius=3 for Clarity
 * (visibly pops textures at screen viewing size!) and radius=1 for Crisp Sharpening.
 */
function applyClarityAndSharpen(
  imageData: ImageData,
  clarityPercent: number,
  sharpnessPercent: number
): void {
  if (clarityPercent <= 0 && sharpnessPercent <= 0) return;

  const { width, height, data } = imageData;
  const copy = new Uint8ClampedArray(data);

  // Pass 1: Wide-radius Clarity (radius = 3) for unmistakable midtone pop & dehaze
  if (clarityPercent > 0) {
    const strength = (clarityPercent / 100) * 0.85;
    const radius = 3;
    const step = radius * 4;

    for (let y = radius; y < height - radius; y++) {
      const row = y * width * 4;
      const topRow = (y - radius) * width * 4;
      const botRow = (y + radius) * width * 4;

      for (let x = radius; x < width - radius; x++) {
        const idx = row + x * 4;
        const l = idx - step;
        const r = idx + step;
        const t = topRow + x * 4;
        const b = botRow + x * 4;
        const tl = t - step;
        const tr = t + step;
        const bl = b - step;
        const br = b + step;

        for (let c = 0; c < 3; c++) {
          const orig = copy[idx + c];
          const blur =
            (copy[l + c] +
              copy[r + c] +
              copy[t + c] +
              copy[b + c] +
              copy[tl + c] +
              copy[tr + c] +
              copy[bl + c] +
              copy[br + c]) *
            0.125;
          const detail = orig - blur;
          data[idx + c] = clampByte(orig + detail * strength * 1.75);
        }
      }
    }
  }

  // Pass 2: Fine-edge Crisp Sharpening (radius = 1)
  if (sharpnessPercent > 0) {
    const snap = new Uint8ClampedArray(data);
    const amount = (sharpnessPercent / 100) * 1.45;

    for (let y = 1; y < height - 1; y++) {
      const row = y * width * 4;
      const prev = (y - 1) * width * 4;
      const next = (y + 1) * width * 4;

      for (let x = 1; x < width - 1; x++) {
        const idx = row + x * 4;
        for (let c = 0; c < 3; c++) {
          const center = snap[idx + c];
          const avg =
            (snap[idx - 4 + c] +
              snap[idx + 4 + c] +
              snap[prev + x * 4 + c] +
              snap[next + x * 4 + c]) *
            0.25;
          data[idx + c] = clampByte(center + (center - avg) * amount * 1.9);
        }
      }
    }
  }
}

export async function processImageOnCanvas(
  sourceImage: HTMLImageElement,
  adjustments: ImageAdjustments,
  preset: ResizePreset,
  format: OutputFormat,
  quality: number,
  jpgBackgroundHex = '#ffffff'
): Promise<ProcessedImageResult> {
  const { width, height, cropToFit } = getTargetDimensions(
    sourceImage.naturalWidth,
    sourceImage.naturalHeight,
    preset
  );

  // Canvas for pixel-aligned BEFORE reference (matches crop geometry so split-slider aligns 100%)
  const beforeCanvas = document.createElement('canvas');
  beforeCanvas.width = width;
  beforeCanvas.height = height;
  const beforeCtx = beforeCanvas.getContext('2d');

  // Canvas for AFTER enhanced image
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  if (!ctx || !beforeCtx) {
    throw new Error('Canvas 2D context is not available in this browser.');
  }

  beforeCtx.imageSmoothingEnabled = true;
  beforeCtx.imageSmoothingQuality = 'high';
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Fill background when converting transparent PNG to JPEG
  if (format === 'image/jpeg') {
    ctx.fillStyle = jpgBackgroundHex;
    ctx.fillRect(0, 0, width, height);
    beforeCtx.fillStyle = jpgBackgroundHex;
    beforeCtx.fillRect(0, 0, width, height);
  }

  if (cropToFit) {
    const srcRatio = sourceImage.naturalWidth / sourceImage.naturalHeight;
    const dstRatio = width / height;
    let sx = 0;
    let sy = 0;
    let sWidth = sourceImage.naturalWidth;
    let sHeight = sourceImage.naturalHeight;

    if (srcRatio > dstRatio) {
      sWidth = sourceImage.naturalHeight * dstRatio;
      sx = (sourceImage.naturalWidth - sWidth) / 2;
    } else {
      sHeight = sourceImage.naturalWidth / dstRatio;
      sy = (sourceImage.naturalHeight - sHeight) / 2;
    }

    beforeCtx.drawImage(sourceImage, sx, sy, sWidth, sHeight, 0, 0, width, height);
    ctx.drawImage(sourceImage, sx, sy, sWidth, sHeight, 0, 0, width, height);
  } else {
    beforeCtx.drawImage(sourceImage, 0, 0, width, height);
    ctx.drawImage(sourceImage, 0, 0, width, height);
  }

  const effectiveSharpness =
    preset === 'upscale-2x'
      ? Math.min(100, Math.max(adjustments.sharpness, 45))
      : adjustments.sharpness;
  const effectiveClarity =
    preset === 'upscale-2x'
      ? Math.min(100, Math.max(adjustments.clarity, 32))
      : adjustments.clarity;

  const hasToneWork =
    adjustments.autoLevels ||
    adjustments.exposure !== 0 ||
    adjustments.shadows !== 0 ||
    adjustments.contrast !== 0 ||
    adjustments.vibrance !== 0 ||
    adjustments.warmth !== 0 ||
    adjustments.vignette !== 0 ||
    adjustments.grayscale;

  if (hasToneWork || effectiveClarity > 0 || effectiveSharpness > 0) {
    const imgData = ctx.getImageData(0, 0, width, height);
    if (hasToneWork) {
      applyPixelTonePipeline(imgData, adjustments);
    }
    if (effectiveClarity > 0 || effectiveSharpness > 0) {
      applyClarityAndSharpen(imgData, effectiveClarity, effectiveSharpness);
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const normalizedQuality = Math.min(1, Math.max(0.1, quality / 100));
  const afterUrl =
    format === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL(format, normalizedQuality);

  const beforeUrl = beforeCanvas.toDataURL('image/jpeg', 0.92);
  const byteSize = measureDataUrlBytes(afterUrl);

  return {
    beforeUrl,
    afterUrl,
    width,
    height,
    byteSize,
    actualFormat: format,
    actualQuality: quality,
    keptOriginal: false,
    autoAdjusted: false,
  };
}

/**
 * Smart compression pipeline with a strict "never bigger than original" safety guard.
 * 1) Encodes using the user's selected format/quality.
 * 2) If output >= sourceBytes, steps quality down for lossy formats.
 * 3) If still >= sourceBytes and format != WebP, converts to WebP stepping quality down.
 * 4) If still >= sourceBytes and large (>960px edge), gently caps dimensions down to 1400/1200/960px.
 * 5) If still >= sourceBytes, returns the untouched original bytes with keptOriginal=true.
 */
export async function compressImageWithGuard(
  sourceImage: HTMLImageElement,
  sourceUrl: string,
  sourceBytes: number,
  sourceMimeType: OutputFormat,
  adjustments: ImageAdjustments,
  preset: ResizePreset,
  format: OutputFormat,
  quality: number,
  jpgBackgroundHex = '#ffffff'
): Promise<ProcessedImageResult> {
  const initial = await processImageOnCanvas(
    sourceImage,
    adjustments,
    preset,
    format,
    quality,
    jpgBackgroundHex
  );

  // Without known original byte size, return the encoded result as-is
  if (!sourceBytes || sourceBytes <= 0 || initial.byteSize < sourceBytes) {
    return initial;
  }

  const encodeScaled = (
    maxEdge: number,
    targetFormat: OutputFormat,
    targetQuality: number
  ): { afterUrl: string; width: number; height: number; byteSize: number } => {
    const longest = Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight);
    const scale = Math.min(1, maxEdge / Math.max(1, longest));
    const width = Math.max(1, Math.round(sourceImage.naturalWidth * scale));
    const height = Math.max(1, Math.round(sourceImage.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { afterUrl: initial.afterUrl, width: initial.width, height: initial.height, byteSize: initial.byteSize };
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (targetFormat === 'image/jpeg') {
      ctx.fillStyle = jpgBackgroundHex;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(sourceImage, 0, 0, width, height);

    const hasToneWork =
      adjustments.autoLevels ||
      adjustments.exposure !== 0 ||
      adjustments.shadows !== 0 ||
      adjustments.contrast !== 0 ||
      adjustments.vibrance !== 0 ||
      adjustments.warmth !== 0 ||
      adjustments.vignette !== 0 ||
      adjustments.grayscale;

    if (hasToneWork || adjustments.clarity > 0 || adjustments.sharpness > 0) {
      const imgData = ctx.getImageData(0, 0, width, height);
      if (hasToneWork) applyPixelTonePipeline(imgData, adjustments);
      if (adjustments.clarity > 0 || adjustments.sharpness > 0) {
        applyClarityAndSharpen(imgData, adjustments.clarity, adjustments.sharpness);
      }
      ctx.putImageData(imgData, 0, 0);
    }

    const q = Math.min(1, Math.max(0.1, targetQuality / 100));
    const afterUrl =
      targetFormat === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL(targetFormat, q);
    return { afterUrl, width, height, byteSize: measureDataUrlBytes(afterUrl) };
  };

  const baseMaxEdge = Math.max(initial.width, initial.height);

  // Step 1: Lower quality in the requested lossy format
  if (format !== 'image/png') {
    const qSteps = [Math.min(quality - 8, 62), 52, 42, 32].filter(
      (q, i, arr) => q >= 28 && q < quality && arr.indexOf(q) === i
    );
    for (const q of qSteps) {
      const candidate = encodeScaled(baseMaxEdge, format, q);
      if (candidate.byteSize < sourceBytes) {
        return {
          beforeUrl: initial.beforeUrl,
          afterUrl: candidate.afterUrl,
          width: candidate.width,
          height: candidate.height,
          byteSize: candidate.byteSize,
          actualFormat: format,
          actualQuality: q,
          keptOriginal: false,
          autoAdjusted: true,
          optimizationNote: `Auto-adjusted quality to ${q}% so the file is smaller than the original.`,
        };
      }
    }
  }

  // Step 2: Try more efficient WebP encoding if another format was chosen
  if (format !== 'image/webp') {
    for (const q of [65, 55, 45, 35]) {
      const candidate = encodeScaled(baseMaxEdge, 'image/webp', q);
      if (candidate.byteSize < sourceBytes) {
        return {
          beforeUrl: initial.beforeUrl,
          afterUrl: candidate.afterUrl,
          width: candidate.width,
          height: candidate.height,
          byteSize: candidate.byteSize,
          actualFormat: 'image/webp',
          actualQuality: q,
          keptOriginal: false,
          autoAdjusted: true,
          optimizationNote: `Auto-converted to WebP (${q}%) so the output is smaller than the original.`,
        };
      }
    }
  }

  // Step 3: Gentle downscale in WebP if source image is high-resolution
  const edgeCandidates = [1400, 1200, 960].filter((edge) => edge < baseMaxEdge);
  for (const edge of edgeCandidates) {
    for (const q of [65, 55]) {
      const candidate = encodeScaled(edge, 'image/webp', q);
      if (candidate.byteSize < sourceBytes) {
        return {
          beforeUrl: initial.beforeUrl,
          afterUrl: candidate.afterUrl,
          width: candidate.width,
          height: candidate.height,
          byteSize: candidate.byteSize,
          actualFormat: 'image/webp',
          actualQuality: q,
          keptOriginal: false,
          autoAdjusted: true,
          optimizationNote: `Resized to ${candidate.width}×${candidate.height} WebP (${q}%) to beat the original file size.`,
        };
      }
    }
  }

  // Step 4: Cannot beat original — keep original untouched
  return {
    beforeUrl: sourceUrl,
    afterUrl: sourceUrl,
    width: sourceImage.naturalWidth,
    height: sourceImage.naturalHeight,
    byteSize: sourceBytes,
    actualFormat: sourceMimeType,
    actualQuality: 100,
    keptOriginal: true,
    autoAdjusted: false,
    optimizationNote: 'Already optimized — original kept',
  };
}

export interface WatermarkOptions {
  text: string;
  position: 'bottom-right' | 'bottom-left' | 'center' | 'diagonal-tile';
  opacity: number; // 10 to 100
  fontSizePct: number; // 2 to 10 (% of width)
  color: string;
}

export function renderWatermarkedCanvas(
  sourceImage: HTMLImageElement,
  options: WatermarkOptions,
  format: OutputFormat = 'image/webp',
  quality = 90
): { dataUrl: string; byteSize: number; width: number; height: number } {
  const width = sourceImage.naturalWidth;
  const height = sourceImage.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.drawImage(sourceImage, 0, 0, width, height);

  const text = options.text.trim();
  if (text) {
    const fontSize = Math.max(16, Math.round((width * options.fontSizePct) / 100));
    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0.05, options.opacity / 100));
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = options.color;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = Math.max(4, fontSize * 0.16);
    ctx.shadowOffsetY = 2;

    const padding = Math.round(width * 0.035);

    if (options.position === 'bottom-right') {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(text, width - padding, height - padding);
    } else if (options.position === 'bottom-left') {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(text, padding, height - padding);
    } else if (options.position === 'center') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, width / 2, height / 2);
    } else {
      // Diagonal repeating watermark grid
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-Math.PI / 6);
      const stepX = Math.max(fontSize * 6, ctx.measureText(text).width + fontSize * 2.5);
      const stepY = fontSize * 4;
      for (let y = -height; y <= height; y += stepY) {
        for (let x = -width; x <= width; x += stepX) {
          ctx.fillText(text, x, y);
        }
      }
    }
    ctx.restore();
  }

  const dataUrl =
    format === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL(format, Math.min(1, Math.max(0.1, quality / 100)));
  const base64Body = dataUrl.split(',')[1] || '';

  return {
    dataUrl,
    byteSize: Math.round((base64Body.length * 3) / 4),
    width,
    height,
  };
}

/**
 * Downscales an image to <= 1024px JPEG base64 for fast, compact Gemini Vision analysis.
 */
export function prepareImageForAiVision(sourceImage: HTMLImageElement): {
  base64: string;
  mimeType: string;
} {
  const maxDim = 1024;
  const scale = Math.min(
    1,
    maxDim / Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight)
  );
  const w = Math.max(1, Math.round(sourceImage.naturalWidth * scale));
  const h = Math.max(1, Math.round(sourceImage.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image canvas.');
  }
  ctx.drawImage(sourceImage, 0, 0, w, h);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return {
    base64: dataUrl.split(',')[1] || '',
    mimeType: 'image/jpeg',
  };
}

/**
 * Extracts 6 well-separated dominant colors from an image using quantized histogram buckets.
 */
export function extractDominantPalette(sourceImage: HTMLImageElement): ColorSwatch[] {
  const sampleSize = 96;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(sourceImage, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  let totalSampled = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${Math.floor(r / 28)}-${Math.floor(g / 28)}-${Math.floor(b / 28)}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count += 1;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
    totalSampled += 1;
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const chosen: { r: number; g: number; b: number; count: number }[] = [];

  for (const bucket of sorted) {
    if (chosen.length >= 6) break;
    const avgR = Math.round(bucket.r / bucket.count);
    const avgG = Math.round(bucket.g / bucket.count);
    const avgB = Math.round(bucket.b / bucket.count);

    const tooClose = chosen.some((c) => {
      const dr = c.r - avgR;
      const dg = c.g - avgG;
      const db = c.b - avgB;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 44;
    });

    if (!tooClose) {
      chosen.push({ r: avgR, g: avgG, b: avgB, count: bucket.count });
    }
  }

  const toHex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();

  return chosen.map((c) => ({
    hex: `#${toHex(c.r)}${toHex(c.g)}${toHex(c.b)}`,
    rgb: `rgb(${c.r}, ${c.g}, ${c.b})`,
    share: Math.max(1, Math.round((c.count / Math.max(1, totalSampled)) * 100)),
  }));
}
