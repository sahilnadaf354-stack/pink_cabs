import React from 'react';

const SafetyFeatures = () => {
  // Array of safety features for easy rendering
  const features = [
    {
      icon: '👩‍✈️',
      title: 'Verified Women Drivers',
      description: 'All our drivers undergo a strict background check and KYC verification for your peace of mind.',
    },
    {
      icon: '🗺️',
      title: 'Live Ride Tracking',
      description: 'Track your ride in real-time on the map and share your journey details with loved ones.',
    },
    {
      icon: '🆘',
      title: 'SOS Emergency Button',
      description: 'In case of an emergency, tap the SOS button to alert your pre-set contacts and our support team.',
    },
    {
      icon: '🚨',
      title: 'Off-Route Alerts',
      description: 'Receive an instant alert with a loud notification if the driver deviates from the suggested route.',
    },
  ];

  return (
    <section className="bg-pink-50 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Your Safety, Our Priority
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We've integrated multiple features to ensure every ride you take is secure and comfortable.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SafetyFeatures;