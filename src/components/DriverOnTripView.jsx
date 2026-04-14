import React, { useState } from 'react';
import Map from './Map';
import CancellationModal from './CancellationModal';

const API_URL = 'http://localhost:3001/api';

const DriverOnTripView = ({ rideDetails, onCompleteRide }) => {
  const [tripStage, setTripStage] = useState('pickup'); 
  const [otp, setOtp] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);

  const handleArrived = () => setTripStage('otp_verify');

  const handleStartTrip = async () => {
    if (otp.length !== 4) return alert("Enter 4-digit OTP.");
    try {
      const response = await fetch(`${API_URL}/rides/start`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: rideDetails._id, otp }),
      });
      if (!response.ok) throw new Error('Incorrect OTP');
      setTripStage('en_route');
    } catch (error) { alert(error.message); }
  };

  const handleEndRide = async () => {
    try {
      await fetch(`${API_URL}/rides/complete`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rideId: rideDetails._id }),
      });
      onCompleteRide();
    } catch (error) { alert('Error completing ride'); }
  };

  const handleCancelRide = async (reason, imageFile) => {
    const formData = new FormData();
    formData.append('rideId', rideDetails._id);
    formData.append('reason', reason);
    formData.append('cancelledBy', 'driver');
    if (imageFile) formData.append('image', imageFile);

    try {
      await fetch(`${API_URL}/rides/cancel`, { method: 'POST', body: formData });
      onCompleteRide();
      setShowCancelModal(false);
      alert("Ride cancelled.");
    } catch (error) { alert("Error cancelling."); }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {showCancelModal && <CancellationModal role="driver" onClose={() => setShowCancelModal(false)} onConfirm={handleCancelRide} />}
      
      <div className="bg-white p-4 shadow-md z-10 flex justify-between items-start">
        <div>
          {tripStage === 'pickup' && <><h2 className="text-xl font-bold text-pink-600">Navigate to Pickup</h2><p>{rideDetails.pickupAddress}</p></>}
          {tripStage === 'otp_verify' && <><h2 className="text-xl font-bold text-blue-600">Verify OTP</h2><p>Enter code from passenger.</p></>}
          {tripStage === 'en_route' && <><h2 className="text-xl font-bold text-green-600">Navigate to Destination</h2><p>{rideDetails.destinationAddress}</p></>}
        </div>
        <button onClick={() => setShowCancelModal(true)} className="text-red-600 font-semibold text-sm border border-red-600 px-3 py-1 rounded hover:bg-red-50">Cancel Ride</button>
      </div>

      <div className="flex-grow">
        <Map pickup={rideDetails.pickup} destination={rideDetails.destination} routePolyline={rideDetails.routePolyline} />
      </div>

      <div className="bg-white p-4 shadow-top z-10">
        {tripStage === 'pickup' && <button onClick={handleArrived} className="w-full bg-blue-500 text-white font-bold py-3 rounded-lg">Arrived at Pickup</button>}
        {tripStage === 'otp_verify' && (
          <div className="flex space-x-3">
            <input type="text" maxLength="4" value={otp} onChange={(e) => setOtp(e.target.value)} className="flex-grow p-3 text-center text-2xl font-mono border rounded" placeholder="****" />
            <button onClick={handleStartTrip} className="w-1/2 bg-green-500 text-white font-bold py-3 rounded-lg">Start Trip</button>
          </div>
        )}
        {tripStage === 'en_route' && <button onClick={handleEndRide} className="w-full bg-pink-600 text-white font-bold py-3 rounded-lg">End Ride</button>}
      </div>
    </div>
  );
};

export default DriverOnTripView;