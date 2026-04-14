import React from 'react';

const HowItWorks = () => {
  // Array to hold the steps data for easy mapping
  const steps = [
    {
      emoji: '📱',
      title: '1. Request a Ride',
      description: 'Enter your destination and choose your ride. See the fare upfront.',
    },
    {
      emoji: '🚗',
      title: '2. Get Your Driver',
      description: 'We’ll connect you with a nearby woman driver. Track her arrival in real-time.',
    },
    {
      emoji: '✅',
      title: '3. Arrive Safely',
      description: 'Enjoy a safe journey to your destination. Pay with cash or your digital wallet.',
    },
  ];

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
          Booking a Ride is Easy
        </h2>
        <p className="text-gray-600 mb-12 max-w-2xl mx-auto">
          Just a few simple steps to begin your safe journey with Pink Cabs.
        </p>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="bg-pink-50 p-8 rounded-xl shadow-lg transform hover:-translate-y-2 transition-transform duration-300">
              <div className="text-5xl mb-4">{step.emoji}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{step.title}</h3>
              <p className="text-gray-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;