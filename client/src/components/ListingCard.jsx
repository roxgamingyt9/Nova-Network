import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronUp,
  Heart,
  Star,
  Bot,
  Server,
  Globe,
  AppWindow,
  ArrowUpRight,
  Sparkles,
  Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import VerifiedBadge from './VerifiedBadge';

const TYPE_META = {
  bot: {
    label: 'Bot',
    icon: Bot,
    badge: 'bg-violet-500/10 text-violet-300 border-violet-500/20',
    tint: 'from-violet-950/35 via-[#10131c] to-[#0b0d14]'
  },
  server: {
    label: 'Server',
    icon: Server,
    badge: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
    tint: 'from-blue-950/35 via-[#10131c] to-[#0b0d14]'
  },
  website: {
    label: 'Website',
    icon: Globe,
    badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
    tint: 'from-cyan-950/30 via-[#10131c] to-[#0b0d14]'
  },
  app: {
    label: 'App',
    icon: AppWindow,
    badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
    tint: 'from-indigo-950/35 via-[#10131c] to-[#0b0d14]'
  }
};

function formatCompact(num) {
  if (!num || num <= 0) return null;
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return String(num);
}

export default function ListingCard({ listing, onUpdate, rank }) {
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();
  const [votesCount, setVotesCount] = useState(listing.votes_count || 0);
  const [hasVoted, setHasVoted] = useState(Boolean(listing.hasVoted));
  const [isFavorited, setIsFavorited] = useState(Boolean(listing.isFavorited));
  const [busy, setBusy] = useState(false);

  const meta = TYPE_META[listing.type] || TYPE_META.bot;
  const TypeIcon = meta.icon;

  const audienceCount =
    listing.type === 'server'
      ? formatCompact(listing.member_count)
      : formatCompact(listing.server_count || listing.member_count);
  const audienceLabel = listing.type === 'server' ? 'members' : 'servers';

  const handleVote = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      setLoginModalOpen(true);
      return;
    }
    try {
      setBusy(true);
      const res = await api.voteListing(listing.id);
      setVotesCount(res.votes_count);
      setHasVoted(true);
      addToast(`Upvoted ${listing.name}!`, 'success');
      if (onUpdate) onUpdate();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      setLoginModalOpen(true);
      return;
    }
    try {
      const res = await api.favoriteListing(listing.id);
      setIsFavorited(res.favorited);
      addToast(
        res.favorited ? `Saved ${listing.name} to favourites` : `Removed from favourites`,
        'info'
      );
      if (onUpdate) onUpdate();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="glass-card rounded-xl overflow-hidden flex flex-col justify-between group">
      <div>
        {/* Minimal Banner Header */}
        <div className={`relative h-20 bg-gradient-to-br ${meta.tint} overflow-hidden border-b border-white/[0.05]`}>
          {listing.banner_url && (
            <img
              src={listing.banner_url}
              alt=""
              className="w-full h-full object-cover opacity-45 group-hover:scale-105 group-hover:opacity-55 transition duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/40 to-transparent" />

          <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {rank && (
                <span
                  className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md border tabular-nums ${
                    rank === 1
                      ? 'bg-amber-500/20 text-amber-200 border-amber-400/30'
                      : rank <= 3
                      ? 'bg-violet-500/20 text-violet-200 border-violet-400/30'
                      : 'bg-black/50 text-zinc-400 border-white/10'
                  }`}
                >
                  {String(rank).padStart(2, '0')}
                </span>
              )}
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-md border flex items-center gap-1 backdrop-blur-sm ${meta.badge}`}
              >
                <TypeIcon className="w-2.5 h-2.5" />
                {meta.label}
              </span>
            </div>

            {listing.featured && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-400/25 flex items-center gap-1 backdrop-blur-sm">
                <Sparkles className="w-2.5 h-2.5" />
                Featured
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="px-4 pb-4 -mt-6 relative">
          <div className="flex items-end justify-between gap-2 mb-3">
            <Link to={`/listing/${listing.slug}`} className="shrink-0">
              <img
                src={listing.icon_url}
                alt={listing.name}
                className="w-12 h-12 rounded-xl object-cover ring-4 ring-[#0b0d14] bg-zinc-900 shadow-md group-hover:brightness-110 transition"
              />
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleFavorite}
                title={isFavorited ? 'Remove favourite' : 'Add to favourites'}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isFavorited
                    ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                    : 'bg-[#08090e] hover:bg-white/[0.06] border-white/[0.08] text-zinc-500 hover:text-rose-300'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
              <button
                disabled={busy}
                onClick={handleVote}
                className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold flex items-center gap-1 transition-colors tabular-nums ${
                  hasVoted
                    ? 'bg-violet-500/20 border-violet-500/40 text-violet-200'
                    : 'bg-[#08090e] hover:bg-violet-500/15 border-white/[0.08] hover:border-violet-500/35 text-zinc-300'
                }`}
              >
                <ChevronUp className={`w-3.5 h-3.5 ${hasVoted ? 'text-violet-300' : 'text-violet-400'}`} />
                {votesCount.toLocaleString()}
              </button>
            </div>
          </div>

          <Link to={`/listing/${listing.slug}`} className="flex items-center gap-1.5 group/title min-w-0">
            <h3 className="text-[15px] font-semibold text-white group-hover/title:text-violet-300 transition-colors truncate tracking-tight">
              {listing.name}
            </h3>
            {(listing.verified || listing.owner_verified) && <VerifiedBadge size="sm" />}
          </Link>

          <p className="text-xs text-zinc-400 mt-1 line-clamp-2 min-h-[2.25rem] leading-relaxed">
            {listing.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-white/[0.04] text-zinc-300 border border-white/[0.06]">
              {listing.category}
            </span>
            {(listing.tags || []).slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/[0.08] text-violet-300/85"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-2.5 border-t border-white/[0.06] bg-[#08090e]/60 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-[11px] text-zinc-400 font-mono tabular-nums">
          <span className="flex items-center gap-1 text-zinc-200">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <span>
              {listing.rating_count > 0 ? listing.rating_avg.toFixed(1) : 'New'}
            </span>
          </span>
          {audienceCount && (
            <span className="flex items-center gap-1 text-zinc-500" title={`${audienceCount} ${audienceLabel}`}>
              <Users className="w-3 h-3" />
              {audienceCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            to={`/listing/${listing.slug}`}
            className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white transition-colors"
          >
            Details
          </Link>
          {(listing.invite_url || listing.website_url) && (
            <a
              href={listing.invite_url || listing.website_url}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-semibold px-2.5 py-1 rounded-md nova-gradient-btn text-white flex items-center gap-0.5"
            >
              {listing.type === 'bot' || listing.type === 'app'
                ? 'Add'
                : listing.type === 'server'
                ? 'Join'
                : 'Visit'}
              <ArrowUpRight className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
