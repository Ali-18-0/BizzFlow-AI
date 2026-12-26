import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getAuthToken } from '../services/apiClient';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!getAuthToken()) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await authService.me();
      setUser(data);
      return data;
    } catch {
      authService.logout();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    setUser(res.user);
    return res.user;
  };

  const adminLogin = async (credentials) => {
    const res = await authService.adminLogin(credentials);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, login, adminLogin, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
