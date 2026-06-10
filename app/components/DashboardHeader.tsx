"use client";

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
}: DashboardHeaderProps) {
  return (
    <header className=" w-full px-[1.2vw] py-[1.2vw] flex flex-col md:flex-row items-center justify-between gap-4  ">
      <div className="flex items-center ">
        {/* Sleek Logo / Indicator */}
        <div className="text-left">
          <h1 className="text-3xl  font-comfortaa font-semibold text-white ">
            ti
            <span className=" font-   text-transparent bg-linear-to-tr from-[#00aaff]  to-[#ec00fdb6] bg-clip-text ">
              m
            </span>
            e <span className=" text-transparent font-poppins font-light bg-linear-to-tr from-[#00aaff]  to-[#df00fdb6] bg-clip-text">
              zone
            </span>
          </h1>
          <p className="text-sm text-gray-300 italic  uppercase font-poppins font-semibold">
            is the interective way to tell what's the time
          </p>
        </div>
      </div>

      {/* Control Capsules */}
      <div className="flex flex-wrap items-center justify-center gap-4">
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
        <div className="glass-card flex items-center p-1 rounded-full text-xs font-semibold">
          <button
            onClick={() => setTimeFormat("12")}
            className={`px-3 py-1.5 rounded-full transition-all duration-300 ${
              timeFormat === "12"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            12H
          </button>
          <button
            onClick={() => setTimeFormat("24")}
            className={`px-3 py-1.5 rounded-full transition-all duration-300 ${
              timeFormat === "24"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            24H
          </button>
        </div>

        {/* Temp Unit */}
        <div className="glass-card flex items-center p-1 rounded-full text-xs font-semibold">
          <button
            onClick={() => setTempUnit("C")}
            className={`px-3 py-1.5 rounded-full transition-all duration-300 ${
              tempUnit === "C"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            °C
          </button>
          <button
            onClick={() => setTempUnit("F")}
            className={`px-3 py-1.5 rounded-full transition-all duration-300 ${
              tempUnit === "F"
                ? "bg-[#2EAFFF] text-white shadow-md"
                : "text-gray-400 hover:text-white"
            }`}
          >
            °F
          </button>
        </div>

        {/* Weather simulation dropdown */}
        <div className="flex items-center gap-2">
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
        </div>

        {/* Refresh button */}
        {imageMode === "dynamic" && (
          <button
            onClick={onRefreshAll}
            className="glass-card hover:bg-white hover:text-black p-2 rounded-full transition-all duration-300 text-gray-300 flex items-center justify-center border border-white/10"
            title="Refresh All Images"
          >
            <RefreshCw
              size={16}
              strokeWidth={2.5}
              className="hover:rotate-180 transition-transform duration-500"
            />
          </button>
        )}
      </div>
    </header>
  );
}
