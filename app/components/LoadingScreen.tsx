"use client";

import { useEffect, useState } from "react";

interface LoadingScreenProps {
  visible: boolean;
  totalImages: number;
  loadedImages: number;
  hint?: string;
}

export default function LoadingScreen({
  visible,
  totalImages,
  loadedImages,
  hint,
}: LoadingScreenProps) {
  const [shouldRender, setShouldRender] = useState(visible);
  const [animateOut, setAnimateOut] = useState(false);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
      setAnimateOut(false);
    } else if (shouldRender) {
      setAnimateOut(true);

      const t = setTimeout(() => {
        setShouldRender(false);
      }, 1000);

      return () => clearTimeout(t);
    }
  }, [visible, shouldRender]);

  const safeTotal = Math.max(totalImages, 1);

  const targetProgress = Math.min(100, (loadedImages / safeTotal) * 100);

  useEffect(() => {
    let frameId: number;

    const animate = () => {
      setAnimatedProgress((prev) => {
        const diff = targetProgress - prev;

        if (Math.abs(diff) < 0.1) {
          return targetProgress;
        }

        return prev + diff * 0.025;
      });

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [targetProgress]);

  if (!shouldRender) return null;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black transition-transform duration-1000 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        animateOut
          ? "-translate-y-full pointer-events-none"
          : "translate-y-0"
      }`}
    >
      {/* Background glow */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(46,175,255,0.12) 0%, rgba(0,0,0,1) 70%)",
        }}
      />

      {/* Logo */}
      <div className="relative">
        {/* Dimmed Logo */}
        <h1 className="text-4xl md:text-5xl font-comfortaa   text-white/20 select-none">
          <span>U.S.A. </span>
          TI
          <span className="text-transparent opacity-20 bg-gradient-to-tr from-[#00aaff] to-[#ec00fd] bg-clip-text">
            M
          </span>
          E
        </h1>

        {/* Revealed Logo */}
        <div
          className="absolute inset-0 overflow-hidden  whitespace-nowrap"
          style={{
            clipPath: `inset(0 ${100 - animatedProgress}% 0 0)`,
            WebkitClipPath: `inset(0 ${100 - animatedProgress}% 0 0)`,
          }}
        >
          <h1 className="text-4xl md:text-5xl font-comfortaa  text-white select-none">
            <span>U.S.A. </span>
            TI
            <span className="text-transparent bg-gradient-to-tr from-[#00aaff] to-[#ec00fd] bg-clip-text">
              M
            </span>
            E
          </h1>
        </div>
      </div>

      {/* Percentage */}

      {/* Progress Bar */}
      <div className="relative w-[80%] md:w-[18vw] mt-[1vw]">
        <div className="h-[3px] w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00aaff] to-[#df00fd]"
            style={{
              transform: `scaleX(${animatedProgress / 100})`,
              transformOrigin: "left center",
              willChange: "transform",
            }}
          />
        </div>
      </div>

      {/* Hint */}
      {/* {hint && (
        <p className="mt-4 text-xs md:text-sm text-white/40 tracking-wide">
          {hint}
        </p>
      )} */}
    </div>
  );
}
