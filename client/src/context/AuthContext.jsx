import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [discordEnabled, setDiscordEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const [meData, cfgData] = await Promise.all([api.getMe(), api.getAuthConfig()]);
      setUser(meData.user);
      setUnreadNotifications(meData.unreadNotifications || 0);
      setDiscordEnabled(Boolean(cfgData.discordEnabled));
      if (!meData.user && !sessionStorage.getItem('nova_login_prompted')) {
        sessionStorage.setItem('nova_login_prompted', '1');
        setLoginModalOpen(true);
      }
    } catch {
      setUser(null);
      if (!sessionStorage.getItem('nova_login_prompted')) {
        sessionStorage.setItem('nova_login_prompted', '1');
        setLoginModalOpen(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const demoLogin = async (role = 'user', accessKey = '') => {
    const data = await api.demoLogin(role, accessKey);
    setUser(data.user);
    setUnreadNotifications(data.unreadNotifications || 0);
    setLoginModalOpen(false);
    return data.user;
  };

  const logout = async () => {
    await api.logout();
    setUser(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        unreadNotifications,
        setUnreadNotifications,
        discordEnabled,
        loading,
        loginModalOpen,
        setLoginModalOpen,
        refreshAuth,
        demoLogin,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
