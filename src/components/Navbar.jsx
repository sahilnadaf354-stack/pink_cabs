import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { isLoggedIn, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-pink-600 text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold tracking-wider">Pink Cabs 🚕</Link>
        
        <ul className="hidden md:flex items-center space-x-8">
          <li><Link to="/" className="hover:text-pink-200">Home</Link></li>
          
          {isLoggedIn && user.role === 'passenger' && (
            <li><Link to="/dashboard" className="hover:text-pink-200">Dashboard</Link></li>
          )}
          {isLoggedIn && user.role === 'driver' && (
            <li><Link to="/driver-dashboard" className="hover:text-pink-200">Dashboard</Link></li>
          )}
          {isLoggedIn && (
            <li><Link to="/history" className="hover:text-pink-200">Ride History</Link></li>
          )}

        </ul>

        <div className="flex items-center space-x-4">
          {isLoggedIn ? (
            <>
              <span className="font-medium">Hi, {user?.name}</span>
              <button 
                onClick={handleLogout}
                className="bg-white text-pink-600 font-semibold py-2 px-5 rounded-full hover:bg-pink-100"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              className="bg-white text-pink-600 font-semibold py-2 px-5 rounded-full hover:bg-pink-100"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;