import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3001/api';

const AdminDashboardPage = () => {
  const [rides, setRides] = useState([]);
  const [users, setUsers] = useState([]);
  const [view, setView] = useState('rides'); // 'rides' or 'users'
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if not admin
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    // Fetch Rides
    fetch(`${API_URL}/admin/rides`)
      .then(res => res.json())
      .then(data => setRides(data))
      .catch(err => console.error(err));

    // Fetch Users
    fetch(`${API_URL}/admin/users`)
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.error(err));
  }, [user, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Admin Header */}
      <header className="bg-gray-800 text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">🛡️ Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span>Welcome, Admin {user?.name}</span>
            <button onClick={handleLogout} className="bg-red-600 px-4 py-1 rounded hover:bg-red-700 text-sm">Sign Out</button>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-6">
        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          <button onClick={() => setView('rides')} className={`px-6 py-3 rounded-lg font-bold shadow ${view === 'rides' ? 'bg-pink-600 text-white' : 'bg-white text-gray-700'}`}>
            🚖 All Rides ({rides.length})
          </button>
          <button onClick={() => setView('users')} className={`px-6 py-3 rounded-lg font-bold shadow ${view === 'users' ? 'bg-pink-600 text-white' : 'bg-white text-gray-700'}`}>
            👥 All Users ({users.length})
          </button>
        </div>

        {/* RIDES TABLE */}
        {view === 'rides' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="py-3 px-4 text-left">Date</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-left">Passenger</th>
                  <th className="py-3 px-4 text-left">Driver</th>
                  <th className="py-3 px-4 text-left">Route</th>
                  <th className="py-3 px-4 text-left">Cancellation Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rides.map(ride => (
                  <tr key={ride._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm">{new Date(ride.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold 
                        ${ride.status === 'completed' ? 'bg-green-100 text-green-800' : 
                          ride.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                        {ride.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">{ride.passenger?.name}</td>
                    <td className="py-3 px-4">{ride.driver?.name || '-'}</td>
                    <td className="py-3 px-4 text-xs text-gray-600 max-w-xs truncate">
                      {ride.pickupAddress} ➝ {ride.destinationAddress}
                    </td>
                    <td className="py-3 px-4">
                      {ride.cancellationImage ? (
                        <a 
                          href={`http://localhost:3001/${ride.cancellationImage}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-semibold flex items-center"
                        >
                          📷 View Photo
                        </a>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                      {ride.cancellationReason && (
                        <div className="text-xs text-red-600 mt-1">Reason: {ride.cancellationReason}</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* USERS TABLE */}
        {view === 'users' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="py-3 px-4 text-left">Name</th>
                  <th className="py-3 px-4 text-left">Email</th>
                  <th className="py-3 px-4 text-left">Role</th>
                  <th className="py-3 px-4 text-left">Rating</th>
                  <th className="py-3 px-4 text-left">Phone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(user => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{user.name}</td>
                    <td className="py-3 px-4 text-gray-600">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : user.role === 'driver' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-yellow-600 font-bold">{user.role === 'driver' ? `${user.rating?.toFixed(1)} ★` : '-'}</td>
                    <td className="py-3 px-4 text-sm">{user.phone || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;