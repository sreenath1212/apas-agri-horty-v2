'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '../../context/UserContext';
import { fetchUserProfile, updateUserProfile } from '../../lib/api';

// Define the shape of our User for the profile page
interface UserProfile {
  id: string;
  name: string;
  email: string;
  address?: string; // Optional fields
  phone_number?: string; // Optional fields
  registration_date: string;
}

export default function ProfilePage() {
  const { user: loggedInUser, isLoggedIn, loading: userContextLoading, logout } = useUser();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    // Redirect if not logged in after user context loads
    if (!userContextLoading && !isLoggedIn) {
      router.push('/login');
      return;
    }

    // Fetch profile if logged in
    if (isLoggedIn && loggedInUser) {
      const getProfile = async () => {
        try {
          setLoading(true);
          const data = await fetchUserProfile();
          setProfile(data);
          setName(data.name || '');
          setAddress(data.address || '');
          setPhoneNumber(data.phone_number || '');
        } catch (err: any) {
          setError(err.message || 'Failed to load profile.');
          // If token expired/invalid, force logout
          if (err.message.includes('token failed') || err.message.includes('no token')) {
            logout();
            router.push('/login');
          }
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      getProfile();
    }
  }, [isLoggedIn, userContextLoading, loggedInUser, logout, router]); // Re-run if these dependencies change

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const updatedData = { name, address, phone_number: phoneNumber };
      const response = await updateUserProfile(updatedData);
      setProfile(response.user); // Update local state with fresh data from backend
      setSuccessMessage('Profile updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (userContextLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-gray-700">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-xl text-red-600">Error: {error}</p>
      </div>
    );
  }

  if (!profile) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-100">
              <p className="text-xl text-gray-500">No profile data found. Please log in.</p>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex justify-center items-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
        <h1 className="text-3xl font-bold text-center text-green-700 mb-6">User Profile</h1>

        {successMessage && (
          <p className="text-green-600 text-center mb-4">{successMessage}</p>
        )}
        {error && (
          <p className="text-red-500 text-center mb-4">{error}</p>
        )}

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address (Read-only)</label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed sm:text-sm"
              value={profile.email}
              readOnly
              disabled
            />
          </div>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              id="name"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-700">Address</label>
            <textarea
              id="address"
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            ></textarea>
          </div>
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700">Phone Number</label>
            <input
              type="tel"
              id="phoneNumber"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-300"
            disabled={loading}
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}