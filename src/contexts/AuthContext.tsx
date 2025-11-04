import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  isGmailConnected: boolean;
  checkGmailConnection: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGmailConnected, setIsGmailConnected] = useState(false);

  const checkGmailConnection = async () => {
    if (!user) {
      setIsGmailConnected(false);
      return;
    }

    const { data, error } = await supabase
      .from('users_profile')
      .select('gmail_refresh_token')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data?.gmail_refresh_token) {
      setIsGmailConnected(true);
    } else {
      setIsGmailConnected(false);
    }
  };

  useEffect(() => {
    async function loadUser() {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        if (user) {
          await checkGmailConnection();
        }
      } finally {
        setLoading(false);
      }
    }
    loadUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
        if (session?.user) {
          checkGmailConnection();
        } else {
          setIsGmailConnected(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({ email, password });
  };

  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    if (error) throw error;

    // Create user profile
    if (data.user) {
      await supabase.from('users_profile').insert({
        id: data.user.id,
        email: data.user.email,
      });
    }

    return data;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsGmailConnected(false);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      signIn, 
      signUp, 
      signOut,
      isGmailConnected,
      checkGmailConnection
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
