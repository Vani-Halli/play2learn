import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { auth } from '../firebaseConfig';
import { verifyToken, checkBackendHealth } from '../utils/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [error, setError] = useState(null);

  // Check backend health (runs in background, won't block app)
  const checkBackend = useCallback(async () => {
    try {
      setBackendStatus('checking');

      // 5 second timeout so it never hangs forever
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      await checkBackendHealth(controller.signal);
      clearTimeout(timeoutId);

      setBackendStatus('online');
      return true;
    } catch (err) {
      console.error('Backend connection error:', err);
      setBackendStatus('offline');
      return false; // App still loads even if backend is offline
    }
  }, []);

  // Verify user session with backend
  const verifySession = useCallback(async (user) => {
    if (!user) {
      setCurrentUser(null);
      return false;
    }

    try {
      const isBackendAlive = await checkBackend();
      if (!isBackendAlive) {
        // Still set user even if backend is offline
        setCurrentUser(user);
        return true;
      }

      const token = await user.getIdToken();
      await verifyToken(token);
      setCurrentUser(user);
      setError(null);
      return true;
    } catch (error) {
      console.error('Session validation failed:', error);
      try {
        await auth.signOut();
      } catch (signOutError) {
        console.error('Error during sign out:', signOutError);
      }
      setCurrentUser(null);
      setError('Your session has expired. Please log in again.');
      return false;
    }
  }, [checkBackend]);

  // Set up auth state listener
  useEffect(() => {
    let isMounted = true;

    // Run backend check in background — does NOT block app loading
    checkBackend();

    // Set up Firebase auth listener immediately
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!isMounted) return;

      try {
        if (user) {
          await verifySession(user);
        } else {
          setCurrentUser(null);
        }
      } catch (err) {
        console.error('Auth state change error:', err);
        setCurrentUser(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []); // ← Empty deps: only runs once on mount

  const value = {
    currentUser,
    isAuthenticated: !!currentUser,
    loading,
    backendStatus,
    error,
    refreshSession: () => currentUser && verifySession(currentUser),
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Render children always — no more infinite loading screen */}
      {children}
    </AuthContext.Provider>
  );
}