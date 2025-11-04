import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, GOOGLE_CLIENT_ID, GOOGLE_REDIRECT_URI, GOOGLE_SCOPES } from '@/lib/supabase';
import { Mail, Tag, TrendingUp, Settings as SettingsIcon, LogOut, Link as LinkIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface Stats {
  totalCategories: number;
  processedEmails: number;
  activeCategories: number;
}

export default function Dashboard() {
  const { user, signOut, isGmailConnected } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ totalCategories: 0, processedEmails: 0, activeCategories: 0 });
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get category stats
      const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id);

      // Get processing logs
      const { data: logs } = await supabase
        .from('email_processing_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('processed_at', { ascending: false })
        .limit(10);

      setStats({
        totalCategories: categories?.length || 0,
        processedEmails: logs?.length || 0,
        activeCategories: categories?.filter(c => c.is_active).length || 0,
      });

      setRecentLogs(logs || []);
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

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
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
              <Link to="/dashboard" className="text-blue-600 font-medium">Dashboard</Link>
              <Link to="/categories" className="text-gray-600 hover:text-gray-900">Categories</Link>
              <Link to="/settings" className="text-gray-600 hover:text-gray-900">Settings</Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Gmail Connection Alert */}
        {!isGmailConnected && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <LinkIcon className="h-5 w-5 text-yellow-400 mr-3" />
                <p className="text-yellow-700">
                  <span className="font-medium">Gmail not connected.</span> Connect your Gmail account to start categorizing emails.
                </p>
              </div>
              <button
                onClick={handleGmailConnect}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700"
              >
                Connect Gmail
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Categories</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalCategories}</p>
              </div>
              <Tag className="h-12 w-12 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Processed Emails</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.processedEmails}</p>
              </div>
              <Mail className="h-12 w-12 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Active Categories</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.activeCategories}</p>
              </div>
              <TrendingUp className="h-12 w-12 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Processing Activity</h2>
          </div>
          <div className="p-6">
            {recentLogs.length === 0 ? (
              <div className="text-center py-12">
                <Mail className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No emails processed yet</p>
                <p className="text-sm text-gray-500 mt-2">
                  {isGmailConnected ? 'New emails will appear here once processed' : 'Connect Gmail to start'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`h-2 w-2 rounded-full ${log.status === 'processed' ? 'bg-green-500' : 'bg-gray-400'}`} />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Email ID: {log.gmail_message_id.substring(0, 20)}...</p>
                        <p className="text-xs text-gray-500">
                          {new Date(log.processed_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">{log.status}</p>
                      {log.ai_confidence_score && (
                        <p className="text-xs text-gray-500">
                          Confidence: {(log.ai_confidence_score * 100).toFixed(0)}%
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
