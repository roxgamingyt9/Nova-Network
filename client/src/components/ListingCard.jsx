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
  ExternalLink,
  Sparkles,
  Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';

const TYPE_META = {
  bot: {
    label: 'Bot',
    icon: Bot,
    color: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
    glow: 'from-violet-900/40 via-indigo-950/30 to-[#0c0e17]'
  },
  server: {
    label: 'Server',
    icon: Server,
    color: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
    glow: 'from-sky-900/40 via-indigo-950/30 to-[#0c0e17]'
  },
  website: {
    label: 'Website',
    icon: Globe,
    color: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
    glow: 'from-cyan-900/40 via-slate-900/30 to-[#0c0e17]'
  },
  app: {
    label: 'App',
    icon: AppWindow,
    color: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
    glow: 'from-indigo-900/40 via-violet-950/30 to-[#0c0e17]'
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
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group">
      <div>
        {/* Banner Header */}
        <div className={`relative h-24 bg-gradient-to-br ${meta.glow} overflow-hidden`}>
          {listing.banner_url && (
            <img
              src={listing.banner_url}
              alt=""
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e17] via-[#0c0e17]/30 to-transparent" />

          <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {rank && (
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border backdrop-blur-md tabular-nums ${
                    rank === 1
                      ? 'bg-amber-500/25 text-amber-200 border-amber-400/40'
                      : rank === 2
                      ? 'bg-slate-300/20 text-slate-200 border-slate-300/35'
                      : rank === 3
                      ? 'bg-orange-500/20 text-orange-200 border-orange-400/35'
                      : 'bg-black/40 text-slate-300 border-white/15'
                  }`}
                >
                  #{rank}
                </span>
              )}
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1 backdrop-blur-md ${meta.color}`}
              >
                <TypeIcon className="w-3 h-3" />
                {meta.label}
              </span>
            </div>

            {listing.featured && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1 backdrop-blur-md">
                <Sparkles className="w-2.5 h-2.5" />
                Featured
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 -mt-7 relative">
          <div className="flex items-end justify-between gap-2 mb-3">
            <Link to={`/listing/${listing.slug}`} className="shrink-0">
              <img
                src={listing.icon_url}
                alt={listing.name}
                className="w-14 h-14 rounded-2xl object-cover ring-4 ring-[#0c0e17] bg-slate-900 shadow-lg group-hover:brightness-110 transition"
              />
            </Link>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleFavorite}
                title={isFavorited ? 'Remove favourite' : 'Add to favourites'}
                className={`p-2 rounded-xl border transition ${
                  isFavorited
                    ? 'bg-rose-500/15 border-rose-500/35 text-rose-400'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-slate-400 hover:text-rose-300'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
              <button
                disabled={busy}
                onClick={handleVote}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition tabular-nums ${
                  hasVoted
                    ? 'bg-violet-500/25 border-violet-400/45 text-violet-200'
                    : 'bg-white/[0.04] hover:bg-violet-500/20 border-white/[0.08] hover:border-violet-400/40 text-slate-200'
                }`}
              >
                <ChevronUp className={`w-3.5 h-3.5 ${hasVoted ? 'text-violet-300' : 'text-violet-400'}`} />
                {votesCount.toLocaleString()}
              </button>
            </div>
          </div>

          <Link to={`/listing/${listing.slug}`} className="block group/title">
            <h3 className="text-[15px] font-bold text-white group-hover/title:text-violet-300 transition truncate">
              {listing.name}
            </h3>
          </Link>

          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 min-h-[2.25rem] leading-relaxed">
            {listing.tagline}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-300 border border-white/[0.07]">
              {listing.category}
            </span>
            {(listing.tags || []).slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-300/90"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 border-t border-white/[0.06] bg-white/[0.015] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-xs text-slate-400 tabular-nums">
          <span className="flex items-center gap-1 text-slate-200">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-semibold">
              {listing.rating_count > 0 ? listing.rating_avg.toFixed(1) : 'New'}
            </span>
          </span>
          {audienceCount && (
            <span className="flex items-center gap-1 text-[11px] text-slate-400" title={`${audienceCount} ${audienceLabel}`}>
              <Users className="w-3 h-3 text-slate-500" />
              {audienceCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            to={`/listing/${listing.slug}`}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white transition"
          >
            Details
          </Link>
          {(listing.invite_url || listing.website_url) && (
            <a
              href={listing.invite_url || listing.website_url}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg nova-gradient-btn text-white flex items-center gap-1"
            >
              {listing.type === 'bot' || listing.type === 'app'
                ? 'Add'
                : listing.type === 'server'
                ? 'Join'
                : 'Visit'}
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
