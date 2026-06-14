"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets } from "lucide-react";
import { fetchCurrentWeather, type CurrentWeather } from "@/app/utils/weatherApi";

interface CityWeather {
  name: string;
  lat: number;
  lon: number;
  data: CurrentWeather | null;
  loading: boolean;
  error: string | null;
}

export default function IndiaTimePage() {
  const [time, setTime] = useState<Date | null>(null);
  const [tempUnit, setTempUnit] = useState<"C" | "F">("C");
  const requestRef = useRef<number | null>(null);

  // Cities weather state
  const [cities, setCities] = useState<CityWeather[]>([
    { name: "New Delhi", lat: 28.6139, lon: 77.2090, data: null, loading: true, error: null },
    { name: "Mumbai", lat: 19.0760, lon: 72.8777, data: null, loading: true, error: null },
    { name: "Bengaluru", lat: 12.9716, lon: 77.5946, data: null, loading: true, error: null },
  ]);

  // Live ticking IST time (UTC+5:30)
  useEffect(() => {
    const tick = () => {
      // Create date, adjust for IST if local system timezone is different,
      // but standard Date object works in client's time.
      // To display IST accurately, we calculate the time in UTC, then add 5.5 hours.
      const now = new Date();
      const utc = now.getTime() + now.getTimezoneOffset() * 60000;
      const istTime = new Date(utc + 3600000 * 5.5);
      setTime(istTime);
      requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Fetch weather for Indian cities
  useEffect(() => {
    const fetchAllWeather = async () => {
      const updatedCities = await Promise.all(
        cities.map(async (city) => {
          try {
            const data = await fetchCurrentWeather(
              city.lat,
              city.lon,
              "Asia/Kolkata",
              tempUnit === "C" ? "metric" : "imperial"
            );
            return { ...city, data, loading: false, error: null };
          } catch (err: any) {
            console.error(`Failed to fetch weather for ${city.name}:`, err);
            return { ...city, loading: false, error: "Offline" };
          }
        })
      );
      setCities(updatedCities);
    };

    fetchAllWeather();
  }, [tempUnit]);

  if (!time) {
    return (
      <div className="min-h-screen bg-[#060814]  text-white flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-2 border-white/20 border-t-[#FF9933] rounded-full animate-spin" />
          <span className="text-xs text-gray-400 font-poppins">Loading India clock...</span>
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

  // Clock hand rotation angles
  const msAngle = (time.getMilliseconds() / 1000) * 360;
  const secAngle = (time.getSeconds() / 60) * 360 + (time.getMilliseconds() / 1000) * 6;
  const minAngle = (time.getMinutes() / 60) * 360 + (time.getSeconds() / 60) * 6;
  const hrAngle = ((time.getHours() % 12) / 12) * 360 + (time.getMinutes() / 60) * 30;

  // Helper for weather icons
  const getWeatherIcon = (id: number) => {
    if (id >= 200 && id < 300) return <CloudRain className="size-6 text-[#2EAFFF]" />;
    if (id >= 300 && id < 400) return <CloudRain className="size-6 text-[#2EAFFF]" />;
    if (id >= 500 && id < 600) return <CloudRain className="size-6 text-[#2EAFFF]" />;
    if (id >= 600 && id < 700) return <CloudSnow className="size-6 text-white" />;
    if (id >= 700 && id < 800) return <Wind className="size-6 text-gray-400" />;
    if (id === 800) return <Sun className="size-6 text-[#FF9933] animate-spin-slow" />;
    return <Cloud className="size-6 text-gray-300" />;
  };

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* India Tricolor Saffron/Green Decorative Glows */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#FF9933]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#138808]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center justify-between">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FF9933] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
        <button 
          onClick={() => setTempUnit(tempUnit === "C" ? "F" : "C")}
          className="px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold uppercase tracking-widest text-[#138808] border border-white/5 transition-all cursor-pointer"
        >
          Unit: °{tempUnit}
        </button>
      </nav>

      {/* Content wrapper */}
      <div className="flex-1 max-w-5xl w-full mx-auto px-6 py-12 flex flex-col gap-12 relative z-10 justify-center">
        
        {/* Top Digital & Analog Layout */}
        <div className="flex flex-col lg:flex-row items-center gap-12">
          
          {/* Left: Live IST info */}
          <div className="flex-1 flex flex-col gap-6 text-center lg:text-left w-full">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#FF9933] font-poppins">
                Time & Date Service
              </span>
              <h1 className="text-4xl font-bold font-comfortaa mt-1">Time in India</h1>
              <p className="text-gray-400 text-xs mt-1">Showing Indian Standard Time (IST) • UTC+5:30.</p>
            </div>

            {/* Glowing Saffron-themed Digital Card */}
            <div className="glass-card rounded-3xl p-8 border border-white/10 flex flex-col items-center lg:items-start shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF9933]/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-baseline gap-1.5 font-orbitron text-5xl sm:text-6xl font-medium tracking-widest text-white leading-none">
                <span>{hours}</span>
                <span className="animate-pulse text-[#FF9933]">:</span>
                <span>{minutes}</span>
                <span className="animate-pulse text-[#FF9933]">:</span>
                <span>{seconds}</span>
                <span className="text-lg sm:text-2xl text-[#FF9933]/80 ml-2">.{milliseconds}</span>
                <span className="text-2xl sm:text-3xl text-gray-400 ml-4 font-poppins font-semibold uppercase">
                  {ampm}
                </span>
              </div>

              <div className="flex items-center gap-2 text-gray-300 text-xs font-medium uppercase tracking-wider mt-6 font-poppins border-t border-white/5 w-full pt-4 justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="size-3.5 text-[#138808]" />
                  <span>{dateString}</span>
                </div>
                <span className="text-xs text-[#FF9933] font-bold">IST (UTC+5:30)</span>
              </div>
            </div>
          </div>

          {/* Right: Analog Clock Face */}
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

              {/* Glowing clock center */}
              <div className="w-3.5 h-3.5 rounded-full bg-[#FF9933] z-30 shadow-lg shadow-[#FF9933]/50" />

              {/* Hands */}
              {/* Hour Hand */}
              <div
                className="absolute w-1.5 h-16 bg-white rounded-full origin-bottom bottom-1/2 z-10"
                style={{
                  transform: `rotate(${hrAngle}deg)`,
                }}
              />
              {/* Minute Hand */}
              <div
                className="absolute w-1 h-24 bg-gray-300 rounded-full origin-bottom bottom-1/2 z-10"
                style={{
                  transform: `rotate(${minAngle}deg)`,
                }}
              />
              {/* Second Hand */}
              <div
                className="absolute w-0.5 h-26 bg-[#138808] origin-bottom bottom-1/2 z-20"
                style={{
                  transform: `rotate(${secAngle}deg)`,
                }}
              />
            </div>
          </div>

        </div>

        {/* Major Cities Weather Forecast Grid */}
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 font-poppins">
            Live Weather in Major Hubs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cities.map((city) => (
              <div 
                key={city.name} 
                className="glass-card rounded-2xl p-6 border border-white/5 flex flex-col justify-between hover:border-white/10 transition-colors shadow-lg"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg font-comfortaa">{city.name}</h3>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">India</p>
                  </div>
                  {city.loading ? (
                    <div className="w-5 h-5 border border-white/20 border-t-[#FF9933] rounded-full animate-spin" />
                  ) : city.error ? (
                    <span className="text-[10px] text-red-400 font-semibold">{city.error}</span>
                  ) : (
                    city.data && getWeatherIcon(city.data.weatherId)
                  )}
                </div>

                <div className="mt-8 flex justify-between items-baseline">
                  {city.loading ? (
                    <span className="text-2xl font-orbitron text-gray-600">--</span>
                  ) : city.data ? (
                    <span className="text-3xl font-orbitron font-semibold text-white">
                      {city.data.temperature}°{tempUnit}
                    </span>
                  ) : (
                    <span className="text-sm text-gray-500 font-poppins">N/A</span>
                  )}
                  {city.data && (
                    <span className="text-xs text-[#138808] font-semibold capitalize">
                      {city.data.description}
                    </span>
                  )}
                </div>

                {city.data && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex justify-between text-gray-400 text-xs">
                    <span className="flex items-center gap-1">
                      <Droplets className="size-3 text-sky-400" />
                      {city.data.humidity}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Wind className="size-3 text-sky-400" />
                      {city.data.windSpeed} {tempUnit === "C" ? "m/s" : "mph"}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}
