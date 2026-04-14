import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Hero from '../components/Hero';
import HowItWorks from '../components/HowItWorks';
import SafetyFeatures from '../components/SafetyFeatures';

const HomePage = () => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  // This effect will run whenever the login status changes
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/dashboard', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  // If the user is logged out, show the marketing page.
  // If they are logged in, this component will redirect them before rendering anything.
  return (
    <>
      <Hero />
      <HowItWorks />
      <SafetyFeatures />
    </>
  );
};

export default HomePage;