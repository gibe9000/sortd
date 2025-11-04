import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Tag, Plus, Download, Sparkles, Trash2, Edit2, LogOut } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  is_active: boolean;
  gmail_label_id: string | null;
}

export default function CategoriesPage() {
  const { user, signOut, isGmailConnected } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', color: '#3B82F6' });
  const [importing, setImporting] = useState(false);
  const [suggesting, setSuggesting] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    loadCategories();
  }, [user]);

  const loadCategories = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCategories(data);
    }
    setLoading(false);
  };

  const handleImportLabels = async () => {
    if (!user || !isGmailConnected) return;

    setImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('gmail-labels-import', {
        body: { userId: user.id }
      });

      if (error) throw error;

      alert(`Imported ${data?.imported_count || 0} labels successfully!`);
      loadCategories();
    } catch (err: any) {
      alert('Failed to import labels: ' + err.message);
    } finally {
      setImporting(false);
    }
  };

  const handleSuggestCategories = async () => {
    if (!user || !isGmailConnected) return;

    setSuggesting(true);
    try {
      // For demo, we'll use sample emails
      const sampleEmails = [
        { subject: 'Your order has shipped', snippet: 'Your package is on the way' },
        { subject: 'Meeting tomorrow at 2pm', snippet: 'Reminder about our meeting' },
        { subject: 'Weekly newsletter', snippet: 'This week in tech news' },
      ];

      const { data, error } = await supabase.functions.invoke('ai-suggest-categories', {
        body: { emailSamples: sampleEmails }
      });

      if (error) throw error;

      const suggestions = data?.suggestions || [];
      if (suggestions.length === 0) {
        alert('No suggestions available at this time');
        return;
      }

      // Show suggestions to user
      const confirmAdd = window.confirm(
        `AI suggests these categories:\n${suggestions.map((s: any) => `- ${s.name}: ${s.description}`).join('\n')}\n\nAdd them?`
      );

      if (confirmAdd) {
        for (const suggestion of suggestions) {
          await supabase.from('categories').insert({
            user_id: user.id,
            name: suggestion.name,
            description: suggestion.description,
            color: suggestion.color || '#3B82F6',
          });
        }
        loadCategories();
      }
    } catch (err: any) {
      alert('Failed to get suggestions: ' + err.message);
    } finally {
      setSuggesting(false);
    }
  };

  const handleAddCategory = async () => {
    if (!user || !newCategory.name) return;

    const { error } = await supabase.from('categories').insert({
      user_id: user.id,
      name: newCategory.name,
      description: newCategory.description,
      color: newCategory.color,
    });

    if (!error) {
      setShowAddModal(false);
      setNewCategory({ name: '', description: '', color: '#3B82F6' });
      loadCategories();
    }
  };

  const handleToggleActive = async (categoryId: string, currentStatus: boolean) => {
    await supabase
      .from('categories')
      .update({ is_active: !currentStatus })
      .eq('id', categoryId);
    loadCategories();
  };

  const handleDelete = async (categoryId: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    await supabase.from('categories').delete().eq('id', categoryId);
    loadCategories();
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
          <p className="mt-4 text-gray-600">Loading categories...</p>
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
              <Link to="/categories" className="text-blue-600 font-medium">Categories</Link>
              <Link to="/settings" className="text-gray-600 hover:text-gray-900">Settings</Link>
              <button onClick={handleLogout} className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Email Categories</h1>
          <div className="flex space-x-3">
            <button
              onClick={handleImportLabels}
              disabled={!isGmailConnected || importing}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <Download className="h-5 w-5" />
              <span>{importing ? 'Importing...' : 'Import Gmail Labels'}</span>
            </button>
            <button
              onClick={handleSuggestCategories}
              disabled={!isGmailConnected || suggesting}
              className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
            >
              <Sparkles className="h-5 w-5" />
              <span>{suggesting ? 'Analyzing...' : 'AI Suggestions'}</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-5 w-5" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {/* Categories Grid */}
        {categories.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-12 text-center">
            <Tag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No categories yet</h3>
            <p className="text-gray-600 mb-6">
              {isGmailConnected
                ? 'Import your Gmail labels or create custom categories to get started'
                : 'Connect Gmail first to import labels or create categories'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.id} className="bg-white rounded-xl shadow p-6 relative">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleToggleActive(category.id, category.is_active)}
                      className={`px-3 py-1 text-xs rounded-full ${
                        category.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {category.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-4">{category.description || 'No description'}</p>
                {category.gmail_label_id && (
                  <p className="text-xs text-blue-600 mb-4">Synced with Gmail</p>
                )}
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Add New Category</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Work, Personal, Shopping"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Brief description of this category"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <input
                  type="color"
                  value={newCategory.color}
                  onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                  className="w-full h-12 rounded-lg cursor-pointer"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCategory}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Add Category
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
