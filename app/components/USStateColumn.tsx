"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import gsap from "gsap";
import { RefreshCw, MapPin } from "lucide-react";
import { Location } from "@/app/utils/locations";
import {
  fetchCurrentWeather,
  owIdToCategory,
  type CurrentWeather,
} from "@/app/utils/weatherApi";
import {
  fetchPixabayImage,
  getWeatherCategory,
  getTimeOfDay,
  WeatherCategory,
} from "@/app/utils/images";
import OpenWeatherIcon from "./OpenWeatherIcon";
import WeatherParticles from "./WeatherParticles";
import StateSelectModal from "./StateSelectModal";
import SmartBackgroundImage from "./SmartBackgroundImage";

interface USStateColumnProps {
  location: Location;
  tempUnit: "C" | "F";
  timeFormat: "12" | "24";
  imageMode: "curated" | "dynamic";
  simulatedWeather: WeatherCategory | null;
  globalSeed: number;
  onSelect: () => void;
  onStateChange?: (newLocation: Location) => void;
  /** Called once the column's background image has finished loading. The
   *  parent uses this to drive the full-page loading screen. */
  onImageLoaded?: () => void;
  /** When true, the column's image is treated as above-the-fold and gets
   *  a high fetch priority. */
  priority?: boolean;
  /** Index of this column in the row — used to stagger the entrance. */
  columnIndex?: number;
  /** When true, runs the staggered pull-up entrance animation. */
  animateIn?: boolean;
}

// Local "view model" stored in component state.
interface WeatherState {
  temperature: number;
  weatherId: number;
  iconSlug: string;
  description: string;
  isDay: boolean;
  humidity: number;
  windSpeed: number;
  loading: boolean;
}

