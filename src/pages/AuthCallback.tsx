import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, checkGmailConnection } = useAuth();
  const [status, setStatus] = React.useState('Processing...');

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // Handle Gmail OAuth callback
      const code = searchParams.get('code');
      const state = searchParams.get('state'); // This is the user ID
      const error = searchParams.get('error');

      if (error) {
        setStatus('Authorization failed');
        setTimeout(() => navigate('/dashboard'), 2000);
        return;
      }

      if (code && state) {
        // Exchange code for tokens via edge function
        const { data, error: functionError } = await supabase.functions.invoke('gmail-auth', {
          body: { code, userId: state }
        });

        if (functionError) {
          setStatus('Failed to connect Gmail');
          console.error(functionError);
        } else {
          setStatus('Gmail connected successfully!');
          await checkGmailConnection();
        }

        setTimeout(() => navigate('/dashboard'), 2000);
        return;
      }

      // Handle Supabase auth callback (email confirmation)
      const hashFragment = window.location.hash;
      if (hashFragment && hashFragment.length > 0) {
        const { error: sessionError } = await supabase.auth.exchangeCodeForSession(hashFragment);

        if (sessionError) {
          setStatus('Session error');
          setTimeout(() => navigate('/'), 2000);
        } else {
          setStatus('Account confirmed!');
          setTimeout(() => navigate('/dashboard'), 2000);
        }
        return;
      }

      // No valid callback parameters
      setStatus('Invalid callback');
      setTimeout(() => navigate('/'), 2000);

    } catch (err) {
      console.error('Callback error:', err);
      setStatus('An error occurred');
      setTimeout(() => navigate('/'), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-xl text-gray-900 font-semibold">{status}</p>
        <p className="text-gray-600 mt-2">Redirecting...</p>
      </div>
    </div>
  );
}
