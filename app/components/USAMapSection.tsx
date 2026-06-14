"use client";

import { useState, useEffect, useRef } from "react";
import USAMapWithLabels from "./USAMapWithLabels";
import { Location, locations } from "@/app/utils/locations";
import { fetchCurrentWeather, type CurrentWeather } from "@/app/utils/weatherApi";
import { MapPin, Clock, CloudSun, Plus, Compass, Check, HelpCircle } from "lucide-react";

interface USAMapSectionProps {
  onAddState: (location: Location) => void;
  displayStates: Location[];
}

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

export default function USAMapSection({ onAddState, displayStates }: USAMapSectionProps) {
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

  // Fetch weather for active state (debounced to avoid spamming)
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

  // Build customize styling for USAMap
  const mapCustomizer = () => {
    const custom: Record<string, { fill: string }> = {};
    Object.entries(stateTimeZones).forEach(([abbr, zone]) => {
      let color = timeZoneColors[zone];
      // Highlight the hovered or selected state
      if (abbr === hoveredState) {
        color = "#ffffff"; // White highlight on hover
      } else if (abbr === selectedState && !hoveredState) {
        color = "#2EAFFF"; // Cyan highlight on selection
      }
      custom[abbr] = { fill: color };
    });
    return custom;
  };

  const handleStateClick = (e: React.MouseEvent<SVGPathElement>) => {
    const target = e.target as SVGPathElement;
    const stateAbbr = target.className.baseVal.split(" ")[0];
    if (stateAbbr && stateTimeZones[stateAbbr]) {
      setSelectedState(stateAbbr);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as SVGPathElement;
    if (target && target.tagName === "path") {
      const stateAbbr = target.className.baseVal.split(" ")[0];
      if (stateAbbr && stateTimeZones[stateAbbr]) {
        setHoveredState(stateAbbr);
      }
    }
  };

  const handleMouseLeave = () => {
    setHoveredState(null);
  };

  const isStateAlreadyAdded = activeLocation
    ? displayStates.some((s) => s.state === activeLocation.state)
    : false;

  const handleAddClick = () => {
    if (activeLocation && !isStateAlreadyAdded) {
      onAddState(activeLocation);
    }
  };

  return (
    <section className="w-full bg-black text-white py-[2vw] relative z-40 overflow-hidden">
      {/* <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] border  h-[60vw] bg-[#2EAFFF]/5 rounded-full blur-[120px] pointer-events-none" /> */}

      <div className=" mx-[5vw]   flex gap-12 items-center justify-between relative z-10">
        
        {/* Left Column: Information & Controls */}
        <div className="w-[30vw] flex flex-col gap-8">
          <div>
            
            <h2 className="text-3xl font-bold font-comfortaa mt-1 leading-tight">
              USA Time Map
            </h2>
            <p className="text-gray-400 mt-2 font-poppins text-sm leading-relaxed">
              is the easiest way to tell what time it is across the US.
            </p>
          </div>

          {/* Quick Info Links */}
          {/* <div className="flex flex-col gap-3 font-poppins text-xs text-gray-300">
            <a href="#" className="flex items-center gap-2 hover:text-[#2EAFFF] transition-colors group">
              <span className="text-[#2EAFFF] group-hover:translate-x-0.5 transition-transform">↳</span>
              <span>Printables maps</span>
            </a>
            <a href="#" className="flex items-center gap-2 hover:text-[#2EAFFF] transition-colors group">
              <span className="text-[#2EAFFF] group-hover:translate-x-0.5 transition-transform">↳</span>
              <span>What time is it in...</span>
            </a>
            <a href="#" className="flex items-center gap-2 hover:text-[#2EAFFF] transition-colors group">
              <span className="text-[#2EAFFF] group-hover:translate-x-0.5 transition-transform">↳</span>
              <span>Convert time zones</span>
            </a>
            <a href="#" className="flex items-center gap-2 hover:text-[#2EAFFF] transition-colors group">
              <span className="text-[#2EAFFF] group-hover:translate-x-0.5 transition-transform">↳</span>
              <span>Custom US Map</span>
            </a>
            <div className="flex items-center gap-2 text-white font-semibold mt-1">
              <span className="text-[#2EAFFF] text-sm">✓✓</span>
              <span>Times at a glance</span>
            </div>
          </div> */}

          {/* Dynamic Interactive State Display Panel */}
          {activeLocation && (
            <div className=" rounded-2xl  border border-white/10 relative overflow-hidden transition-all duration-300 shadow-2xl">
              {/* Background gradient hint */}
              <div 
                className="absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] pointer-events-none"
                style={{ backgroundColor: `${timeZoneColors[stateTimeZones[activeState]]}20` }}
              />

              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold font-comfortaa text-white flex items-center gap-1.5">
                    <MapPin className="size-[1vw] text-primary " />
                    {activeLocation.state}
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mt-1 block">
                    {zoneNames[stateTimeZones[activeState]]}
                  </span>
                </div>

                <span 
                  className="px-2.5 py-1 rounded-md text-[10px] font-bold text-black"
                  style={{ backgroundColor: timeZoneColors[stateTimeZones[activeState]] }}
                >
                  {stateTimeZones[activeState]}
                </span>
              </div>

              {/* Time display */}
              <div className="mt-6 border-t border-b border-white/5 py-4 flex flex-col justify-center items-center">
                <div className="text-3xl font-orbitron font-medium tracking-wide text-white">
                  {localTime || "--:--:--"}
                </div>
                <div className="text-[10px] text-gray-400 font-medium uppercase tracking-wider mt-1.5">
                  {localDate || "Loading local date..."}
                </div>
              </div>

              {/* Weather Display */}
              <div className="mt-4 flex justify-between items-center text-sm">
                <div className="flex items-center gap-2 text-gray-300">
                  <CloudSun className="size-4 text-gray-400" />
                  <span>Current Weather</span>
                </div>

                {weatherLoading ? (
                  <div className="w-4 h-4 rounded-full border border-white/20 border-t-white animate-spin" />
                ) : weather ? (
                  <div className="font-semibold text-white">
                    {weather.temperature}°F — <span className="capitalize text-gray-300 text-xs font-normal">{weather.description}</span>
                  </div>
                ) : (
                  <span className="text-gray-500 text-xs">Offline</span>
                )}
              </div>

              {/* Action Button: Add state to columns dashboard */}
              <button
                onClick={handleAddClick}
                disabled={isStateAlreadyAdded}
                className={`w-full mt-6 py-[1vw] rounded-xl font-poppins text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isStateAlreadyAdded
                    ? "bg-white/10 text-white/50 border border-white/5 cursor-not-allowed"
                    : "bg-[#2EAFFF] hover:bg-[#2EAFFF]/90 text-black shadow-lg shadow-[#2EAFFF]/10"
                }`}
              >
                {isStateAlreadyAdded ? (
                  <>
                    <Check className="size-3.5" />
                    Added to Dashboard
                  </>
                ) : (
                  <>
                    <Plus className="size-[1vw]" />
                    Add to Dashboard
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Interactive Map */}
        <div className="lg:col-span-8 w-full    relative flex flex-col justify-center items-center ">
          <div className="w-full flex justify-end items-center mb-6 text-xs text-gray-400 font-poppins border-b border-white/5 pb-4">
           

            {/* Legend */}
            <div className="flex flex-wrap gap-3 items-center">
              {Object.entries(timeZoneColors).map(([zone, color]) => (
                <div key={zone} className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: color }} />
                  <span className="text-[10px] text-gray-300">{zone}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SVG Map Container */}
          <div 
            className="w-full relative overflow-x-auto select-none"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {mounted ? (
              <div className="w-[90vw] lg:w-full cursor-pointer flex justify-center [&_path]:transition-colors [&_path]:duration-200 [&_path]:stroke-[#111625] [&_path]:stroke-[1px]">
                <USAMapWithLabels 
                  onClick={handleStateClick}
                  customize={mapCustomizer()} 
                />
              </div>
            ) : (
              <div className="w-full h-[350px] flex items-center justify-center text-gray-400 font-poppins text-xs">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  <span>Loading Map...</span>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
