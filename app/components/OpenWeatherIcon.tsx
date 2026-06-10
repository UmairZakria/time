'use client';

import { useState } from 'react';
import { Sun, Moon, Cloud, CloudRain, CloudSnow, CloudLightning, CloudFog } from 'lucide-react';

interface OpenWeatherIconProps {
  slug: string; // e.g. "01d", "10n", "11d"
  className?: string;
  size?: number; // pixel size; the @2x CDN asset is 100x100 by default
  showFallback?: boolean; // when true, render a lucide glyph if the CDN image fails
}

/**
 * Pick a lucide glyph that visually matches the OpenWeather slug. Used as a
 * graceful fallback when the CDN image cannot be loaded (offline, blocked,
 * missing slug). Mirrors the buckets in the parent component.
 */
function FallbackGlyph({ slug, className }: { slug: string; className: string }) {
  const id = parseInt(slug, 10);
  const isDay = slug.endsWith('d');

  if (id >= 200 && id < 300) {
    return <CloudLightning className={`${className} text-yellow-400`} />;
  }
  if ((id >= 300 && id < 600)) {
    return <CloudRain className={`${className} text-sky-400`} />;
  }
  if (id >= 600 && id < 700) {
    return <CloudSnow className={`${className} text-blue-200`} />;
  }
  if (id >= 700 && id < 800) {
    return <CloudFog className={`${className} text-slate-400`} />;
  }
  if (id === 800) {
    return isDay ? <Sun className={`${className} text-amber-400`} /> : <Moon className={`${className} text-slate-200`} />;
  }
  if (id >= 801 && id <= 804) {
    return <Cloud className={`${className} text-slate-300`} />;
  }
  return <Cloud className={`${className} text-slate-300`} />;
}

/**
 * Renders the official OpenWeather PNG icon for the given slug
 * (e.g. "01d" -> https://openweathermap.org/img/wn/01d@2x.png).
 * Falls back to a lucide glyph if the image fails to load.
 */
export default function OpenWeatherIcon({
  slug,
  className = 'w-9 h-9',
  showFallback = true,
}: OpenWeatherIconProps) {
  const [failed, setFailed] = useState(false);
  const url = `https://openweathermap.org/img/wn/${slug}@2x.png`;

  if (!slug || failed) {
    return showFallback ? <FallbackGlyph slug={slug} className={className} /> : null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={slug}
      width={100}
      height={100}
      loading="eager"
      onError={() => setFailed(true)}
      className={`${className} object-contain drop-shadow-[0_0_6px_rgba(255,255,255,0.25)]`}
    />
  );
}
