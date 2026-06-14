"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Info, Globe, Shield } from "lucide-react";

export default function CurrentTimePage() {
  const [time, setTime] = useState<Date | null>(null);
  const [timezoneName, setTimezoneName] = useState("");
  const [offsetText, setOffsetText] = useState("");
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    setTimezoneName(Intl.DateTimeFormat().resolvedOptions().timeZone);

    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZoneName: "shortOffset",
    }).formatToParts(now);
    const offset = parts.find((p) => p.type === "timeZoneName")?.value || "";
    setOffsetText(offset);

    const tick = () => {
      setTime(new Date());
      requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  if (!time) {
    return (
      <div className="min-h-screen bg-[#060814] text-white flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-2 border-white/20 border-t-[#2EAFFF] rounded-full animate-spin" />
          <span className="text-xs text-gray-400 font-poppins">Loading local clock...</span>
        </div>
      </div>
    );
  }

  // Format digital parts
  const hours = String(time.getHours() % 12 || 12).padStart(2, "0");
  const minutes = String(time.getMinutes()).padStart(2, "0");
  const seconds = String(time.getSeconds()).padStart(2, "0");
  const milliseconds = String(time.getMilliseconds()).padStart(3, "0");
  const ampm = time.getHours() >= 12 ? "PM" : "AM";

  const dateString = time.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Analog Clock angles
  const msAngle = (time.getMilliseconds() / 1000) * 360;
  const secAngle = (time.getSeconds() / 60) * 360 + (time.getMilliseconds() / 1000) * 6;
  const minAngle = (time.getMinutes() / 60) * 360 + (time.getSeconds() / 60) * 6;
  const hrAngle = ((time.getHours() % 12) / 12) * 360 + (time.getMinutes() / 60) * 30;

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      {/* Decorative background glows */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#FF7675]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#2EAFFF] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
      </nav>

      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col lg:flex-row items-center justify-center gap-12 relative z-10">
        
        {/* Left Section: Digital Display & Metadata */}
        <div className="flex-1 flex flex-col gap-6 text-center lg:text-left">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#2EAFFF] font-poppins">
              Time Service
            </span>
            <h1 className="text-4xl font-bold font-comfortaa mt-1">Your Current Time</h1>
            <p className="text-gray-400 text-xs mt-1">High-precision local system time synchronization.</p>
          </div>

          {/* Digital Clock display */}
          <div className="glass-card rounded-3xl p-8 border border-white/10 flex flex-col items-center lg:items-start shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#2EAFFF]/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-baseline gap-1.5 font-orbitron text-5xl sm:text-6xl font-medium tracking-widest text-white leading-none">
              <span>{hours}</span>
              <span className="animate-pulse text-[#2EAFFF]">:</span>
              <span>{minutes}</span>
              <span className="animate-pulse text-[#2EAFFF]">:</span>
              <span>{seconds}</span>
              <span className="text-lg sm:text-2xl text-[#2EAFFF]/80 ml-2">.{milliseconds}</span>
              <span className="text-2xl sm:text-3xl text-gray-400 ml-4 font-poppins font-semibold uppercase">
                {ampm}
              </span>
            </div>

            <div className="flex items-center gap-2 text-gray-300 text-xs font-medium uppercase tracking-wider mt-6 font-poppins border-t border-white/5 w-full pt-4">
              <Calendar className="size-3.5 text-[#2EAFFF]" />
              <span>{dateString}</span>
            </div>
          </div>

          {/* Timezone Details Card */}
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-col text-left">
              <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">IANA Timezone</span>
              <span className="text-sm font-semibold text-white mt-1 truncate">{timezoneName}</span>
            </div>
            <div className="glass-card rounded-2xl p-4 border border-white/5 flex flex-col text-left">
              <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">UTC Offset</span>
              <span className="text-sm font-semibold text-[#2EAFFF] mt-1">{offsetText || "UTC+0"}</span>
            </div>
          </div>
        </div>

        {/* Right Section: Ticking Analog Clock Face */}
        <div className="flex-1 flex justify-center items-center">
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full bg-zinc-950/60 backdrop-blur-2xl border-4 border-white/10 shadow-2xl flex items-center justify-center">
            {/* Hour marks */}
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute text-xs font-bold text-gray-500"
                style={{
                  transform: `rotate(${i * 30}deg) translateY(-110px) rotate(${-i * 30}deg)`,
                }}
              >
                {i === 0 ? 12 : i}
              </div>
            ))}

            {/* Glowing clock center */}
            <div className="w-3.5 h-3.5 rounded-full bg-[#2EAFFF] z-30 shadow-lg shadow-[#2EAFFF]/50" />

            {/* Hands */}
            {/* Hour Hand */}
            <div
              className="absolute w-1.5 h-16 bg-white rounded-full origin-bottom bottom-1/2 z-10 transition-transform duration-75"
              style={{
                transform: `rotate(${hrAngle}deg)`,
              }}
            />
            {/* Minute Hand */}
            <div
              className="absolute w-1 h-24 bg-gray-300 rounded-full origin-bottom bottom-1/2 z-10 transition-transform duration-75"
              style={{
                transform: `rotate(${minAngle}deg)`,
              }}
            />
            {/* Second Hand */}
            <div
              className="absolute w-0.5 h-28 bg-[#FF7675] origin-bottom bottom-1/2 z-20"
              style={{
                transform: `rotate(${secAngle}deg)`,
              }}
            />
          </div>
        </div>

      </div>
    </main>
  );
}
