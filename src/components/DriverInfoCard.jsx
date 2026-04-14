import React from 'react';

// A placeholder image for the driver's profile picture
const driverImage = "https://via.placeholder.com/150/FFC0CB/000000?Text=Driver";

const DriverInfoCard = ({ driver, onCancelRide }) => {
  // Don't render anything if the driver details aren't ready
  if (!driver) return null;

  return (
    <div className="absolute inset-0 bg-white z-20 flex flex-col p-6">
      <div className="flex-grow">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Your driver is on the way!</h2>
        
        {/* Driver Details Box */}
        <div className="flex items-center space-x-4 mb-4">
          <img src={driverImage} alt={driver.name} className="w-20 h-20 rounded-full object-cover" />
          <div>
            <p className="text-xl font-bold text-left">{driver.name}</p>
            <p className="text-left text-gray-600">⭐ {driver.rating}</p>
          </div>
        </div>
        
        {/* Vehicle Details Box */}
        <div className="text-left space-y-2 mb-6">
          <p className="font-semibold text-lg">{driver.vehicleModel}</p>
          <p className="bg-gray-200 text-gray-800 font-bold text-lg inline-block px-3 py-1 rounded">
            {driver.vehicleNumber}
          </p>
        </div>
        
        {/* OTP Box */}
        <div className="bg-pink-100 border-l-4 border-pink-500 text-pink-700 p-4 mb-6">
          <p className="font-bold mb-2">Your 4-Digit OTP is:</p>
          <p className="text-3xl tracking-widest font-mono text-center">
            {driver.otp}
          </p>
          <p className="text-sm mt-2">Share this code with your driver to start the trip.</p>
        </div>

      </div>
      
      {/* Action Button: Only "Cancel Ride" is needed for the passenger */}
      <div className="space-y-3">
        <button 
          onClick={onCancelRide}
          className="w-full bg-red-500 text-white font-semibold py-3 rounded-lg hover:bg-red-600"
        >
          Cancel Ride
        </button>
      </div>
    </div>
  );
};

export default DriverInfoCard;