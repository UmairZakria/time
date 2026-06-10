'use client';

import { useEffect, useState } from 'react';
import { Location } from '@/app/utils/locations';
import { fetchExtendedWeatherStats } from '@/app/utils/weatherApi';
import { X, Wind, Droplets, Gauge, Sun, Sunrise, Sunset } from 'lucide-react';
import OpenWeatherIcon from './OpenWeatherIcon';

interface StateDetailsModalProps {
  location: Location;
  tempUnit: 'C' | 'F';
  onClose: () => void;
}

interface DetailStats {
  humidity: number;
  windSpeed: number;
  pressure: number;
  uvIndex: number; // 0 = unavailable on the free endpoint
  sunrise: string;
  sunset: string;
  forecast: Array<{
    date: string;
    maxTemp: number;
    minTemp: number;
    weatherId: number;
    description: string;
    iconSlug: string;
  }>;
  loading: boolean;
  units: 'metric' | 'imperial';
}

export default function StateDetailsModal({ location, tempUnit, onClose }: StateDetailsModalProps) {
  const [stats, setStats] = useState<DetailStats>({
    humidity: 62,
    windSpeed: 12,
    pressure: 1013,
    uvIndex: 0,
    sunrise: '06:12 AM',
    sunset: '08:24 PM',
    forecast: [],
    loading: true,
    units: 'metric',
  });

  useEffect(() => {
    let active = true;
    const fetchForecast = async () => {
      try {
        const units: 'metric' | 'imperial' = tempUnit === 'F' ? 'imperial' : 'metric';
        const extendedStats = await fetchExtendedWeatherStats(
          location.latitude,
          location.longitude,
          location.timezone,
          units,
        );

        if (active) {
          const formatTime = (timestamp: number) => {
            return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
              timeZone: location.timezone,
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            });
          };

          setStats({
            humidity: extendedStats.humidity,
            windSpeed: extendedStats.windSpeed,
            pressure: extendedStats.pressure,
            uvIndex: extendedStats.uvIndex,
            sunrise: formatTime(extendedStats.sunrise),
            sunset: formatTime(extendedStats.sunset),
            forecast: extendedStats.forecast.map((d) => ({
              date: d.date,
              maxTemp: d.maxTemp,
              minTemp: d.minTemp,
              weatherId: d.weatherId,
              description: d.description,
              iconSlug: d.iconSlug,
            })),
            loading: false,
            units: extendedStats.units,
          });
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setStats((prev) => ({ ...prev, loading: false }));
        }
      }
    };

    fetchForecast();
    return () => {
      active = false;
    };
  }, [location, tempUnit]);

  // Unit helpers: the API is already returning the unit we asked for, so
  // these are now no-ops (kept for backwards compatibility).
  const toDisplayTemp = (temp: number) => temp;

  const windUnit = stats.units === 'imperial' ? 'mph' : 'km/h';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in select-none">
      <div
        className="w-full max-w-4xl rounded-3xl glass-panel text-white overflow-hidden shadow-2xl relative border border-white/10 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Glowing Orbs */}
        <div className="absolute -top-20 -left-20 w-60 h-60 bg-[#2EAFFF]/20 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-red-500/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Modal Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between z-10 relative">
          <div className="text-left">
            <span className="text-[10px] text-[#2EAFFF] font-black uppercase tracking-widest">
              Detailed Meteorological Analysis
            </span>
            <h2 className="text-3xl font-black tracking-widest uppercase mt-1">
              {location.state} <span className="font-light text-gray-400">DATA</span>
            </h2>
            <p className="text-xs text-gray-400 mt-1">
              Coordinates: {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°W • Timezone: {location.timezone}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full glass-card hover:bg-white hover:text-black flex items-center justify-center border border-white/10 transition-all duration-300 outline-none cursor-pointer"
            aria-label="Close modal"
          >
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-8 overflow-y-auto flex-1 space-y-8 z-10 relative">
          {stats.loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-12 h-12 rounded-full border-4 border-white/10 border-t-[#2EAFFF] animate-spin" />
              <p className="text-sm text-gray-400 font-semibold tracking-wider uppercase">
                Loading meteorological charts...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column: Stats Cards */}
              <div className="md:col-span-2 space-y-6">
                {/* 2x2 Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Humidity Card */}
                  <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border border-white/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">
                          Humidity
                        </span>
                        <h4 className="text-4xl font-extrabold text-white mt-2">
                          {stats.humidity}%
                        </h4>
                      </div>
                      <Droplets className="w-5 h-5 text-sky-400" />
                    </div>
                    <div className="w-full bg-white/10 h-1.5 rounded-full mt-4 overflow-hidden">
                      <div
                        className="bg-sky-400 h-full rounded-full transition-all duration-500"
                        style={{ width: `${stats.humidity}%` }}
                      />
                    </div>
                  </div>

                  {/* Wind Card */}
                  <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border border-white/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">
                          Wind Speed
                        </span>
                        <h4 className="text-4xl font-extrabold text-white mt-2">
                          {stats.windSpeed} <span className="text-lg font-medium">{windUnit}</span>
                        </h4>
                      </div>
                      <Wind className="w-5 h-5 text-gray-400 animate-pulse" />
                    </div>
                    <div className="text-xs text-gray-400 mt-4 flex items-center gap-1.5">
                      <Wind className="w-3.5 h-3.5 text-gray-400" />
                      {stats.windSpeed < 12
                        ? 'Light breeze'
                        : stats.windSpeed < 30
                          ? 'Moderate breeze'
                          : 'Strong breeze'}
                    </div>
                  </div>

                  {/* Pressure Card */}
                  <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border border-white/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">
                          Barometric
                        </span>
                        <h4 className="text-4xl font-extrabold text-white mt-2 font-mono">
                          {stats.pressure} <span className="text-lg font-medium">hPa</span>
                        </h4>
                      </div>
                      <Gauge className="w-5 h-5 text-emerald-400" />
                    </div>
                    <span className="text-xs text-gray-400 mt-4 block">Standard atmospheric range</span>
                  </div>

                  {/* UV Index Card */}
                  <div className="glass-card p-5 rounded-2xl flex flex-col justify-between border border-white/5">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest">
                          UV Radiation
                        </span>
                        <h4 className="text-4xl font-extrabold text-white mt-2">
                          {stats.uvIndex > 0 ? stats.uvIndex : 'N/A'}
                          {stats.uvIndex > 0 && (
                            <span className="text-lg font-medium"> / 10</span>
                          )}
                        </h4>
                      </div>
                      <Sun className="w-5 h-5 text-amber-400 animate-pulse" />
                    </div>
                    <div className="text-xs mt-4 font-bold uppercase tracking-wider text-amber-400">
                      {stats.uvIndex === 0
                        ? 'Requires paid tier'
                        : stats.uvIndex <= 2
                          ? 'Low Risk'
                          : stats.uvIndex <= 5
                            ? 'Moderate'
                            : stats.uvIndex <= 7
                              ? 'High Risk'
                              : 'Extreme'}
                    </div>
                  </div>
                </div>

                {/* Sunrise / Sunset Solar Card */}
                <div className="glass-card p-6 rounded-2xl border border-white/5 grid grid-cols-2 gap-6 relative overflow-hidden">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <Sunrise className="w-6 h-6 animate-bounce-slow" />
                    </div>
                    <div className="text-left">
                      <span className="text-[9px] text-gray-400 uppercase font-black tracking-widest">
                        Sunrise
                      </span>
                      <p className="text-xl font-bold text-white mt-0.5">{stats.sunrise}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 border-l border-white/10 pl-6">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Sunset className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="text-left">
                      <span className="text-[9px] text-gray-400 uppercase font-black tracking-widest">
                        Sunset
                      </span>
                      <p className="text-xl font-bold text-white mt-0.5">{stats.sunset}</p>
                    </div>
                  </div>
                </div>

                {/* 3-Day Forecast Section */}
                <div className="glass-card p-6 rounded-2xl border border-white/5">
                  <h3 className="text-sm font-black uppercase tracking-widest text-gray-300 mb-4 text-left">
                    Meteorological 3-Day Forecast
                  </h3>
                  <div className="divide-y divide-white/5">
                    {stats.forecast.map((day) => (
                      <div key={day.date} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                        <span className="text-sm font-bold text-gray-200 w-28 text-left">{day.date}</span>
                        <div className="flex items-center gap-3">
                          <OpenWeatherIcon slug={day.iconSlug} className="w-7 h-7" />
                          <span className="text-xs text-gray-400 w-32 text-left capitalize">
                            {day.description}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 font-mono text-sm">
                          <span className="text-white font-extrabold">
                            {toDisplayTemp(day.maxTemp)}°
                          </span>
                          <span className="text-gray-500">/</span>
                          <span className="text-gray-400">
                            {toDisplayTemp(day.minTemp)}°
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Simulated Circular Radar scan widget */}
              <div className="md:col-span-1 glass-card p-6 rounded-2xl border border-white/5 flex flex-col items-center justify-between min-h-[350px]">
                <div className="w-full text-left">
                  <span className="text-[10px] text-red-400 uppercase font-black tracking-widest">
                    Telemetry Active
                  </span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mt-0.5">
                    Doppler Weather Radar
                  </h3>
                </div>

                {/* Circular Radar Scan Area */}
                <div className="w-48 h-48 rounded-full border border-green-500/20 relative my-6 flex items-center justify-center overflow-hidden bg-black/40">
                  <div className="absolute w-36 h-36 rounded-full border border-green-500/10" />
                  <div className="absolute w-24 h-24 rounded-full border border-green-500/10" />
                  <div className="absolute w-12 h-12 rounded-full border border-green-500/10" />

                  <div className="absolute w-full h-[1px] bg-green-500/10" />
                  <div className="absolute h-full w-[1px] bg-green-500/10" />

                  <div
                    className="absolute inset-0 origin-center bg-gradient-to-tr from-green-500/0 via-green-500/0 to-green-500/20"
                    style={{
                      borderRadius: '50%',
                      animation: 'spin 4s linear infinite',
                    }}
                  />

                  <div className="absolute top-[25%] left-[30%] w-2 h-2 bg-green-400 rounded-full animate-ping" />
                  <div className="absolute top-[27%] left-[32%] w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]" />

                  <div className="absolute top-[60%] right-[35%] w-2.5 h-2.5 bg-green-400 rounded-full animate-ping [animation-delay:1.5s]" />
                  <div className="absolute top-[62%] right-[37%] w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]" />

                  <div className="absolute bottom-[20%] left-[25%] w-1.5 h-1.5 bg-green-500/50 rounded-full" />
                </div>

                <div className="w-full text-center space-y-1">
                  <div className="inline-flex items-center gap-1.5 bg-green-500/10 border border-green-500/25 px-2.5 py-1 rounded-full text-[9px] text-green-400 font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    Scanning Sweep 4.2 GHz
                  </div>
                  <p className="text-[10px] text-gray-500 mt-2">
                    Simulating local signal echo return. Target markers represent moisture cluster density.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-bounce-slow {
          animation: bounce 3s infinite;
        }
        @keyframes bounce {
          0%, 100% {
            transform: translateY(-5%);
            animation-timing-function: cubic-bezier(0.8,0,1,1);
          }
          50% {
            transform: none;
            animation-timing-function: cubic-bezier(0,0,0.2,1);
          }
        }
      `}</style>
    </div>
  );
}
