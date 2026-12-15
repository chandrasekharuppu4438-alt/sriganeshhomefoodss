import React, { createContext, useContext, useEffect, useState } from 'react';
import { StoreAPI } from '../api/client';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { pushToast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('sghf_token');
    if (!token) {
      setLoading(false);
      return;
    }
    StoreAPI.me()
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('sghf_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const res = await StoreAPI.login({ username, password });
    localStorage.setItem('sghf_token', res.token);
    setUser(res.user);
    pushToast(`Namaskaram, ${res.user.name}!`);
    return res.user;
  };

  const register = async (payload) => {
    const res = await StoreAPI.register(payload);
    localStorage.setItem('sghf_token', res.token);
    setUser(res.user);
    pushToast(`Welcome to Sri Ganesh Home Foods, ${res.user.name}!`);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('sghf_token');
    setUser(null);
    pushToast('Signed out cleanly.', 'info');
  };

  const toggleWishlist = async (slug) => {
    if (!user) {
      pushToast('Sign in to save favourites to your wishlist.', 'info');
      return false;
    }
    const res = await StoreAPI.toggleWishlist(slug);
    setUser(res.user);
    pushToast(res.added ? 'Saved to your wishlist ❤️' : 'Removed from wishlist', 'info');
    return res.added;
  };

  const refreshProfile = async () => {
    const res = await StoreAPI.me();
    setUser(res.user);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        toggleWishlist,
        setUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
