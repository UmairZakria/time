'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { Location, locations } from '@/app/utils/locations';

interface CitySearchDropdownProps {
  onLocationSelect: (location: Location) => void;
  selectedLocation?: Location | null;
}

export default function CitySearchDropdown({ onLocationSelect, selectedLocation }: CitySearchDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLocations, setFilteredLocations] = useState<Location[]>(locations);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get all US cities/states
  const usLocations = locations.filter((loc) => loc.country === 'United States');

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredLocations(usLocations);
    } else {
      const term = searchTerm.toLowerCase();
      setFilteredLocations(
        usLocations.filter(
          (loc) =>
            loc.state.toLowerCase().includes(term) ||
            (loc.abbreviation?.toLowerCase().includes(term))
        )
      );
    }
  }, [searchTerm]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (location: Location) => {
    onLocationSelect(location);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div ref={dropdownRef} className="relative w-full max-w-xs">
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-gradient-to-r from-zinc-800 to-zinc-900 border border-zinc-700 rounded-lg text-white text-sm font-semibold flex items-center justify-between hover:border-[#2EAFFF]/50 transition-all duration-300 cursor-pointer"
      >
        <span className="truncate">
          {selectedLocation ? `${selectedLocation.state} (${selectedLocation.abbreviation})` : 'Select City/State'}
        </span>
        <ChevronDown
          size={16}
          strokeWidth={2}
          className={`ml-2 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
          {/* Search Input */}
          <div className="p-3 border-b border-zinc-700 sticky top-0 bg-zinc-900">
            <input
              type="text"
              placeholder="Search states..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-800 border border-zinc-600 rounded text-white text-sm placeholder-gray-500 focus:outline-none focus:border-[#2EAFFF]"
              autoFocus
            />
          </div>

          {/* Location List */}
          <div className="max-h-80 overflow-y-auto">
            {filteredLocations.length > 0 ? (
              filteredLocations.map((location) => (
                <button
                  key={location.state}
                  onClick={() => handleSelect(location)}
                  className={`w-full text-left px-4 py-3 text-sm font-medium border-b border-zinc-800 transition-colors duration-200 flex items-center justify-between hover:bg-zinc-800 cursor-pointer ${
                    selectedLocation?.state === location.state
                      ? 'bg-[#2EAFFF]/20 text-[#2EAFFF]'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <span>
                    {location.state} <span className="text-xs text-gray-500">({location.abbreviation})</span>
                  </span>
                  {selectedLocation?.state === location.state && (
                    <Check size={16} strokeWidth={3} />
                  )}
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-gray-400 text-sm">No states found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
