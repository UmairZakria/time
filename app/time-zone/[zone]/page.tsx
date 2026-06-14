"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Clock, MapPin, Info, Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets } from "lucide-react";
import { fetchCurrentWeather, type CurrentWeather } from "@/app/utils/weatherApi";

// Timezone details mapper
const zoneDetails: Record<string, {
  name: string;
  abbr: string;
  utcOffset: string;
  description: string;
  color: string;
  representativeCity: string;
  representativeState: string;
  ianaTimezone: string;
  lat: number;
  lon: number;
  states: string[];
}> = {
  pacific: {
    name: "Pacific Time Zone",
    abbr: "PT",
    utcOffset: "UTC-8 (PST) / UTC-7 (PDT)",
    description: "Covers the western coast of the United States and Canada, plus parts of Idaho and Nevada. Known for tech hubs like Silicon Valley and Seattle.",
    color: "#2EAFFF",
    representativeCity: "Los Angeles",
    representativeState: "California",
    ianaTimezone: "America/Los_Angeles",
    lat: 34.0522,
    lon: -118.2437,
    states: ["California", "Nevada", "Oregon", "Washington", "Alaska"]
  },
  mountain: {
    name: "Mountain Time Zone",
    abbr: "MT",
    utcOffset: "UTC-7 (MST) / UTC-6 (MDT)",
    description: "Covers the Rocky Mountain region. Arizona remains on Mountain Standard Time (MST) year-round without daylight savings time shifts.",
    color: "#FF7675",
    representativeCity: "Denver",
    representativeState: "Colorado",
    ianaTimezone: "America/Denver",
    lat: 39.7392,
    lon: -104.9903,
    states: ["Colorado", "Montana", "New Mexico", "Utah", "Wyoming", "Arizona", "Idaho"]
  },
  central: {
    name: "Central Time Zone",
    abbr: "CT",
    utcOffset: "UTC-6 (CST) / UTC-5 (CDT)",
    description: "Spans the central United States, including major agricultural hubs and major metropolitan areas like Chicago, Houston, and Dallas.",
    color: "#00CEC9",
    representativeCity: "Chicago",
    representativeState: "Illinois",
    ianaTimezone: "America/Chicago",
    lat: 41.8781,
    lon: -87.6298,
    states: ["Alabama", "Arkansas", "Illinois", "Iowa", "Kansas", "Louisiana", "Minnesota", "Mississippi", "Missouri", "Nebraska", "North Dakota", "Oklahoma", "South Dakota", "Tennessee", "Texas", "Wisconsin"]
  },
  eastern: {
    name: "Eastern Time Zone",
    abbr: "ET",
    utcOffset: "UTC-5 (EST) / UTC-4 (EDT)",
    description: "Houses the capital of the United States, Washington D.C., and the nation's most populous city, New York. It is the official time used by government and media.",
    color: "#E84393",
    representativeCity: "New York",
    representativeState: "New York",
    ianaTimezone: "America/New_York",
    lat: 40.7128,
    lon: -74.0060,
    states: ["Connecticut", "Delaware", "Florida", "Georgia", "Indiana", "Kentucky", "Maine", "Maryland", "Massachusetts", "Michigan", "New Hampshire", "New Jersey", "New York", "North Carolina", "Ohio", "Pennsylvania", "Rhode Island", "South Carolina", "Vermont", "Virginia", "West Virginia"]
  }
};

