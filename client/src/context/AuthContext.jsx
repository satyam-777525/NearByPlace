import React, { createContext, useState, useEffect } from 'react';
import API from '../api/apiService';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const { data } = await API.get('/auth/profile');
      if (data.success) {
        setUser(data.data);
      } else {
        logoutSilently();
      }
    } catch (err) {
      logoutSilently();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      setLoading(true);
      const { data } = await API.post('/auth/login', { email, password });
      if (data.success) {
        localStorage.setItem('token', data.token);
        setUser(data.data);
        toast.success(`Welcome back, ${data.data.name}!`);
        return data.data;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const { data } = await API.post('/auth/register', userData);
      if (data.success) {
        localStorage.setItem('token', data.token);
        setUser(data.data);
        toast.success(`Account registered! Welcome, ${data.data.name}`);
        return data.data;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const logoutSilently = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        setUser,
        fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
