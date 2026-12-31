import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  CheckCircle2,
  XCircle,
  Sparkles,
  Trash2,
  Users,
  Layers,
  Clock,
  ChevronUp,
  Eye,
  Flag,
  Ban,
  UserX,
  Crown,
  Activity,
  Search,
  Megaphone,
  BadgeCheck,
  Pencil,
  X,
  Bug
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import VerifiedBadge from '../components/VerifiedBadge';

export default function AdminPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [section, setSection] = useState('users'); // 'users' | 'listings' | 'reports'
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [reports, setReports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [activeMembers, setActiveMembers] = useState([]);
  const [bugReports, setBugReports] = useState([]);
  const [bugPreviewImg, setBugPreviewImg] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [editListingTarget, setEditListingTarget] = useState(null);
  const [savingListingEdit, setSavingListingEdit] = useState(false);

  const [modTarget, setModTarget] = useState(null); // { user, action: 'ban' | 'timeout' | 'kick' }
  const [modMinutes, setModMinutes] = useState('60');
  const [modPermanent, setModPermanent] = useState(false);
  const [modReason, setModReason] = useState('');

  const [siteAnnouncement, setSiteAnnouncement] = useState('');
  const [siteAnnouncementType, setSiteAnnouncementType] = useState('promo');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMsg, setMaintenanceMsg] = useState('');
  const [savingSite, setSavingSite] = useState(false);

  const isStaff = user && ['admin', 'owner', 'moderator', 'web_developer'].includes(user.role);

  const loadAdmin = useCallback(async () => {
    if (!isStaff) return;
    setLoading(true);
    try {
      const [statsRes, listRes, usersRes, reportsRes, siteRes, auditRes, activeRes, bugsRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminListings(statusFilter === 'all' ? '' : statusFilter),
        api.getAdminUsers(),
        api.getAdminReports(),
        api.getSiteStatus(),
        api.getAuditLogs(),
        api.getActiveMembers(),
        api.getBugReports()
      ]);
      setStats(statsRes);
      setListings(listRes.listings || []);
      setUsersList(usersRes.users || []);
      setReports(reportsRes.reports || []);
      setAuditLogs(auditRes.logs || []);
      setActiveMembers(activeRes.members || []);
      setBugReports(bugsRes.bugReports || []);
      setSiteAnnouncement(siteRes.announcement_text || '');
      setSiteAnnouncementType(siteRes.announcement_type || 'promo');
      setMaintenanceMode(Boolean(siteRes.maintenance_mode));
      setMaintenanceMsg(siteRes.maintenance_message || '');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isStaff, statusFilter]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  useEffect(() => {
    if (!isStaff) return;
    const timer = setInterval(() => {
      api.getActiveMembers()
        .then((res) => setActiveMembers(res.members || []))
        .catch(() => {});
    }, 5000);
    return () => clearInterval(timer);
  }, [isStaff]);

  if (!isStaff) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="glass-card rounded-2xl p-8 space-y-3 border border-rose-500/30">
          <Shield className="w-12 h-12 text-rose-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Owner &amp; Admin Access Only</h1>
          <p className="text-sm text-zinc-400">
            You need Owner or Administrator privileges to access the control panel.
          </p>
        </div>
      </div>
    );
  }

  const handleApprove = async (id, name) => {
    try {
      await api.approveListing(id);
      addToast(`Approved "${name}"`, 'success');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    try {
      await api.rejectListing(rejectTarget.id, rejectReason || 'Does not meet guidelines.');
      addToast(`Rejected "${rejectTarget.name}"`, 'info');
      setRejectTarget(null);
      setRejectReason('');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleFeature = async (id) => {
    try {
      await api.toggleFeatureListing(id);
      addToast('Updated featured status', 'success');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id, name) => {
    try {
      await api.deleteListing(id);
      addToast(`Deleted "${name}"`, 'info');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveListingEdit = async (e) => {
    e.preventDefault();
    if (!editListingTarget) return;
    try {
      setSavingListingEdit(true);
      await api.updateListing(editListingTarget.id, {
        name: editListingTarget.name,
        tagline: editListingTarget.tagline,
        description: editListingTarget.description,
        category: editListingTarget.category,
        tags: editListingTarget.tagsText,
        screenshots: editListingTarget.screenshotsText,
        icon_url: editListingTarget.icon_url,
        banner_url: editListingTarget.banner_url,
        invite_url: editListingTarget.invite_url,
        website_url: editListingTarget.website_url
      });
      addToast(`Updated "${editListingTarget.name}"!`, 'success');
      setEditListingTarget(null);
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingListingEdit(false);
    }
  };

  const handleModSubmit = async (e) => {
    e.preventDefault();
    if (!modTarget) return;
    try {
      const durationMinutes =
        modTarget.action === 'ban' && modPermanent
          ? 0
          : Number(modMinutes) || 60;
      await api.moderateUser(modTarget.user.id, {
        action: modTarget.action,
        durationMinutes,
        reason: modReason
      });
      addToast(
        `Applied ${modTarget.action} to ${modTarget.user.global_name || modTarget.user.username}`,
        'success'
      );
      setModTarget(null);
      setModReason('');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUnban = async (targetUser) => {
    try {
      await api.moderateUser(targetUser.id, { action: 'unban' });
      addToast(`Cleared restriction for ${targetUser.global_name || targetUser.username}`, 'success');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSetRole = async (targetUser, nextRole) => {
    try {
      await api.setUserRole(targetUser.id, nextRole);
      addToast(`Updated ${targetUser.global_name || targetUser.username} to ${nextRole.replace('_', ' ')}`, 'success');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleVerifyUser = async (targetUser) => {
    try {
      const res = await api.toggleVerifyUser(targetUser.id);
      addToast(
        res.verified
          ? `Granted Verified badge to ${targetUser.global_name || targetUser.username}`
          : `Removed Verified badge from ${targetUser.global_name || targetUser.username}`,
        'success'
      );
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleVerifyListing = async (item) => {
    try {
      const res = await api.toggleVerifyListing(item.id);
      addToast(
        res.verified ? `Verified "${item.name}"` : `Removed Verified badge from "${item.name}"`,
        'success'
      );
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleResolveReport = async (id, action) => {
    try {
      await api.resolveReport(id, action);
      addToast(action === 'delete_listing' ? 'Listing deleted & report resolved' : 'Report dismissed', 'info');
      loadAdmin();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveSiteSettings = async (e) => {
    e.preventDefault();
    try {
      setSavingSite(true);
      await api.updateSiteSettings({
        announcement_text: siteAnnouncement,
        announcement_type: siteAnnouncementType,
        maintenance_mode: maintenanceMode,
        maintenance_message: maintenanceMsg
      });
      addToast('Site announcement & maintenance settings updated! Refresh to preview.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSavingSite(false);
    }
  };

  const filteredUsers = usersList.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.trim().toLowerCase();
    return `${u.username} ${u.global_name || ''} ${u.id} ${u.role}`.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            {user.role === 'owner' ? (
              <Crown className="w-7 h-7 text-amber-400" />
            ) : (
              <Shield className="w-7 h-7 text-purple-400" />
            )}
            {user.role === 'owner' ? 'Owner Control Center' : 'Admin Moderation Panel'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Monitor live server &amp; site traffic, manage users (ban, timeout, kick), listings, and reports.
          </p>
        </div>
      </div>

      {/* Live Telemetry & Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Online Now</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5 tabular-nums">
              {stats.activeNow}
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5 tabular-nums">
              {stats.activeToday} active (24h)
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Total Users</span>
              <Users className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5 tabular-nums">
              {stats.users}
            </div>
            <div className="text-[10px] text-rose-400/90 mt-0.5 tabular-nums">
              {stats.bannedCount} restricted
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Listings</span>
              <Layers className="w-3.5 h-3.5 text-fuchsia-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5 tabular-nums">
              {stats.approved}
            </div>
            <div className="text-[10px] text-zinc-500 mt-0.5 tabular-nums">
              {stats.botsCount} bots • {stats.serversCount} servers
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Total Views</span>
              <Eye className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5 tabular-nums">
              {(stats.views || 0).toLocaleString()}
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Total Upvotes</span>
              <ChevronUp className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5 tabular-nums">
              {stats.votes.toLocaleString()}
            </div>
          </div>

          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span>Open Reports</span>
              <Flag className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white mt-1.5 tabular-nums">
              {stats.openReports || 0}
            </div>
          </div>
        </div>
      )}

      {/* Main Section Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3">
        <button
          onClick={() => setSection('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            section === 'users'
              ? 'nova-gradient-btn text-white'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Users &amp; Moderation ({usersList.length})
        </button>
        <button
          onClick={() => setSection('listings')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            section === 'listings'
              ? 'nova-gradient-btn text-white'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Listings ({listings.length})
        </button>
        <button
          onClick={() => setSection('reports')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            section === 'reports'
              ? 'nova-gradient-btn text-white'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
          }`}
        >
          <Flag className="w-3.5 h-3.5" />
          Reports ({reports.filter((r) => r.status === 'open').length} open)
        </button>
        <button
          onClick={() => setSection('active')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            section === 'active'
              ? 'nova-gradient-btn text-white'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Active Members ({activeMembers.length})
        </button>
        <button
          onClick={() => setSection('bugs')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            section === 'bugs'
              ? 'nova-gradient-btn text-white'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
          }`}
        >
          <Bug className="w-3.5 h-3.5 text-fuchsia-400" />
          Bug Reports ({bugReports.filter((b) => b.status === 'open').length} open)
        </button>
        <button
          onClick={() => setSection('audit')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
            section === 'audit'
              ? 'nova-gradient-btn text-white'
              : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-purple-400" />
          Audit Log ({auditLogs.length})
        </button>
        {user.role === 'owner' && (
          <button
            onClick={() => setSection('site')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              section === 'site'
                ? 'nova-gradient-btn text-white'
                : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5 text-fuchsia-400" />
            Site Controls
          </button>
        )}
      </div>

      {/* SECTION: USERS & MODERATION */}
      {section === 'users' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users by name, ID, or role..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0b0d13] border border-white/[0.08] text-sm text-white placeholder-zinc-500"
            />
          </div>

          <div className="space-y-3">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="surface-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={u.avatar}
                    alt={u.username}
                    className="w-11 h-11 rounded-xl object-cover bg-zinc-900 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white truncate">
                        {u.global_name || u.username}
                      </span>
                      {u.verified && <VerifiedBadge size="sm" />}
                      <span
                        className={`text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded border ${
                          u.role === 'owner'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-400/30'
                            : u.role === 'admin'
                            ? 'bg-purple-500/15 text-purple-300 border-purple-400/30'
                            : u.role === 'moderator'
                            ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
                            : u.role === 'web_developer'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                            : 'bg-white/[0.05] text-zinc-400 border-white/10'
                        }`}
                      >
                        {u.role.replace('_', ' ')}
                      </span>
                      {u.ban_type && (
                        <span className="text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/35">
                          {u.ban_type}
                          {u.banned_until
                            ? ` until ${new Date(u.banned_until).toLocaleString()}`
                            : ' (permanent)'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 mt-0.5 flex flex-wrap items-center gap-2">
                      <span>@{u.username}</span>
                      <span>•</span>
                      <span>ID: {u.id}</span>
                      <span>•</span>
                      <span>{u.guilds_count} servers</span>
                      {u.last_seen_at && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Activity className="w-3 h-3 text-emerald-400" />
                            Seen {new Date(u.last_seen_at).toLocaleString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {u.id !== user.id &&
                  (u.role !== 'owner' ||
                    String(user.username || '').toLowerCase() === 'rox_gamingyt._89676') &&
                  String(u.username || '').toLowerCase() !== 'rox_gamingyt._89676' && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {user.role === 'owner' && (
                      <>
                        <button
                          onClick={() => handleToggleVerifyUser(u)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition ${
                            u.verified
                              ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                              : 'bg-white/[0.05] hover:bg-fuchsia-500/15 border-white/10 text-zinc-300'
                          }`}
                        >
                          <BadgeCheck className="w-3.5 h-3.5" />
                          {u.verified ? 'Verified' : 'Verify'}
                        </button>
                        <select
                          value={u.role}
                          onChange={(e) => handleSetRole(u, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#07040F] border border-purple-400/30 text-xs font-medium text-purple-200 focus:outline-none"
                          title="Assign role"
                        >
                          <option value="user">User</option>
                          <option value="web_developer">Web Developer</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Admin</option>
                          <option value="owner">Owner</option>
                        </select>
                      </>
                    )}

                    {u.ban_type ? (
                      <button
                        onClick={() => handleUnban(u)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 transition"
                      >
                        Unban / Clear
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setModTarget({ user: u, action: 'timeout' });
                            setModMinutes('60');
                            setModPermanent(false);
                            setModReason('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-semibold text-amber-300 flex items-center gap-1 transition"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          Timeout
                        </button>
                        <button
                          onClick={() => {
                            setModTarget({ user: u, action: 'kick' });
                            setModReason('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200 flex items-center gap-1 transition"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          Kick
                        </button>
                        <button
                          onClick={() => {
                            setModTarget({ user: u, action: 'ban' });
                            setModMinutes('1440');
                            setModPermanent(false);
                            setModReason('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-xs font-semibold text-rose-300 flex items-center gap-1 transition"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          Ban
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: LISTINGS */}
      {section === 'listings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All Types' },
                { key: 'server', label: 'Servers' },
                { key: 'bot', label: 'Bots' },
                { key: 'website', label: 'Websites' },
                { key: 'app', label: 'Apps' }
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTypeFilter(t.key)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    typeFilter === t.key
                      ? 'nova-gradient-btn text-white'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {['all', 'pending', 'approved', 'rejected'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition ${
                    statusFilter === s
                      ? 'bg-purple-500/25 border border-purple-400/50 text-white'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 border border-white/[0.08]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const visibleListings = listings.filter((l) =>
              typeFilter === 'all' ? true : l.type === typeFilter
            );
            return loading ? (
              <div className="h-64 glass-card rounded-2xl animate-pulse" />
            ) : visibleListings.length === 0 ? (
              <div className="surface-panel rounded-2xl p-10 text-center">
                <p className="text-white font-bold">No listings found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleListings.map((item) => (
                <div
                  key={item.id}
                  className="surface-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={item.icon_url}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-zinc-900 shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/listing/${item.slug}`}
                          className="text-base font-bold text-white hover:text-purple-300 flex items-center gap-1.5"
                        >
                          <span>{item.name}</span>
                          {item.verified && <VerifiedBadge size="sm" />}
                        </Link>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                          {item.type}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                          {item.category}
                        </span>
                        <span
                          className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${
                            item.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : item.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 line-clamp-2">{item.tagline}</p>
                      <p className="text-[11px] text-zinc-500">
                        By {item.owner_global_name || item.owner_username} • {item.views_count || 0} views •{' '}
                        {item.votes_count || 0} votes
                      </p>
                    </div>
                  </div>

                  {!(item.owner_role === 'owner' && user.role !== 'owner') && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status !== 'approved' && (
                      <button
                        onClick={() => handleApprove(item.id, item.name)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {item.status !== 'rejected' && (
                      <button
                        onClick={() => {
                          setRejectTarget(item);
                          setRejectReason('');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    )}
                    {item.status === 'approved' && user.role === 'owner' && (
                      <button
                        onClick={() => handleToggleVerifyListing(item)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition ${
                          item.verified
                            ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                            : 'bg-white/[0.05] hover:bg-fuchsia-500/15 border-white/10 text-zinc-300'
                        }`}
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        {item.verified ? 'Verified' : 'Verify'}
                      </button>
                    )}
                    {item.status === 'approved' && (
                      <button
                        onClick={() => handleToggleFeature(item.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition ${
                          item.featured
                            ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                            : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-zinc-300'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {item.featured ? 'Featured' : 'Feature'}
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setEditListingTarget({
                          ...item,
                          tagsText: (item.tags || []).join(', '),
                          screenshotsText: (item.screenshots || []).join('\n')
                        })
                      }
                      className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-purple-500/20 border border-white/10 text-purple-300 text-xs font-semibold flex items-center gap-1 transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="p-2 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 border border-white/10 text-zinc-400 hover:text-rose-300 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  )}
                </div>
              ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* SECTION: REPORTS */}
      {section === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="surface-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
              No reports submitted yet.
            </div>
          ) : (
            reports.map((r) => (
              <div
                key={r.id}
                className="surface-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/listing/${r.listing_slug}`}
                      className="text-sm font-bold text-white hover:text-purple-300"
                    >
                      {r.listing_name}
                    </Link>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                        r.status === 'open'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300">{r.reason}</p>
                  <p className="text-[11px] text-zinc-500">
                    Reported by {r.reporter_global_name || r.reporter_username} •{' '}
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>

                {r.status === 'open' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleResolveReport(r.id, 'dismiss')}
                      className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() => handleResolveReport(r.id, 'delete_listing')}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-semibold text-rose-200"
                    >
                      Delete Listing
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION: ACTIVE MEMBERS (LIVE) */}
      {section === 'active' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live members currently on NOVA NETWORK (auto-updates every 5s)
            </span>
          </div>

          {activeMembers.length === 0 ? (
            <div className="surface-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
              No active members online right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeMembers.map((m) => (
                <div
                  key={m.id}
                  className="surface-panel rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={m.avatar}
                        alt={m.username}
                        className="w-10 h-10 rounded-xl object-cover bg-zinc-900"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#0b0d13]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white truncate">
                          {m.global_name || m.username}
                        </span>
                        {m.verified && <VerifiedBadge size="sm" />}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-400 truncate">
                        @{m.username} • {m.role.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded shrink-0">
                    Online
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SECTION: BUG REPORTS */}
      {section === 'bugs' && (
        <div className="space-y-3">
          {bugReports.length === 0 ? (
            <div className="surface-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
              No bug reports submitted yet.
            </div>
          ) : (
            bugReports.map((b) => (
              <div key={b.id} className="surface-panel rounded-2xl p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-white">{b.title}</span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                          b.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/35'
                            : b.severity === 'high'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
                            : 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                        }`}
                      >
                        {b.severity}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.06] text-zinc-300">
                        {b.page}
                      </span>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                          b.status === 'open'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
                      {b.description}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Reported by {b.reporter_name} • {new Date(b.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {b.status === 'open' && (
                      <button
                        onClick={async () => {
                          await api.resolveBugReport(b.id);
                          addToast('Bug marked as resolved', 'success');
                          loadAdmin();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/35 text-xs font-semibold text-emerald-200"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      onClick={async () => {
                        await api.deleteBugReport(b.id);
                        addToast('Bug report deleted', 'info');
                        loadAdmin();
                      }}
                      className="p-2 rounded-lg bg-white/[0.05] hover:bg-rose-500/20 border border-white/10 text-zinc-400 hover:text-rose-300"
                      title="Delete bug report"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {b.screenshots && b.screenshots.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                    {b.screenshots.map((src, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setBugPreviewImg(src)}
                        className="aspect-video rounded-lg overflow-hidden border border-white/10 hover:border-fuchsia-400/50 bg-[#07040F]"
                      >
                        <img src={src} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {bugPreviewImg && (
        <div
          onClick={() => setBugPreviewImg(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
        >
          <img
            src={bugPreviewImg}
            alt="Bug screenshot preview"
            className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white/15 shadow-2xl object-contain"
          />
        </div>
      )}

      {/* SECTION: AUDIT LOG */}
      {section === 'audit' && (
        <div className="space-y-2.5">
          {auditLogs.length === 0 ? (
            <div className="surface-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
              No staff actions logged yet.
            </div>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="surface-panel rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-400/25">
                    {log.action}
                  </span>
                  <span className="font-semibold text-white">{log.actor_name}</span>
                  <span className="text-zinc-500">→</span>
                  <span className="text-zinc-200 font-medium">{log.target_name}</span>
                  {log.details && (
                    <span className="text-zinc-400">({log.details})</span>
                  )}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION: SITE CONTROLS (OWNER ONLY) */}
      {section === 'site' && user.role === 'owner' && (
        <form onSubmit={handleSaveSiteSettings} className="surface-panel rounded-2xl p-6 space-y-5 max-w-2xl">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white">Announcement Banner &amp; Maintenance Mode</h2>
            <p className="text-xs text-zinc-400">
              Broadcast a live banner across NOVA NETWORK or temporarily lock the site for maintenance.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Announcement Banner Text (leave blank to hide)
              </label>
              <input
                type="text"
                value={siteAnnouncement}
                onChange={(e) => setSiteAnnouncement(e.target.value)}
                placeholder="e.g. NOVA NETWORK v2.0 is live! Submit your bots & servers now."
                className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Banner Style</label>
              <select
                value={siteAnnouncementType}
                onChange={(e) => setSiteAnnouncementType(e.target.value)}
                className="rounded-xl bg-[#07040F] border border-white/15 px-3.5 py-2 text-sm text-white"
              >
                <option value="promo">Purple Promo</option>
                <option value="info">Blue Info</option>
                <option value="warning">Amber Warning</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08] space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-sm font-bold text-white">Maintenance Mode</div>
                <div className="text-xs text-zinc-400">
                  Only Owners &amp; Admins can access the site while enabled.
                </div>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="w-5 h-5 accent-fuchsia-500 cursor-pointer"
              />
            </label>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Maintenance Message
              </label>
              <textarea
                rows={2}
                value={maintenanceMsg}
                onChange={(e) => setMaintenanceMsg(e.target.value)}
                className="w-full rounded-xl bg-[#07040F] border border-white/15 p-3 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              disabled={savingSite}
              type="submit"
              className="nova-gradient-btn px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white disabled:opacity-50"
            >
              {savingSite ? 'Saving...' : 'Save Site Controls'}
            </button>
          </div>
        </form>
      )}

      {/* Edit Any Listing Modal */}
      {editListingTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveListingEdit}
            className="glass-card rounded-2xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Edit "{editListingTarget.name}"</h3>
              <button
                type="button"
                onClick={() => setEditListingTarget(null)}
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
                  value={editListingTarget.name}
                  onChange={(e) => setEditListingTarget({ ...editListingTarget, name: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Short Tagline *</label>
                <input
                  required
                  type="text"
                  value={editListingTarget.tagline}
                  onChange={(e) => setEditListingTarget({ ...editListingTarget, tagline: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={editListingTarget.description}
                  onChange={(e) => setEditListingTarget({ ...editListingTarget, description: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Invite / Join URL</label>
                  <input
                    type="url"
                    value={editListingTarget.invite_url || ''}
                    onChange={(e) => setEditListingTarget({ ...editListingTarget, invite_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Website URL</label>
                  <input
                    type="url"
                    value={editListingTarget.website_url || ''}
                    onChange={(e) => setEditListingTarget({ ...editListingTarget, website_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Icon URL</label>
                  <input
                    type="url"
                    value={editListingTarget.icon_url || ''}
                    onChange={(e) => setEditListingTarget({ ...editListingTarget, icon_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">Banner URL</label>
                  <input
                    type="url"
                    value={editListingTarget.banner_url || ''}
                    onChange={(e) => setEditListingTarget({ ...editListingTarget, banner_url: e.target.value })}
                    className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={editListingTarget.tagsText}
                  onChange={(e) => setEditListingTarget({ ...editListingTarget, tagsText: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1">Screenshot URLs (up to 4, one per line)</label>
                <textarea
                  rows={2}
                  value={editListingTarget.screenshotsText || ''}
                  onChange={(e) => setEditListingTarget({ ...editListingTarget, screenshotsText: e.target.value })}
                  className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditListingTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                disabled={savingListingEdit}
                type="submit"
                className="nova-gradient-btn px-5 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50"
              >
                {savingListingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Moderate User Modal (Ban / Timeout / Kick) */}
      {modTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleModSubmit}
            className="glass-card rounded-2xl p-6 max-w-md w-full space-y-4"
          >
            <h3 className="text-lg font-bold text-white capitalize">
              {modTarget.action} {modTarget.user.global_name || modTarget.user.username}
            </h3>

            {modTarget.action !== 'kick' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-zinc-300">Duration</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: '10m', mins: '10' },
                    { label: '1h', mins: '60' },
                    { label: '24h', mins: '1440' },
                    { label: '7d', mins: '10080' }
                  ].map((p) => (
                    <button
                      type="button"
                      key={p.label}
                      onClick={() => {
                        setModMinutes(p.mins);
                        setModPermanent(false);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-mono border transition ${
                        !modPermanent && modMinutes === p.mins
                          ? 'bg-purple-500/25 border-purple-400 text-white'
                          : 'bg-white/[0.04] border-white/10 text-zinc-400'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                  {modTarget.action === 'ban' && (
                    <button
                      type="button"
                      onClick={() => setModPermanent(true)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono border transition ${
                        modPermanent
                          ? 'bg-rose-500/25 border-rose-400 text-white'
                          : 'bg-white/[0.04] border-white/10 text-zinc-400'
                      }`}
                    >
                      Permanent
                    </button>
                  )}
                </div>

                {!modPermanent && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min="1"
                      value={modMinutes}
                      onChange={(e) => setModMinutes(e.target.value)}
                      className="w-28 rounded-lg bg-[#07040F] border border-white/15 px-3 py-1.5 text-xs text-white"
                    />
                    <span className="text-xs text-zinc-400">minutes</span>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Reason</label>
              <textarea
                rows={3}
                value={modReason}
                onChange={(e) => setModReason(e.target.value)}
                placeholder="Reason shown to the user..."
                className="w-full rounded-xl bg-[#07040F] border border-white/15 p-3 text-sm text-white"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white capitalize"
              >
                Confirm {modTarget.action}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleRejectSubmit}
            className="glass-card rounded-2xl p-6 max-w-md w-full space-y-4 border border-rose-500/30"
          >
            <h3 className="text-lg font-bold text-white">Reject "{rejectTarget.name}"</h3>
            <textarea
              required
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Explain why this submission was rejected..."
              className="w-full rounded-xl bg-[#07040F] border border-white/15 p-3 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
