import React, { useState, useEffect } from 'react';

// This is a "debounce" hook. It's a small helper to prevent
// us from calling the API on every single keystroke.
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const PlacesSearch = ({ onSelect, placeholder }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  // Use the debounced search term to make the API call
  const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms delay

  useEffect(() => {
    if (debouncedSearchTerm) {
      // Fetch data from Nominatim API
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${debouncedSearchTerm}&countrycodes=in&viewbox=74.0,8.0,80.0,14.0&bounded=1`)
        .then(response => response.json())
        .then(data => {
          setResults(data);
          setShowResults(true);
        });
    } else {
      setResults([]);
      setShowResults(false);
    }
  }, [debouncedSearchTerm]);

  const handleSelect = (result) => {
    setSearchTerm(result.display_name);
    setShowResults(false);
    // Pass the selected location up to the parent
    onSelect({
      address: result.display_name,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
    });
  };

  return (
    <div className="relative">
      <input
        type="text"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onFocus={() => setShowResults(true)}
        className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
      />
      {showResults && results.length > 0 && (
        <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-60 overflow-y-auto">
          {results.map((result) => (
            <li
              key={result.place_id}
              onClick={() => handleSelect(result)}
              className="p-3 hover:bg-pink-100 cursor-pointer"
            >
              {result.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PlacesSearch;