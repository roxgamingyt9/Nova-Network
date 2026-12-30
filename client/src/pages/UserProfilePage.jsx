import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Shield, Crown, Layers, ChevronUp, Eye, Calendar } from 'lucide-react';
import { api } from '../lib/api';
import ListingCard from '../components/ListingCard';
import VerifiedBadge from '../components/VerifiedBadge';

export default function UserProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ count: 0, totalVotes: 0, totalViews: 0 });
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getUserProfile(username);
      setProfile(data.profile);
      setStats(data.stats || { count: 0, totalVotes: 0, totalViews: 0 });
      setListings(data.listings || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="glass-card rounded-2xl h-64 animate-pulse" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="glass-card rounded-2xl p-8 space-y-4">
          <h1 className="text-2xl font-bold text-white">Creator Not Found</h1>
          <p className="text-sm text-zinc-400">{error || 'This user does not exist.'}</p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl nova-gradient-btn text-xs font-semibold text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore
      </Link>

      {/* Profile Header */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={profile.avatar}
            alt={profile.username}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-purple-500/40 bg-zinc-900"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {profile.global_name || profile.username}
              </h1>
              {profile.verified && <VerifiedBadge size="lg" />}
              {profile.role === 'owner' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                  <Crown className="w-3 h-3" /> Owner
                </span>
              )}
              {profile.role === 'moderator' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-400/30 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Moderator
                </span>
              )}
              {profile.role === 'web_developer' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                  Web Developer
                </span>
              )}
              {profile.role === 'admin' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-400/30 flex items-center gap-1">
                  <Shield className="w-3 h-3" /> Admin
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-zinc-400 mt-1 flex-wrap">
              <span>@{profile.username}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Joined {new Date(profile.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="surface-panel rounded-xl px-4 py-3 text-center">
            <div className="text-[10px] font-mono uppercase text-zinc-500 flex items-center justify-center gap-1">
              <Layers className="w-3 h-3 text-purple-400" /> Listings
            </div>
            <div className="text-lg font-bold font-mono text-white mt-0.5 tabular-nums">
              {stats.count}
            </div>
          </div>
          <div className="surface-panel rounded-xl px-4 py-3 text-center">
            <div className="text-[10px] font-mono uppercase text-zinc-500 flex items-center justify-center gap-1">
              <ChevronUp className="w-3 h-3 text-fuchsia-400" /> Votes
            </div>
            <div className="text-lg font-bold font-mono text-white mt-0.5 tabular-nums">
              {stats.totalVotes.toLocaleString()}
            </div>
          </div>
          <div className="surface-panel rounded-xl px-4 py-3 text-center">
            <div className="text-[10px] font-mono uppercase text-zinc-500 flex items-center justify-center gap-1">
              <Eye className="w-3 h-3 text-violet-400" /> Views
            </div>
            <div className="text-lg font-bold font-mono text-white mt-0.5 tabular-nums">
              {stats.totalViews.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Published Listings */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">
          Published Listings ({listings.length})
        </h2>

        {listings.length === 0 ? (
          <div className="surface-panel rounded-2xl p-10 text-center text-sm text-zinc-400">
            This creator hasn't published any listings yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {listings.map((item) => (
              <ListingCard key={item.id} listing={item} onUpdate={loadProfile} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
