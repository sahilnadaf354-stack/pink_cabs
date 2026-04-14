import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    // --- ADD 'admin' TO THIS LIST ---
    enum: ['passenger', 'driver', 'admin'], 
    // -------------------------------
    default: 'passenger',
  },
  phone: { type: String },
  vehicleModel: { type: String },
  vehicleNumber: { type: String },
  rating: { type: Number, default: 5.0 },
  passwordResetToken: { type: String },
  passwordResetExpires: { type: Date },
  emergencyContact: { type: String, default: '+919999999999' },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);

export default User;