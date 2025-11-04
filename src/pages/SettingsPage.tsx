import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, GOOGLE_CLIENT_ID, GOOGLE_REDIRECT_URI, GOOGLE_SCOPES } from '@/lib/supabase';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, LogOut, Link as LinkIcon, Unlink } from 'lucide-react';

export default function SettingsPage() {
  const { user, signOut, isGmailConnected, checkGmailConnection } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState<any>(null);
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    loadSettings();
  }, [user]);

  const loadSettings = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Load user profile
      const { data: profile } = await supabase
        .from('users_profile')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      setUserProfile(profile);

      // Load subscription
      const { data: sub } = await supabase
        .from('user_subscriptions')
        .select('*, subscription_tiers(*)')
        .eq('user_id', user.id)
        .maybeSingle();

      setSubscription(sub);
    } finally {
      setLoading(false);
    }
  };

  const handleGmailConnect = () => {
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${GOOGLE_CLIENT_ID}&` +
      `redirect_uri=${encodeURIComponent(GOOGLE_REDIRECT_URI)}&` +
      `response_type=code&` +
      `scope=${encodeURIComponent(GOOGLE_SCOPES)}&` +
      `access_type=offline&` +
      `prompt=consent&` +
      `state=${user?.id}`;

    window.location.href = authUrl;
  };

  const handleGmailDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect Gmail? This will stop automatic email categorization.')) {
      return;
    }

    await supabase
      .from('users_profile')
      .update({
        gmail_refresh_token: null,
        gmail_access_token: null,
        gmail_token_expires_at: null,
      })
      .eq('id', user?.id);

    await checkGmailConnection();
    loadSettings();
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Mail className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Sortd</span>
            </div>
            <nav className="flex items-center space-x-6">
              <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
              <Link to="/categories" className="text-gray-600 hover:text-gray-900">Categories</Link>
              <Link to="/settings" className="text-blue-600 font-medium">Settings</Link>
              <button onClick={handleLogout} className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

        {/* Account Section */}
        <div className="bg-white rounded-xl shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Account</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <p className="text-gray-900">{user?.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
              <p className="text-gray-500 text-sm font-mono">{user?.id}</p>
            </div>
          </div>
        </div>

        {/* Gmail Connection Section */}
        <div className="bg-white rounded-xl shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Gmail Integration</h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Gmail Account Status</p>
                <p className="text-sm text-gray-600 mt-1">
                  {isGmailConnected
                    ? 'Your Gmail account is connected and emails are being categorized automatically'
                    : 'Connect your Gmail account to enable automatic email categorization'}
                </p>
                {userProfile?.last_sync_at && (
                  <p className="text-xs text-gray-500 mt-2">
                    Last synced: {new Date(userProfile.last_sync_at).toLocaleString()}
                  </p>
                )}
              </div>
              <div>
                {isGmailConnected ? (
                  <button
                    onClick={handleGmailDisconnect}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    <Unlink className="h-5 w-5" />
                    <span>Disconnect</span>
                  </button>
                ) : (
                  <button
                    onClick={handleGmailConnect}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <LinkIcon className="h-5 w-5" />
                    <span>Connect Gmail</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Subscription Section */}
        <div className="bg-white rounded-xl shadow mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Subscription</h2>
          </div>
          <div className="p-6">
            {subscription ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-medium text-gray-900">{subscription.subscription_tiers?.name} Plan</p>
                    <p className="text-sm text-gray-600">
                      ${(subscription.subscription_tiers?.price_monthly / 100).toFixed(2)}/month
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    subscription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {subscription.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-4">Stripe integration ready for production deployment</p>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-4">You are on the Free plan</p>
                <p className="text-sm text-gray-500">Upgrade to Pro for more categories and faster syncing</p>
              </div>
            )}
          </div>
        </div>

        {/* Automation Settings */}
        <div className="bg-white rounded-xl shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Automation</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Auto-categorization</p>
                  <p className="text-sm text-gray-600">AI automatically categorizes new emails every minute</p>
                </div>
                <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                  Active
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">Email Privacy</p>
                  <p className="text-sm text-gray-600">Email content is never stored, processed on-the-fly only</p>
                </div>
                <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  Enabled
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
