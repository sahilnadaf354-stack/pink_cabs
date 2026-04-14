import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    // The keys here (`fullName`, `email`, `password`) must match what the backend expects
    const userData = { fullName, email, password };
    const result = await register(userData); 
    
    if (result) {
      alert('Registration successful! Please sign in to continue.');
      navigate('/login'); 
    } else {
      alert("Registration failed. This email may already be in use.");
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Create your Account</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-pink-600 hover:text-pink-500">Sign in</Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div><input name="fullname" type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300" placeholder="Full name"/></div>
            <div><input name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300" placeholder="Email address"/></div>
            <div><input name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300" placeholder="Password"/></div>
          </div>
          <div><button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-pink-600 hover:bg-pink-700">Sign up</button></div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;