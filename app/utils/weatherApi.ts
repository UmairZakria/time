/**
 * OpenWeather API utility functions.
 *
 * Uses the free endpoints:
 *   - /data/2.5/weather   (current conditions)
 *   - /data/2.5/forecast  (5-day / 3-hour forecast)
 *
 * The /data/2.5/onecall and /data/3.0/onecall endpoints are either
 * deprecated (2.5) or require a paid "One Call by Call" subscription
 * (3.0), so they are intentionally NOT used here.
 */

import type { WeatherCategory } from './images';

export type Units = 'metric' | 'imperial';

interface OWWeatherEntry {
  id: number;
  main: string;
  description: string;
  icon: string; // e.g. "01d"
}

interface OWCurrentResponse {
  coord: { lon: number; lat: number };
  weather: OWWeatherEntry[];
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  clouds: { all: number };
  dt: number;
  sys: { country: string; sunrise: number; sunset: number };
  timezone: number; // offset in seconds from UTC
  id: number;
  name: string;
  cod: number;
}

interface OWForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: OWWeatherEntry[];
    clouds: { all: number };
    wind: { speed: number; deg: number; gust?: number };
    visibility: number;
    pop: number;
    dt_txt: string; // "2026-06-09 12:00:00"
  }>;
  city: {
    id: number;
    name: string;
    coord: { lat: number; lon: number };
    country: string;
    population: number;
    timezone: number; // offset seconds
    sunrise: number;
    sunset: number;
  };
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  weatherId: number; // OpenWeather condition code, e.g. 800
  main: string; // e.g. "Clear", "Clouds", "Rain"
  description: string; // e.g. "clear sky"
  iconSlug: string; // e.g. "01d"
  iconUrl: string; // https://openweathermap.org/img/wn/01d@2x.png
  isDay: boolean; // true if slug ends with "d"
  dt: number; // epoch seconds (UTC)
  sunrise: number;
  sunset: number;
  timezoneOffset: number; // seconds
  units: Units;
}

export interface ForecastDay {
  date: string; // formatted "Mon, Jun 10"
  dateKey: string; // YYYY-MM-DD in the location's local timezone
  minTemp: number;
  maxTemp: number;
  weatherId: number;
  main: string;
  description: string;
  iconSlug: string;
  iconUrl: string;
  isDay: boolean;
}

export interface ExtendedStats {
  humidity: number;
  windSpeed: number;
  pressure: number;
  uvIndex: number; // 0 - not available on the free /weather endpoint
  sunrise: number;
  sunset: number;
  forecast: ForecastDay[];
  units: Units;
}

const ICON_BASE = 'https://openweathermap.org/img/wn/';
export const buildIconUrl = (slug: string) => `${ICON_BASE}${slug}@2x.png`;

const slugIsDay = (slug: string) => slug.endsWith('d');

function requireApiKey(): string {
  const apiKey = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;
  if (!apiKey) {
    throw new Error('OpenWeather API key not configured. Set NEXT_PUBLIC_OPENWEATHER_API_KEY in .env.local');
  }
  return apiKey;
}

function tzOffsetFromLocation(timezone: string, date: Date = new Date()): number {
  // Returns the offset in seconds for a given IANA timezone at the given instant.
  // Falls back to 0 if the timezone is unknown to the runtime.
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      timeZoneName: 'shortOffset',
    });
    const parts = dtf.formatToParts(date);
    const tz = parts.find((p) => p.type === 'timeZoneName')?.value || 'GMT+0';
    // Examples: "GMT-7", "GMT+5:30", "UTC"
    const match = tz.match(/([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!match) return 0;
    const sign = match[1] === '-' ? -1 : 1;
    const hours = parseInt(match[2], 10);
    const minutes = parseInt(match[3] || '0', 10);
    return sign * (hours * 3600 + minutes * 60);
  } catch {
    return 0;
  }
}

