"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import USAMapWithLabels from "../../components/USAMapWithLabels";
import { ArrowLeft, MapPin, Clock, CloudSun, Compass, HelpCircle, Droplets, Wind } from "lucide-react";
import { Location, locations } from "@/app/utils/locations";
import { fetchCurrentWeather, type CurrentWeather } from "@/app/utils/weatherApi";

const timeZoneColors: Record<string, string> = {
  EST: "#00cec9", // Eastern - Teal/Cyan
  CST: "#ffeaa7", // Central - Yellow
  MST: "#ff7675", // Mountain - Coral
  PST: "#0984e3", // Pacific - Blue
  AKST: "#a29bfe", // Alaska - Purple
  HST: "#fd79a8", // Hawaii - Pink
  AST: "#e17055", // Atlantic (Puerto Rico) - Orange
};

const zoneNames: Record<string, string> = {
  EST: "Eastern Time Zone (EST/EDT)",
  CST: "Central Time Zone (CST/CDT)",
  MST: "Mountain Time Zone (MST/MDT)",
  PST: "Pacific Time Zone (PST/PDT)",
  AKST: "Alaska Time Zone (AKST/AKDT)",
  HST: "Hawaii-Aleutian Time Zone (HST)",
  AST: "Atlantic Time Zone (AST)",
};

const stateTimeZones: Record<string, string> = {
  WA: "PST", OR: "PST", CA: "PST", NV: "PST",
  ID: "MST", MT: "MST", WY: "MST", UT: "MST", CO: "MST", AZ: "MST", NM: "MST",
  ND: "CST", SD: "CST", NE: "CST", KS: "CST", OK: "CST", TX: "CST", MN: "CST", IA: "CST", MO: "CST", AR: "CST", LA: "CST", WI: "CST", IL: "CST", KY: "CST", TN: "CST", MS: "CST", AL: "CST",
  MI: "EST", IN: "EST", OH: "EST", PA: "EST", NY: "EST", VT: "EST", NH: "EST", ME: "EST", MA: "EST", CT: "EST", RI: "EST", NJ: "EST", DE: "EST", MD: "EST", DC: "EST", VA: "EST", WV: "EST", NC: "EST", SC: "EST", GA: "EST", FL: "EST",
  AK: "AKST",
  HI: "HST",
  PR: "AST"
};

