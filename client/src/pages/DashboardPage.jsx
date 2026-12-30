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
  X,
  Pencil,
  RefreshCw,
  Eye,
  ChevronUp,
  Rocket,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import ListingCard from '../components/ListingCard';
import VerifiedBadge from '../components/VerifiedBadge';

export default function DashboardPage() {
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();

  const [tab, setTab] = useState('submissions');
  const [myListings, setMyListings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [editTarget, setEditTarget] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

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

  const handleSyncInvite = async (id) => {
    try {
      const res = await api.syncListingInvite(id);
      addToast(`Synced live Discord stats: ${res.online_count} online / ${res.member_count} members`, 'success');
      loadDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleBump = async (id, name) => {
    try {
      await api.bumpListing(id);
      addToast(`Bumped "${name}" to the top of Explore!`, 'success');
      loadDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTestWebhook = async () => {
    if (!editTarget) return;
    try {
      await api.testListingWebhook(editTarget.id, editTarget.webhook_url);
      addToast('Test webhook sent to Discord!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    try {
      setSavingEdit(true);
      await api.updateListing(editTarget.id, {
        name: editTarget.name,
        tagline: editTarget.tagline,
        description: editTarget.description,
        category: editTarget.category,
        tags: editTarget.tagsText,
        screenshots: editTarget.screenshotsText,
        icon_url: editTarget.icon_url,
        banner_url: editTarget.banner_url,
        invite_url: editTarget.invite_url,
        website_url: editTarget.website_url,
        support_url: editTarget.support_url,
        webhook_url: editTarget.webhook_url
      });
      addToast('Listing updated!', 'success');
      setEditTarget(null);
      loadDashboard();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingEdit(false);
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
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={user.avatar}
            alt={user.username}
            className="w-14 h-14 rounded-xl object-cover ring-2 ring-white/10 bg-zinc-900"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {user.global_name || user.username}
              </h1>
              {user.verified && <VerifiedBadge size="md" />}
              {(user.role === 'admin' || user.role === 'owner') && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/30 flex items-center gap-1 capitalize">
                  <Shield className="w-3 h-3" /> {user.role}
                </span>
              )}
            </div>
            <p className="text-xs font-mono text-zinc-400 mt-0.5">
              @{user.username} • ID: {user.id}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/submit"
            className="nova-gradient-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white flex items-center gap-2"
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
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-mono text-zinc-400">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-purple-400" />
                          {(item.views_count || 0).toLocaleString()} views
                        </span>
                        <span className="flex items-center gap-1">
                          <ChevronUp className="w-3 h-3 text-fuchsia-400" />
                          {(item.votes_count || 0).toLocaleString()} votes
                        </span>
                        {item.online_count > 0 && (
                          <span className="text-emerald-400">
                            {item.online_count.toLocaleString()} online
                          </span>
                        )}
                      </div>
                      {item.status === 'rejected' && item.rejection_reason && (
                        <p className="text-xs text-rose-300 mt-1">
                          Reason: {item.rejection_reason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status === 'approved' && (
                      <button
                        onClick={() => handleBump(item.id, item.name)}
                        className="px-2.5 py-1.5 rounded-lg bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-500/30 text-xs font-semibold text-fuchsia-300 flex items-center gap-1"
                        title="Bump listing to the top (6h cooldown)"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        Bump
                      </button>
                    )}
                    {item.type === 'server' && item.invite_url && (
                      <button
                        onClick={() => handleSyncInvite(item.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-sky-300 flex items-center gap-1"
                        title="Sync live member & online count from Discord"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Sync
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setEditTarget({
                          ...item,
                          tagsText: (item.tags || []).join(', '),
                          screenshotsText: (item.screenshots || []).join('\n'),
                          webhook_url: item.webhook_url || ''
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-purple-500/20 text-xs font-semibold text-purple-300 flex items-center gap-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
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

      {/* Edit Listing Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveEdit}
            className="glass-card rounded-2xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit {editTarget.name}</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Name *</label>
                <input
                  required
                  type="text"
                  value={editTarget.name}
                  onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Short Tagline *</label>
                <input
                  required
                  type="text"
                  value={editTarget.tagline}
                  onChange={(e) => setEditTarget({ ...editTarget, tagline: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={editTarget.description}
                  onChange={(e) => setEditTarget({ ...editTarget, description: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Invite / Join URL</label>
                  <input
                    type="url"
                    value={editTarget.invite_url || ''}
                    onChange={(e) => setEditTarget({ ...editTarget, invite_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Website URL</label>
                  <input
                    type="url"
                    value={editTarget.website_url || ''}
                    onChange={(e) => setEditTarget({ ...editTarget, website_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Icon URL</label>
                  <input
                    type="url"
                    value={editTarget.icon_url || ''}
                    onChange={(e) => setEditTarget({ ...editTarget, icon_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Banner URL</label>
                  <input
                    type="url"
                    value={editTarget.banner_url || ''}
                    onChange={(e) => setEditTarget({ ...editTarget, banner_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={editTarget.tagsText}
                  onChange={(e) => setEditTarget({ ...editTarget, tagsText: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Screenshot URLs (up to 4, one per line)
                </label>
                <textarea
                  rows={2}
                  value={editTarget.screenshotsText || ''}
                  onChange={(e) => setEditTarget({ ...editTarget, screenshotsText: e.target.value })}
                  placeholder="https://example.com/shot1.png"
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">
                  Discord Webhook URL (Vote &amp; Review Alerts)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={editTarget.webhook_url || ''}
                    onChange={(e) => setEditTarget({ ...editTarget, webhook_url: e.target.value })}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="flex-1 rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={handleTestWebhook}
                    className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-purple-500/20 border border-white/15 text-xs font-semibold text-purple-300 flex items-center gap-1 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Test
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                disabled={savingEdit}
                type="submit"
                className="nova-gradient-btn px-5 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50"
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
