'use client';

import { useState, useEffect } from 'react';
import { Location, getCountries, getLocationsByCountry, getLocationByStateAndCountry } from '@/app/utils/locations';

interface LocationSelectorProps {
  onLocationChange: (location: Location) => void;
  defaultCountry?: string;
}

export default function LocationSelector({
  onLocationChange,
  defaultCountry = 'United States',
}: LocationSelectorProps) {
  const countries = getCountries();
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [selectedState, setSelectedState] = useState<string>('');
  const [states, setStates] = useState<string[]>([]);

  useEffect(() => {
    const statesInCountry = getLocationsByCountry(selectedCountry);
    const stateNames = statesInCountry.map(loc => loc.state);
    setStates(stateNames);

    // Set first state as default
    if (stateNames.length > 0) {
      const defaultState = stateNames[0];
      setSelectedState(defaultState);
      const location = getLocationByStateAndCountry(selectedCountry, defaultState);
      if (location) {
        onLocationChange(location);
      }
    }
  }, [selectedCountry, onLocationChange]);

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const state = e.target.value;
    setSelectedState(state);
    const location = getLocationByStateAndCountry(selectedCountry, state);
    if (location) {
      onLocationChange(location);
    }
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountry(e.target.value);
  };

  return (
    <div className="bg-zinc-900 rounded-lg shadow-md p-6 mb-8">
      <h3 className="text-lg font-semibold text-white mb-4">Select Location</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Country
          </label>
          <select
            value={selectedCountry}
            onChange={handleCountryChange}
            className="w-full px-4 py-2 border border-zinc-700 bg-zinc-800 text-white rounded-lg focus:ring-2 focus:ring-[#2EAFFF] focus:border-transparent outline-none"
          >
            {countries.map(country => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            State / Region
          </label>
          <select
            value={selectedState}
            onChange={handleStateChange}
            className="w-full px-4 py-2 border border-zinc-700 bg-zinc-800 text-white rounded-lg focus:ring-2 focus:ring-[#2EAFFF] focus:border-transparent outline-none"
          >
            {states.map(state => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
