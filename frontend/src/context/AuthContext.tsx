import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginWithGoogle as googleLogin, getExistingSession, logout as googleLogout } from '../services/auth';
import { supabase } from '../services/supabase';
import { AppState, AppStateStatus } from 'react-native';

type AuthContextType = {
  user: any;
  session: any;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  authLogout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Initialize session on mount
  useEffect(() => {
    // Check for existing session first
    const initializeSession = async () => {
      const existingSession = await getExistingSession();
      setSession(existingSession);

      if (existingSession?.user) {
        setUser(existingSession.user);
        setLoading(false);
        return;
      }
    };

    initializeSession();

    // Listen for auth state changes from Supabase
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event: string, session: any) => {
        setSession(session);
        if (session?.user) {
          setUser(session.user);
        }
        setLoading(false);
      }
    );

    // Listen for app state changes (foreground/background)
    // This is useful for token refresh when app returns to foreground
    const appStateListener = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        // Refresh session when app returns to foreground
        supabase.auth.getSession().then(({ data }) => {
          setSession(data.session);
          if (data.session?.user) setUser(data.session.user);
        });
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
      appStateListener.remove();
    };
  }, []);

  // Google login using expo-auth-session
  const loginWithGoogle = async () => {
    try {
      const result = await googleLogin();
      // After Google OAuth, Supabase session is updated via onAuthStateChange listener
      // We force a refresh to get the latest session
      supabase.auth.getSession().then(({ data }) => {
        setSession(data.session);
        if (data.session?.user) setUser(data.session.user);
      });
    } catch (error: any) {
      console.error('Google login error:', error);
      throw error;
    }
  };

  // Logout from Supabase
  const authLogout = async () => {
    await googleLogout();
    setUser(null);
    setSession(null);
  };

  // If still loading, show nothing (parent will handle loading state)
  if (loading) {
    return <>{/* Loading state - parent should show splash */}</>;
  }

  return (
    <AuthContext.Provider value={{ user, session, loginWithGoogle, authLogout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

/** Hook to use auth context anywhere in the app */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};