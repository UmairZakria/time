"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, RefreshCw, Calendar, Sparkles } from "lucide-react";

interface TimezoneConfig {
  id: string;
  name: string;
  abbr: string;
  standardOffset: number; // offset in hours relative to UTC
  dstOffset: number;      // offset in hours during DST
}

export default function TimezoneConverterPage() {
  const [useDst, setUseDst] = useState(true);
  const [sliderMinutes, setSliderMinutes] = useState(720); // starts at noon (12:00 PM UTC)

  const timezones: TimezoneConfig[] = [
    { id: "utc", name: "Coordinated Universal Time", abbr: "UTC", standardOffset: 0, dstOffset: 0 },
    { id: "pacific", name: "Pacific Time", abbr: "PT", standardOffset: -8, dstOffset: -7 },
    { id: "mountain", name: "Mountain Time", abbr: "MT", standardOffset: -7, dstOffset: -6 },
    { id: "central", name: "Central Time", abbr: "CT", standardOffset: -6, dstOffset: -5 },
    { id: "eastern", name: "Eastern Time", abbr: "ET", standardOffset: -5, dstOffset: -4 },
    { id: "ist", name: "India Standard Time", abbr: "IST", standardOffset: 5.5, dstOffset: 5.5 },
  ];

  // Set slider to user's current UTC time
  const handleResetToCurrent = () => {
    const now = new Date();
    const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
    setSliderMinutes(utcMinutes);
  };

  useEffect(() => {
    handleResetToCurrent();
  }, []);

  // Calculate local time for a timezone configuration based on UTC minutes
  const calculateLocalTime = (tz: TimezoneConfig, minutesUtc: number) => {
    const offset = useDst ? tz.dstOffset : tz.standardOffset;
    const totalLocalMinutes = minutesUtc + offset * 60;
    
    // Calculate day offset
    let dayOffset = 0;
    let adjustedMinutes = totalLocalMinutes;
    
    if (adjustedMinutes < 0) {
      dayOffset = -1;
      adjustedMinutes = 1440 + (adjustedMinutes % 1440);
    } else if (adjustedMinutes >= 1440) {
      dayOffset = 1;
      adjustedMinutes = adjustedMinutes % 1440;
    }

    const hours = Math.floor(adjustedMinutes / 60) % 24;
    const mins = Math.floor(adjustedMinutes % 60);

    const formattedHours = String(hours % 12 || 12).padStart(2, "0");
    const formattedMins = String(mins).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    const timeString = `${formattedHours}:${formattedMins} ${ampm}`;

    return {
      timeString,
      hours24: `${String(hours).padStart(2, "0")}:${formattedMins}`,
      dayOffset,
    };
  };

  // Format slider raw minutes to UTC Time text
  const formatUtcTime = (minutes: number) => {
    const h = Math.floor(minutes / 60) % 24;
    const m = minutes % 60;
    const ampm = h >= 12 ? "PM" : "AM";
    return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm} UTC`;
  };

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      {/* Decorative glows */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#FF7675]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center justify-between">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#2EAFFF] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex gap-4">
          <button 
            onClick={() => setUseDst(!useDst)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer border ${
              useDst 
                ? "bg-[#2EAFFF] text-black border-[#2EAFFF]" 
                : "bg-white/5 text-gray-400 border-white/5"
            }`}
          >
            Daylight Savings (DST): {useDst ? "ON" : "OFF"}
          </button>
          <button 
            onClick={handleResetToCurrent}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold uppercase tracking-widest text-gray-300 border border-white/5 transition-colors cursor-pointer"
          >
            <RefreshCw className="size-3.5" />
            <span>Reset Current</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 flex flex-col gap-10 relative z-10 justify-center">
        
        {/* Title */}
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#2EAFFF] font-poppins flex items-center gap-1.5">
            <Sparkles className="size-3" />
            Interactive Conversion Calculator
          </span>
          <h1 className="text-4xl font-bold font-comfortaa mt-1">Time Zone Converter</h1>
          <p className="text-gray-400 text-xs mt-1">Drag the slider to coordinate times instantly across different zones.</p>
        </div>

        {/* Range Slider Card */}
        <div className="glass-card rounded-3xl p-8 border border-white/10 flex flex-col gap-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#2EAFFF]/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Coordinated Base Time</span>
            <span className="text-lg font-orbitron font-semibold text-[#2EAFFF]">{formatUtcTime(sliderMinutes)}</span>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            <input 
              type="range" 
              min="0" 
              max="1439" 
              value={sliderMinutes}
              onChange={(e) => setSliderMinutes(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-[#2EAFFF] focus:outline-none focus:ring-0"
            />
            <div className="flex justify-between text-[10px] text-gray-500 font-poppins uppercase tracking-wider mt-1.5 font-bold">
              <span>12:00 AM (UTC)</span>
              <span>6:00 AM</span>
              <span>12:00 PM (Noon)</span>
              <span>6:00 PM</span>
              <span>11:59 PM</span>
            </div>
          </div>
        </div>

        {/* Results grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {timezones.map((tz) => {
            const { timeString, hours24, dayOffset } = calculateLocalTime(tz, sliderMinutes);
            return (
              <div 
                key={tz.id}
                className="glass-card rounded-2xl p-5 border border-white/5 flex justify-between items-center hover:border-white/10 transition-colors"
              >
                <div>
                  <h3 className="font-bold text-sm font-comfortaa">{tz.name}</h3>
                  <p className="text-[10px] text-gray-500 font-bold font-poppins uppercase tracking-wide">
                    {tz.abbr} • UTC{useDst ? (tz.dstOffset >= 0 ? `+${tz.dstOffset}` : tz.dstOffset) : (tz.standardOffset >= 0 ? `+${tz.standardOffset}` : tz.standardOffset)}
                  </p>
                </div>

                <div className="text-right">
                  <div className="font-orbitron text-lg font-semibold text-white">{timeString}</div>
                  <div className="flex items-center gap-2 justify-end mt-0.5">
                    <span className="text-[10px] text-gray-500 font-mono font-medium">{hours24}</span>
                    {dayOffset !== 0 && (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                        dayOffset > 0 ? "bg-[#138808]/20 text-[#138808]" : "bg-red-500/20 text-red-400"
                      }`}>
                        {dayOffset > 0 ? "+1 day" : "-1 day"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </main>
  );
}
