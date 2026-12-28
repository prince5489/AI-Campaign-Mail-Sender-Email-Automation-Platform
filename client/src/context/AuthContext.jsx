import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const token = localStorage.getItem('token');
    localStorage.removeItem('user');
    if (!token || token === 'demo_jwt_token') {
      localStorage.removeItem('token');
      setLoading(false);
      return;
    }
    api.get('/auth/profile', { signal: controller.signal, timeout: 30000 })
      .then(({ data }) => {
        if (token === localStorage.getItem('token') && data?._id) setUser(data);
      })
      .catch(() => {
        // The API interceptor clears rejected tokens. Never trust a cached profile.
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const saveSession = ({ token, ...profile }) => {
    if (!token || !profile._id) throw new Error('Invalid session response');
    localStorage.setItem('token', token);
    setUser(profile);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data);
    return data;
  };

  const register = async (name, email, password, companyName) => {
    const { data } = await api.post('/auth/register', { name, email, password, companyName });
    saveSession(data);
    return data;
  };

  const googleLogin = async (credential, link = false) => {
    const { data } = await api.post(link ? '/auth/google/link' : '/auth/google', { credential });
    saveSession(data);
    return data;
  };

  const forgotPassword = async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  };

  const resetPassword = async (resetToken, password) => {
    const { data } = await api.post('/auth/reset-password', { resetToken, password });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateProfile = async (updatedData) => {
    const { data } = await api.put('/auth/profile', updatedData);
    saveSession(data);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        forgotPassword,
        resetPassword,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
