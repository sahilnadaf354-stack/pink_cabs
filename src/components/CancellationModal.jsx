import React, { useState } from 'react';

const CancellationModal = ({ role, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');
  const [image, setImage] = useState(null);
  
  const reasons = role === 'passenger' 
    ? ["Driver is late", "Driver is male (Safety Concern)", "Changed my mind", "Found another ride"]
    : ["Passenger not found", "Vehicle issue", "Safety Concern", "Emergency"];

  const handleSubmit = () => {
    if (!reason) return alert("Please select or type a reason.");
    onConfirm(reason, image);
  };

  return (
    // FIX: Increased z-index to 9999 to be higher than Leaflet map (which is usually 400-1000)
    <div className="fixed inset-0 bg-black bg-opacity-75 z-[9999] flex justify-center items-center p-4">
      
      {/* The modal box itself */}
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-md relative z-[10000]">
        
        {/* Close button (X) */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl font-bold"
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold text-gray-800 mb-4">Cancel Ride</h2>
        <p className="text-gray-600 mb-4">Please select a reason for cancellation:</p>
        
        <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
          {reasons.map((r) => (
            <label key={r} className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-pink-50 transition-colors">
              <input 
                type="radio" 
                name="reason" 
                value={r} 
                checked={reason === r} 
                onChange={(e) => setReason(e.target.value)}
                className="text-pink-600 focus:ring-pink-500 h-4 w-4"
              />
              <span className="text-gray-700">{r}</span>
            </label>
          ))}
        </div>

        <textarea
          className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-pink-500 focus:outline-none resize-none"
          placeholder="Other reason..."
          rows="3"
          value={reasons.includes(reason) ? '' : reason}
          onChange={(e) => setReason(e.target.value)}
        />
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Evidence (Optional)</label>
          <input 
            type="file" 
            accept="image/*" 
            onChange={(e) => setImage(e.target.files[0])} 
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-pink-50 file:text-pink-700
              hover:file:bg-pink-100"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t">
          <button 
            onClick={onClose} 
            className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
          >
            Back
          </button>
          <button 
            onClick={handleSubmit}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold shadow-md transition-colors"
          >
            Confirm Cancellation
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancellationModal;