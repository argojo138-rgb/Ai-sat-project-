import React, { createContext, useState, useEffect, useCallback } from 'react';
import { loginUser, registerUser, fetchMe } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('aegis_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetchMe();
      setUser(res.user);
    } catch {
      localStorage.removeItem('aegis_access_token');
      localStorage.removeItem('aegis_refresh_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem('aegis_access_token', data.accessToken);
    localStorage.setItem('aegis_refresh_token', data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem('aegis_access_token', data.accessToken);
    localStorage.setItem('aegis_refresh_token', data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('aegis_access_token');
    localStorage.removeItem('aegis_refresh_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: ['admin', 'dispatcher', 'disaster_officer', 'responder'].includes(user?.role),
        isSuperAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
