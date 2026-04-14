import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);
const API_URL = 'http://localhost:3001/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = async (loginData) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      setUser(data.user);
      console.log('AuthContext: User state set', data.user);
      return data;
    } catch (error) {
      console.error("AuthContext Error during login:", error);
      throw error; // Re-throw the error so the component can catch it
    }
  };

  const register = async (userData) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (!response.ok) throw new Error('Registration failed');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error during registration:", error);
      return null;
    }
  };

  const logout = () => {
    setUser(null);
  };

  const value = { user, isLoggedIn: !!user, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};