export default function USStateColumn({
  location,
  tempUnit,
  timeFormat,
  imageMode,
  simulatedWeather,
  globalSeed,
  onSelect,
  onStateChange,
  onImageLoaded,
  priority = false,
  columnIndex = 0,
  animateIn = false,
}: USStateColumnProps) {
  const [weather, setWeather] = useState<WeatherState>({
    temperature: tempUnit === "F" ? 72 : 22,
    weatherId: 800,
    iconSlug: "01d",
    description: "Clear Sky",
    isDay: true,
    humidity: 50,
    windSpeed: 10,
    loading: true,
  });

  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [timezoneOffset, setTimezoneOffset] = useState("");
  const [localSeed, setLocalSeed] = useState(0);
  const [bgImage, setBgImage] = useState<string>("");
  const [showStateModal, setShowStateModal] = useState(false);
  // Whether the user has already triggered an "image swap" (state change,
  // refresh, etc.) and we should show the per-column swap skeleton. Reset
  // whenever the bgImage URL changes.
  const [imageSwapping, setImageSwapping] = useState(false);
  const lastReportedImageRef = useRef<string>("");
  const onImageLoadedRef = useRef(onImageLoaded);
  onImageLoadedRef.current = onImageLoaded;

  // Refs for the two layered visual elements: `columnRef` is the full
  // per-state column we animate in from below, `cardRef` is the inner
  // tilt card on top of the background image.
  const cardRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});

  // Memoized image-loaded callback. We dedupe in case the image URL does
  // not change between renders (e.g. the parent re-renders the column).
  // The error variant still counts as "loaded" so a single broken image
  // can't keep the full-page splash up forever.
  const handleImageLoaded = useCallback(() => {
    if (lastReportedImageRef.current !== bgImage) {
      lastReportedImageRef.current = bgImage;
      setImageSwapping(false);
      onImageLoadedRef.current?.();
    }
  }, [bgImage]);
  const handleImageError = useCallback(() => {
    if (lastReportedImageRef.current !== bgImage) {
      lastReportedImageRef.current = bgImage;
      setImageSwapping(false);
      onImageLoadedRef.current?.();
    }
  }, [bgImage]);

  // Staggered pull-up entrance: when the parent flips `animateIn` to true
  // (i.e. the LoadingScreen has finished its reveal animation and is
  // sliding off-screen), each column rises from below with an index-based
  // delay. The animation is one-shot per mount per `animateIn` flip.
  useEffect(() => {
    const el = columnRef.current;
    if (!el) return;

    // Park each column below its final position the first time it mounts,
    // so the LoadingScreen (which is z-9999) can finish its reveal and
    // slide-out without the columns being visible at y=0 first. We only
    // do this until the parent has told us `animateIn` is true.
    if (!animateIn) {
      gsap.set(el, { y: "100%", opacity: 0 });
      return;
    }

    const delay = columnIndex * 0.08;

    gsap.to(el, {
      y: "0%",
      opacity: 1,
      duration: 0.9,
      ease: "power3.out",
      delay,
    });
  }, [animateIn, columnIndex]);

  // it undefined for now. The details modal renders "N/A" in that case.

  // Pick a representative background for the OpenWeather icon (currently
  // unused but kept so the visual layer still has weather context).

  // Fetch weather from OpenWeather
  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      try {
        const units: "metric" | "imperial" = tempUnit === "F" ? "imperial" : "metric";
        const data: CurrentWeather = await fetchCurrentWeather(
          location.latitude,
          location.longitude,
          location.timezone,
          units,
        );

        if (active) {
          setWeather({
            temperature: data.temperature,
            weatherId: data.weatherId,
            iconSlug: data.iconSlug,
            description: data.description,
            isDay: data.isDay,
            humidity: data.humidity,
            windSpeed: data.windSpeed,
            loading: false,
          });
        }
      } catch (err) {
        console.error("OpenWeather fetch failed:", err);
        if (active) {
          setWeather((prev) => ({ ...prev, loading: false }));
        }
      }
    };

    fetchWeather();
    const id = setInterval(fetchWeather, 600000); // 10 mins
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [location.latitude, location.longitude, location.timezone, tempUnit]);

  // Update Local Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();

      const formattedTime = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: timeFormat === "12",
      }).format(now);

      const formattedDate = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(now);

      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        timeZoneName: "shortOffset",
      }).formatToParts(now);
      const offset = parts.find((p) => p.type === "timeZoneName")?.value || "";

      setTime(formattedTime);
      setDate(formattedDate);
      setTimezoneOffset(offset);
    };

    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, [location.timezone, timeFormat]);

  // Determine the active weather id and category.
  // When the user is simulating a weather state, drive the visuals from the
  // simulated category but pick a representative OpenWeather slug for it.
  const activeWeatherId = (() => {
    if (simulatedWeather !== null) {
      switch (simulatedWeather) {
        case "clear":
          return weather.isDay ? 800 : 800; // we'll override slug below
        case "clouds":
          return 803;
        case "rain":
          return 500;
        case "snow":
          return 601;
        case "fog":
          return 741;
        default:
          return weather.weatherId;
      }
    }
    return weather.weatherId;
  })();

  const activeIconSlug = (() => {
    if (simulatedWeather !== null) {
      // Map simulated category to a representative OpenWeather slug.
      const daySuffix = weather.isDay ? "d" : "n";
      switch (simulatedWeather) {
        case "clear":
          return `01${daySuffix}`;
        case "clouds":
          return `04${daySuffix}`;
        case "rain":
          return `10${daySuffix}`;
        case "snow":
          return `13${daySuffix}`;
        case "fog":
          return `50${daySuffix}`;
        default:
          return weather.iconSlug;
      }
    }
    return weather.iconSlug;
  })();

  const activeDescription = (() => {
    if (simulatedWeather !== null) {
      switch (simulatedWeather) {
        case "clear":
          return weather.isDay ? "Sunny" : "Clear Night";
        case "clouds":
          return "Overcast";
        case "rain":
          return "Rain";
        case "snow":
          return "Snow";
        case "fog":
          return "Foggy";
        default:
          return weather.description;
      }
    }
    return weather.description;
  })();

  const weatherCategory = (() => {
    if (simulatedWeather !== null) return simulatedWeather;
    return owIdToCategory(weather.weatherId);
  })();

  // Keep a parallel WMO code path for the particle/image system which
  // expects the WMO-style WeatherCategory. We already have that, so we
  // just pass it through. getWeatherCategory() is no longer used directly
  // here, but is re-exported by images.ts for any other consumers.
  void getWeatherCategory;

  // Compute time of day for the background image
  const currentHour = (() => {
    try {
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: location.timezone,
        hour: "numeric",
        hour12: false,
      }).format(new Date());
      return parseInt(formatted, 10) || 12;
    } catch {
      return 12;
    }
  })();
  const timeOfDay = getTimeOfDay(currentHour);

  // Background image (Pixabay)
  useEffect(() => {
    // If weather is still loading, wait for the actual weather category
    // so we don't start duplicate fetches on mount.
    if (weather.loading && simulatedWeather === null) return;

    let active = true;

    const fetchImage = async () => {
      try {
        // Flip into the "swapping" state the moment we know we're about to
        // fetch a new image, so the per-column skeleton shows up
        // immediately. The SmartBackgroundImage will replace it once the
        // new image has decoded.
        setImageSwapping(true);

        // Static-imported above so the chunk is already in memory — the
        // await below is now only the network round-trip itself.
        const imageUrl = await fetchPixabayImage(
          location.state,
          timeOfDay,
          weatherCategory,
          globalSeed + localSeed,
        );
        if (active) {
          // Hint the browser to start downloading the image as soon as
          // possible. This overlaps DNS/TCP/TLS with the <img> request a
          // few ticks later, shaving noticeable time off the load.
          if (typeof document !== "undefined" && imageUrl) {
            const existing = document.querySelector(
              `link[rel="preload"][href="${CSS.escape(imageUrl)}"]`,
            );
            if (!existing) {
              const link = document.createElement("link");
              link.rel = "preload";
              link.as = "image";
              link.href = imageUrl;
              if (priority) link.setAttribute("fetchpriority", "high");
              document.head.appendChild(link);
            }
          }
          setBgImage(imageUrl);
        }
      } catch (error) {
        console.error("Failed to fetch image:", error);
        if (active) {
          setBgImage(
            "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80",
          );
        }
      }
    };

    fetchImage();
    return () => {
      active = false;
    };
    // priority is intentionally not in the dep array — we only read it to
    // decorate a one-shot <link> tag and we don't want a re-render of the
    // parent (priority changes are visual-hint only) to re-fetch images.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, timeOfDay, weatherCategory, globalSeed, localSeed, weather.loading, simulatedWeather]);

  // No manual °C↔°F conversion anymore: fetchCurrentWeather returns the
  // temperature in the unit we asked for. We just label it correctly.
  const displayTemp = weather.temperature;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const px = (x / rect.width - 0.5) * 2;
    const py = (y / rect.height - 0.5) * 2;

    const maxTilt = 15;
    const rx = -py * maxTilt;
    const ry = px * maxTilt;

    setTiltStyle({
      transform: `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.05)`,
      boxShadow: `${-ry * 1.5}px ${rx * 1.5}px 30px rgba(0, 0, 0, 0.5), 0 10px 20px rgba(0,0,0,0.3)`,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)",
      boxShadow: "none",
      transition: "transform 0.5s ease, box-shadow 0.5s ease",
    });
  };

  const refreshImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLocalSeed((prev) => prev + 1);
  };

  // Card click opens the meteorological details modal. The "Change State"
  // button below opens the state selector instead.
  const handleCardClick = () => {
    onSelect();
  };

  const openStateSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowStateModal(true);
  };

  const handleStateSelect = (newLocation: Location) => {
    setShowStateModal(false);
    // Increment local seed to force image refresh for the new state
    setLocalSeed((prev) => prev + 1);
    if (onStateChange) onStateChange(newLocation);
  };

  const isNight = !weather.isDay;

  return (
    <div
      ref={columnRef}
      onClick={handleCardClick}
      className="group relative flex-[1] hover:flex-[2] md:hover:flex-[1.5] h-[calc(100vh-73px)] border-r border-white/5 last:border-r-0 transition-all duration-700 ease-out overflow-hidden cursor-pointer select-none"
    >
      {/* Background Image Layer — shows skeleton + LQIP, then crossfades
          in the full image once it has decoded. */}
      {bgImage ? (
        <SmartBackgroundImage
          src={bgImage}
          priority={priority}
          alt={`${location.state} background`}
          onLoad={handleImageLoaded}
          onError={handleImageError}
          className="transition-transform duration-[1500ms] ease-in-out"
        />
      ) : (
        // First-render skeleton: shown before we even have a Pixabay URL.
        <div
          className="absolute inset-0 skeleton-shimmer"
          aria-label={`${location.state} loading`}
        />
      )}

      {/* Dark readable gradient overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Dynamic Animated Particles Layer */}
      <WeatherParticles weather={weatherCategory} isNight={false} />

      {/* Image-swap skeleton badge — shown whenever we are mid-load for a
          new image (state change, refresh, refresh-all). Sits above the
          particles but below the static card content, so the time/weather
          remain readable. */}
      {imageSwapping && (
        <div
          className="absolute top-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[9px] uppercase tracking-widest text-white/80 font-semibold"
          role="status"
        >
          <span className="w-2 h-2 rounded-full bg-[#2EAFFF] animate-pulse" />
          Updating view
        </div>
      )}

      {/* Top Left State Header info */}
      <div className="absolute top-8 left-6 right-6 z-20 flex justify-between items-start">
        <div className="text-left">
          <div className="flex items-end gap-2 justify-center">
            <h2 className="text-2xl font-bold  font-comfortaa tracking-wide text-white  uppercase   text-shadow-dark">
              {location.state}
            </h2>
            <span className="text-xs mb-[0.27vw] text-gray-300 font-comfortaa uppercase tracking-widest text-shadow-dark-subtle">
              {location.abbreviation || "US"}
            </span>
          </div>

          <span className="text-[9px] text-gray-400 font-semibold uppercase tracking-widest text-shadow-dark-subtle block mt-1">
            {location.timezone.split("/")[1]?.replace("_", " ") ||
              "United States"}
          </span>
        </div>

        {/* Dynamic Mode: Single Image Refresh */}
        {/* {imageMode === "dynamic" && (
          <button
            onClick={refreshImage}
            className="w-7 h-7 rounded-full bg-black/40 hover:bg-white hover:text-black border border-white/10 flex items-center justify-center transition-all duration-300 backdrop-blur-md opacity-0 group-hover:opacity-100"
            title="Refresh State Image"
          >
            <RefreshCw size={12} strokeWidth={2.5} />
          </button>
        )} */}
      </div>

      {/* Core Time-Weather Tilt Card */}
      <div className="flex flex-col absolute z-10 inset-0 items-center justify-center px-4 pointer-events-none">
        <div
          ref={cardRef}
          style={tiltStyle}
         
          className="w-full max-w-[200px] sm:max-w-[220px] p-6 rounded-2xl flex flex-col items-center text-center transition-all duration-500 select-none pointer-events-auto"
        >
          {/* Clock Display */}
          <div className=" text-center">
            {time ? (
              <>
                <div className="text-4xl  font-poppins tracking-tight text-white leading-none text-shadow-dark">
                  {time.split(" ")[0]}
                </div>
                {time.includes(" ") && (
                  <div className="text-[10px] font-black text-[#2EAFFF] mt-1 tracking-widest text-shadow-dark-subtle">
                    {time.split(" ")[1]}
                  </div>
                )}
              </>
            ) : (
              <div className="w-12 h-6 bg-white/10 rounded animate-pulse" />
            )}
            <div className="text-[0.8vw] text-gray-200 font- uppercase tracking-wider mt-1.5 text-shadow-dark-subtle">
              {date} - {timezoneOffset}
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-[0.08vw] bg-white/70 my-4" />

          {/* Weather Display */}
          <div className=" flex flex-col items-center">
            {weather.loading ? (
              <div className="w-8 h-8 rounded-full border-2 bg-white border-white/20 border-t-white/80 animate-spin" />
            ) : (
              <>
                <OpenWeatherIcon
                  slug={activeIconSlug}
                  className="size-[2.6vw]"
                />
                <div className="text-3xl font-poppins text-white mt-[0.2vw] leading-none text-shadow-dark">
                  {displayTemp}°{tempUnit}
                </div>
                <div className="text-[0.8vw] text-gray-200 font-comfortaa mt-1 uppercase tracking-wider text-shadow-dark-subtle">
                  {activeDescription}
                </div>
                {/* OpenWeather slug badge for verification */}
                {/* <div className="text-[8px] text-gray-100 mt-1 font-mono tracking-wider">
                  slug: {activeIconSlug} • id: {activeWeatherId}
                </div> */}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom controls: Change State button + click hint */}
      <div className="absolute bottom-[5vw] left-0 right-0 z-20 flex flex-col items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <button
          onClick={openStateSelect}
          className="text-sm bg-white/5 hover:bg-[#2EAFFF] hover:text-black border border-white/5 text-white/90 px-3 py-1.5 rounded-full font-poppins backdrop-blur-xs  transition-all flex items-center gap-1.5"
        >
          <MapPin className="size-[0.65vw]" strokeWidth={2.5} />
          Change State
        </button>
        
      </div>

      {/* State Selection Modal */}
      <StateSelectModal
        isOpen={showStateModal}
        currentState={location.state}
        onStateSelect={handleStateSelect}
        onClose={() => setShowStateModal(false)}
      />
    </div>
  );
}
