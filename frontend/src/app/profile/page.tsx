// frontend/src/app/profile/page.tsx (relevant parts)
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { fetchUserProfile, updateUserProfile } from '../../lib/api';
import { useUser } from '../../context/UserContext'; // Import useUser hook

// UserProfile interface (should be consistent with context)
interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone_number: string;
  house_number: string;
  building_name: string;
  road_name: string;
  area: string;
  landmark: string | null;
  post_office: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  registration_date: string;
}

const ProfilePage: React.FC = () => {
  const router = useRouter();
  const { user, isAuthenticated, logout, updateUser } = useUser(); // Get context values
  const [loading, setLoading] = useState(true); // Initial loading for fetching from backend
  const [submitting, setSubmitting] = useState(false); // For form submission
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // State for editable fields, initialized from context user if available
  const [name, setName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '');
  // ... and all other address fields, initialized similarly

  // Initialize form fields when user data from context becomes available
  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhoneNumber(user.phone_number);
      setHouseNumber(user.house_number || '');
      setBuildingName(user.building_name || '');
      setRoadName(user.road_name || '');
      setArea(user.area || '');
      setLandmark(user.landmark || '');
      setPostOffice(user.post_office || '');
      setCity(user.city || '');
      setState(user.state || '');
      setPostalCode(user.postal_code || '');
      setCountry(user.country || '');
    }
  }, [user]); // Re-run when `user` object in context changes

  // Authentication check and initial data fetch (from backend)
  useEffect(() => {
    if (!isAuthenticated) { // Check isAuthenticated from context
      router.push('/login');
      return;
    }

    // If user data is already in context, we might not need to fetch immediately
    // unless we want to ensure the latest data from the backend
    if (user) {
        setLoading(false); // If user is already loaded from context/localStorage, no need for API fetch loading state
        return;
    }

    const getUserProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchUserProfile(); // This fetches from backend using token
        updateUser(data.user); // Update context and localStorage
      } catch (err: any) {
        console.error("Error fetching profile:", err);
        setError(err.message || 'Failed to fetch profile.');
        // If unauthorized, context's isAuthenticated will be false, triggering redirect
      } finally {
        setLoading(false);
      }
    };

    getUserProfile(); // Call the fetch function
  }, [isAuthenticated, router, user, updateUser]); // Dependencies

  // Handler for updating profile
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    const updatedData = {
      name,
      phone_number: phoneNumber,
      house_number: houseNumber,
      building_name: buildingName,
      road_name: roadName,
      area,
      landmark,
      post_office: postOffice,
      city,
      state,
      postal_code: postalCode,
      country,
    };

    try {
      const data = await updateUserProfile(updatedData);
      updateUser(data.user); // Update context and localStorage with new data
      setSuccessMessage('Profile updated successfully!');
    } catch (err: any) {
      console.error("Error updating profile:", err);
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  // Handler for logout (uses context's logout function)
  const handleLogout = () => {
    logout(); // Calls context's logout function
    router.push('/login');
  };

  if (loading || !isAuthenticated) { // Still loading or not authenticated (will redirect if not)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-gray-700">Loading profile...</p>
      </div>
    );
  }

  if (error && !user) { // Show error if no user data was loaded
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <p className="text-red-600 text-lg">Error: {error}</p>
        <button
          onClick={handleLogout}
          className="ml-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
        >
          Go to Login
        </button>
      </div>
    );
  }

  // If user is null here, it means isAuthenticated was true, but user data failed to load
  if (!user) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <p className="text-gray-700">User data could not be loaded. Please try logging in again.</p>
            <button
                onClick={handleLogout}
                className="ml-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
            >
                Login
            </button>
        </div>
    );
  }


  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full space-y-8 bg-white p-10 rounded-lg shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-extrabold text-gray-900">
            My Profile
          </h2>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Logout
          </button>
        </div>

        {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
        {successMessage && <p className="mt-2 text-center text-sm text-green-600">{successMessage}</p>}

        <form className="space-y-6" onSubmit={handleUpdateProfile}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Non-editable fields */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 block w-full bg-gray-50 border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 cursor-not-allowed">
                {user.email}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Registration Date</label>
              <p className="mt-1 block w-full bg-gray-50 border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 cursor-not-allowed">
                {new Date(user.registration_date).toLocaleDateString()}
              </p>
            </div>

            {/* Editable fields */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                id="name"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="tel"
                id="phone_number"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="houseNumber" className="block text-sm font-medium text-gray-700">House Number</label>
              <input type="text" id="houseNumber" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={houseNumber} onChange={(e) => setHouseNumber(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="buildingName" className="block text-sm font-medium text-gray-700">Building Name</label>
              <input type="text" id="buildingName" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={buildingName} onChange={(e) => setBuildingName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="roadName" className="block text-sm font-medium text-gray-700">Road Name</label>
              <input type="text" id="roadName" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={roadName} onChange={(e) => setRoadName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="area" className="block text-sm font-medium text-gray-700">Area</label>
              <input type="text" id="area" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={area} onChange={(e) => setArea(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="landmark" className="block text-sm font-medium text-gray-700">Landmark (Optional)</label>
              <input type="text" id="landmark" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
            </div>
            <div>
              <label htmlFor="postOffice" className="block text-sm font-medium text-gray-700">Post Office</label>
              <input type="text" id="postOffice" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={postOffice} onChange={(e) => setPostOffice(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
              <input type="text" id="city" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700">State</label>
              <input type="text" id="state" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={state} onChange={(e) => setState(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700">Postal Code</label>
              <input type="text" id="postalCode" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700">Country</label>
              <input type="text" id="country" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" value={country} onChange={(e) => setCountry(e.target.value)} required />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;