import mongoose from 'mongoose';

const rideSchema = new mongoose.Schema({
  passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { 
    type: String, 
    enum: ['pending', 'requested', 'accepted', 'in_progress', 'completed', 'cancelled'], 
    default: 'pending' 
  },
  pickup: { lat: Number, lng: Number },
  destination: { lat: Number, lng: Number },
  pickupAddress: { type: String },
  destinationAddress: { type: String },
  distance: { type: Number },
  duration: { type: Number },
  routePolyline: { type: String },
  prices: {
    'Pink Mini': Number,
    'Pink Sedan': Number,
    'Pink SUV': Number,
  },
  selectedCab: { name: String, price: Number },
  otp: { type: String, default: () => Math.floor(1000 + Math.random() * 9000).toString() },
  rating: { type: Number, min: 1, max: 5 },

  // --- NEW FIELDS ---
  isShared: { type: Boolean, default: false },
  cancellationReason: { type: String },
  cancellationImage: { type: String }, // Path to the uploaded image
  cancelledBy: { type: String },
  // ------------------

}, { timestamps: true });

const Ride = mongoose.model('Ride', rideSchema);

export default Ride;