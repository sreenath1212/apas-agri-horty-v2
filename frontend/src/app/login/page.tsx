// frontend/src/app/login/page.tsx (relevant parts)
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { loginUser } from '../../lib/api';
import { useUser } from '../../context/UserContext'; // Import useUser hook

const LoginPage: React.FC = () => {
  const router = useRouter();
  const { login } = useUser(); // Get the login function from context

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setError('Email and password are required.');
      setLoading(false);
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Invalid email format.');
      setLoading(false);
      return;
    }

    try {
      const data = await loginUser(email, password); // API call
      login(data.token, data.user); // Use context's login function

      setSuccessMessage('Logged in successfully! Redirecting to profile...');
      setTimeout(() => {
        router.push('/profile');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of your LoginPage JSX
  return ( /* ... */ );
};

export default LoginPage;