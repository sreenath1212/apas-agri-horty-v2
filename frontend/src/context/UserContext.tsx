// frontend/src/context/UserContext.tsx
'use client'; // This directive is necessary for client-side components in the App Router

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

// Define the shape of your user profile data (matching your backend response)
interface User {
  id: string;
  name: string;
  email: string;
  phone_number: string;
  house_number: string;
  building_name: string;
  road_name: string;
  area: string;
  landmark: string | null; // Can be null
  post_office: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  registration_date: string;
  // Add any other user properties from your backend's /api/login or /api/users/profile response
}

// Define the shape of the context value that will be exposed
interface UserContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
  updateUser: (updatedUserData: User) => void; // Function to update user data in context
}

// Create the context with an initial undefined value
const UserContext = createContext<UserContextType | undefined>(undefined);

// Define props for the UserProvider
interface UserProviderProps {
  children: ReactNode; // ReactNode allows any valid React child (elements, strings, etc.)
}

// The UserProvider component that will wrap your application
export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Effect to load user and token from localStorage on initial component mount
  useEffect(() => {
    // Ensure this runs only in the browser environment
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          // Attempt to parse stored user data
          const parsedUser: User = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          setIsAuthenticated(true);
        } catch (e) {
          console.error("Failed to parse user data from localStorage:", e);
          // Clear potentially corrupted data
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
    }
  }, []); // Empty dependency array ensures this effect runs only once on mount

  // Function to be called upon successful login
  const login = (newToken: string, userData: User) => {
    setToken(newToken);
    setUser(userData);
    setIsAuthenticated(true);
    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
    }
  };

  // Function to be called for logging out
  const logout = () => {
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    // Clear from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  // Function to update user data in context (e.g., after profile update)
  const updateUser = (updatedUserData: User) => {
    setUser(updatedUserData);
    // Also update localStorage to keep it in sync
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(updatedUserData));
    }
  };

  // The value that will be provided to any component consuming the context
  const contextValue: UserContextType = {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    updateUser,
  };

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook to easily consume the UserContext in functional components
export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    // This error helps ensure the hook is used within the UserProvider
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};