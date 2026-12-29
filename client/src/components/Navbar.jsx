import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  PlusCircle,
  LayoutDashboard,
  Shield,
  LogOut,
  Menu,
  X,
  Compass,
  CheckCheck,
  Home
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';

function NovaLogo() {
  return (
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 p-[1px] shadow-lg shadow-violet-600/25 group-hover:shadow-violet-500/40 transition-all">
      <div className="w-full h-full rounded-[11px] bg-[#0b0d17] flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/25 via-transparent to-sky-500/20" />
        <svg className="w-4 h-4 relative z-10" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
            fill="url(#nova-star-grad)"
          />
          <defs>
            <linearGradient id="nova-star-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e9d5ff" />
              <stop offset="0.5" stopColor="#a78bfa" />
              <stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>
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

  const handleLogout = async () => {
    await logout();
    addToast('Logged out of NOVA NETWORK', 'info');
    navigate('/');
  };

  const navLinkClass = (path) =>
    `text-sm font-medium transition-all px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
      location.pathname === path
        ? 'text-white bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
        : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
    }`;

  return (
    <header className="sticky top-0 z-40 glass border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <NovaLogo />
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              NOVA <span className="nova-gradient-text">NETWORK</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link to="/" className={navLinkClass('/')}>
              <Home className="w-3.5 h-3.5 text-slate-400" />
              Home
            </Link>
            <Link to="/explore" className={navLinkClass('/explore')}>
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              Explore
            </Link>
            <Link to="/submit" className={navLinkClass('/submit')}>
              <PlusCircle className="w-3.5 h-3.5 text-violet-400" />
              Submit
            </Link>
            {user && (
              <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                <LayoutDashboard className="w-3.5 h-3.5 text-indigo-400" />
                Dashboard
              </Link>
            )}
            {(user?.role === 'admin' || user?.role === 'owner') && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-xs relative group">
          <Search className="w-4 h-4 text-slate-500 group-focus-within:text-violet-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bots, servers, apps..."
            className="w-full pl-10 pr-14 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:bg-white/[0.06] focus:border-violet-500/50 transition-all"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono text-slate-400">
            /
          </kbd>
        </form>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="relative" ref={notifRef}>
                <button
                  onClick={toggleNotifs}
                  className="relative p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-300 hover:text-white transition"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-violet-500 text-[10px] font-bold text-white flex items-center justify-center shadow-sm shadow-violet-500/50 tabular-nums">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl p-3 bg-[#0e111b]/95 backdrop-blur-xl border border-white/10 shadow-2xl z-50">
                    <div className="flex items-center justify-between px-2 pb-2.5 border-b border-white/[0.07]">
                      <span className="text-sm font-bold text-white">Notifications</span>
                      {unreadNotifications > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 font-medium"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.05] mt-1">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-8">
                          You're all caught up.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => handleNotifClick(n)}
                            className={`w-full text-left p-2.5 rounded-xl hover:bg-white/[0.05] transition flex flex-col gap-1 ${
                              !n.is_read ? 'bg-violet-500/10' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-white">{n.title}</span>
                              {!n.is_read && (
                                <span className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-2">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/dashboard"
                className="hidden sm:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] transition"
              >
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-7 h-7 rounded-lg object-cover bg-slate-800"
                />
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-white truncate max-w-[110px]">
                    {user.global_name || user.username}
                  </div>
                  <div className="text-[10px] text-slate-400 tabular-nums">
                    {user.guilds?.length || 0} servers
                  </div>
                </div>
              </Link>

              <button
                onClick={handleLogout}
                title="Log out"
                className="hidden sm:flex p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] hover:border-rose-500/30 text-slate-400 hover:text-rose-300 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setLoginModalOpen(true)}
              className="nova-gradient-btn text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl flex items-center gap-2"
            >
              <span>Login with Discord</span>
            </button>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl bg-white/[0.05] border border-white/10 text-slate-200"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.07] px-4 py-4 space-y-3 bg-[#080a12]/95 backdrop-blur-xl">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bots, servers, apps..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-violet-500/50"
            />
          </form>
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className={navLinkClass('/')}>
              Home
            </Link>
            <Link to="/explore" onClick={() => setMobileOpen(false)} className={navLinkClass('/explore')}>
              Explore
            </Link>
            <Link to="/submit" onClick={() => setMobileOpen(false)} className={navLinkClass('/submit')}>
              Submit Listing
            </Link>
            {user && (
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass('/dashboard')}>
                Dashboard
              </Link>
            )}
            {(user?.role === 'admin' || user?.role === 'owner') && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass('/admin')}>
                Admin Panel
              </Link>
            )}
            {user && (
              <button
                onClick={handleLogout}
                className="text-left text-sm font-medium text-rose-400 px-3 py-2 rounded-lg hover:bg-rose-500/10"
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
