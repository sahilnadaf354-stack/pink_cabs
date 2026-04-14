import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import RideRequestModal from '../components/RideRequestModal';
import DriverOnTripView from '../components/DriverOnTripView';

const API_URL = 'http://localhost:3001/api';

const DriverDashboardPage = () => {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(false);
  const [rideRequest, setRideRequest] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const pollingInterval = useRef(null);

  const fetchAvailableRides = async () => {
    try {
      const response = await fetch(`${API_URL}/rides/available`);
      const ride = await response.json();
      if (ride) {
        console.log("Ride found:", ride);
        setRideRequest(ride);
        clearInterval(pollingInterval.current);
      } else {
        console.log("No rides available, still polling...");
      }
    } catch (error) {
      console.error("Error fetching rides:", error);
    }
  };

  useEffect(() => {
    if (isOnline && !activeRide && !rideRequest) {
      pollingInterval.current = setInterval(fetchAvailableRides, 5000);
      console.log("Driver is online, starting to poll for rides...");
    }
    return () => {
      clearInterval(pollingInterval.current);
      console.log("Polling stopped.");
    };
  }, [isOnline, activeRide, rideRequest]);
  
  const handleToggleOnline = () => {
    setIsOnline(!isOnline);
  };

  const handleAcceptRide = async () => {
    if (!rideRequest || !user) return;
    try {
      const response = await fetch(`${API_URL}/rides/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rideId: rideRequest._id,
          driverId: user.id,
        }),
      });
      const updatedRide = await response.json();
      if (!response.ok) {
        throw new Error(updatedRide.message || 'Failed to accept ride');
      }
      console.log('Ride Accepted, server responded:', updatedRide);
      setActiveRide(updatedRide);
      setRideRequest(null);
    } catch (error) {
      console.error("Error accepting ride:", error);
      alert(error.message);
      setRideRequest(null);
    }
  };

  const handleDeclineRide = () => {
    console.log('Ride Declined.');
    setRideRequest(null);
  };
  
  const handleCompleteRide = () => {
    console.log('Ride Completed by Driver.');
    setActiveRide(null);
  };

  return (
    <>
      {rideRequest && (
        <RideRequestModal 
          rideDetails={rideRequest}
          onAccept={handleAcceptRide}
          onDecline={handleDeclineRide}
        />
      )}
      
      {/* This div must be h-full */}
      <div className="container mx-auto p-0 md:p-6 h-full">
        {activeRide ? (
          <DriverOnTripView rideDetails={activeRide} onCompleteRide={handleCompleteRide} />
        ) : (
          <>
            <div className="flex justify-between items-center mb-6 px-6 md:px-0">
              <h1 className="text-3xl font-bold">Welcome, {user?.name}!</h1>
              <div className="flex items-center space-x-3">
                <span className={`font-semibold ${isOnline ? 'text-green-600' : 'text-gray-500'}`}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
                <button onClick={handleToggleOnline} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isOnline ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isOnline ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
            <div className="bg-white p-8 rounded-lg shadow-lg text-center h-96 flex flex-col justify-center items-center">
              {isOnline ? (
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">Waiting for ride requests...</h2>
                  <p className="text-gray-500 mt-2">You will be notified when a new ride is available.</p>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">You are currently offline</h2>
                  <p className="text-gray-500 mt-2">Go online to start receiving ride requests.</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default DriverDashboardPage;