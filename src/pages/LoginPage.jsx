import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleUI, setRoleUI] = useState('passenger'); 
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await login({ email, password });
      const userRoleFromDB = result.user.role;

      // Allow admin to login regardless of the UI toggle
      if (userRoleFromDB === 'admin') {
        navigate('/admin-dashboard');
        return;
      }

      if (userRoleFromDB !== roleUI) {
        alert(`Login failed. This account is registered as a ${userRoleFromDB}, not a ${roleUI}.`);
        return;
      }
      if (userRoleFromDB === 'passenger') navigate('/dashboard');
      else if (userRoleFromDB === 'driver') navigate('/driver-dashboard');

    } catch (error) {
      console.error('Login page error:', error);
      alert(`Login failed: ${error.message}`);
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Sign in</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            {roleUI === 'passenger' ? (
              <Link to="/register" className="font-medium text-pink-600 hover:text-pink-500">Register as a Passenger</Link>
            ) : (
              <Link to="/register-driver" className="font-medium text-pink-600 hover:text-pink-500">Register as a Driver</Link>
            )}
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="flex justify-center space-x-4 mb-4">
            <button type="button" onClick={() => setRoleUI('passenger')} className={`px-4 py-2 rounded-md font-semibold ${roleUI === 'passenger' ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-700'}`}>I'm a Passenger</button>
            <button type="button" onClick={() => setRoleUI('driver')} className={`px-4 py-2 rounded-md font-semibold ${roleUI === 'driver' ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-700'}`}>I'm a Driver</button>
          </div>
          <div className="rounded-md shadow-sm -space-y-px">
            <div><input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md" placeholder="Email address" /></div>
            <div><input name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md" placeholder="Password" /></div>
          </div>
          <div className="flex items-center justify-end text-sm">
            <Link to="/forgot-password" className="font-medium text-pink-600 hover:text-pink-500">Forgot your password?</Link>
          </div>
          <div>
            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700">Sign in</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;