import React from 'react';
import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('findit_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      setUser(result.user);
      localStorage.setItem('findit_user', JSON.stringify(result.user));
      if (result.token) localStorage.setItem('findit_token', result.token);
      return result.user;
    } finally { setLoading(false); }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const result = await authService.register({ ...data, role: 'USER' });
      setUser(result.user);
      localStorage.setItem('findit_user', JSON.stringify(result.user));
      if (result.token) localStorage.setItem('findit_token', result.token);
      return result.user;
    } finally { setLoading(false); }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('findit_user');
    localStorage.removeItem('findit_token');
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
