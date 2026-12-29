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
  ChevronUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';

export default function AdminPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadAdmin = useCallback(async () => {
    if (!user || !['admin', 'owner'].includes(user.role)) return;
    setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminListings(statusFilter === 'all' ? '' : statusFilter)
      ]);
      setStats(statsRes);
      setListings(listRes.listings || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.role, statusFilter]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  if (!user || !['admin', 'owner'].includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="glass-card rounded-3xl p-8 space-y-3 border border-rose-500/30">
          <Shield className="w-12 h-12 text-rose-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Admin Access Only</h1>
          <p className="text-sm text-slate-400">
            You need administrator privileges to access the moderation queue.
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-amber-400" />
            Admin Moderation Panel
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review submissions, manage featured spotlights, and monitor network stats.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Pending Review</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-white mt-2">{stats.pending}</div>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Approved Listings</span>
              <Layers className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white mt-2">{stats.approved}</div>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Upvotes</span>
              <ChevronUp className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-2xl font-extrabold text-white mt-2">
              {stats.votes.toLocaleString()}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Registered Users</span>
              <Users className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-2xl font-extrabold text-white mt-2">{stats.users}</div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['pending', 'approved', 'rejected', 'all'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
              statusFilter === s
                ? 'nova-gradient-btn text-white'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Moderation List */}
      {loading ? (
        <div className="h-64 glass rounded-2xl animate-pulse" />
      ) : listings.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center border border-white/10">
          <p className="text-white font-bold">No listings in "{statusFilter}"</p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((item) => (
            <div
              key={item.id}
              className="glass rounded-2xl p-5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={item.icon_url}
                  alt={item.name}
                  className="w-14 h-14 rounded-2xl object-cover bg-slate-900 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/listing/${item.slug}`}
                      className="text-base font-bold text-white hover:text-violet-300"
                    >
                      {item.name}
                    </Link>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                      {item.type}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300">
                      {item.category}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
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
                  <p className="text-xs text-slate-300 line-clamp-2">{item.tagline}</p>
                  <p className="text-[11px] text-slate-500">
                    Submitted by {item.owner_global_name || item.owner_username} •{' '}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {item.status !== 'approved' && (
                  <button
                    onClick={() => handleApprove(item.id, item.name)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve
                  </button>
                )}
                {item.status !== 'rejected' && (
                  <button
                    onClick={() => {
                      setRejectTarget(item);
                      setRejectReason('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                )}
                {item.status === 'approved' && (
                  <button
                    onClick={() => handleToggleFeature(item.id)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                      item.featured
                        ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    {item.featured ? 'Featured' : 'Feature'}
                  </button>
                )}
                <button
                  onClick={() => handleDelete(item.id, item.name)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-slate-400 hover:text-rose-300 transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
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
              placeholder="Explain why this submission was rejected (sent to the owner)..."
              className="w-full rounded-xl bg-[#080b16] border border-white/15 p-3 text-sm text-white focus:outline-none focus:border-rose-400"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-xs font-semibold text-slate-300"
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
