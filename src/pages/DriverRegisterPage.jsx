import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:3001/api';

const DriverRegisterPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    vehicleModel: '',
    vehicleNumber: '',
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/auth/register-driver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData), // Send the full form data object
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      alert('Driver registration successful! Please sign in to continue.');
      navigate('/login');
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.message);
    }
  };

  return (
    <div className="bg-pink-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
            Become a Pink Cabs Driver
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input type="text" name="fullName" placeholder="Full Name" onChange={handleChange} required className="p-3 border rounded-md focus:ring-pink-500 focus:border-pink-500" />
              <input type="email" name="email" placeholder="Email Address" onChange={handleChange} required className="p-3 border rounded-md focus:ring-pink-500 focus:border-pink-500" />
              <input type="tel" name="phone" placeholder="Phone Number" onChange={handleChange} required className="p-3 border rounded-md focus:ring-pink-500 focus:border-pink-500" />
              <input type="password" name="password" placeholder="Password" onChange={handleChange} required className="p-3 border rounded-md focus:ring-pink-500 focus:border-pink-500" />
              <input type="text" name="vehicleModel" placeholder="Vehicle Model (e.g., Maruti Swift)" onChange={handleChange} required className="p-3 border rounded-md focus:ring-pink-500 focus:border-pink-500" />
              <input type="text" name="vehicleNumber" placeholder="Vehicle Number (e.g., KA 01 AB 1234)" onChange={handleChange} required className="p-3 border rounded-md focus:ring-pink-500 focus:border-pink-500" />
            </div>
            {/* Note: File uploads are still for UI only at this stage */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ID Proof (Aadhaar, PAN, etc.)</label>
              <input type="file" required className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Driver's License</label>
              <input type="file" required className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-100 file:text-pink-700 hover:file:bg-pink-200"/>
            </div>
            <button type="submit" className="w-full bg-pink-600 text-white font-bold py-3 rounded-lg hover:bg-pink-700 transition duration-300">
              Register as Driver
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DriverRegisterPage;