function localDateKey(dt: number, timezoneOffset: number): string {
  // Build YYYY-MM-DD in the location's local timezone.
  const local = new Date((dt + timezoneOffset) * 1000);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatLocalDate(dt: number, timezoneOffset: number): string {
  return new Date((dt + timezoneOffset) * 1000).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function pickNoonEntry<T extends { dt: number; weather: OWWeatherEntry[] }>(
  entries: T[],
): T {
  // Pick the entry whose local hour is closest to 12:00. Falls back to the
  // first available entry if the noon slot is missing.
  if (entries.length === 0) {
    throw new Error('Forecast list is empty');
  }
  let best = entries[0];
  let bestDelta = Infinity;
  for (const entry of entries) {
    const hour = new Date(entry.dt * 1000).getUTCHours();
    const delta = Math.abs(hour - 12);
    if (delta < bestDelta) {
      best = entry;
      bestDelta = delta;
    }
  }
  return best;
}

/**
 * Fetch current weather conditions from OpenWeather.
 */
export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  timezone: string,
  units: Units = 'metric',
): Promise<CurrentWeather> {
  const apiKey = requireApiKey();
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=${units}&appid=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch current weather (${response.status} ${response.statusText})`,
    );
  }
  const data: OWCurrentResponse = await response.json();

  const entry = data.weather?.[0];
  if (!entry) {
    throw new Error('OpenWeather response missing weather entries');
  }

  const tzOffset =
    typeof data.timezone === 'number' && data.timezone !== 0
      ? data.timezone
      : tzOffsetFromLocation(timezone);

  return {
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    tempMin: Math.round(data.main.temp_min),
    tempMax: Math.round(data.main.temp_max),
    humidity: data.main.humidity,
    pressure: data.main.pressure,
    windSpeed: data.wind?.speed ?? 0,
    windDeg: data.wind?.deg ?? 0,
    weatherId: entry.id,
    main: entry.main,
    description: entry.description,
    iconSlug: entry.icon,
    iconUrl: buildIconUrl(entry.icon),
    isDay: slugIsDay(entry.icon),
    dt: data.dt,
    sunrise: data.sys?.sunrise ?? 0,
    sunset: data.sys?.sunset ?? 0,
    timezoneOffset: tzOffset,
    units,
  };
}

/**
 * Build a 3-day forecast from the 5-day / 3-hour forecast endpoint.
 * Days start from "tomorrow" in the location's local timezone so the
 * dashboard never shows stale data for "today".
 */
export async function fetchForecast(
  latitude: number,
  longitude: number,
  timezone: string,
  units: Units = 'metric',
  days: number = 3,
): Promise<ForecastDay[]> {
  const apiKey = requireApiKey();
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=${units}&appid=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch forecast (${response.status} ${response.statusText})`,
    );
  }
  const data: OWForecastResponse = await response.json();

  const tzOffset =
    data.city?.timezone && data.city.timezone !== 0
      ? data.city.timezone
      : tzOffsetFromLocation(timezone);

  // Group 3-hour entries by local date
  const groups = new Map<string, typeof data.list>();
  for (const entry of data.list) {
    const key = localDateKey(entry.dt, tzOffset);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }

  // Sort the dates chronologically and skip "today" (we want upcoming days)
  const sortedKeys = Array.from(groups.keys()).sort();
  const todayKey = localDateKey(Math.floor(Date.now() / 1000), tzOffset);
  const upcomingKeys = sortedKeys.filter((k) => k > todayKey).slice(0, days);

  // If there are not enough upcoming days (e.g. late evening local time),
  // fall back to the most recent days we do have.
  const keysToUse =
    upcomingKeys.length === days
      ? upcomingKeys
      : sortedKeys.slice(-days);

  return keysToUse.map((key) => {
    const entries = groups.get(key) || [];
    const minTemp = Math.round(
      Math.min(...entries.map((e) => e.main.temp_min)),
    );
    const maxTemp = Math.round(
      Math.max(...entries.map((e) => e.main.temp_max)),
    );
    const representative = pickNoonEntry(entries);
    const w = representative.weather[0];

    return {
      date: formatLocalDate(representative.dt, tzOffset),
      dateKey: key,
      minTemp,
      maxTemp,
      weatherId: w.id,
      main: w.main,
      description: w.description,
      iconSlug: w.icon,
      iconUrl: buildIconUrl(w.icon),
      isDay: slugIsDay(w.icon),
    };
  });
}

/**
 * Backwards-compatible combined call used by the details modal.
 * Returns the same fields the modal expects plus the forecast list.
 */
export async function fetchExtendedWeatherStats(
  latitude: number,
  longitude: number,
  timezone: string,
  units: Units = 'metric',
): Promise<ExtendedStats> {
  const [current, forecast] = await Promise.all([
    fetchCurrentWeather(latitude, longitude, timezone, units),
    fetchForecast(latitude, longitude, timezone, units, 3),
  ]);

  return {
    humidity: current.humidity,
    windSpeed: Math.round(current.windSpeed),
    pressure: current.pressure,
    // /data/2.5/weather does not include UV. Render the modal's UV card as
    // "N/A" when this value is 0 so we never display a misleading 0.
    uvIndex: 0,
    sunrise: current.sunrise,
    sunset: current.sunset,
    forecast,
    units,
  };
}

/**
 * Map an OpenWeather condition id to one of the 5 visual categories
 * consumed by the particle system and Pixabay query builder.
 */
export function owIdToCategory(id: number): WeatherCategory {
  if (id >= 200 && id < 300) return 'rain'; // Thunderstorm
  if (id >= 300 && id < 400) return 'rain'; // Drizzle
  if (id >= 500 && id < 600) return 'rain'; // Rain
  if (id >= 600 && id < 700) return 'snow'; // Snow
  if (id >= 700 && id < 800) {
    if (id === 781) return 'rain'; // Tornado -> treat as rain/storm
    return 'fog';
  }
  if (id === 800) return 'clear';
  if (id === 801 || id === 802) return 'clouds';
  if (id === 803 || id === 804) return 'clouds';
  return 'clear';
}
