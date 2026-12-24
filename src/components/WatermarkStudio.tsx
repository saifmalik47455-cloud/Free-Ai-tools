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
        <div className="overflow-hidden rounded-2xl border border-[#C8D6DE] bg-[#0B1F29] dark:border-[#18353F]">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#0B1F29]">
            {outputUrl ? (
              <img
                src={outputUrl}
                alt="Watermarked image preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#84A5B4]">
                <ImageIcon className="h-8 w-8 opacity-60" />
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#18353F] px-4 py-3 text-xs text-[#B5CCD6]">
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#15303B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#244B58]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!outputUrl}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#426273] dark:text-[#84A5B4]">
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
                  ? 'border-[#0B1F29] bg-[#0B1F29] text-white dark:border-[#DCE6EC] dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                  : 'border-[#C8D6DE] bg-white text-[#284C5E] dark:border-[#18353F] dark:bg-[#122933] dark:text-[#B5CCD6]'
              }`}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4 rounded-2xl border border-[#C8D6DE] bg-white p-5 sm:p-6 lg:col-span-5 dark:border-[#18353F] dark:bg-[#0C1C23]">
        <h3 className="font-display text-lg font-bold text-[#0B1F29] dark:text-white">
          Watermark Stamp Settings
        </h3>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="wm-text" className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]">
            Watermark Text / Brand Domain
          </label>
          <input
            id="wm-text"
            type="text"
            value={options.text}
            onChange={(e) => setOptions((prev) => ({ ...prev, text: e.target.value }))}
            placeholder="© YourBrand.com"
            className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3.5 py-2 text-sm text-[#0B1F29] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#193A4A] dark:text-[#D4E6EB]">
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
                    ? 'border-[#0B1F29] bg-[#0B1F29] text-white dark:border-[#DCE6EC] dark:bg-[#DCE7EC] dark:text-[#0B1F29]'
                    : 'border-[#C8D6DE] bg-[#EAF0F3] text-[#284C5E] hover:border-[#8EA8B5] dark:border-[#18353F] dark:bg-[#122933] dark:text-[#B5CCD6]'
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="wm-opacity" className="font-medium text-[#284C5E] dark:text-[#B5CCD6]">
              Opacity
            </label>
            <span className="font-mono tabular-nums text-[#5A7A8A]">{options.opacity}%</span>
          </div>
          <input
            id="wm-opacity"
            type="range"
            min={10}
            max={100}
            value={options.opacity}
            onChange={(e) => setOptions((prev) => ({ ...prev, opacity: Number(e.target.value) }))}
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#D1DEE5] accent-[#0F766E] dark:bg-[#15303B]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="wm-size" className="font-medium text-[#284C5E] dark:text-[#B5CCD6]">
              Text Scale
            </label>
            <span className="font-mono tabular-nums text-[#5A7A8A]">{options.fontSizePct}%</span>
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
            className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#D1DEE5] accent-[#0F766E] dark:bg-[#15303B]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label htmlFor="wm-color" className="block text-xs font-medium text-[#284C5E] dark:text-[#B5CCD6]">
              Text Color
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="wm-color"
                type="color"
                value={options.color}
                onChange={(e) => setOptions((prev) => ({ ...prev, color: e.target.value }))}
                className="h-9 w-11 cursor-pointer rounded border border-[#B0C4CF] bg-transparent dark:border-[#244B58]"
              />
              <span className="font-mono text-xs text-[#426273] dark:text-[#84A5B4]">
                {options.color.toUpperCase()}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="wm-format" className="block text-xs font-medium text-[#284C5E] dark:text-[#B5CCD6]">
              Export Format
            </label>
            <select
              id="wm-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="mt-1.5 w-full rounded-lg border border-[#B0C4CF] bg-white px-3 py-2 text-xs font-medium text-[#0E2836] focus:border-[#0F766E] focus:outline-none dark:border-[#244B58] dark:bg-[#0B1F29] dark:text-[#ECFDF5]"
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
