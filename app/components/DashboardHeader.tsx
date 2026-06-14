"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { RefreshCw } from "lucide-react";
import { WeatherCategory } from "@/app/utils/images";

interface DashboardHeaderProps {
  tempUnit: "C" | "F";
  setTempUnit: (unit: "C" | "F") => void;
  timeFormat: "12" | "24";
  setTimeFormat: (format: "12" | "24") => void;
  imageMode: "curated" | "dynamic";
  setImageMode: (mode: "curated" | "dynamic") => void;
  simulatedWeather: WeatherCategory | null;
  setSimulatedWeather: (weather: WeatherCategory | null) => void;
  onRefreshAll: () => void;
  /** When true, header groups slide down from above with a stagger. */
  animateIn?: boolean;
}

export default function DashboardHeader({
  tempUnit,
  setTempUnit,
  timeFormat,
  setTimeFormat,
  imageMode,
  setImageMode,
  simulatedWeather,
  setSimulatedWeather,
  onRefreshAll,
  animateIn = false,
}: DashboardHeaderProps) {
  const logoGroupRef = useRef<HTMLDivElement>(null);
  const controlsGroupRef = useRef<HTMLDivElement>(null);

  // The header has two groups (logo on the left, control capsules on the
  // right). They slide down from above in the same beat as the columns
  // pulling up from below. We use the same `animateIn` trigger and the
  // same per-index `0.08s` stagger step so the two motions read as a
  // single coordinated reveal.
  useEffect(() => {
    const groups = [logoGroupRef.current, controlsGroupRef.current].filter(
      (el): el is HTMLDivElement => !!el,
    );
    if (groups.length === 0) return;

    if (!animateIn) {
      groups.forEach((el) => gsap.set(el, { y: "-100%", opacity: 0 }));
      return;
    }

    groups.forEach((el, i) => {
      gsap.to(el, {
        y: "0%",
        opacity: 1,
        duration: 0.9,
        ease: "power3.out",
        delay: i * 0.08,
      });
    });
  }, [animateIn]);

  return (
    <header className=" w-full relative px-[1.2vw] py-[0.8vw] flex flex-col md:flex-row items-center justify-between gap-4  ">
      <div ref={logoGroupRef} className="flex items-center ">
        {/* Sleek Logo / Indicator */}
        <div className="text-left">
          <h1 className="text-3xl uppercase font-orbitron font- text-white ">
            <span>U.S.A. </span>
            TI
            <span className="text-transparent  bg-gradient-to-tr from-[#00aaff] to-[#ec00fd] bg-clip-text">
              M
            </span>
            E
          </h1>
          {/* <p className="text-sm text-gray-300 italic  uppercase font-poppins font-semibold">
            is the interective way to tell what's the time
          </p> */}
        </div>
      </div>

      {/* Control Capsules */}
      <div
        ref={controlsGroupRef}
        className="flex flex-wrap items-center justify-center gap-4"
      >
        {/* Image Mode Select */}
        {/* <div className="glass-card flex items-center p-1 rounded-full text-xs font-semibold">
          <button
            onClick={() => setImageMode("curated")}
            className={`px-3 py-1.5 rounded-full transition-all duration-300 ${
              imageMode === "curated"
                ? "bg-white text-black shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Curated
          </button>
          <button
            onClick={() => setImageMode("dynamic")}
            className={`px-3 py-1.5 rounded-full transition-all duration-300 ${
              imageMode === "dynamic"
                ? "bg-white text-black shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Dynamic
          </button>
        </div> */}

        {/* Time Format */}
        <div className="glass-card flex items-center rounded-full text-sm font-poppins ">
          <button
            onClick={() => setTimeFormat("12")}
            className={`py-[0.5vw] px-[1vw] rounded-full cursor-pointer transition-all duration-300 ${
              timeFormat === "12"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            12H
          </button>
          <button
            onClick={() => setTimeFormat("24")}
            className={`py-[0.5vw] px-[1vw] rounded-full cursor-pointer transition-all duration-300 ${
              timeFormat === "24"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            24H
          </button>
        </div>

        {/* Temp Unit */}
        <div className="glass-card flex items-center p-[1vw]  font-poppins transition-all duration-300 ease-in-out rounded-full text-sm ">
          <button
            onClick={() => setTempUnit("C")}
            className={`py-[0.5vw] px-[1vw] rounded-full cursor-pointer transition-all duration-300 ${
              tempUnit === "C"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            °C
          </button>
          <button
            onClick={() => setTempUnit("F")}
            className={`py-[0.5vw] px-[1vw] rounded-full cursor-pointer transition-all duration-300 ${
              tempUnit === "F"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            °F
          </button>
        </div>

        {/* Weather simulation dropdown */}
        {/* <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider hidden sm:inline">
            Simulation:
          </span>
          <select
            value={simulatedWeather || ""}
            onChange={(e) => {
              const val = e.target.value;
              setSimulatedWeather(val ? (val as WeatherCategory) : null);
            }}
            className="glass-card px-3 py-1.5 text-xs text-white border border-white/5 rounded-full outline-none focus:ring-2 focus:ring-[#2EAFFF] cursor-pointer"
          >
            <option value="" className="bg-[#111] text-white">
              Live Weather
            </option>
            <option value="clear" className="bg-[#111] text-white">
              ☀️ Sunny / Clear
            </option>
            <option value="clouds" className="bg-[#111] text-white">
              ☁️ Cloudy
            </option>
            <option value="rain" className="bg-[#111] text-white">
              🌧️ Rainy / Storm
            </option>
            <option value="snow" className="bg-[#111] text-white">
              ❄️ Snowy
            </option>
            <option value="fog" className="bg-[#111] text-white">
              🌫️ Foggy
            </option>
          </select>
        </div> */}
      </div>
      <div className=" w-full absolute z-50 bottom-[-20%] blur-xm   h-[1.2vw] left-0 bg-linear-to-b from-black via-black/30 to-black/1"></div>
    </header>
  );
}
