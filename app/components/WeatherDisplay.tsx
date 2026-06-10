'use client';

import { useState, useEffect } from 'react';
import { Location } from '@/app/utils/locations';
import { fetchCurrentWeather } from '@/app/utils/weatherApi';
import { Wind, Droplets } from 'lucide-react';
import OpenWeatherIcon from './OpenWeatherIcon';

interface WeatherData {
  temperature: number;
  weatherId: number;
  iconSlug: string;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
  description: string;
  units: 'metric' | 'imperial';
}

interface WeatherDisplayProps {
  location: Location;
  tempUnit?: 'C' | 'F';
}

export default function WeatherDisplay({ location, tempUnit = 'C' }: WeatherDisplayProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      try {
        setLoading(true);
        const units: 'metric' | 'imperial' = tempUnit === 'F' ? 'imperial' : 'metric';
        const weatherData = await fetchCurrentWeather(
          location.latitude,
          location.longitude,
          location.timezone,
          units,
        );

        if (!active) return;

        setWeather({
          temperature: weatherData.temperature,
          weatherId: weatherData.weatherId,
          windSpeed: weatherData.windSpeed,
          humidity: weatherData.humidity,
          isDay: weatherData.isDay,
          description: weatherData.description,
          iconSlug: weatherData.iconSlug,
          units: weatherData.units,
        });
        setError(null);
      } catch (err) {
        if (!active) return;
        console.error(`Error fetching weather for ${location.state}:`, err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 600000); // 10 minutes

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [location.latitude, location.longitude, location.timezone, tempUnit]);

  if (loading) {
    return (
      <div className="bg-zinc-800 rounded-lg p-6 text-center">
        <p className="text-gray-300">Loading weather data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900 rounded-lg p-6 text-center">
        <p className="text-red-200">Unable to load weather data</p>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  const windUnit = weather.units === 'imperial' ? 'mph' : 'km/h';

  return (
    <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <OpenWeatherIcon slug={weather.iconSlug} className="w-12 h-12" />
        <div>
          <p className="text-sm text-gray-400 mb-1 capitalize">{weather.description}</p>
          <p className="text-4xl font-bold text-[#2EAFFF]">{weather.temperature}°{tempUnit}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-zinc-700 rounded p-3 flex items-center gap-3">
          <Wind className="w-5 h-5 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Wind Speed</p>
            <p className="text-lg font-semibold text-white">{weather.windSpeed} {windUnit}</p>
          </div>
        </div>
        <div className="bg-zinc-700 rounded p-3 flex items-center gap-3">
          <Droplets className="w-5 h-5 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Humidity</p>
            <p className="text-lg font-semibold text-white">{weather.humidity}%</p>
          </div>
        </div>
      </div>
    </div>
  );
}
