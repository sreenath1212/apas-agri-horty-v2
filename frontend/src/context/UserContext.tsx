'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { loginUser as apiLoginUser, registerUser as apiRegisterUser } from '../lib/api'; // Alias imports

// Define the shape of our User
interface User {
  id: string;
  name: string;
  email: string;
  // Add other user profile fields as needed
}

// Define the shape of our UserContext
interface UserContextType {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean; // Add loading state for context initialization
}

// Create the context with default null values
const UserContext = createContext<UserContextType | undefined>(undefined);

// Create the UserProvider component
export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true); // Initial loading state

  useEffect(() => {
    // On initial load, try to retrieve token and user from localStorage
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      try {
        const parsedUser: User = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        setIsLoggedIn(true);
      } catch (e) {
        console.error("Failed to parse user from localStorage:", e);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false); // Context is initialized
  }, []);

  const login = async (email: string, password: string): Promise<User | null> => {
    try {
      const response = await apiLoginUser(email, password);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setToken(response.token);
      setUser(response.user);
      setIsLoggedIn(true);
      return response.user;
    } catch (error) {
      console.error('Login failed in context:', error);
      throw error; // Re-throw to be handled by UI component
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      await apiRegisterUser(name, email, password);
      return true; // Indicate success
    } catch (error) {
      console.error('Registration failed in context:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsLoggedIn(false);
  };

  const contextValue: UserContextType = {
    user,
    token,
    isLoggedIn,
    login,
    register,
    logout,
    loading,
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

// Custom hook to use the UserContext
export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}