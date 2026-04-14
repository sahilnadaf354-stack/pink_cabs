import React from 'react';

const API_URL = 'http://localhost:3001/api';
const driverImage = "https://via.placeholder.com/150/FFC0CB/000000?Text=Driver";

const TripStatusCard = ({ driver, ride, onCompleteRide }) => {
  
  const handleSOSTrigger = async () => {
    if (!ride) return;

    if (window.confirm("⚠️ EMERGENCY: Are you sure you want to send an SOS alert?")) {
      try {
        const response = await fetch(`${API_URL}/rides/sos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rideId: ride._id }),
        });
        const data = await response.json();
        alert(data.message); // "SOS Alert Sent!"
      } catch (error) {
        console.error('Error sending SOS:', error);
        alert("Failed to send SOS. Please call police immediately.");
      }
    }
  };
  
  return (
    <div className="absolute inset-0 bg-white z-20 flex flex-col p-6">
      <div className="flex-grow">
        <h2 className="text-xl font-bold text-gray-800 mb-2">En route to Destination</h2>
        <p className="text-gray-500 mb-4">
          Ride ID: <span className="font-mono text-xs">{ride._id}</span>
        </p>

        <div className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg mb-6">
          <img src={driverImage} alt={driver.name} className="w-16 h-16 rounded-full object-cover" />
          <div>
            <p className="font-bold">{driver.name}</p>
            <p className="text-sm text-gray-600">{driver.vehicleModel} - {driver.vehicleNumber}</p>
          </div>
        </div>

        {/* Safety & Actions */}
        <div className="space-y-3">
          <button 
            onClick={handleSOSTrigger} 
            className="w-full bg-red-600 text-white font-bold py-4 px-4 rounded-lg flex items-center justify-center space-x-2 hover:bg-red-700 shadow-lg animate-pulse"
          >
            <span className="text-2xl">🆘</span>
            <span className="text-lg">SOS / EMERGENCY</span>
          </button>
          <button className="w-full bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg hover:bg-gray-300">
            Share Ride Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default TripStatusCard;