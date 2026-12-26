import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('3w_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem('3w_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me').then(({ data }) => {
      setUser(data.data.user);
      sessionStorage.setItem('3w_user', JSON.stringify(data.data.user));
    }).catch(() => {
      sessionStorage.removeItem('3w_token');
      sessionStorage.removeItem('3w_user');
      setUser(null);
      queryClient.clear();
    }).finally(() => setLoading(false));
  }, [queryClient]);

  const authenticate = useCallback((payload) => {
    sessionStorage.setItem('3w_token', payload.token);
    sessionStorage.setItem('3w_user', JSON.stringify(payload.user));
    setUser(payload.user);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('3w_token');
    sessionStorage.removeItem('3w_user');
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const updateUser = useCallback((updates) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    sessionStorage.setItem('3w_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, [user]);

  const value = useMemo(() => ({ user, loading, authenticate, logout, updateUser }), [user, loading, authenticate, logout, updateUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