export default function USAMapPage() {
  const [mounted, setMounted] = useState(false);
  const [hoveredState, setHoveredState] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string>("NY"); // default to NY
  const [localTime, setLocalTime] = useState<string>("");
  const [localDate, setLocalDate] = useState<string>("");
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const weatherCache = useRef<Record<string, CurrentWeather>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  const activeState = hoveredState || selectedState;
  const activeLocation = locations.find((loc) => loc.abbreviation === activeState);

  // Update clock for the active timezone
  useEffect(() => {
    if (!activeLocation) return;

    const updateTime = () => {
      const now = new Date();
      try {
        const timeStr = new Intl.DateTimeFormat("en-US", {
          timeZone: activeLocation.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(now);

        const dateStr = new Intl.DateTimeFormat("en-US", {
          timeZone: activeLocation.timezone,
          weekday: "long",
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(now);

        setLocalTime(timeStr);
        setLocalDate(dateStr);
      } catch (err) {
        console.error("Error formatting time for zone:", activeLocation.timezone, err);
      }
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [activeLocation]);

  // Fetch weather for active state
  useEffect(() => {
    if (!activeLocation) return;
    const stateAbbr = activeLocation.abbreviation || "";

    if (weatherCache.current[stateAbbr]) {
      setWeather(weatherCache.current[stateAbbr]);
      return;
    }

    setWeatherLoading(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const data = await fetchCurrentWeather(
          activeLocation.latitude,
          activeLocation.longitude,
          activeLocation.timezone,
          "imperial"
        );
        weatherCache.current[stateAbbr] = data;
        setWeather(data);
      } catch (err) {
        console.error("Failed to fetch weather for map state:", stateAbbr, err);
        setWeather(null);
      } finally {
        setWeatherLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [activeLocation]);

  const mapCustomizer = () => {
    const custom: Record<string, { fill: string }> = {};
    Object.entries(stateTimeZones).forEach(([abbr, zone]) => {
      let color = timeZoneColors[zone];
      if (abbr === hoveredState) {
        color = "#ffffff";
      } else if (abbr === selectedState && !hoveredState) {
        color = "#2EAFFF";
      }
      custom[abbr] = { fill: color };
    });
    return custom;
  };

  const handleStateClick = (e: React.MouseEvent<SVGPathElement>) => {
    const target = e.target as SVGPathElement;
    // Map classes look like "NY state" -> get first token
    const stateAbbr = target.className.baseVal.split(" ")[0];
    if (stateAbbr && stateTimeZones[stateAbbr]) {
      setSelectedState(stateAbbr);
    }
  };

  const currentZone = stateTimeZones[activeState] || "EST";
  const activeZoneColor = timeZoneColors[currentZone];

  return (
    <main className="min-h-screen bg-[#060814] text-white flex flex-col font-sans relative overflow-hidden select-none">
      
      {/* Dynamic background glow */}
      <div 
        className="absolute -top-[20%] -left-[20%] w-[60vw] h-[60vw] rounded-full blur-[120px] pointer-events-none opacity-10 transition-colors duration-500" 
        style={{ backgroundColor: activeZoneColor }}
      />

      {/* Navbar */}
      <nav className="w-full px-6 md:px-12 py-6 border-b border-white/5 relative z-10 flex items-center">
        <Link 
          href="/" 
          className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest hover:text-white transition-colors"
          style={{ color: activeZoneColor }}
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
      </nav>

      {/* Content wrapper */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col lg:flex-row gap-8 relative z-10 justify-center">
        
        {/* Left Side: Legend & State List selector */}
        <div className="w-full lg:w-72 flex flex-col gap-6">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest font-poppins" style={{ color: activeZoneColor }}>
              Geographical Atlas
            </span>
            <h1 className="text-3xl font-bold font-comfortaa mt-1">U.S. Time Zones</h1>
          </div>

          {/* Timezone Legend */}
          <div className="glass-card rounded-2xl p-5 border border-white/5 flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Time Zone Map Legend</h3>
            <div className="flex flex-col gap-2.5 text-xs font-poppins">
              {Object.entries(zoneNames).map(([abbr, name]) => (
                <div key={abbr} className="flex items-center gap-2">
                  <span 
                    className="w-3 h-3 rounded-md border border-white/10" 
                    style={{ backgroundColor: timeZoneColors[abbr] }}
                  />
                  <span className="text-gray-300">{name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick select list */}
          <div className="glass-card rounded-2xl p-5 border border-white/5 flex flex-col gap-3 flex-1 overflow-y-auto max-h-[300px] lg:max-h-none">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Find State</h3>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {locations
                .filter((loc) => loc.country === "United States" && loc.abbreviation)
                .sort((a, b) => a.state.localeCompare(b.state))
                .map((loc) => (
                  <button
                    key={loc.state}
                    onClick={() => loc.abbreviation && setSelectedState(loc.abbreviation)}
                    className={`text-left px-2 py-1.5 rounded transition-colors truncate cursor-pointer ${
                      selectedState === loc.abbreviation 
                        ? "bg-white/10 text-white font-semibold" 
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {loc.state}
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Center: USAMap component (requires mounted client-side only check) */}
        <div className="flex-1 glass-card rounded-3xl p-6 border border-white/5 flex items-center justify-center relative overflow-hidden shadow-2xl min-h-[400px] lg:min-h-0">
          {mounted ? (
            <div className="w-[90vw] lg:w-[50vw] select-none interactive-usa-map">
              <USAMapWithLabels 
                customize={mapCustomizer()} 
                onClick={handleStateClick}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              <span className="text-xs text-gray-400 font-poppins">Rendering map...</span>
            </div>
          )}
        </div>

        {/* Right Side: Selected state card (Time & Weather) */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          
          {/* Active State Card */}
          <div className="glass-card rounded-3xl p-6 border border-white/5 flex flex-col gap-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full blur-xl pointer-events-none" />

            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold font-comfortaa text-lg"
                style={{ backgroundColor: `${activeZoneColor}20`, color: activeZoneColor }}
              >
                {activeState}
              </div>
              <div>
                <h2 className="font-bold text-xl font-comfortaa leading-none">{activeLocation?.state}</h2>
                <span className="text-[10px] text-gray-500 font-bold uppercase font-poppins tracking-wider mt-1 block">
                  {currentZone ? zoneNames[currentZone] : "United States"}
                </span>
              </div>
            </div>

            {/* Time Card */}
            <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex flex-col">
              <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold mb-1.5 flex items-center gap-1">
                <Clock className="size-3 text-gray-400" /> Live Local Time
              </span>
              <span className="font-orbitron text-2xl font-bold tracking-wider text-white">
                {localTime || "--:--:--"}
              </span>
              <span className="text-[10px] text-gray-400 font-medium font-poppins mt-1">
                {localDate || "Loading timezone date..."}
              </span>
            </div>

            {/* Weather Card */}
            <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex flex-col gap-3">
              <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold flex items-center gap-1">
                <CloudSun className="size-3 text-gray-400" /> State Weather
              </span>

              {weatherLoading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="w-5 h-5 border border-white/20 border-t-white rounded-full animate-spin" />
                </div>
              ) : weather ? (
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="font-orbitron text-2xl font-semibold text-white">
                      {weather.temperature}°F
                    </span>
                    <span className="text-[11px] text-gray-400 capitalize">{weather.description}</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-500 border-t border-white/5 pt-2 mt-1">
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
                <span className="text-xs text-gray-500 font-poppins py-2">Weather offline</span>
              )}
            </div>

            {/* Coordinates / Metadata */}
            <div className="flex justify-between text-[10px] text-gray-500 font-poppins uppercase tracking-wider font-bold">
              <div className="flex items-center gap-1">
                <Compass className="size-3" />
                <span>Lat: {activeLocation?.latitude.toFixed(2)}</span>
              </div>
              <span>Lon: {activeLocation?.longitude.toFixed(2)}</span>
            </div>

          </div>

          {/* Quick Guide */}
          <div className="glass-card rounded-2xl p-5 border border-white/5 text-xs text-gray-400 leading-relaxed font-poppins">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-gray-300 mb-2">
              <HelpCircle className="size-4 text-sky-400" />
              <span>Quick Tips</span>
            </div>
            Click any state directly on the map to query its local timezone time, coordinates, and weather index instantly.
          </div>

        </div>

      </div>

      {/* Hide the USAMap default inline styles issue */}
      <style jsx global>{`
        .interactive-usa-map svg {
          width: 100% !important;
          height: auto !important;
        }
        .interactive-usa-map path {
          cursor: pointer;
          transition: fill 0.15s ease, stroke 0.15s ease;
          stroke: #161a23 !important;
          stroke-width: 1.5px !important;
        }
        .interactive-usa-map path:hover {
          stroke: #ffffff !important;
          stroke-width: 2px !important;
        }
      `}</style>
    </main>
  );
}
