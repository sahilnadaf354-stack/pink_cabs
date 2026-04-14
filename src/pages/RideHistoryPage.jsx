import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:3001/api';

const RideHistoryPage = () => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return; // Wait until user data is loaded

      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/rides/history?userId=${user.id}&role=${user.role}`);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch history');
        }
        
        setRides(data);
      } catch (error) {
        console.error("Error fetching ride history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]); // Re-run when user is available

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Ride History</h1>
      
      {loading && <p>Loading history...</p>}

      {!loading && rides.length === 0 && (
        <p className="text-gray-600">You have no completed rides.</p>
      )}

      {!loading && rides.length > 0 && (
        <div className="space-y-4">
          {rides.map((ride) => (
            <div key={ride._id} className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">
                  {new Date(ride.createdAt).toLocaleDateString()}
                </p>
                <p className="font-semibold">{ride.pickupAddress}</p>
                <p className="text-sm text-gray-500">to</p>
                <p className="font-semibold">{ride.destinationAddress}</p>
                <p className="text-sm text-gray-600 mt-2">
                  {user.role === 'passenger' ? 'Driver: ' : 'Passenger: '}
                  <span className="font-medium">
                    {user.role === 'passenger' ? ride.driver?.name : ride.passenger?.name}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-pink-600">
                  ₹{ride.selectedCab.price}
                </p>
                {ride.rating && (
                  <p className="text-lg text-gray-500">{ride.rating} ⭐</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RideHistoryPage;