import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  Plus,
  LayoutDashboard,
  Shield,
  LogOut,
  Menu,
  X,
  Compass,
  CheckCheck,
  Bug,
  Megaphone,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { isSfxEnabled, setSfxEnabled, playChimeSfx } from '../lib/sfx';
import VerifiedBadge from './VerifiedBadge';

function NovaLogo() {
  return (
    <div className="w-8 h-8 rounded-xl bg-purple-950/50 border border-purple-400/35 flex items-center justify-center relative overflow-hidden shadow-[0_0_16px_-4px_rgba(168,85,247,0.65)] group-hover:border-fuchsia-400/60 transition-colors">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-500/25 via-transparent to-fuchsia-500/25" />
      <svg className="w-4 h-4 relative z-10" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2.5L14.6 9.4L21.5 12L14.6 14.6L12 21.5L9.4 14.6L2.5 12L9.4 9.4L12 2.5Z"
          fill="url(#nova-mark)"
        />
        <defs>
          <linearGradient id="nova-mark" x1="2.5" y1="2.5" x2="21.5" y2="21.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f5d0fe" />
            <stop offset="0.55" stopColor="#a855f7" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function Navbar() {
  const { user, unreadNotifications, setUnreadNotifications, setLoginModalOpen, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [sfxOn, setSfxOn] = useState(() => isSfxEnabled());
  const notifRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const loadNotifications = async () => {
    if (!user) return;
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
      const unread = (data.notifications || []).filter((n) => !n.is_read).length;
      setUnreadNotifications(unread);
    } catch {
      // ignore
    }
  };

  const toggleNotifs = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) loadNotifications();
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      setUnreadNotifications(0);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleNotifClick = async (n) => {
    if (!n.is_read) {
      await api.markNotificationRead(n.id).catch(() => {});
      setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: 1 } : x)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    }
    setNotifOpen(false);
    if (n.link) navigate(n.link);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/explore${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
    setMobileOpen(false);
  };

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    setSfxEnabled(next);
    if (next) playChimeSfx();
    addToast(next ? 'Sci-Fi UI sounds enabled' : 'Sci-Fi UI sounds muted', 'info');
  };

  const handleLogout = async () => {
    await logout();
    addToast('Logged out of NOVA NETWORK', 'info');
    navigate('/');
  };

  const navLinkClass = (path) =>
    `text-[13px] font-medium transition-all px-3 py-1.5 rounded-xl flex items-center gap-1.5 border ${
      location.pathname === path
        ? 'text-white bg-gradient-to-r from-violet-600/35 to-fuchsia-600/30 border-purple-400/45 shadow-[0_0_16px_-4px_rgba(217,70,239,0.55)]'
        : 'text-purple-200/75 border-transparent hover:text-white hover:bg-purple-500/15 hover:border-purple-400/25'
    }`;

  return (
    <header className="sticky top-0 z-40 glass border-b border-purple-400/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <NovaLogo />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white">
              NOVA <span className="nova-gradient-text font-semibold">NETWORK</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-0.5">
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/explore" className={navLinkClass('/explore')}>
              <Compass className="w-3.5 h-3.5 text-blue-400" />
              Explore
            </Link>
            <Link to="/submit" className={navLinkClass('/submit')}>
              <Plus className="w-3.5 h-3.5 text-violet-400" />
              Submit
            </Link>
            <Link to="/report-bugs" className={navLinkClass('/report-bugs')}>
              <Bug className="w-3.5 h-3.5 text-fuchsia-400" />
              Report Bugs
            </Link>
            <Link to="/dev-announcements" className={navLinkClass('/dev-announcements')}>
              <Megaphone className="w-3.5 h-3.5 text-purple-400" />
              Dev Chat
            </Link>
            <Link to="/bug-fixes" className={navLinkClass('/bug-fixes')}>
              Bug Fixes
            </Link>
            <Link to="/updates" className={navLinkClass('/updates')}>
              Updates
            </Link>
            {user && (
              <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                <LayoutDashboard className="w-3.5 h-3.5 text-zinc-400" />
                Dashboard
              </Link>
            )}
            {['admin', 'owner', 'moderator', 'web_developer'].includes(user?.role) && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                {user.role === 'owner' ? 'Owner' : 'Staff'}
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-xs relative group">
          <Search className="w-3.5 h-3.5 text-purple-300/70 group-focus-within:text-fuchsia-300 absolute left-3 top-1/2 -translate-y-1/2 transition-colors" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search directory..."
            className="w-full pl-9 pr-12 py-1.5 rounded-xl bg-white/[0.04] backdrop-blur-md border border-purple-400/25 text-xs text-white placeholder-purple-300/50 focus:outline-none focus:border-fuchsia-400/60 transition-colors"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/25 text-[10px] font-mono text-purple-200/80">
            /
          </kbd>
        </form>

        <div className="flex items-center gap-2">
          <button
            id="nova-sfx-toggle"
            onClick={toggleSfx}
            title={sfxOn ? 'Sci-Fi Sounds: On (click to mute)' : 'Sci-Fi Sounds: Muted (click to unmute)'}
            aria-label={sfxOn ? 'Mute sci-fi UI sounds' : 'Enable sci-fi UI sounds'}
            className={`p-2 rounded-xl border transition-all ${
              sfxOn
                ? 'bg-purple-500/15 border-purple-400/35 text-fuchsia-300 hover:border-fuchsia-400/60 shadow-[0_0_12px_-4px_rgba(217,70,239,0.5)]'
                : 'bg-white/[0.04] border-purple-400/20 text-purple-300/50 hover:text-purple-200'
            }`}
          >
            {sfxOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {user ? (
            <>
              <div className="relative" ref={notifRef}>
                <button
                  onClick={toggleNotifs}
                  className="relative p-2 rounded-xl bg-white/[0.04] hover:bg-purple-500/15 border border-purple-400/25 hover:border-fuchsia-400/45 text-purple-200/80 hover:text-white transition-all"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-[9px] font-bold text-white flex items-center justify-center tabular-nums shadow-[0_0_8px_rgba(217,70,239,0.75)]">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl p-3 bg-[#0b051b]/95 backdrop-blur-xl border border-purple-400/30 shadow-[0_18px_40px_-8px_rgba(139,92,246,0.45)] z-50">
                    <div className="flex items-center justify-between px-2 pb-2 border-b border-white/[0.06]">
                      <span className="text-xs font-semibold text-white">Notifications</span>
                      {unreadNotifications > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] text-violet-400 hover:text-violet-300 flex items-center gap-1 font-medium"
                        >
                          <CheckCheck className="w-3 h-3" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05] mt-1">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-zinc-500 text-center py-8">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => handleNotifClick(n)}
                            className={`w-full text-left p-2.5 rounded-lg hover:bg-white/[0.04] transition flex flex-col gap-0.5 ${
                              !n.is_read ? 'bg-violet-500/[0.08]' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-white">{n.title}</span>
                              {!n.is_read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-400 line-clamp-2">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/dashboard"
                className="hidden sm:flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-white/[0.04] hover:bg-purple-500/15 border border-purple-400/25 hover:border-fuchsia-400/45 transition-all"
              >
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-6 h-6 rounded-lg object-cover bg-purple-950"
                />
                <span className="text-xs font-medium text-purple-100 truncate max-w-[110px]">
                  {user.global_name || user.username}
                </span>
                {user.verified && <VerifiedBadge size="sm" />}
              </Link>

              <button
                onClick={handleLogout}
                title="Log out"
                className="hidden sm:flex p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-purple-400/25 hover:border-rose-400/40 text-purple-200/80 hover:text-rose-300 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setLoginModalOpen(true)}
              className="nova-gradient-btn text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
            >
              Sign in with Discord
            </button>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl bg-gradient-to-r from-violet-600/25 to-fuchsia-600/25 border border-purple-400/40 text-purple-100 shadow-[0_0_14px_-4px_rgba(168,85,247,0.5)] hover:border-fuchsia-400/70 transition-all"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-purple-400/25 px-4 py-3.5 space-y-3 bg-[#090416]/95 backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.85)]">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-3.5 h-3.5 text-purple-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bots, servers, apps..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.05] border border-purple-400/25 text-xs text-white placeholder-purple-300/50 focus:outline-none focus:border-fuchsia-400/60"
            />
          </form>
          <div className="grid grid-cols-2 gap-1.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/explore" onClick={() => setMobileOpen(false)} className={navLinkClass('/explore')}>
              Explore
            </Link>
            <Link to="/submit" onClick={() => setMobileOpen(false)} className={navLinkClass('/submit')}>
              Submit Listing
            </Link>
            <Link to="/report-bugs" onClick={() => setMobileOpen(false)} className={navLinkClass('/report-bugs')}>
              Report Bugs
            </Link>
            <Link to="/dev-announcements" onClick={() => setMobileOpen(false)} className={navLinkClass('/dev-announcements')}>
              Dev Announcements
            </Link>
            <Link to="/bug-fixes" onClick={() => setMobileOpen(false)} className={navLinkClass('/bug-fixes')}>
              Bug Fixes
            </Link>
            <Link to="/updates" onClick={() => setMobileOpen(false)} className={navLinkClass('/updates')}>
              Updates
            </Link>
            {user && (
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass('/dashboard')}>
                Dashboard
              </Link>
            )}
            {['admin', 'owner', 'moderator', 'web_developer'].includes(user?.role) && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass('/admin')}>
                Staff Panel
              </Link>
            )}
            {user && (
              <button
                onClick={handleLogout}
                className="text-left text-xs font-medium text-rose-400 px-3 py-2 rounded-lg hover:bg-rose-500/10"
              >
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
