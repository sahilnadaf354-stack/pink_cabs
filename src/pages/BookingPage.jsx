import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import SearchingOverlay from '../components/SearchingOverlay';
import DriverInfoCard from '../components/DriverInfoCard';
import TripStatusCard from '../components/TripStatusCard';
import RideCompleteCard from '../components/RideCompleteCard';
import Map from '../components/Map';
import PlacesSearch from '../components/PlacesSearch';
import CancellationModal from '../components/CancellationModal';

const API_URL = 'http://localhost:3001/api';

const BookingPage = () => {
  const { user } = useAuth();
  
  // Ride & UI State
  const [selectedCab, setSelectedCab] = useState(null);
  const [bookingState, setBookingState] = useState('idle'); // idle, searching, confirmed, on_trip, ride_complete
  const [driverDetails, setDriverDetails] = useState(null);
  const [pickup, setPickup] = useState(null);
  const [destination, setDestination] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  
  // Feature State
  const [isShared, setIsShared] = useState(false); // Ride Sharing Checkbox
  const [showCancelModal, setShowCancelModal] = useState(false); // Cancellation Modal

  // Refs
  const rideStatusInterval = useRef(null);

  const rideOptions = [
    { name: 'Pink Mini', description: 'Compact, for solo trips.' },
    { name: 'Pink Sedan', description: 'Comfortable, for up to 4.' },
    { name: 'Pink SUV', description: 'Spacious, for groups.' },
  ];

  // --- 1. CALCULATE FARE ---
  const handleCalculateFare = async () => {
    if (!pickup || !destination) {
      alert("Please select both a pickup and destination location.");
      return;
    }
    if (!user || !user.id) {
      alert("CRITICAL ERROR: User ID is not available. Please log out and log in again.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/rides/calculate-fare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickup: pickup,
          destination: destination,
          passengerId: user.id,
          isShared: isShared, // Send the sharing preference
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not calculate fare.');

      setActiveRide(data);
      setSelectedCab('Pink Mini'); // Default selection
    } catch (error) {
      console.error("Error calculating fare:", error);
      alert(error.message);
    }
  };

  // --- 2. REQUEST RIDE ---
  const handleRequestRide = async () => {
    if (!activeRide || !selectedCab) {
      alert("Error: No ride data found. Please calculate fare first.");
      return;
    }
    try {
      const response = await fetch(`${API_URL}/rides/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rideId: activeRide._id,
          selectedCab: selectedCab,
        }),
      });
      const updatedRide = await response.json();
      if (!response.ok) {
        throw new Error(updatedRide.message || 'Could not request ride.');
      }
      setActiveRide(updatedRide);
      setBookingState('searching');
      
      // Start polling for status updates
      rideStatusInterval.current = setInterval(() => {
        checkRideStatus(updatedRide._id);
      }, 5000);

    } catch (error) {
      alert(error.message);
    }
  };

  // --- 3. CHECK STATUS (POLLING) ---
  const checkRideStatus = async (rideId) => {
    try {
      const response = await fetch(`${API_URL}/rides/status/${rideId}`);
      const ride = await response.json();
      
      setActiveRide(ride);

      setBookingState((currentState) => {
        // Handle Cancellation by Driver or System
        if (ride.status === 'cancelled') {
            clearInterval(rideStatusInterval.current);
            alert("The ride was cancelled.");
            handleResetFlow();
            return 'idle';
        }
        
        // Handle Driver Acceptance
        if (ride.status === 'accepted' && currentState === 'searching') {
          console.log("Driver found, full data:", ride);
          // Don't stop polling, we need to know when it starts
          
          setDriverDetails({
            name: ride.driver.name,
            rating: ride.driver.rating ? ride.driver.rating.toFixed(1) : '5.0',
            vehicleModel: ride.driver.vehicleModel,
            vehicleNumber: ride.driver.vehicleNumber,
            otp: ride.otp,
          });
          return 'confirmed';
        }

        // Handle Trip Start
        if (ride.status === 'in_progress' && currentState === 'confirmed') {
          console.log("Trip is now in progress.");
          return 'on_trip';
        }

        // Handle Completion
        if (ride.status === 'completed' && currentState === 'on_trip') {
          clearInterval(rideStatusInterval.current);
          return 'ride_complete';
        }

        return currentState;
      });

    } catch (error) {
      console.error("Error checking ride status:", error);
    }
  };

  // --- 4. CANCEL RIDE ---
  const handleCancelRide = async (reason, imageFile) => {
    if (!activeRide) return;
    
    // Use FormData to handle image upload along with text data
    const formData = new FormData();
    formData.append('rideId', activeRide._id);
    formData.append('reason', reason);
    formData.append('cancelledBy', 'passenger');
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
      const response = await fetch(`${API_URL}/rides/cancel`, {
        method: 'POST',
        body: formData, // No Content-Type header needed, fetch sets it for FormData
      });
      
      if (!response.ok) throw new Error('Failed to cancel');

      // Reset everything on success
      handleResetFlow();
      setShowCancelModal(false);
      alert("Ride cancelled successfully.");
    } catch (error) {
      console.error("Error cancelling:", error);
      alert("Error cancelling ride.");
    }
  };

  // --- 5. HELPERS ---
  const handleStartTrip = () => {
    // Placeholder: Driver handles the start via OTP
    console.log("Waiting for driver to start trip...");
  };

  const handleCompleteRide = () => { 
    setBookingState('ride_complete'); 
  };
  
  const handleResetFlow = () => {
    if (rideStatusInterval.current) clearInterval(rideStatusInterval.current);
    setBookingState('idle');
    setDriverDetails(null);
    setPickup(null);
    setDestination(null);
    setActiveRide(null);
    setIsShared(false);
  };

  const triggerCancel = () => {
    setShowCancelModal(true);
  };
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rideStatusInterval.current) clearInterval(rideStatusInterval.current);
    }
  }, []);

  return (
    // H-FULL is critical for layout
    <div className="flex flex-col md:flex-row h-full">
      
      {/* Cancellation Modal */}
      {showCancelModal && (
        <CancellationModal 
          role="passenger" 
          onClose={() => setShowCancelModal(false)} 
          onConfirm={handleCancelRide} 
        />
      )}

      {/* Left Side Panel */}
      <div className="relative w-full md:w-1/3 bg-white p-6 shadow-lg z-10 overflow-y-auto">
        
        {/* Dynamic Overlays based on Booking State */}
        {bookingState === 'searching' && <SearchingOverlay onCancel={triggerCancel} />}
        
        {bookingState === 'confirmed' && <DriverInfoCard driver={driverDetails} ride={activeRide} onCancelRide={triggerCancel} onStartTrip={handleStartTrip} />}
        
        {bookingState === 'on_trip' && <TripStatusCard driver={driverDetails} ride={activeRide} onCompleteRide={handleCompleteRide} />}
        
        {bookingState === 'ride_complete' && <RideCompleteCard driver={driverDetails} rideId={activeRide} onDone={handleResetFlow} />}
        
        {/* Idle State: Search & Request Form */}
        {bookingState === 'idle' && (
          <>
            <h1 className="text-2xl font-bold mb-4">Hello, {user?.name}! Where to?</h1>
            <div className="space-y-4 mb-6">
              <label className="block text-sm font-medium text-gray-700">Pickup Location</label>
              <PlacesSearch placeholder="📍 Enter pickup location" onSelect={(loc) => setPickup(loc)} />
              
              <label className="block text-sm font-medium text-gray-700">Destination</label>
              <PlacesSearch placeholder="🏁 Enter destination" onSelect={(loc) => setDestination(loc)} />
            </div>
            
            {/* Ride Sharing Toggle */}
            <div className="flex items-center mb-4 p-3 bg-pink-50 rounded-lg border border-pink-200">
              <input 
                type="checkbox" 
                id="shareRide" 
                checked={isShared} 
                onChange={(e) => setIsShared(e.target.checked)} 
                className="w-5 h-5 text-pink-600 rounded focus:ring-pink-500 border-gray-300" 
              />
              <label htmlFor="shareRide" className="ml-3 text-sm font-medium text-gray-700 select-none cursor-pointer">
                Share this ride <span className="text-green-600 font-bold">(Save 20%)</span>
              </label>
            </div>
            
            {activeRide ? (
              <>
                <p className="text-center text-gray-600 mb-2">
                  Distance: {activeRide.distance} km (Approx. {activeRide.duration} mins)
                </p>
                <div className="space-y-3 mb-6">
                  {rideOptions.map((ride) => (
                    <div 
                      key={ride.name} 
                      onClick={() => setSelectedCab(ride.name)} 
                      className={`flex justify-between items-center p-3 rounded-md cursor-pointer border-2 transition-all
                        ${selectedCab === ride.name ? 'bg-pink-100 border-pink-500' : 'bg-white border-gray-200 hover:border-pink-300'}`}
                    >
                      <div>
                        <p className="font-bold text-gray-800">{ride.name}</p>
                        <p className="text-sm text-gray-500">{ride.description}</p>
                      </div>
                      <p className="font-bold text-lg text-gray-900">₹{activeRide.prices[ride.name]}</p>
                    </div>
                  ))}
                </div>
                <button 
                  onClick={handleRequestRide} 
                  className="w-full bg-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-700 transition duration-300"
                >
                  Request a {selectedCab}
                </button>
              </>
            ) : (
              <button 
                onClick={handleCalculateFare} 
                className="w-full bg-gray-800 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-900 transition duration-300"
              >
                Get Fares
              </button>
            )}
          </>
        )}
      </div>
      
      {/* Right Side Map */}
      <div className="w-full md:w-2/3 h-full">
        <Map 
          pickup={pickup}
          destination={destination}
          routePolyline={activeRide ? activeRide.routePolyline : null}
        />
      </div>
    </div>
  );
};

export default BookingPage;