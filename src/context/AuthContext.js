import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.localStorage.removeItem('easy_shopping_token');
    const controller = new AbortController();
    api.get('/auth/me', { signal: controller.signal })
      .then(response => setUser(response.data.user))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setUser(data.user);
    return data.user;
  };

  const register = async userData => {
    const { data } = await api.post('/auth/register', userData);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async details => {
    const { data } = await api.patch('/auth/me', details);
    setUser(data.user);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  const getRoleDashboardPath = (role) => {
    switch (role) {
      case 'admin':
        return '/admin/dashboard';
      case 'seller':
        return '/seller/dashboard';
      case 'warehouse':
        return '/warehouse/dashboard';
      case 'customer':
      default:
        return '/orders';
    }
  };

  // One-click demo login helper
  const quickLogin = async (role) => {
    const { data } = await api.get('/auth/demo-accounts');
    const account = data.accounts.find(item => item.role === role);
    if (!account) throw new Error('Demo account is unavailable.');
    return login(account.email, account.password);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        quickLogin,
        getRoleDashboardPath,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

