import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, getStoredToken, setStoredToken } from '../api/client';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<UserProfile>;
  register: (
    username: string,
    password: string,
    displayName: string,
    email?: string,
    referralCode?: string
  ) => Promise<{ user: UserProfile; referralApplied: boolean }>;
  loginWithGoogle: (
    credential: string,
    referralCode?: string
  ) => Promise<{ user: UserProfile; isNewUser: boolean; linkedExisting: boolean; referralApplied: boolean }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/auth/me');
      setUser(res.user);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (username: string, password: string) => {
    const res = await apiFetch<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (
    username: string,
    password: string,
    displayName: string,
    email?: string,
    referralCode?: string
  ) => {
    const res = await apiFetch<{ token: string; user: UserProfile; referralApplied: boolean }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({ username, password, displayName, email, referralCode }),
      }
    );
    setStoredToken(res.token);
    setUser(res.user);
    return { user: res.user, referralApplied: res.referralApplied };
  };

  const loginWithGoogle = async (credential: string, referralCode?: string) => {
    const res = await apiFetch<{
      token: string;
      user: UserProfile;
      isNewUser: boolean;
      linkedExisting: boolean;
      referralApplied: boolean;
    }>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential, referralCode }),
    });
    setStoredToken(res.token);
    setUser(res.user);
    return {
      user: res.user,
      isNewUser: res.isNewUser,
      linkedExisting: res.linkedExisting,
      referralApplied: res.referralApplied,
    };
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginWithGoogle, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
