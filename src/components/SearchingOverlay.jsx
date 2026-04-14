import React from 'react';

const SearchingOverlay = ({ onCancel }) => {
  return (
    <div className="absolute inset-0 bg-white bg-opacity-95 z-20 flex flex-col items-center justify-center p-6 text-center">
      {/* Simple Spinner Animation */}
      <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-600 rounded-full animate-spin mb-6"></div>
      
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Finding your ride...</h2>
      <p className="text-gray-600 mb-8">Please wait while we connect you with a nearby driver.</p>
      
      <button 
        onClick={onCancel}
        className="bg-gray-200 text-gray-800 font-semibold py-2 px-6 rounded-full hover:bg-gray-300 transition duration-300"
      >
        Cancel Search
      </button>
    </div>
  );
};

export default SearchingOverlay;