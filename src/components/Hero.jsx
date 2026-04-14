import React from 'react';
// We'll add an image later. Let's create the assets/images folder now.
// Create an 'images' folder inside 'src/assets/'

const Hero = () => {
  return (
    // Hero container with a subtle background pattern or image in the future
    <div className="bg-pink-100">
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          
          {/* Left Side: Text Content */}
          <div className="text-center md:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800 mb-4 leading-tight">
              Safe Rides, Empowered Journeys.
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Welcome to Pink Cabs — a ride-hailing service exclusively for women, driven by women.
            </p>
          </div>

          {/* Right Side: Booking Card */}
          <div className="bg-white rounded-xl shadow-2xl p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Book a Ride Now</h2>
            <form className="space-y-4">
              {/* Pickup Location Input */}
              <div className="relative">
                <label htmlFor="pickup" className="block text-sm font-medium text-gray-700">Pickup Location</label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">📍</span>
                  </div>
                  <input
                    id="pickup"
                    type="text"
                    placeholder="Enter pickup address"
                    className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
              
              {/* Destination Input */}
              <div className="relative">
                <label htmlFor="destination" className="block text-sm font-medium text-gray-700">Destination</label>
                 <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">🏁</span>
                  </div>
                  <input
                    id="destination"
                    type="text"
                    placeholder="Enter drop-off address"
                    className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>
              
              {/* Find Ride Button */}
              <button type="submit" className="w-full bg-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-pink-700 transition duration-300 text-lg">
                Find My Ride
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Hero;