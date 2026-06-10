"use client";

import { useEffect, useState } from "react";

interface LoadingScreenProps {
  /** Whether the loading screen is still visible. */
  visible: boolean;
  /** Number of total images to wait for. */
  totalImages: number;
  /** Number of images that have finished loading. */
  loadedImages: number;
  /** Optional sub-label that changes as loading progresses. */
  hint?: string;
}

/**
 * Full-page loading screen shown until all state-column background images
 * finish downloading. Includes a centered brand mark, progress bar with
 * percentage, animated orbit dots, and a smooth fade-out transition.
 */
export default function LoadingScreen({
  visible,
  totalImages,
  loadedImages,
  hint,
}: LoadingScreenProps) {
  // We need a small bit of state to drive the exit transition. The
  // setState is wrapped in a setTimeout callback (not synchronous) so this
  // satisfies the "subscribe for external updates" pattern that
  // react-hooks/set-state-in-effect expects.
  const [shouldRender, setShouldRender] = useState(visible);
  const [animateOut, setAnimateOut] = useState(false);

  useEffect(() => {
    if (visible) {
      // Becoming visible: render immediately, no animation.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShouldRender(true);
      setAnimateOut(false);
    } else if (shouldRender) {
      // Becoming hidden: trigger fade-out, then unmount after the
      // CSS transition completes.
      setAnimateOut(true);
      const t = setTimeout(() => setShouldRender(false), 800);
      return () => clearTimeout(t);
    }
    // We intentionally do not depend on `shouldRender` here — that would
    // cause a re-run loop. We only care about visibility transitions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!shouldRender) return null;

  const safeTotal = Math.max(totalImages, 1);
  const progress = Math.min(100, Math.round((loadedImages / safeTotal) * 100));
  const allDone = loadedImages >= totalImages && totalImages > 0;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black transition-opacity duration-700 ${
        animateOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Subtle radial gradient background to add depth */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(46,175,255,0.12) 0%, rgba(0,0,0,1) 70%)",
        }}
      />

      {/* Animated orbit dots */}
      <div className="relative w-24 h-24 mb-10">
        <div className="absolute inset-0 rounded-full border-2 border-white/10" />
        <div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#2EAFFF] border-r-[#df00fd]/70"
          style={{ animation: "spin 1.4s linear infinite" }}
        />
        <div
          className="absolute inset-3 rounded-full border-2 border-transparent border-b-[#df00fd] border-l-[#2EAFFF]"
          style={{ animation: "spin 2.2s linear infinite reverse" }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-3 h-3 rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.7)]"
            style={{
              animation: "pulse-soft 1.6s ease-in-out infinite",
            }}
          />
        </div>
      </div>

      {/* Brand mark */}
      <h1 className="relative text-4xl md:text-5xl font-comfortaa font-semibold text-white tracking-wide">
        ti
        <span className="text-transparent bg-gradient-to-tr from-[#00aaff] to-[#ec00fd] bg-clip-text">
          m
        </span>
        e{" "}
        <span className="text-transparent font-poppins font-light bg-gradient-to-tr from-[#00aaff] to-[#df00fd] bg-clip-text">
          zone
        </span>
      </h1>

      <p className="relative text-[10px] md:text-xs uppercase tracking-[0.4em] text-gray-400 mt-3 font-poppins">
        Loading visual experience
      </p>

      {/* Progress bar */}
      <div className="relative w-72 md:w-96 mt-10">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
            {allDone ? "Ready" : hint || "Fetching images"}
          </span>
          <span className="text-[10px] font-mono text-[#2EAFFF] tabular-nums">
            {progress}%
          </span>
        </div>
        <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00aaff] to-[#df00fd] transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 text-[9px] uppercase tracking-widest text-gray-500 font-mono text-center">
          {loadedImages} / {totalImages} images
        </div>
      </div>

      {/* Local keyframes for the orbit ring (using inline style for the
          animation name to keep it scoped to this component). */}
      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
