"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  ArrowLeft, 
  Maximize2, 
  Minimize2, 
  Plus, 
  Minus 
} from "lucide-react";

interface Props {
  initialSeconds: number;
  title: string;
}

export default function TimerContainer({ initialSeconds, title }: Props) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Play synthetic sound via Web Audio API
  const playBeep = (frequency: number, duration: number, volume = 0.2) => {
    if (isMuted || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Web Audio API is blocked or failed:", e);
    }
  };

  // Run the countdown
  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Play alarm chime
            playBeep(880, 0.4, 0.4);
            setTimeout(() => playBeep(880, 0.4, 0.4), 200);
            setTimeout(() => playBeep(1200, 0.6, 0.4), 400);
            setIsRunning(false);
            return 0;
          }
          // Soft tick
          playBeep(440, 0.02, 0.05);
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, secondsLeft, isMuted]);

  // Handle preset adjustment
  const adjustTime = (amount: number) => {
    setSecondsLeft((prev) => {
      const newVal = Math.max(0, prev + amount);
      // If we increase the timer beyond the current visual total limit, reset totalSeconds to match
      if (newVal > totalSeconds) {
        setTotalSeconds(newVal);
      }
      return newVal;
    });
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
    playBeep(330, 0.1);
  };

  const toggleRun = () => {
    setIsRunning(!isRunning);
    playBeep(554, 0.08);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Fullscreen escape handler listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Formatter helper
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Circular math
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = totalSeconds > 0 ? (secondsLeft / totalSeconds) : 0;
  const strokeDashoffset = circumference - progressPercent * circumference;

  return (
    <main 
      ref={containerRef}
      className={`min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none transition-colors duration-500 ${secondsLeft === 0 ? "bg-red-950/20" : ""}`}
    >
      {/* Decorative background glows */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#FF7675]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header navbar (hidden in fullscreen if desired, or compact) */}
      {!isFullscreen && (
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
              onClick={() => setIsMuted(!isMuted)}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
            <button 
              onClick={toggleFullscreen}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <Maximize2 className="size-5" />
            </button>
          </div>
        </nav>
      )}

      {/* Main interface content */}
      <div className="flex-1 flex flex-col items-center justify-center py-12 px-6 relative z-10">
        
        {/* Fullscreen control overlay */}
        {isFullscreen && (
          <div className="absolute top-6 right-6 flex gap-4">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer bg-white/5 p-2 rounded-lg"
            >
              {isMuted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
            <button 
              onClick={toggleFullscreen}
              className="text-gray-400 hover:text-white transition-colors cursor-pointer bg-white/5 p-2 rounded-lg"
            >
              <Minimize2 className="size-5" />
            </button>
          </div>
        )}

        <div className="text-center mb-6">
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#2EAFFF] font-poppins">
            Interactive Utility
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold font-comfortaa mt-1">{title}</h1>
        </div>

        {/* Circular Clock/Timer Container */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          
          {/* Neon background circle */}
          <div className="absolute inset-4 rounded-full bg-zinc-950/60 backdrop-blur-2xl border border-white/5 shadow-2xl" />

          {/* SVG Progress Rings */}
          <svg className="w-full h-full transform -rotate-90 relative z-10">
            {/* Base Circle */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              className="stroke-white/5"
              strokeWidth="6"
              fill="transparent"
            />
            {/* Progress Circle */}
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              className={`transition-all duration-300 ${secondsLeft === 0 ? "stroke-[#FF7675]" : "stroke-[#2EAFFF]"}`}
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>

          {/* Central Ticking Display */}
          <div className="absolute flex flex-col items-center justify-center z-20">
            <div className="font-orbitron text-4xl sm:text-5xl font-bold tracking-widest">
              {formatTime(secondsLeft)}
            </div>
            {secondsLeft === 0 && (
              <div className="text-[10px] text-[#FF7675] font-bold uppercase tracking-widest mt-2 animate-bounce">
                Time's Up!
              </div>
            )}
          </div>

        </div>

        {/* Adjustments Buttons (above controls) */}
        <div className="flex gap-3 mt-8">
          <button 
            onClick={() => adjustTime(-60)}
            className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-300 cursor-pointer transition-colors"
          >
            <Minus className="size-3" />
            <span>1m</span>
          </button>
          <button 
            onClick={() => adjustTime(-30)}
            className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-300 cursor-pointer transition-colors"
          >
            <Minus className="size-3" />
            <span>30s</span>
          </button>
          <button 
            onClick={() => adjustTime(30)}
            className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-300 cursor-pointer transition-colors"
          >
            <Plus className="size-3" />
            <span>30s</span>
          </button>
          <button 
            onClick={() => adjustTime(60)}
            className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-gray-300 cursor-pointer transition-colors"
          >
            <Plus className="size-3" />
            <span>1m</span>
          </button>
        </div>

        {/* Operational Controls */}
        <div className="flex items-center gap-6 mt-8">
          {/* Reset button */}
          <button 
            onClick={handleReset}
            className="p-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-full cursor-pointer transition-all hover:scale-105 active:scale-95"
            title="Reset timer"
          >
            <RotateCcw className="size-5" />
          </button>

          {/* Start/Stop Button */}
          <button 
            onClick={toggleRun}
            className={`p-5 rounded-full cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-xl ${
              isRunning 
                ? "bg-amber-500 text-black hover:bg-amber-400" 
                : secondsLeft === 0 
                  ? "bg-red-500 text-white hover:bg-red-400"
                  : "bg-[#2EAFFF] text-black hover:bg-[#2EAFFF]/80"
            }`}
          >
            {isRunning ? <Pause className="size-6" /> : <Play className="size-6 fill-current" />}
          </button>

          {/* Preset Reset back to total */}
          <button 
            onClick={() => {
              setSecondsLeft(initialSeconds);
              setTotalSeconds(initialSeconds);
              setIsRunning(false);
              playBeep(330, 0.1);
            }}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs text-gray-400 transition-colors cursor-pointer"
            title="Reset to default duration"
          >
            Reset Preset
          </button>
        </div>

      </div>
    </main>
  );
}
