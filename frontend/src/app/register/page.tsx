// frontend/src/app/register/page.tsx
'use client'; // This directive is necessary for client-side components in the App Router

import React, { useState } from 'react';
import { useRouter } from 'next/navigation'; // Use 'next/navigation' for App Router
import Link from 'next/link'; // For linking to other pages

import {
  sendRegistrationOtp,
  verifyEmailOtp,
  registerUser,
} from '../../lib/api'; // Adjust the path if your lib directory is elsewhere

const RegisterPage: React.FC = () => {
  const router = useRouter();

  // Step 1: Basic Information
  const [currentStep, setCurrentStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(''); // Changed to phoneNumber for consistency

  // Step 2: OTP Verification
  const [otp, setOtp] = useState('');

  // Step 3: Password and Address Details
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [roadName, setRoadName] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState(''); // Optional
  const [postOffice, setPostOffice] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  // General UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [tempRegId, setTempRegId] = useState<string | null>(null); // To store the ID from step 1

  // Handler for Step 1: Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    // Basic client-side validation
    if (!name || !email || !phoneNumber) {
      setError('Please fill in all basic information fields.');
      setLoading(false);
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Invalid email format.');
      setLoading(false);
      return;
    }
    // Basic phone number validation, adjust regex if needed
    if (!/^\+?[0-9]{7,15}$/.test(phoneNumber)) {
      setError('Invalid phone number format. Include country code (e.g., +919876543210).');
      setLoading(false);
      return;
    }


    try {
      const data = await sendRegistrationOtp(name, email, phoneNumber);
      setTempRegId(data.tempRegId); // Store the tempRegId from the backend
      setSuccessMessage(data.message);
      setCurrentStep(2); // Move to OTP verification step
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handler for Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!tempRegId) {
      setError('Registration session not initiated or expired. Please go back to step 1.');
      setLoading(false);
      return;
    }
    if (!otp || otp.length !== 6) { // Basic OTP length check
        setError('Please enter a 6-digit OTP.');
        setLoading(false);
        return;
    }

    try {
      const data = await verifyEmailOtp(tempRegId, otp);
      setSuccessMessage(data.message);
      setCurrentStep(3); // Move to password and address step
    } catch (err: any) {
      setError(err.message || 'OTP verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handler for Step 3: Final Registration
  const handleFinalRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!tempRegId) {
      setError('Registration session expired. Please restart the process from step 1.');
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }
    if (password.length < 6) { // Basic password strength
        setError('Password must be at least 6 characters long.');
        setLoading(false);
        return;
    }
    // Basic address validation (can be more robust)
    if (!houseNumber || !buildingName || !roadName || !area || !postOffice || !city || !state || !postalCode || !country) {
        setError('Please fill in all required address fields.');
        setLoading(false);
        return;
    }


    try {
      const data = await registerUser(
        tempRegId,
        password,
        houseNumber,
        buildingName,
        roadName,
        area,
        landmark, // Optional, can be empty string
        postOffice,
        city,
        state,
        postalCode,
        country
      );
      setSuccessMessage(data.message + ' You can now log in!');
      setTimeout(() => {
        router.push('/login'); // Redirect to login page after successful registration
      }, 2000); // Redirect after 2 seconds
    } catch (err: any) {
      setError(err.message || 'Final registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-lg shadow-xl">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Register New Account
        </h2>

        {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
        {successMessage && <p className="mt-2 text-center text-sm text-green-600">{successMessage}</p>}

        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <form className="mt-8 space-y-6" onSubmit={handleSendOtp}>
            <p className="text-center text-gray-600">Step 1 of 3: Your Basic Details</p>
            <div>
              <label htmlFor="name" className="sr-only">Name</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="phone-number" className="sr-only">Phone Number</label>
              <input
                id="phone-number"
                name="phone_number"
                type="tel" // Use tel type for phone numbers
                autoComplete="tel"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Phone Number (e.g., +919876543210)"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                disabled={loading}
              >
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: OTP Verification */}
        {currentStep === 2 && (
          <form className="mt-8 space-y-6" onSubmit={handleVerifyOtp}>
            <p className="text-center text-gray-600">Step 2 of 3: Verify Your Email</p>
            <p className="text-center text-sm text-gray-500">An OTP has been sent to {email}. Please check your inbox (and spam folder).</p>
            <div>
              <label htmlFor="otp" className="sr-only">OTP</label>
              <input
                id="otp"
                name="otp"
                type="text"
                autoComplete="off"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
              />
            </div>
            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
            <div className="text-center">
                <button
                    type="button"
                    onClick={() => {
                        setCurrentStep(1); // Go back to step 1
                        setTempRegId(null); // Clear tempRegId to allow re-sending OTP
                        setSuccessMessage(null);
                        setError(null);
                        setOtp(''); // Clear OTP field
                    }}
                    className="text-sm font-medium text-green-600 hover:text-green-500"
                    disabled={loading}
                >
                    Back to Basic Info
                </button>
            </div>
          </form>
        )}

        {/* Step 3: Password and Address Details */}
        {currentStep === 3 && (
          <form className="mt-8 space-y-6" onSubmit={handleFinalRegister}>
            <p className="text-center text-gray-600">Step 3 of 3: Set Password & Address</p>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="sr-only">Confirm Password</label>
              <input
                id="confirm-password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <h3 className="text-lg font-bold text-gray-800 pt-4 pb-2 border-t border-gray-200 mt-4">Address Details</h3>
            <div className="space-y-2">
                <input type="text" id="houseNumber" placeholder="House Number" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={houseNumber} onChange={(e) => setHouseNumber(e.target.value)} />
                <input type="text" id="buildingName" placeholder="Building Name" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={buildingName} onChange={(e) => setBuildingName(e.target.value)} />
                <input type="text" id="roadName" placeholder="Road Name" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={roadName} onChange={(e) => setRoadName(e.target.value)} />
                <input type="text" id="area" placeholder="Area" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={area} onChange={(e) => setArea(e.target.value)} />
                <input type="text" id="landmark" placeholder="Landmark (Optional)" className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
                <input type="text" id="postOffice" placeholder="Post Office" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={postOffice} onChange={(e) => setPostOffice(e.target.value)} />
                <input type="text" id="city" placeholder="City" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={city} onChange={(e) => setCity(e.target.value)} />
                <input type="text" id="state" placeholder="State" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={state} onChange={(e) => setState(e.target.value)} />
                <input type="text" id="postalCode" placeholder="Postal Code" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                <input type="text" id="country" placeholder="Country" required className="relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" value={country} onChange={(e) => setCountry(e.target.value)} />
            </div>

            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Complete Registration'}
              </button>
            </div>
          </form>
        )}

        {currentStep !== 3 && ( // Show login link for step 1 and 2
            <div className="text-sm text-center mt-4">
                <Link href="/login" className="font-medium text-green-600 hover:text-green-500">
                    Already have an account? Login here.
                </Link>
            </div>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;