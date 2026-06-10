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

export default function Home() {
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('F');
  const [timeFormat, setTimeFormat] = useState<'12' | '24'>('12');
  const [imageMode, setImageMode] = useState<'curated' | 'dynamic'>('curated');
  const [simulatedWeather, setSimulatedWeather] = useState<WeatherCategory | null>(null);
  const [globalSeed, setGlobalSeed] = useState<number>(() => Math.floor(Math.random() * 1000));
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
  }, [globalSeed]);

  // We only need the first ~5 columns to feel "loaded" — the rest are
  // off-screen and their SmartBackgroundImage crossfade hides any delay.
  // Math.max guards against totalColumns === 0 (empty dashboard) and we
  // additionally dismiss immediately below in that edge case.
  const REQUIRED_LOADED = Math.min(5, Math.max(1, totalColumns));

  // Dismiss the loading screen as soon as enough columns have reported
  // their image is ready, or when the dashboard is empty.
  useEffect(() => {
    if (totalColumns === 0 || loadedCount >= REQUIRED_LOADED) {
      setLoadingScreenDone(true);
    }
  }, [loadedCount, REQUIRED_LOADED, totalColumns]);

  // Hard timeout safety net: if the network is slow, force-dismiss the
  // loading screen after 5s so the user is never stuck looking at it.
  // Re-arms on refresh so each new fetch gets a fresh window.
  useEffect(() => {
    const t = setTimeout(() => setLoadingScreenDone(true), 5000);
    return () => clearTimeout(t);
  }, [globalSeed]);

  // Load from localStorage on mount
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
            // Fill up to 10 using defaultStates that are not already present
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
        }
      } catch (error) {
        console.error('Failed to load displayStates from localStorage:', error);
        setDisplayStates(defaultStates);
      }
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
      if (rafId) cancelAnimationFrame(rafId);
      if (lenisInstance) lenisInstance.destroy();
    };
  }, [displayStates, isHydrated]);

  const handleRefreshAll = () => {
    setLoadedCount(0); // re-show the loading screen on refresh-all
    setLoadingScreenDone(false);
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
    <div className="min-h-screen bg-black text-white flex flex-col font-sans overflow-hidden select-none">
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
