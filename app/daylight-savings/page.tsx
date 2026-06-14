"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, ShieldAlert, Sun, Moon, HelpCircle } from "lucide-react";

interface DstTransition {
  type: "Spring Forward" | "Fall Back";
  date: Date;
  description: string;
}

export default function DaylightSavingsPage() {
  const [nextTransition, setNextTransition] = useState<DstTransition | null>(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Helper: Get DST transition dates for a given year
  const getDstTransitions = (year: number): DstTransition[] => {
    // DST Starts: Second Sunday of March at 2:00 AM local time
    let marchSunCount = 0;
    let dstStart = new Date(year, 2, 1, 2, 0, 0); // March 1st
    while (marchSunCount < 2) {
      if (dstStart.getDay() === 0) {
        marchSunCount++;
        if (marchSunCount === 2) break;
      }
      dstStart.setDate(dstStart.getDate() + 1);
    }

    // DST Ends: First Sunday of November at 2:00 AM local time
    let dstEnd = new Date(year, 10, 1, 2, 0, 0); // November 1st
    while (dstEnd.getDay() !== 0) {
      dstEnd.setDate(dstEnd.getDate() + 1);
    }

    return [
      {
        type: "Spring Forward",
        date: dstStart,
        description: "Clocks go forward 1 hour (losing 1 hour of sleep). Transition to Daylight Savings Time (PDT, MDT, CDT, EDT).",
      },
      {
        type: "Fall Back",
        date: dstEnd,
        description: "Clocks go back 1 hour (gaining 1 hour of sleep). Transition to Standard Time (PST, MST, CST, EST).",
      },
    ];
  };

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const year = now.getFullYear();
      setCurrentYear(year);

      const transitions = [
        ...getDstTransitions(year),
        ...getDstTransitions(year + 1), // also get next year just in case
      ];

      // Find the first upcoming transition in the future
      const upcoming = transitions.find((t) => t.date.getTime() > now.getTime());

      if (upcoming) {
        setNextTransition(upcoming);
        const diffMs = upcoming.date.getTime() - now.getTime();

        const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const h = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diffMs % (1000 * 60)) / 1000);

        setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
      }
    };

    updateCountdown();
    timerRef.current = setInterval(updateCountdown, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* Background glow effects */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#FF7675]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FF7675] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
      </nav>

      {/* Content wrapper */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 flex flex-col gap-10 relative z-10 justify-center">
        
        {/* Title */}
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#FF7675] font-poppins flex items-center gap-1.5">
            <Clock className="size-3" />
            Astronomical Calendar
          </span>
          <h1 className="text-4xl font-bold font-comfortaa mt-1">Daylight Savings Time</h1>
          <p className="text-gray-400 text-xs mt-1">Track seasonal time shifts, rules, and ticking countdown clocks.</p>
        </div>

        {/* Countdown Card */}
        {nextTransition && (
          <div className="glass-card rounded-3xl p-8 border border-white/10 flex flex-col items-center gap-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF7675]/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#FF7675] font-poppins">
                Next Clock Shift
              </span>
              <h2 className="text-2xl font-comfortaa font-bold mt-1">
                {nextTransition.type} ({nextTransition.date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })})
              </h2>
              <p className="text-gray-400 text-xs mt-1 max-w-md mx-auto">{nextTransition.description}</p>
            </div>

            {/* Countdown Numbers */}
            <div className="grid grid-cols-4 gap-4 mt-2 max-w-md w-full">
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                <span className="font-orbitron text-3xl font-semibold">{timeLeft.days}</span>
                <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mt-1">Days</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                <span className="font-orbitron text-3xl font-semibold">{timeLeft.hours}</span>
                <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mt-1">Hours</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                <span className="font-orbitron text-3xl font-semibold">{timeLeft.minutes}</span>
                <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mt-1">Mins</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex flex-col items-center">
                <span className="font-orbitron text-3xl font-semibold text-[#FF7675]">{timeLeft.seconds}</span>
                <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mt-1">Secs</span>
              </div>
            </div>
          </div>
        )}

        {/* Informational Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="glass-card rounded-2xl p-6 border border-white/5 flex flex-col gap-3">
            <h3 className="font-bold font-comfortaa text-lg flex items-center gap-2">
              <HelpCircle className="size-4 text-[#2EAFFF]" />
              Why do we change time?
            </h3>
            <p className="text-xs text-gray-400 font-poppins leading-relaxed">
              Daylight Savings Time (DST) is the practice of advancing clocks during warmer months so that darkness falls at a later clock time. This helps reduce energy use by aligning waking hours with daylight.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-white/5 flex flex-col gap-3">
            <h3 className="font-bold font-comfortaa text-lg flex items-center gap-2">
              <ShieldAlert className="size-4 text-amber-500" />
              Non-Observing States
            </h3>
            <p className="text-xs text-gray-400 font-poppins leading-relaxed">
              Not all parts of the United States observe Daylight Savings. Arizona (except the Navajo Nation) and Hawaii remain on Standard Time year-round due to their hot climates, which require early evenings to save on indoor air-conditioning.
            </p>
          </div>

        </div>

      </div>
    </main>
  );
}
