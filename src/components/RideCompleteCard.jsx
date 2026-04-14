import React, { useState } from 'react';

const API_URL = 'http://localhost:3001/api';

const RideCompleteCard = ({ driver, rideId, onDone }) => {
  const [rating, setRating] = useState(0); // 0 means no rating yet

  const handleSubmitRating = async () => {
    if (rating > 0) {
      try {
        const response = await fetch(`${API_URL}/rides/rate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rideId: rideId._id, rating }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to submit rating');
        
        console.log('Rating submitted!');
      } catch (error) {
        console.error("Error submitting rating:", error);
        alert(error.message);
      }
    }
    // Call onDone() to reset the booking page
    onDone();
  };

  return (
    <div className="absolute inset-0 bg-white z-20 flex flex-col p-6 text-center">
      <div className="flex-grow">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Trip Completed!</h2>
        <p className="text-gray-600 mb-6">Thank you for riding with Pink Cabs.</p>

        <div className="bg-pink-50 p-4 rounded-lg mb-6">
          <p className="text-gray-700">Final Fare</p>
          <p className="text-4xl font-bold text-gray-900">
            {/* Show the price from the ride object */}
            ₹{rideId && rideId.selectedCab ? rideId.selectedCab.price : '---'}
          </p>
        </div>

        <div className="mb-6">
          <p className="font-semibold mb-3">Rate your driver: {driver.name}</p>
          <div className="flex justify-center items-center space-x-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className="text-4xl transition-transform duration-200 ease-in-out hover:scale-125"
              >
                {star <= rating ? '⭐' : '☆'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmitRating} // Use the new handler
        className="w-full bg-gray-800 text-white font-bold py-3 rounded-lg hover:bg-gray-900"
      >
        Done
      </button>
    </div>
  );
};

export default RideCompleteCard;