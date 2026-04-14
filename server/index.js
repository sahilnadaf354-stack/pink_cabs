import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import User from './models/User.js';
import Ride from './models/Ride.js';
import axios from 'axios';
import twilio from 'twilio';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3001;

// --- CONFIGURATION ---

// 1. Twilio Setup (Graceful fallback if keys are missing)
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

// 2. Multer Setup (For Cancellation Images)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve the 'uploads' folder statically so frontend can access images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Ensure this folder exists
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});
const upload = multer({ storage: storage });

// 3. Middleware
app.use(cors());
app.use(express.json());


// --- ROUTES ---

// Root Route
app.get('/', (req, res) => {
  res.json({ message: 'Hello from the Pink Cabs backend! 👋' });
});

// --- AUTHENTICATION ---

app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const newUser = new User({ name: fullName, email, password: hashedPassword, role: 'passenger' });
    const savedUser = await newUser.save();
    
    res.status(201).json({ message: 'Registered successfully', user: { id: savedUser._id, name: savedUser.name, email: savedUser.email, role: savedUser.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/register-driver', async (req, res) => {
  try {
    const { fullName, email, password, phone, vehicleModel, vehicleNumber } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const newDriver = new User({
      name: fullName, email, password: hashedPassword, role: 'driver',
      phone, vehicleModel, vehicleNumber
    });
    const savedDriver = await newDriver.save();
    
    res.status(201).json({ message: 'Driver registered', user: { id: savedDriver._id, name: savedDriver.name, email: savedDriver.email, role: savedDriver.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    res.status(200).json({ message: 'Login successful', user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(200).json({ message: 'Reset link sent (simulated)' });

    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = token;
    user.passwordResetExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetLink = `http://localhost:5173/reset-password/${token}`;
    console.log('✅ Generated Password Reset Link:', resetLink);
    res.status(200).json({ message: 'Password reset link sent to console.' });
  } catch (error) {
    res.status(500).json({ message: 'Error processing request' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ message: 'Token invalid or expired' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error resetting password' });
  }
});

// --- RIDE MANAGEMENT ---

app.post('/api/rides/calculate-fare', async (req, res) => {
  try {
    const { pickup, destination, passengerId, isShared } = req.body;
    if (!pickup || !destination || !passengerId) return res.status(400).json({ message: 'Missing data' });

    const coords = `${pickup.lng},${pickup.lat};${destination.lng},${destination.lat}`;
    const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=polyline`;
    
    const osrmResponse = await axios.get(url);
    if (osrmResponse.data.code !== 'Ok') throw new Error('Route not found');

    const route = osrmResponse.data.routes[0];
    const distanceInKm = (route.distance / 1000).toFixed(2);
    const durationInMin = (route.duration / 60).toFixed(0);
    const BASE_FARE = 50;

    let prices = {
      'Pink Mini': Math.round(BASE_FARE + 12 * distanceInKm),
      'Pink Sedan': Math.round(BASE_FARE + 15 * distanceInKm),
      'Pink SUV': Math.round(BASE_FARE + 18 * distanceInKm),
    };

    // Apply 20% discount if Shared
    if (isShared) {
      prices['Pink Mini'] = Math.round(prices['Pink Mini'] * 0.8);
      prices['Pink Sedan'] = Math.round(prices['Pink Sedan'] * 0.8);
      prices['Pink SUV'] = Math.round(prices['Pink SUV'] * 0.8);
    }

    const newRide = new Ride({
      passenger: passengerId,
      pickup: { lat: pickup.lat, lng: pickup.lng },
      destination: { lat: destination.lat, lng: destination.lng },
      pickupAddress: pickup.address,
      destinationAddress: destination.address,
      distance: distanceInKm,
      duration: durationInMin,
      routePolyline: route.geometry,
      prices: prices,
      isShared: isShared,
      status: 'pending',
    });

    const savedRide = await newRide.save();
    res.status(200).json(savedRide);
  } catch (error) {
    res.status(500).json({ message: 'Error calculating fare' });
  }
});

app.post('/api/rides/request', async (req, res) => {
  try {
    const { rideId, selectedCab } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    ride.status = 'requested';
    ride.selectedCab = { name: selectedCab, price: ride.prices[selectedCab] };
    await ride.save();
    res.status(200).json(ride);
  } catch (error) {
    res.status(500).json({ message: 'Error requesting ride' });
  }
});

app.get('/api/rides/available', async (req, res) => {
  try {
    const availableRide = await Ride.findOne({ status: 'requested' })
      .populate('passenger', 'name')
      .sort({ createdAt: 1 });
    res.status(200).json(availableRide || null);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching rides' });
  }
});

app.post('/api/rides/accept', async (req, res) => {
  try {
    const { rideId, driverId } = req.body;
    const updatedRide = await Ride.findByIdAndUpdate(
      rideId, 
      { driver: driverId, status: 'accepted' }, 
      { new: true }
    ).populate('passenger', 'name').populate('driver', 'name vehicleModel vehicleNumber rating');
    
    if (!updatedRide) return res.status(404).json({ message: 'Ride not found' });
    res.status(200).json(updatedRide);
  } catch (error) {
    res.status(500).json({ message: 'Error accepting ride' });
  }
});

app.get('/api/rides/status/:rideId', async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId)
      .populate('driver', 'name vehicleModel vehicleNumber rating');
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    res.status(200).json(ride);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching status' });
  }
});

app.post('/api/rides/start', async (req, res) => {
  try {
    const { rideId, otp } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.otp !== otp) return res.status(400).json({ message: 'Incorrect OTP' });

    ride.status = 'in_progress';
    await ride.save();
    res.status(200).json(ride);
  } catch (error) {
    res.status(500).json({ message: 'Error starting ride' });
  }
});

app.post('/api/rides/complete', async (req, res) => {
  try {
    const ride = await Ride.findById(req.body.rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    ride.status = 'completed';
    await ride.save();
    res.status(200).json(ride);
  } catch (error) {
    res.status(500).json({ message: 'Error completing ride' });
  }
});

app.post('/api/rides/rate', async (req, res) => {
  try {
    const { rideId, rating } = req.body;
    const ride = await Ride.findById(rideId);
    ride.rating = rating;
    await ride.save();

    const driver = await User.findById(ride.driver);
    const rides = await Ride.find({ driver: ride.driver, status: 'completed', rating: { $exists: true } });
    driver.rating = rides.reduce((sum, r) => sum + r.rating, 0) / rides.length;
    await driver.save();
    
    res.status(200).json({ message: 'Rated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting rating' });
  }
});

app.get('/api/rides/history', async (req, res) => {
  try {
    const { userId, role } = req.query;
    let query = { status: 'completed' };
    if (role === 'passenger') query.passenger = userId;
    else query.driver = userId;

    const rides = await Ride.find(query)
      .populate(role === 'passenger' ? 'driver' : 'passenger', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(rides);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching history' });
  }
});

// --- CANCELLATION (With Image Upload) ---
app.post('/api/rides/cancel', upload.single('image'), async (req, res) => {
  try {
    const { rideId, reason, cancelledBy } = req.body;
    const imagePath = req.file ? req.file.path : null;

    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    ride.status = 'cancelled';
    ride.cancellationReason = reason;
    ride.cancellationImage = imagePath;
    ride.cancelledBy = cancelledBy;
    await ride.save();

    console.log(`✅ Ride ${rideId} cancelled by ${cancelledBy}. Image: ${imagePath}`);
    res.status(200).json({ message: 'Ride cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling ride:', error);
    res.status(500).json({ message: 'Error cancelling ride' });
  }
});

// --- SOS ENDPOINT (Real SMS) ---
app.post('/api/rides/sos', async (req, res) => {
  try {
    const { rideId, source } = req.body;
    const ride = await Ride.findById(rideId)
      .populate('passenger', 'name')
      .populate('driver', 'name vehicleNumber');
    
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    const messageBody = `🚨 SOS ALERT! ${source === 'driver' ? 'Driver' : 'Passenger'} needs help!
Name: ${source === 'driver' ? ride.driver.name : ride.passenger.name}
Location: ${ride.pickupAddress}
Vehicle: ${ride.driver ? ride.driver.vehicleNumber : 'N/A'}`;

    console.log("\n" + messageBody + "\n");

    if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
        // Replace with verified number
        const emergencyNumber = '+919999999999'; 
        await twilioClient.messages.create({ body: messageBody, from: process.env.TWILIO_PHONE_NUMBER, to: emergencyNumber });
    }
    res.status(200).json({ message: 'SOS Alert Sent!' });
  } catch (error) {
    console.error('SOS Error:', error);
    res.status(200).json({ message: 'SOS Alert logged locally (SMS failed).' }); 
  }
});

// --- ADMIN ROUTES ---

// 1. Create Admin
app.post('/api/admin/create', async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) return res.status(400).json({ message: 'Admin exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newAdmin = new User({ name: fullName, email, password: hashedPassword, role: 'admin' });
    await newAdmin.save();
    res.status(201).json({ message: 'Admin created' });
  } catch (error) { res.status(500).json({ message: 'Error creating admin' }); }
});

// 2. Get All Rides
app.get('/api/admin/rides', async (req, res) => {
  try {
    const rides = await Ride.find().populate('passenger', 'name email').populate('driver', 'name vehicleNumber').sort({ createdAt: -1 });
    res.status(200).json(rides);
  } catch (error) { res.status(500).json({ message: 'Error fetching rides' }); }
});

// 3. Get All Users
app.get('/api/admin/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) { res.status(500).json({ message: 'Error fetching users' }); }
});


// --- SERVER STARTUP ---
const startServer = () => {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
  });
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully!');
    startServer(); 
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};
connectDB();