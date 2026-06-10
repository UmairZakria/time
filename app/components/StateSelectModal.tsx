'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Check } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        className="w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-700 bg-zinc-800">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Select a State</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Close modal"
            >
              <X size={20} className="text-gray-400" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="px-6 py-4 border-b border-zinc-700 bg-zinc-800">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search by state name or abbreviation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2.5 bg-zinc-700 border border-zinc-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#2EAFFF] transition-colors"
          />
        </div>

        {/* States List */}
        <div className="max-h-96 overflow-y-auto">
          {filteredLocations.length > 0 ? (
            <div className="divide-y divide-zinc-700">
              {filteredLocations.map((location) => (
                <button
                  key={location.state}
                  type="button"
                  onClick={() => handleSelect(location)}
                  className={`w-full px-6 py-3 text-left transition-colors duration-200 flex items-center justify-between hover:bg-zinc-700 cursor-pointer ${
                    currentState === location.state
                      ? 'bg-[#2EAFFF]/20 text-[#2EAFFF]'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <div>
                    <span className="font-semibold">{location.state}</span>
                    <span className="text-xs text-gray-500 ml-2">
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
