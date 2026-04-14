import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import DriverRegisterPage from './pages/DriverRegisterPage.jsx';
import DriverDashboardPage from './pages/DriverDashboardPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import RideHistoryPage from './pages/RideHistoryPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'; // 1. Import

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/register-driver', element: <DriverRegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password/:token', element: <ResetPasswordPage /> },
      {
        path: '/dashboard',
        element: (<ProtectedRoute><BookingPage /></ProtectedRoute>),
      },
      {
        path: '/driver-dashboard',
        element: (<ProtectedRoute><DriverDashboardPage /></ProtectedRoute>),
      },
      {
        path: '/history',
        element: (<ProtectedRoute><RideHistoryPage /></ProtectedRoute>),
      },
      {
        path: '/admin-dashboard', // 2. Add Admin Route
        element: (<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>),
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);