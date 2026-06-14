'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { getLocationByStateAndCountry, Location, locations } from '@/app/utils/locations';
import { WeatherCategory } from '@/app/utils/images';
import DashboardHeader from '@/app/components/DashboardHeader';
import CitySearchDropdown from '@/app/components/CitySearchDropdown';
import USStateColumn from '@/app/components/USStateColumn';
import StateDetailsModal from '@/app/components/StateDetailsModal';
import LoadingScreen from '@/app/components/LoadingScreen';
import USAMapSection from '@/app/components/USAMapSection';
import Footer from '@/app/components/Footer';

export default function Home() {
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('F');
  const [timeFormat, setTimeFormat] = useState<'12' | '24'>('12');
  const [imageMode, setImageMode] = useState<'curated' | 'dynamic'>('curated');
  const [simulatedWeather, setSimulatedWeather] = useState<WeatherCategory | null>(null);
  const [globalSeed, setGlobalSeed] = useState<number>(0);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  // Default 10 target US states
  const defaultStates = [
    getLocationByStateAndCountry('United States', 'California'),
    getLocationByStateAndCountry('United States', 'Texas'),
    getLocationByStateAndCountry('United States', 'Florida'),
    getLocationByStateAndCountry('United States', 'Georgia'),
    getLocationByStateAndCountry('United States', 'New York'),
    getLocationByStateAndCountry('United States', 'Washington'),
    getLocationByStateAndCountry('United States', 'Illinois'),
    getLocationByStateAndCountry('United States', 'Colorado'),
    getLocationByStateAndCountry('United States', 'Arizona'),
    getLocationByStateAndCountry('United States', 'Nevada'),
  ].filter((loc): loc is Location => !!loc);

  const [displayStates, setDisplayStates] = useState<Location[]>(defaultStates);
  const [showLocationSelector, setShowLocationSelector] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Track how many of the displayed columns have finished loading their
  // background image. The full-page LoadingScreen dismisses as soon as
  // the first chunk of columns are ready (or after a hard timeout) so a
  // single slow image never blocks the whole UI.
  const [loadedCount, setLoadedCount] = useState(0);
  // `loadingScreenDone` flips to true when it's safe to fade out the
  // splash. We start at `false` so the LoadingScreen renders on the very
  // first paint (no need to wait for the localStorage effect to flip
  // `isHydrated`, which was making the splash pop in late).
  const [loadingScreenDone, setLoadingScreenDone] = useState(false);
  // Flips to true after the loading screen has fully animated out — used
  // to trigger the staggered pull-up of the USStateColumn cards.
  const [columnsAnimateIn, setColumnsAnimateIn] = useState(false);
  const totalColumns = displayStates.length;
  const handleColumnImageLoaded = useCallback(() => {
    setLoadedCount((c) => c + 1);
  }, []);

  // When the globalSeed changes (either on first load or on refresh-all),
  // we need to reset the loaded counter and show the loading screen.
  // We do NOT reset it when individual columns change states to prevent
  // the full-page loading screen from flashing.
  useEffect(() => {
    setLoadedCount(0);
    setLoadingScreenDone(false);
    setColumnsAnimateIn(false);
  }, [globalSeed]);

  // Wait for all columns to load their background images.
  const REQUIRED_LOADED = totalColumns;

  // Dismiss the loading screen as soon as enough columns have reported
  // their image is ready, or when the dashboard is empty. We then enforce
  // a minimum visible time so the loading-screen animation always plays
  // to completion (progress bar reaches 100%, logo fully revealed)
  // regardless of how fast the images came back.
  const [loadingStartedAt, setLoadingStartedAt] = useState<number>(() =>
    typeof window === "undefined" ? 0 : Date.now(),
  );
  useEffect(() => {
    const MIN_VISIBLE_MS = 1800; // let the reveal animation play out fully
    if (loadingStartedAt === 0) return;
    const elapsed = Date.now() - loadingStartedAt;
    const wait = Math.max(0, MIN_VISIBLE_MS - elapsed);
    const ready = totalColumns === 0 || loadedCount >= REQUIRED_LOADED;
    if (!ready) return;
    const t = setTimeout(() => setLoadingScreenDone(true), wait);
    return () => clearTimeout(t);
  }, [loadedCount, REQUIRED_LOADED, totalColumns, loadingStartedAt]);

  // Hard timeout safety net: if the network is slow, force-dismiss the
  // loading screen after 5s so the user is never stuck looking at it.
  // Re-arms on refresh so each new fetch gets a fresh window.
  useEffect(() => {
    const t = setTimeout(() => setLoadingScreenDone(true), 5000);
    return () => clearTimeout(t);
  }, [globalSeed]);

  // Once the loading screen has finished its slide-out animation, trigger
  // the staggered pull-up of the USStateColumn cards.
  const [loadingFullyOut, setLoadingFullyOut] = useState(false);
  useEffect(() => {
    if (loadingScreenDone && !loadingFullyOut) {
      const t = setTimeout(() => setLoadingFullyOut(true), 950);
      return () => clearTimeout(t);
    }
  }, [loadingScreenDone, loadingFullyOut]);
  useEffect(() => {
    if (loadingFullyOut) setColumnsAnimateIn(true);
  }, [loadingFullyOut]);

  // After hydration, generate a random seed client‑side to avoid SSR/CSR mismatch.
  useEffect(() => {
    if (isHydrated) {
      setGlobalSeed(Math.floor(Math.random() * 1000));
    }
  }, [isHydrated]);

  // Load displayed states from localStorage on mount
  useEffect(() => {
    const savedStates = localStorage.getItem('displayStates');
    if (savedStates) {
      try {
        const stateNames = JSON.parse(savedStates) as string[];
        const loadedStates = stateNames
          .map((stateName) => locations.find((loc) => loc.state === stateName))
          .filter((loc): loc is Location => !!loc);
        if (loadedStates.length > 0) {
          if (loadedStates.length < 10) {
            const merged = [...loadedStates];
            for (const defaultLoc of defaultStates) {
              if (merged.length >= 10) break;
              if (!merged.find((m) => m.state === defaultLoc.state)) {
                merged.push(defaultLoc);
              }
            }
            setDisplayStates(merged);
          } else {
            setDisplayStates(loadedStates);
          }
        } else {
          setDisplayStates(defaultStates);
        }
      } catch (error) {
        console.error('Failed to load displayStates from localStorage:', error);
        setDisplayStates(defaultStates);
      }
    } else {
      setDisplayStates(defaultStates);
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage whenever displayStates changes
  useEffect(() => {
    if (isHydrated) {
      const stateNames = displayStates.map((state) => state.state);
      localStorage.setItem('displayStates', JSON.stringify(stateNames));
    }
  }, [displayStates, isHydrated]);

  // Setup Lenis smooth horizontal scrolling
  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content || !isHydrated) return;

    // Allow vertical scroll chaining to the parent page when horizontal limits are reached
    const handleWheel = (e: WheelEvent) => {
      const isAtEnd = container.scrollLeft >= container.scrollWidth - container.clientWidth - 5;
      const isAtStart = container.scrollLeft <= 5;
      
      // If at the end and scrolling down, or at the start and scrolling up,
      // stop propagation so Lenis doesn't intercept it, and scroll the parent page vertically.
      if ((isAtEnd && e.deltaY > 0) || (isAtStart && e.deltaY < 0)) {
        e.stopPropagation();
        const parent = container.parentElement;
        if (parent) {
          parent.scrollBy({
            top: e.deltaY,
            behavior: "auto"
          });
        }
      }
    };

    container.addEventListener('wheel', handleWheel, { capture: true, passive: true });

    let lenisInstance: any;
    let rafId: number;

    import('lenis').then(({ default: Lenis }) => {
      lenisInstance = new Lenis({
        wrapper: container,
        content: content,
        orientation: 'horizontal',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        lerp: 0.05,            // Lower value increases scroll smoothing/inertia (default is 0.1)
        wheelMultiplier: 0.8,  // Adjust wheel sensitivity for premium fluid feel
      });

      const raf = (time: number) => {
        lenisInstance.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    });

    return () => {
      container.removeEventListener('wheel', handleWheel, { capture: true });
      if (rafId) cancelAnimationFrame(rafId);
      if (lenisInstance) lenisInstance.destroy();
    };
  }, [displayStates, isHydrated]);

  const handleRefreshAll = () => {
    setLoadedCount(0); // re-show the loading screen on refresh-all
    setLoadingScreenDone(false);
    setLoadingFullyOut(false);
    setColumnsAnimateIn(false);
    setLoadingStartedAt(Date.now());
    setGlobalSeed((prev) => prev + 1);
  };

  const handleAddLocation = (location: Location) => {
    // Add location if not already in display, keeping max 10 states
    if (!displayStates.find((loc) => loc.state === location.state)) {
      if (displayStates.length >= 10) {
        setDisplayStates([...displayStates.slice(displayStates.length - 9), location]); // Keep max 10, shift left
      } else {
        setDisplayStates([...displayStates, location]);
      }
    }
    setShowLocationSelector(false);
  };

  const handleRemoveLocation = (stateName: string) => {
    setDisplayStates(displayStates.filter((loc) => loc.state !== stateName));
  };

  const handleChangeStateAtIndex = (index: number, newLocation: Location) => {
    console.log(`Changing state at index ${index} to:`, newLocation);
    const updatedStates = [...displayStates];
    updatedStates[index] = newLocation;
    setDisplayStates(updatedStates);
    // Also select it to show the details modal
    setSelectedLocation(newLocation);
    
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans overflow-y-auto overflow-x-hidden select-none scroll-smooth">
      {/* Top Header Control Panel */}
      <DashboardHeader
        tempUnit={tempUnit}
        setTempUnit={setTempUnit}
        timeFormat={timeFormat}
        setTimeFormat={setTimeFormat}
        imageMode={imageMode}
        setImageMode={setImageMode}
        simulatedWeather={simulatedWeather}
        setSimulatedWeather={setSimulatedWeather}
        onRefreshAll={handleRefreshAll}
        animateIn={columnsAnimateIn}
      />

      {/* Full-page loading screen shown on first paint and during
          refreshes. Dismisses as soon as enough columns are ready (or
          after a 5s safety net). */}
      <LoadingScreen
        visible={!loadingScreenDone}
        totalImages={REQUIRED_LOADED}
        loadedImages={Math.min(loadedCount, REQUIRED_LOADED)}
        hint={
          loadedCount === 0
            ? 'Fetching images'
            : `Loaded ${Math.min(loadedCount, REQUIRED_LOADED)} of ${REQUIRED_LOADED}`
        }
      />

      {/* GSAP Smooth Scrollable Horizontal Split Screen */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-x-auto overflow-y-hidden scrollbar-none w-screen h-[calc(100vh-73px)] bg-black"
      >
        <main 
          ref={contentRef}
          className="flex flex-row h-full bg-black relative"
          style={{ width: `${Math.max(100, (displayStates.length / 5) * 100)}vw` }}
        >
          {displayStates.length > 0 ? (
            displayStates.map((loc, index) => (
              <USStateColumn
                key={`${loc.state}-${index}`}
                location={loc}
                tempUnit={tempUnit}
                timeFormat={timeFormat}
                imageMode={imageMode}
                simulatedWeather={simulatedWeather}
                globalSeed={globalSeed}
                onSelect={() => setSelectedLocation(loc)}
                onStateChange={(newLocation) => handleChangeStateAtIndex(index, newLocation)}
                onImageLoaded={handleColumnImageLoaded}
                // Above-the-fold columns get high fetch priority so the
                // browser starts downloading them before the rest.
                priority={index < 3}
                columnIndex={index}
                animateIn={columnsAnimateIn}
              />
            ))
          ) : (
            <div className="w-full flex items-center justify-center text-center">
              <div>
                <p className="text-gray-400 text-lg mb-4">No states selected</p>
                <button
                  onClick={() => setShowLocationSelector(true)}
                  className="px-6 py-2 bg-[#2EAFFF] text-black font-semibold rounded-lg hover:bg-[#2EAFFF]/90 transition-all cursor-pointer"
                >
                  Select a State
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Interactive U.S. Time Zones Map Section */}
      <USAMapSection 
        onAddState={handleAddLocation} 
        displayStates={displayStates} 
      />

      {/* Page Footer */}
      <Footer />

      {/* Detailed Weather Forecast & Stats Modal */}
      {/* {selectedLocation && (
        <StateDetailsModal
          location={selectedLocation}
          tempUnit={tempUnit}
          onClose={() => setSelectedLocation(null)}
        />
      )} */}
    </div>
  );
}