export default function TimezoneDetailPage() {
  const params = useParams();
  const zoneKey = typeof params?.zone === "string" ? params.zone.toLowerCase() : "eastern";
  const details = zoneDetails[zoneKey] || zoneDetails.eastern;

  const [time, setTime] = useState<Date | null>(null);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const requestRef = useRef<number | null>(null);

  // Ticking time for this timezone
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      // Format to parts in timezone then parse to get matching Date representation
      try {
        const formatter = new Intl.DateTimeFormat("en-US", {
          timeZone: details.ianaTimezone,
          year: "numeric", month: "numeric", day: "numeric",
          hour: "numeric", minute: "numeric", second: "numeric",
          hour12: false
        });
        const parts = formatter.formatToParts(now);
        const year = parseInt(parts.find(p => p.type === "year")?.value || "0", 10);
        const month = parseInt(parts.find(p => p.type === "month")?.value || "1", 10) - 1;
        const day = parseInt(parts.find(p => p.type === "day")?.value || "1", 10);
        const hour = parseInt(parts.find(p => p.type === "hour")?.value || "0", 10);
        const minute = parseInt(parts.find(p => p.type === "minute")?.value || "0", 10);
        const second = parseInt(parts.find(p => p.type === "second")?.value || "0", 10);
        const ms = now.getMilliseconds();

        const localDate = new Date(year, month, day, hour, minute, second, ms);
        setTime(localDate);
      } catch {
        setTime(new Date());
      }
      requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [details.ianaTimezone]);

  // Fetch weather in representative city
  useEffect(() => {
    setWeatherLoading(true);
    fetchCurrentWeather(details.lat, details.lon, details.ianaTimezone, "imperial")
      .then((data) => {
        setWeather(data);
        setWeatherLoading(false);
      })
      .catch((err) => {
        console.error("Timezone city weather error:", err);
        setWeatherLoading(false);
      });
  }, [details]);

  if (!time) {
    return (
      <div className="min-h-screen bg-[#060814] text-white flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-2">
          <div 
            className="w-8 h-8 border-2 border-white/20 rounded-full animate-spin" 
            style={{ borderTopColor: details.color }}
          />
          <span className="text-xs text-gray-400 font-poppins">Loading timezone details...</span>
        </div>
      </div>
    );
  }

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

  const secAngle = (time.getSeconds() / 60) * 360 + (time.getMilliseconds() / 1000) * 6;
  const minAngle = (time.getMinutes() / 60) * 360 + (time.getSeconds() / 60) * 6;
  const hrAngle = ((time.getHours() % 12) / 12) * 360 + (time.getMinutes() / 60) * 30;

  const getWeatherIcon = (id: number) => {
    if (id >= 200 && id < 300) return <CloudRain className="size-6 text-[#2EAFFF]" />;
    if (id >= 300 && id < 400) return <CloudRain className="size-6 text-[#2EAFFF]" />;
    if (id >= 500 && id < 600) return <CloudRain className="size-6 text-[#2EAFFF]" />;
    if (id >= 600 && id < 700) return <CloudSnow className="size-6 text-white" />;
    if (id >= 700 && id < 800) return <Wind className="size-6 text-gray-400" />;
    if (id === 800) return <Sun className="size-6 text-amber-400 animate-spin-slow" />;
    return <Cloud className="size-6 text-gray-300" />;
  };

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* Decorative glows using timezone specific theme color */}
      <div 
        className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] rounded-full blur-[120px] pointer-events-none opacity-20" 
        style={{ backgroundColor: details.color }}
      />

      {/* Navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest hover:text-white transition-colors"
          style={{ color: details.color }}
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
      </nav>

      {/* Content wrapper */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col gap-12 relative z-10 justify-center">
        
        {/* Main Header Info & Time */}
        <div className="flex flex-col lg:flex-row items-center gap-12">
          
          {/* Left Panel */}
          <div className="flex-1 flex flex-col gap-6 text-center lg:text-left">
            <div>
              <span 
                className="text-[10px] uppercase font-bold tracking-widest font-poppins"
                style={{ color: details.color }}
              >
                Timezone Overview
              </span>
              <h1 className="text-4xl font-bold font-comfortaa mt-1">{details.name}</h1>
              <p className="text-gray-400 text-xs mt-2 leading-relaxed">{details.description}</p>
            </div>

            {/* Live Ticking Clock */}
            <div className="glass-card rounded-3xl p-8 border border-white/10 flex flex-col items-center lg:items-start shadow-2xl relative overflow-hidden">
              <div 
                className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl pointer-events-none opacity-10" 
                style={{ backgroundColor: details.color }}
              />
              
              <div className="flex items-baseline gap-1.5 font-orbitron text-5xl sm:text-6xl font-medium tracking-widest text-white leading-none">
                <span>{hours}</span>
                <span className="animate-pulse" style={{ color: details.color }}>:</span>
                <span>{minutes}</span>
                <span className="animate-pulse" style={{ color: details.color }}>:</span>
                <span>{seconds}</span>
                <span className="text-lg sm:text-2xl ml-2" style={{ color: `${details.color}CC` }}>.{milliseconds}</span>
                <span className="text-2xl sm:text-3xl text-gray-400 ml-4 font-poppins font-semibold uppercase">
                  {ampm}
                </span>
              </div>

              <div className="flex items-center gap-2 text-gray-300 text-xs font-medium uppercase tracking-wider mt-6 font-poppins border-t border-white/5 w-full pt-4 justify-between">
                <span>{dateString}</span>
                <span className="font-bold" style={{ color: details.color }}>{details.utcOffset}</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Analog Clock face */}
          <div className="flex-1 flex justify-center items-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-zinc-950/60 backdrop-blur-2xl border-4 border-white/10 shadow-2xl flex items-center justify-center">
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

              {/* Center point */}
              <div className="w-3.5 h-3.5 rounded-full z-30 shadow-lg" style={{ backgroundColor: details.color, boxShadow: `0 0 10px ${details.color}` }} />

              {/* Hands */}
              <div
                className="absolute w-1.5 h-16 bg-white rounded-full origin-bottom bottom-1/2 z-10"
                style={{ transform: `rotate(${hrAngle}deg)` }}
              />
              <div
                className="absolute w-1 h-24 bg-gray-300 rounded-full origin-bottom bottom-1/2 z-10"
                style={{ transform: `rotate(${minAngle}deg)` }}
              />
              <div
                className="absolute w-0.5 h-26 origin-bottom bottom-1/2 z-20"
                style={{ transform: `rotate(${secAngle}deg)`, backgroundColor: details.color }}
              />
            </div>
          </div>

        </div>

        {/* Cities & States Grid Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start mt-4">
          
          {/* Covered States */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 md:col-span-2 flex flex-col gap-4">
            <h3 className="font-bold font-comfortaa text-lg flex items-center gap-2">
              <MapPin className="size-4" style={{ color: details.color }} />
              Covered States
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-gray-300 font-poppins">
              {details.states.map((state) => (
                <div key={state} className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: details.color }} />
                  {state}
                </div>
              ))}
            </div>
          </div>

          {/* Key representative city weather */}
          <div className="glass-card rounded-2xl p-6 border border-white/5 flex flex-col gap-4">
            <h3 className="font-bold font-comfortaa text-lg flex items-center gap-2">
              <Info className="size-4" style={{ color: details.color }} />
              Local Weather
            </h3>
            <div className="flex flex-col gap-2 font-poppins">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold">{details.representativeCity}</span>
                <span className="text-[10px] text-gray-500 uppercase font-semibold">{details.representativeState}</span>
              </div>

              {weatherLoading ? (
                <div className="flex items-center justify-center py-6">
                  <div className="w-5 h-5 border border-white/20 rounded-full animate-spin" style={{ borderTopColor: details.color }} />
                </div>
              ) : weather ? (
                <div className="flex flex-col gap-4 mt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-orbitron font-semibold">
                      {weather.temperature}°F
                    </span>
                    {getWeatherIcon(weather.weatherId)}
                  </div>
                  <p className="text-xs text-gray-400 capitalize">{weather.description}</p>
                  
                  <div className="flex justify-between text-xs text-gray-400 border-t border-white/5 pt-3 mt-1">
                    <span className="flex items-center gap-1">
                      <Droplets className="size-3 text-sky-400" />
                      {weather.humidity}% Humidity
                    </span>
                    <span className="flex items-center gap-1">
                      <Wind className="size-3 text-sky-400" />
                      {weather.windSpeed} mph
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-gray-500">
                  Weather offline
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
