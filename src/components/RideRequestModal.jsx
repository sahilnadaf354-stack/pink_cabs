import React, { useEffect, useState } from 'react';

const RideRequestModal = ({ rideDetails, onAccept, onDecline }) => {
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    if (timeLeft === 0) {
      onDecline();
      return;
    }
    const timerId = setInterval(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, onDecline]);

  // This prevents a crash if data is incomplete
  if (!rideDetails.passenger || !rideDetails.selectedCab) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm text-center">
          Loading ride details...
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm text-center">
        <h2 className="text-2xl font-bold mb-2">New Ride Request!</h2>
        
        <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-pink-500 flex items-center justify-center text-2xl font-bold">
          {timeLeft}
        </div>
        
        <div className="text-left space-y-3 mb-6">
          <p><span className="font-semibold">Passenger:</span> {rideDetails.passenger.name}</p>
          <p><span className="font-semibold">Distance:</span> {rideDetails.distance} km</p>
          <p><span className="font-semibold">Cab Type:</span> {rideDetails.selectedCab.name}</p>
          <p><span className="font-semibold">Your Fare:</span> 
            <span className="text-green-600 font-bold text-lg"> ₹{rideDetails.selectedCab.price}</span>
          </p>
        </div>
        
        <div className="flex space-x-4">
          <button 
            onClick={onDecline} 
            className="flex-1 bg-red-500 text-white font-bold py-3 rounded-lg hover:bg-red-600 transition"
          >
            Decline
          </button>
          <button 
            onClick={onAccept} 
            className="flex-1 bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default RideRequestModal;