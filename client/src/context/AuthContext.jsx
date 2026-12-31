import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { addToast } = useToast();
  const [user, setUser] = useState(null);
  const [banInfo, setBanInfo] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [discordEnabled, setDiscordEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const [meData, cfgData] = await Promise.all([api.getMe(), api.getAuthConfig()]);
      setDiscordEnabled(Boolean(cfgData.discordEnabled));

      if (meData.banned && meData.ban) {
        setUser(null);
        setBanInfo(meData.ban);
        setLoginModalOpen(false);
        return;
      }

      setBanInfo(null);
      setUser(meData.user);
      setUnreadNotifications(meData.unreadNotifications || 0);

      if (!meData.user && !sessionStorage.getItem('nova_login_prompted')) {
        sessionStorage.setItem('nova_login_prompted', '1');
        setLoginModalOpen(true);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash || '';
    if (hash.includes('auth_token=')) {
      const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
      const hashToken = hashParams.get('auth_token');
      if (hashToken) {
        localStorage.setItem('nova_auth_token', hashToken);
        sessionStorage.setItem('nova_human_verified', '1');
      }
      window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`);
    }

    const params = new URLSearchParams(window.location.search);
    const authErr = params.get('auth_error');
    if (authErr) {
      addToast(`Discord login failed (${authErr}). Check Discord OAuth2 settings.`, 'error');
      params.delete('auth_error');
      const next = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${next ? `?${next}` : ''}`);
    }
    refreshAuth();
  }, [refreshAuth, addToast]);

  useEffect(() => {
    if (!user) return;
    api.heartbeat().catch(() => {});

    const interval = setInterval(() => {
      if (!document.hidden) {
        api.heartbeat().catch(() => {});
      }
    }, 20000);

    const handleVisibility = () => {
      if (!document.hidden) {
        api.heartbeat().catch(() => {});
      }
    };

    const handleLeave = () => {
      const token = localStorage.getItem('nova_auth_token') || '';
      const url = token
        ? `/api/auth/offline?token=${encodeURIComponent(token)}`
        : '/api/auth/offline';
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url);
      } else {
        fetch(url, { method: 'POST', keepalive: true, credentials: 'include' }).catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handleLeave);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handleLeave);
    };
  }, [user?.id]);

  const demoLogin = async (role = 'user', accessKey = '') => {
    const data = await api.demoLogin(role, accessKey);
    if (data.token) {
      localStorage.setItem('nova_auth_token', data.token);
    }
    if (data.banned && data.ban) {
      setUser(null);
      setBanInfo(data.ban);
      setLoginModalOpen(false);
      return null;
    }
    setBanInfo(null);
    setUser(data.user);
    setUnreadNotifications(data.unreadNotifications || 0);
    setLoginModalOpen(false);
    return data.user;
  };

  const logout = async () => {
    await api.logout();
    localStorage.removeItem('nova_auth_token');
    setUser(null);
    setBanInfo(null);
    setUnreadNotifications(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        banInfo,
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
