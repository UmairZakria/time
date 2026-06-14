"use client";

import { useEffect, useRef, useState } from "react";

interface SmartBackgroundImageProps {
  src: string;
  /** Optional tiny base64 placeholder (LQIP) shown while the full image
   *  downloads.  Should be <= 1 KB for best results. */
  placeholder?: string;
  /** Called once when the full image has finished decoding. */
  onLoad?: () => void;
  /** Called once if the image fails to load. */
  onError?: () => void;
  className?: string;
  /** When true, the first image is treated as above-the-fold and gets a
   *  high fetch priority. */
  priority?: boolean;
  /** Free-form label used for an aria role. */
  alt?: string;
}

/**
 * SmartBackgroundImage — wraps a background image with:
 *  1. A shimmer skeleton placeholder shown before the image is ready.
 *  2. Optional low-quality image placeholder (LQIP) base64 that fades in
 *     almost immediately for a perceived speed boost.
 *  3. Real full-resolution image that fades in once decoded.
 *  4. Native browser hints (decoding=async, fetchpriority, lazy loading)
 *     to keep the main thread responsive.
 *
 * The component keeps the loaded <img> in the DOM but hidden behind the
 *  background layer so that subsequent prop changes don't re-download
 *  the same URL.
 */
export default function SmartBackgroundImage({
  src,
  placeholder,
  onLoad,
  onError,
  className = "",
  priority = false,
  alt = "",
}: SmartBackgroundImageProps) {
  const [phase, setPhase] = useState<"skeleton" | "lqip" | "full" | "error">(
    "skeleton",
  );
  const onLoadRef = useRef(onLoad);
  const onErrorRef = useRef(onError);
  onLoadRef.current = onLoad;
  onErrorRef.current = onError;

  const imgRef = useRef<HTMLImageElement>(null);

  // Reset state whenever the source changes so we re-show the skeleton.
  useEffect(() => {
    setPhase(placeholder ? "lqip" : "skeleton");
  }, [src, placeholder]);

  // Handle cached images that might have finished loading before the onLoad handler is attached.
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setPhase("full");
      onLoadRef.current?.();
    }
  }, [src]);

  // Safety net: if neither load nor error fires within 5s (e.g. the
  // network is being throttled, the image was blocked, or the browser
  // lazy-load intervention deferred the load event), force-progress so
  // the parent LoadingScreen doesn't get stuck. Call onError rather than
  // onLoad because the user didn't actually see the image; this way the
  // per-column skeleton gives up and the full-page splash can dismiss.
  useEffect(() => {
    if (phase === "full" || phase === "error") return;
    const t = setTimeout(() => {
      setPhase("error");
      onErrorRef.current?.();
    }, 5000);
    return () => clearTimeout(t);
  }, [phase, src]);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Skeleton shimmer (always present as a base). */}
      <div
        className={`absolute inset-0 skeleton-shimmer ${
          phase === "skeleton" ? "opacity-100" : "opacity-0"
        } transition-opacity duration-500`}
        aria-hidden
      />

      {/* Low-quality image placeholder, if provided. */}
      {placeholder && (
        <div
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-500 ${
            phase === "lqip" ? "opacity-100" : "opacity-0"
          }`}
          style={{ backgroundImage: `url(${placeholder})`, filter: "blur(12px)" }}
          aria-hidden
        />
      )}

      {/* The real full-resolution image.
          NOTE: We deliberately use loading="eager" for every column.
          React 19 + Chrome's lazy-image intervention replaces the <img>
          with a placeholder and *defers the load event* until the image
          scrolls into the viewport. If we marked these "lazy", the
          full-page LoadingScreen would never dismiss (load events never
          fire for off-screen content). Since these images are huge and
          start downloading the moment we render, the user only ever sees
          them with the loading screen overlay anyway — the crossfade is
          what hides any late arrivals. */}
      <img
        ref={imgRef}
        key={src}
        src={src}
        alt={alt}
        // eslint-disable-next-line @next/next/no-img-element
        decoding="async"
        loading="eager"
        // React 19 expects camelCase; pass a boolean to match the DOM API.
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => {
          setPhase("full");
          onLoadRef.current?.();
        }}
        onError={() => {
          setPhase("error");
          onErrorRef.current?.();
        }}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out scale-100 group-hover:scale-110 ${
          phase === "full" ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
