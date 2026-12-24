import React, { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS } from '../data/toolsCatalog';
import type { OutputFormat } from '../types/tools';
import {
  formatBytes,
  renderWatermarkedCanvas,
  type WatermarkOptions,
} from '../utils/imageProcessor';

interface WatermarkStudioProps {
  initialImageUrl?: string;
  initialImageName?: string;
}

export function WatermarkStudio({
  initialImageUrl,
  initialImageName,
}: WatermarkStudioProps) {
  const [sourceUrl, setSourceUrl] = useState(initialImageUrl || SAMPLE_PHOTOS[0].url);
  const [sourceName, setSourceName] = useState(initialImageName || 'product-photo.jpg');
  const [options, setOptions] = useState<WatermarkOptions>({
    text: '© Kinoform Tools',
    position: 'bottom-right',
    opacity: 72,
    fontSizePct: 4,
    color: '#ffffff',
  });
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [outputUrl, setOutputUrl] = useState('');
  const [outputMeta, setOutputMeta] = useState({ width: 0, height: 0, byteSize: 0 });
  const [error, setError] = useState('');

  const imgRef = useRef<HTMLImageElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialImageUrl) {
      setSourceUrl(initialImageUrl);
      if (initialImageName) setSourceName(initialImageName);
    }
  }, [initialImageUrl, initialImageName]);

  useEffect(() => {
    let active = true;
    setError('');
    const img = new Image();
    if (!sourceUrl.startsWith('data:') && !sourceUrl.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!active) return;
      imgRef.current = img;
      try {
        const res = renderWatermarkedCanvas(img, options, format, 90);
        setOutputUrl(res.dataUrl);
        setOutputMeta({ width: res.width, height: res.height, byteSize: res.byteSize });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to watermark image.');
      }
    };
    img.onerror = () => {
      if (active) setError('Unable to load the selected image.');
    };
    img.src = sourceUrl;

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceUrl]);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) return;
    try {
      const res = renderWatermarkedCanvas(img, options, format, 90);
      setOutputUrl(res.dataUrl);
      setOutputMeta({ width: res.width, height: res.height, byteSize: res.byteSize });
    } catch {
      // Ignore transient canvas errors
    }
  }, [options, format]);

  const handleUpload = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please select a valid PNG, JPG, or WebP image.');
      return;
    }
    setError('');
    setSourceName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSourceUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    if (!outputUrl) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/png' ? 'png' : 'jpg';
    const base = sourceName.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
    const a = document.createElement('a');
    a.href = outputUrl;
    a.download = `${base || 'image'}-watermarked.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Live Preview */}
      <div className="space-y-4 lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
          <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-950">
            {outputUrl ? (
              <img
                src={outputUrl}
                alt="Watermarked image preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-zinc-400">
                <ImageIcon className="h-8 w-8 opacity-60" />
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 px-4 py-3 text-xs text-zinc-300">
            <span className="font-mono tabular-nums">
              {outputMeta.width} × {outputMeta.height} px · {formatBytes(outputMeta.byteSize)}
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleUpload(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!outputUrl}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span>Sample photos:</span>
          {SAMPLE_PHOTOS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setSourceName(`${sample.id}.jpg`);
                setSourceUrl(sample.url);
              }}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium ${
                sourceUrl === sample.url
                  ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
              }`}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:col-span-5 dark:border-zinc-800 dark:bg-[#121215]">
        <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-zinc-50">
          Watermark Stamp Settings
        </h3>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="wm-text" className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            Watermark Text / Brand Domain
          </label>
          <input
            id="wm-text"
            type="text"
            value={options.text}
            onChange={(e) => setOptions((prev) => ({ ...prev, text: e.target.value }))}
            placeholder="© YourBrand.com"
            className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-950 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-zinc-800 dark:text-zinc-200">
            Placement Pattern
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'bottom-right', label: 'Bottom Right' },
                { id: 'bottom-left', label: 'Bottom Left' },
                { id: 'center', label: 'Centered Stamp' },
                { id: 'diagonal-tile', label: 'Diagonal Pattern' },
              ] as const
            ).map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => setOptions((prev) => ({ ...prev, position: pos.id }))}
                className={`min-h-[38px] cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  options.position === pos.id
                    ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="wm-opacity" className="font-medium text-zinc-700 dark:text-zinc-300">
              Opacity
            </label>
            <span className="font-mono tabular-nums text-zinc-500">{options.opacity}%</span>
          </div>
          <input
            id="wm-opacity"
            type="range"
            min={10}
            max={100}
            value={options.opacity}
            onChange={(e) => setOptions((prev) => ({ ...prev, opacity: Number(e.target.value) }))}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 accent-rose-600 dark:bg-zinc-800"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="wm-size" className="font-medium text-zinc-700 dark:text-zinc-300">
              Text Scale
            </label>
            <span className="font-mono tabular-nums text-zinc-500">{options.fontSizePct}%</span>
          </div>
          <input
            id="wm-size"
            type="range"
            min={2}
            max={10}
            step={0.5}
            value={options.fontSizePct}
            onChange={(e) =>
              setOptions((prev) => ({ ...prev, fontSizePct: Number(e.target.value) }))
            }
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 accent-rose-600 dark:bg-zinc-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label htmlFor="wm-color" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Text Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="wm-color"
                type="color"
                value={options.color}
                onChange={(e) => setOptions((prev) => ({ ...prev, color: e.target.value }))}
                className="h-9 w-11 cursor-pointer rounded border border-zinc-300 bg-transparent dark:border-zinc-700"
              />
              <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                {options.color.toUpperCase()}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="wm-format" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Export Format
            </label>
            <select
              id="wm-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-900 focus:border-rose-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="image/webp">WebP</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">PNG</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
