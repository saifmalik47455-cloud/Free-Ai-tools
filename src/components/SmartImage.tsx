import React, { useEffect, useRef, useState } from 'react';

export interface SmartImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
}

export function buildResponsiveSrcSet(src: string): string | undefined {
  const match = src.match(/^(\/src\/assets\/images\/[a-zA-Z0-9_-]+)\.webp$/);
  if (!match) return undefined;
  const base = match[1];
  return `${base}-480w.webp 480w, ${base}-800w.webp 800w, ${base}.webp 1200w`;
}

/**
 * High-speed responsive image component:
 * - Priority (above-the-fold): eager + fetchPriority="high" + sync decode + zero fade delay
 * - Below-the-fold: native loading="lazy" + decoding="async", upgraded to eager via
 *   IntersectionObserver 900px ahead of scroll so images arrive before the user sees them.
 * - Automatically attaches responsive 480w / 800w / 1200w WebP srcSet for local images.
 */
export function SmartImage({
  src,
  alt,
  width,
  height,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority = false,
  className = '',
  referrerPolicy,
}: SmartImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [earlyLoad, setEarlyLoad] = useState(priority);
  const [loaded, setLoaded] = useState(priority);

  useEffect(() => {
    if (priority) {
      setEarlyLoad(true);
      setLoaded(true);
      return;
    }
    const el = imgRef.current;
    if (!el) return;
    if (el.complete && el.naturalWidth > 0) {
      setLoaded(true);
      setEarlyLoad(true);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setEarlyLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEarlyLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [priority, src]);

  const srcSet = buildResponsiveSrcSet(src);

  return (
    <img
      ref={imgRef}
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority || earlyLoad ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy={referrerPolicy}
      onLoad={() => setLoaded(true)}
      className={`${className} ${
        priority ? 'opacity-100' : `transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`
      }`}
    />
  );
}
