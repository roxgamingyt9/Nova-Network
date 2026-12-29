import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Server,
  Bot,
  Heart,
  Layers,
  PlusCircle,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  Shield,
  ExternalLink,
  Search,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import ListingCard from '../components/ListingCard';

export default function DashboardPage() {
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();

  const [tab, setTab] = useState('submissions');
  const [myListings, setMyListings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [mineRes, favRes] = await Promise.all([api.getMyListings(), api.getFavorites()]);
      setMyListings(mineRes.listings || []);
      setFavorites(favRes.listings || []);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleDelete = async (id, name) => {
    try {
      await api.deleteListing(id);
      addToast(`Deleted "${name}"`, 'info');
      loadDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="glass-card rounded-3xl p-8 space-y-4">
          <h1 className="text-2xl font-bold text-white">Sign in to view your Dashboard</h1>
          <p className="text-sm text-slate-400">
            Manage your submissions, favourites, and synced Discord servers.
          </p>
          <button
            onClick={() => setLoginModalOpen(true)}
            className="nova-gradient-btn px-6 py-3 rounded-xl text-sm font-bold text-white"
          >
            Login with Discord
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
      {/* User Profile Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-violet-500/25">
        <div className="flex items-center gap-4">
          <img
            src={user.avatar}
            alt={user.username}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-violet-500/40 bg-slate-900"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-white">
                {user.global_name || user.username}
              </h1>
              {(user.role === 'admin' || user.role === 'owner') && (
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1 capitalize">
                  <Shield className="w-3 h-3" /> {user.role}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              @{user.username} • Discord ID: {user.id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/submit"
            className="nova-gradient-btn px-5 py-2.5 rounded-xl text-sm font-bold text-white flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            New Submission
          </Link>
        </div>
      </div>

      {/* Search Bar for Servers & Bots */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setActiveSearch(searchInput.trim().toLowerCase());
        }}
        className="surface-panel rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              if (!e.target.value.trim()) setActiveSearch('');
            }}
            placeholder="Search your servers and bots by name, description, or category..."
            className="w-full pl-10 pr-9 py-2 rounded-xl bg-[#0b0d17] border border-white/[0.08] text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/60 transition"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setActiveSearch('');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="nova-gradient-btn px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-1.5 shrink-0"
        >
          <Search className="w-3.5 h-3.5" />
          Search
        </button>
      </form>

      {/* Synced Eligible Discord Servers */}
      {(() => {
        const filteredGuilds = (user.guilds || []).filter((g) => {
          if (!activeSearch) return true;
          const hay = `${g.name} ${g.owner ? 'owner' : 'admin manage server'}`.toLowerCase();
          return hay.includes(activeSearch);
        });
        const myBots = myListings.filter((l) => l.type === 'bot');
        const filteredBots = myBots.filter((b) => {
          if (!activeSearch) return true;
          const hay = `${b.name} ${b.tagline || ''} ${b.description || ''} ${b.category || ''} ${(b.tags || []).join(' ')}`.toLowerCase();
          return hay.includes(activeSearch);
        });

        return (
          <>
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-sky-400" />
                  Your Eligible Discord Servers ({filteredGuilds.length})
                </h2>
                <span className="text-xs text-slate-400">Synced via Discord OAuth2</span>
              </div>

              {filteredGuilds.length === 0 ? (
                <div className="glass rounded-2xl p-6 text-sm text-slate-400 border border-white/10">
                  {activeSearch
                    ? `No servers match "${searchInput}".`
                    : 'No servers found where you hold Administrator or Manage Server permissions.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredGuilds.map((g) => {
                    let isAdmin = false;
                    try {
                      isAdmin = (BigInt(g.permissions || '0') & 0x8n) === 0x8n;
                    } catch {
                      isAdmin = false;
                    }
                    const permLabel = g.owner
                      ? 'Owner'
                      : isAdmin
                      ? 'Administrator'
                      : 'Manage Server';
                    const permClass = g.owner
                      ? 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                      : isAdmin
                      ? 'bg-violet-500/15 text-violet-300 border-violet-400/30'
                      : 'bg-sky-500/15 text-sky-300 border-sky-400/30';

                    return (
                      <div
                        key={g.id}
                        className="glass-card rounded-2xl p-4 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {g.icon ? (
                            <img src={g.icon} alt={g.name} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 font-bold text-sm shrink-0">
                              {g.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white truncate">{g.name}</div>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${permClass}`}>
                                {permLabel}
                              </span>
                              {g.member_count && (
                                <span className="text-[11px] text-slate-400 tabular-nums">
                                  {g.member_count.toLocaleString()} members
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Link
                          to={`/submit?type=server&guild=${encodeURIComponent(g.id)}&name=${encodeURIComponent(g.name)}`}
                          className="text-xs font-semibold px-3.5 py-1.5 rounded-lg nova-gradient-btn text-white shrink-0 transition"
                        >
                          List
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Bots You Own */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-violet-400" />
                  Bots ({filteredBots.length})
                </h2>
                <Link
                  to="/submit?type=bot"
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-lg nova-gradient-btn text-white flex items-center gap-1.5 transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  List Bot
                </Link>
              </div>

              {filteredBots.length === 0 ? (
                <div className="surface-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {activeSearch ? `No bots match "${searchInput}"` : 'No bots listed yet'}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {activeSearch
                        ? 'Try another keyword or clear your search.'
                        : 'Own a Discord bot? List it on NOVA NETWORK so communities can discover and add it.'}
                    </p>
                  </div>
                  {!activeSearch && (
                    <Link
                      to="/submit?type=bot"
                      className="text-xs font-semibold px-4 py-2 rounded-xl nova-gradient-btn text-white shrink-0 self-start sm:self-auto"
                    >
                      List Your Bot
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBots.map((bot) => (
                    <div
                      key={bot.id}
                      className="glass-card rounded-2xl p-4 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <img
                          src={bot.icon_url}
                          alt={bot.name}
                          className="w-11 h-11 rounded-xl object-cover bg-slate-900 shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              to={`/listing/${bot.slug}`}
                              className="text-sm font-bold text-white hover:text-violet-300 truncate transition"
                            >
                              {bot.name}
                            </Link>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                                bot.status === 'approved'
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : bot.status === 'pending'
                                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              }`}
                            >
                              {bot.status === 'approved' ? 'Listed' : bot.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                            {bot.tagline}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
                        {bot.invite_url ? (
                          <a
                            href={bot.invite_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-semibold px-3.5 py-1.5 rounded-lg nova-gradient-btn text-white flex items-center gap-1"
                          >
                            Add
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <Link
                            to={`/listing/${bot.slug}`}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] text-slate-200 transition"
                          >
                            View
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        );
      })()}

      {/* Tabs: Submissions / Favourites */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <button
            onClick={() => setTab('submissions')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
              tab === 'submissions'
                ? 'nova-gradient-btn text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-4 h-4" />
            My Submissions ({myListings.length})
          </button>
          <button
            onClick={() => setTab('favorites')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition ${
              tab === 'favorites'
                ? 'nova-gradient-btn text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Heart className="w-4 h-4" />
            Favourites ({favorites.length})
          </button>
        </div>

        {loading ? (
          <div className="h-48 glass rounded-2xl animate-pulse" />
        ) : tab === 'submissions' ? (
          myListings.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center border border-white/10">
              <p className="text-white font-bold">No submissions yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Submit your Discord bot, server, website, or app to get featured!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  className="glass rounded-2xl p-4 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={item.icon_url}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-slate-900 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/listing/${item.slug}`}
                          className="text-base font-bold text-white hover:text-violet-300 truncate"
                        >
                          {item.name}
                        </Link>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                          {item.type}
                        </span>
                        {item.status === 'pending' && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Pending Review
                          </span>
                        )}
                        {item.status === 'approved' && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Approved
                          </span>
                        )}
                        {item.status === 'rejected' && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-400/30 flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-1">{item.tagline}</p>
                      {item.status === 'rejected' && item.rejection_reason && (
                        <p className="text-xs text-rose-300 mt-1">
                          Reason: {item.rejection_reason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to={`/listing/${item.slug}`}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200"
                    >
                      View
                    </Link>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition"
                      title="Delete listing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : favorites.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center border border-white/10">
            <p className="text-white font-bold">No favourites saved</p>
            <p className="text-xs text-slate-400 mt-1">
              Click the heart icon on any listing to save it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favorites.map((item) => (
              <ListingCard key={item.id} listing={item} onUpdate={loadDashboard} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
