'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Check, SearchIcon } from 'lucide-react';
import { Location, locations } from '@/app/utils/locations';

interface StateSelectModalProps {
  isOpen: boolean;
  currentState: string;
  onStateSelect: (location: Location) => void;
  onClose: () => void;
}

export default function StateSelectModal({
  isOpen,
  currentState,
  onStateSelect,
  onClose,
}: StateSelectModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Get all US locations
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

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSelect = (location: Location) => {
    console.log('State selected:', location.state);
    onClose();
    onStateSelect(location);
    setSearchTerm('');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center  bg-black/5 backdrop-blur-sm"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      data-lenis-prevent
    >
      <div
        className=" w-full md:w-[30vw] bg-white/5 p-[1vw] shadow-2xl shadow-black/40  backdrop-blur-2xl  rounded-xl  overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4  b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-poppins text-white">Select a State</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full  flex items-center justify-center transition-colors"
              aria-label="Close modal"
            >
              <X size={20} className="text-gray-400 hover:text-red-600 cursor-pointer" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className=" py-2 relative">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search a State..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-[1vw] text-lg border-b border-white/80 font-comfortaa  text-white placeholder-gray-300 focus:outline-none   transition-all"
          />
          <SearchIcon className='absolute top-1/2 -translate-y-1/2 right-[6%]' />

        </div>

        {/* States List */}
        <div className="max-h-[20vw] overflow-scroll">
          {filteredLocations.length > 0 ? (
            <div className="divide-y divide-white/10  ">
              {filteredLocations.map((location) => (
                <button
                  key={location.state}
                  type="button"
                  onClick={() => handleSelect(location)}
                  className={`w-full px-[0.9vw] py-[1vw]  font-comfortaa text-lg  transition-all duration-300 ease-in-out flex items-center justify-between hover:bg-primary/10 hover:shadow-lg cursor-pointer ${
                    currentState === location.state
                      ? 'bg-white/20 text-[#2EAFFF]'
                      : 'text-gray-100 hover:text-white'
                  }`}
                >
                  <div>
                    <span className="font-semibold">{location.state}</span>
                    <span className="text-xs text-gray-400 ml-2">
                      ({location.abbreviation})
                    </span>
                  </div>
                  {currentState === location.state && (
                    <Check size={18} strokeWidth={3} />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center text-gray-400">
              <p>No states found matching "{searchTerm}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
