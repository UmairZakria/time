"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets, Globe } from "lucide-react";
import { fetchCurrentWeather, type CurrentWeather } from "@/app/utils/weatherApi";

interface WorldCity {
  name: string;
  country: string;
  timezone: string;
  lat: number;
  lon: number;
  weather: CurrentWeather | null;
  loading: boolean;
  error: string | null;
}

export default function WorldClockPage() {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [tempUnit, setTempUnit] = useState<"C" | "F">("C");
  const [cities, setCities] = useState<WorldCity[]>([
    { name: "London", country: "United Kingdom", timezone: "Europe/London", lat: 51.5074, lon: -0.1278, weather: null, loading: true, error: null },
    { name: "New York", country: "United States", timezone: "America/New_York", lat: 40.7128, lon: -74.0060, weather: null, loading: true, error: null },
    { name: "Tokyo", country: "Japan", timezone: "Asia/Tokyo", lat: 35.6762, lon: 139.6503, weather: null, loading: true, error: null },
    { name: "Sydney", country: "Australia", timezone: "Australia/Sydney", lat: -33.8688, lon: 151.2093, weather: null, loading: true, error: null },
    { name: "Paris", country: "France", timezone: "Europe/Paris", lat: 48.8566, lon: 2.3522, weather: null, loading: true, error: null },
    { name: "Dubai", country: "United Arab Emirates", timezone: "Asia/Dubai", lat: 25.2048, lon: 55.2708, weather: null, loading: true, error: null },
  ]);

  // Global ticking clock
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch weather for all cities
  useEffect(() => {
    const fetchWeather = async () => {
      const updated = await Promise.all(
        cities.map(async (city) => {
          try {
            const data = await fetchCurrentWeather(
              city.lat,
              city.lon,
              city.timezone,
              tempUnit === "C" ? "metric" : "imperial"
            );
            return { ...city, weather: data, loading: false, error: null };
          } catch (e) {
            console.error(`Failed to fetch weather for ${city.name}:`, e);
            return { ...city, loading: false, error: "Offline" };
          }
        })
      );
      setCities(updated);
    };
    fetchWeather();
  }, [tempUnit]);

  // Helper: Format timezone-specific time
  const getCityTime = (timezone: string) => {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(currentTime);
  };

  // Helper: Format timezone-specific date
  const getCityDate = (timezone: string) => {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(currentTime);
  };

  // Helper: Get short timezone abbreviation name
  const getCityTimezoneAbbr = (timezone: string) => {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        timeZoneName: "short",
      }).formatToParts(currentTime);
      return parts.find((p) => p.type === "timeZoneName")?.value || "";
    } catch {
      return "";
    }
  };

  // Helper: Calculate analog angles for timezone
  const getCityAngles = (timezone: string) => {
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: false,
      });
      const parts = formatter.formatToParts(currentTime);
      const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0", 10);
      const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);
      const second = parseInt(parts.find((p) => p.type === "second")?.value || "0", 10);

      const secAngle = (second / 60) * 360;
      const minAngle = (minute / 60) * 360 + (second / 60) * 6;
      const hrAngle = ((hour % 12) / 12) * 360 + (minute / 60) * 30;

      return { hrAngle, minAngle, secAngle };
    } catch {
      return { hrAngle: 0, minAngle: 0, secAngle: 0 };
    }
  };

  const getWeatherIcon = (id: number) => {
    if (id >= 200 && id < 300) return <CloudRain className="size-5 text-[#2EAFFF]" />;
    if (id >= 300 && id < 400) return <CloudRain className="size-5 text-[#2EAFFF]" />;
    if (id >= 500 && id < 600) return <CloudRain className="size-5 text-[#2EAFFF]" />;
    if (id >= 600 && id < 700) return <CloudSnow className="size-5 text-white" />;
    if (id >= 700 && id < 800) return <Wind className="size-5 text-gray-400" />;
    if (id === 800) return <Sun className="size-5 text-amber-400 animate-spin-slow" />;
    return <Cloud className="size-5 text-gray-300" />;
  };

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* Decorative background glows */}
      <div className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] bg-[#00CEC9]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-[20%] -right-[20%] w-[60vw] h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center justify-between">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#00CEC9] hover:text-white transition-colors"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
        <button 
          onClick={() => setTempUnit(tempUnit === "C" ? "F" : "C")}
          className="px-4 py-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold uppercase tracking-widest text-[#2EAFFF] border border-white/5 transition-all cursor-pointer"
        >
          Unit: °{tempUnit}
        </button>
      </nav>

      {/* Content wrapper */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 flex flex-col gap-8 relative z-10 justify-center">
        
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#00CEC9] font-poppins flex items-center gap-1.5">
            <Globe className="size-3" />
            Global Observatory
          </span>
          <h1 className="text-4xl font-bold font-comfortaa mt-1">World Clock</h1>
          <p className="text-gray-400 text-xs mt-1">Track accurate timezone clocks and current weather conditions globally.</p>
        </div>

        {/* Global Capitals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities.map((city) => {
            const { hrAngle, minAngle, secAngle } = getCityAngles(city.timezone);
            return (
              <div 
                key={city.name}
                className="glass-card rounded-3xl p-6 border border-white/5 flex flex-col justify-between hover:border-white/10 transition-all shadow-xl group hover:scale-[1.01]"
              >
                {/* Header layout */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-xl font-comfortaa group-hover:text-[#00CEC9] transition-colors">{city.name}</h3>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">{city.country}</p>
                  </div>
                  
                  {/* Small ticking analog face */}
                  <div className="relative w-12 h-12 rounded-full border border-white/10 bg-zinc-950 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00CEC9] z-20" />
                    <div
                      className="absolute w-0.5 h-3 bg-white origin-bottom bottom-1/2 rounded-full"
                      style={{ transform: `rotate(${hrAngle}deg)` }}
                    />
                    <div
                      className="absolute w-0.5 h-4 bg-gray-300 origin-bottom bottom-1/2 rounded-full"
                      style={{ transform: `rotate(${minAngle}deg)` }}
                    />
                    <div
                      className="absolute w-[0.2px] h-[18px] bg-red-400 origin-bottom bottom-1/2"
                      style={{ transform: `rotate(${secAngle}deg)` }}
                    />
                  </div>
                </div>

                {/* Mid Time Section */}
                <div className="my-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-orbitron font-semibold tracking-wider text-white">
                      {getCityTime(city.timezone).split(" ")[0]}
                    </span>
                    <span className="text-sm font-semibold uppercase text-gray-400 font-poppins ml-2">
                      {getCityTime(city.timezone).split(" ")[1]}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1 text-xs text-gray-400">
                    <span>{getCityDate(city.timezone)}</span>
                    <span className="font-bold text-[#00CEC9]">{getCityTimezoneAbbr(city.timezone)}</span>
                  </div>
                </div>

                {/* Footer Weather Status */}
                <div className="border-t border-white/5 pt-4 flex justify-between items-center text-xs text-gray-400">
                  {city.loading ? (
                    <div className="w-4 h-4 border border-white/20 border-t-[#00CEC9] rounded-full animate-spin" />
                  ) : city.error ? (
                    <span className="text-[10px] text-red-400 font-semibold">{city.error}</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      {city.weather && getWeatherIcon(city.weather.weatherId)}
                      <span className="font-orbitron font-bold text-white text-sm">
                        {city.weather?.temperature}°{tempUnit}
                      </span>
                    </div>
                  )}

                  {!city.loading && city.weather && (
                    <div className="flex gap-3 text-gray-500">
                      <span className="flex items-center gap-0.5">
                        <Droplets className="size-3 text-sky-500" />
                        {city.weather.humidity}%
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Wind className="size-3 text-sky-500" />
                        {city.weather.windSpeed}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </main>
  );
}
