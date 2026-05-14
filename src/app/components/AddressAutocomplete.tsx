import { useRef, useEffect, useState } from 'react';
import usePlacesAutocomplete, { getGeocode, getLatLng } from 'use-places-autocomplete';
import { MapPin } from 'lucide-react';
import { useGoogleMaps } from '../context/GoogleMapsContext';

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label?: string;
}

// Wrapper component that only renders the autocomplete when Google Maps is loaded
export function AddressAutocomplete({ value, onChange, placeholder, label }: AddressAutocompleteProps) {
  const { isLoaded } = useGoogleMaps();

  // Render a basic input field until Google Maps is loaded
  if (!isLoaded) {
    return (
      <div className="relative">
        {label && <label className="text-sm text-gray-600 mb-2 block">{label}</label>}
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent"
          />
        </div>
      </div>
    );
  }

  // Once Google Maps is loaded, render the autocomplete component
  return <AddressAutocompleteInner value={value} onChange={onChange} placeholder={placeholder} label={label} />;
}

// Inner component that uses the usePlacesAutocomplete hook
function AddressAutocompleteInner({ value, onChange, placeholder, label }: AddressAutocompleteProps) {
  const {
    ready,
    value: inputValue,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      /* Define search scope here */
    },
    debounce: 300,
  });

  const inputRef = useRef<HTMLInputElement>(null);

  // Sync the inputValue with the external value prop when it changes externally
  useEffect(() => {
    // Only update if the external value is different and we're not actively typing
    if (value !== inputValue && document.activeElement !== inputRef.current) {
      setValue(value, false);
    }
  }, [value, inputValue, setValue]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);
    onChange(newValue);
  };

  const handleSelect = (description: string) => () => {
    setValue(description, false);
    onChange(description);
    clearSuggestions();

    // Get latitude and longitude via utility functions (optional)
    getGeocode({ address: description }).then((results) => {
      const { lat, lng } = getLatLng(results[0]);
      console.log('📍 Coordinates: ', { lat, lng });
    }).catch((error) => {
      console.error('Error getting coordinates:', error);
    });
  };

  return (
    <div className="relative">
      {label && <label className="text-sm text-gray-600 mb-2 block">{label}</label>}
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInput}
          disabled={!ready}
          placeholder={ready ? placeholder : 'Initializing...'}
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0F4C3A] focus:border-transparent disabled:bg-gray-50 disabled:cursor-not-allowed"
        />
      </div>
      
      {/* Suggestions dropdown */}
      {status === 'OK' && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
          {data.map((suggestion) => {
            const {
              place_id,
              structured_formatting: { main_text, secondary_text },
            } = suggestion;

            return (
              <li
                key={place_id}
                onClick={handleSelect(suggestion.description)}
                className="px-4 py-3 hover:bg-[#F9F7F4] cursor-pointer border-b border-gray-100 last:border-b-0"
              >
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#0F4C3A] mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium text-gray-900">{main_text}</div>
                    <div className="text-sm text-gray-500">{secondary_text}</div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}