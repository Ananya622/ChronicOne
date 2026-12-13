import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

function normalizeUser(user) {
  if (!user) return null;
  const copy = { ...user };
  if (copy._id && !copy.id) {
    copy.id = copy._id;
  }
  return copy;
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [guestTheme, setGuestTheme] = useState('dark');

  const setUser = useCallback((nextUser) => {
    setUserState(normalizeUser(nextUser));
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const res = await api.get('/api/auth/me', undefined, { skipUnauthorizedHandler: true });
      if (res && res.user) {
        const normalized = normalizeUser(res.user);
        setUserState(normalized);
        return normalized;
      }
      setUserState(null);
      return null;
    } catch (err) {
      setUserState(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUserState(null);
    });
    checkAuth();
    return () => setUnauthorizedHandler(null);
  }, [checkAuth]);

  const activeTheme = user?.theme || guestTheme || 'dark';

  useEffect(() => {
    if (activeTheme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [activeTheme]);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password }, undefined, {
      skipUnauthorizedHandler: true,
    });
    if (res && res.user) {
      setUserState(normalizeUser(res.user));
    }
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await api.post('/api/auth/register', payload, undefined, {
      skipUnauthorizedHandler: true,
    });
    if (res && res.user) {
      setUserState(normalizeUser(res.user));
    }
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/api/auth/logout', undefined, undefined, { skipUnauthorizedHandler: true });
    } catch (e) {
      // Proceed even if network call fails
    }
    setUserState(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const res = await api.patch('/api/auth/profile', updates);
    if (res && res.user) {
      setUserState(normalizeUser(res.user));
    }
    return res;
  }, []);

  const toggleTheme = useCallback(async () => {
    const nextTheme = activeTheme === 'light' ? 'dark' : 'light';
    if (!user) {
      setGuestTheme(nextTheme);
      return nextTheme;
    }

    // Optimistic update while persisting to MongoDB Atlas
    setUserState((prev) => (prev ? { ...prev, theme: nextTheme } : prev));
    try {
      await updateProfile({ theme: nextTheme });
    } catch (err) {
      console.warn('Could not persist theme preference to server:', err);
    }
    return nextTheme;
  }, [activeTheme, user, updateProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: !!user,
        activeTheme,
        setUser,
        checkAuth,
        login,
        register,
        logout,
        updateProfile,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
