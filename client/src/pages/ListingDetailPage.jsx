import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronUp,
  Heart,
  Star,
  ExternalLink,
  MessageSquare,
  Users,
  Server,
  Globe,
  ArrowLeft,
  Sparkles,
  Share2,
  Flag,
  Eye,
  Images,
  ChevronLeft,
  ChevronRight,
  X,
  Pencil,
  Trash2
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VerifiedBadge from '../components/VerifiedBadge';

export default function ListingDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();

  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const loadListing = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getListing(slug);
      setListing(data.listing);
      setReviews(data.reviews || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug, user?.id]);

  useEffect(() => {
    loadListing();
  }, [loadListing]);

  const handleVote = async () => {
    if (!user) return setLoginModalOpen(true);
    try {
      const res = await api.voteListing(listing.id);
      setListing((prev) => ({
        ...prev,
        votes_count: res.votes_count,
        hasVoted: true,
        vote_next_at: res.vote_next_at
      }));
      addToast(`Upvoted ${listing.name}!`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      addToast('Listing link copied to clipboard!', 'success');
    } catch {
      addToast('Copy the URL from your browser bar.', 'info');
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!user) return setLoginModalOpen(true);
    try {
      await api.reportListing(listing.id, reportReason);
      addToast('Report sent to NOVA NETWORK moderation team.', 'success');
      setReportOpen(false);
      setReportReason('');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleFavorite = async () => {
    if (!user) return setLoginModalOpen(true);
    try {
      const res = await api.favoriteListing(listing.id);
      setListing((prev) => ({ ...prev, isFavorited: res.favorited }));
      addToast(res.favorited ? 'Added to favourites' : 'Removed from favourites', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return setLoginModalOpen(true);
    try {
      setSubmittingReview(true);
      const res = await api.submitReview(listing.id, { rating, comment });
      setReviews(res.reviews || []);
      setListing((prev) => ({
        ...prev,
        rating_avg: res.rating_avg,
        rating_count: res.rating_count
      }));
      setComment('');
      addToast('Review published!', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="glass-card rounded-3xl h-96 animate-pulse" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="glass rounded-2xl p-10 border border-white/10">
          <h1 className="text-2xl font-bold text-white">Listing Unavailable</h1>
          <p className="text-sm text-slate-400 mt-2">{error || 'Not found'}</p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl nova-gradient-btn text-sm font-semibold text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-up">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore
      </Link>

      {/* Main Header Card */}
      <div className="glass-card rounded-2xl overflow-hidden border border-white/[0.08]">
        <div className="relative h-44 sm:h-56 bg-gradient-to-br from-violet-950/40 via-[#10131c] to-blue-950/35 border-b border-white/[0.06]">
          {listing.banner_url && (
            <img src={listing.banner_url} alt="" className="w-full h-full object-cover opacity-50" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d14] via-[#0b0d14]/35 to-transparent" />
          {listing.status !== 'approved' && (
            <div className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-mono uppercase">
              Status: {listing.status}
            </div>
          )}
        </div>

        <div className="px-6 sm:px-8 pb-8 -mt-12 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div className="flex items-end gap-4">
              <img
                src={listing.icon_url}
                alt={listing.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-[#0b0d14] bg-zinc-900 shadow-2xl"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                    {listing.type}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-300">
                    {listing.category}
                  </span>
                  {listing.featured && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Featured
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 flex items-center gap-2">
                  <span>{listing.name}</span>
                  {(listing.verified || listing.owner_verified) && <VerifiedBadge size="lg" />}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleFavorite}
                className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition ${
                  listing.isFavorited
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                }`}
              >
                <Heart className={`w-4 h-4 ${listing.isFavorited ? 'fill-current' : ''}`} />
                {listing.isFavorited ? 'Saved' : 'Favourite'}
              </button>

              <button
                onClick={handleVote}
                className={`px-4 py-2.5 rounded-xl border text-sm font-bold flex items-center gap-1.5 transition ${
                  listing.hasVoted
                    ? 'bg-violet-500/25 border-violet-400/50 text-violet-200'
                    : 'bg-white/5 hover:bg-violet-500/20 border-white/15 text-white'
                }`}
              >
                <ChevronUp className="w-4 h-4 text-violet-400" />
                {listing.hasVoted ? 'Voted' : 'Upvote'} ({listing.votes_count.toLocaleString()})
              </button>

              <button
                onClick={handleShare}
                title="Copy share link"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
              >
                <Share2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => (user ? setReportOpen(true) : setLoginModalOpen(true))}
                title="Report listing"
                className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 text-slate-300 hover:text-rose-300 transition"
              >
                <Flag className="w-4 h-4" />
              </button>

              {user &&
                (user.id === listing.owner_id ||
                  (['admin', 'owner', 'moderator', 'web_developer'].includes(user.role) &&
                    (listing.owner_role !== 'owner' || user.role === 'owner'))) && (
                <>
                  <Link
                    to={user.id === listing.owner_id ? '/dashboard' : '/admin'}
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-purple-500/20 border border-white/10 hover:border-purple-400/40 text-xs font-semibold text-purple-300 flex items-center gap-1.5 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={async () => {
                      if (!window.confirm(`Delete "${listing.name}"?`)) return;
                      try {
                        await api.deleteListing(listing.id);
                        addToast(`Deleted "${listing.name}"`, 'info');
                        navigate('/explore');
                      } catch (err) {
                        addToast(err.message, 'error');
                      }
                    }}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/35 text-rose-400 transition"
                    title="Delete listing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}

              {(listing.invite_url || listing.website_url) && (
                <a
                  href={listing.invite_url || listing.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="nova-gradient-btn px-5 py-2.5 rounded-xl text-sm font-bold text-white flex items-center gap-2"
                >
                  {listing.type === 'bot' || listing.type === 'app'
                    ? 'Invite to Server'
                    : listing.type === 'server'
                    ? 'Join Discord'
                    : 'Open Website'}
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <p className="text-slate-300 mt-5 text-base leading-relaxed">{listing.tagline}</p>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            {(listing.tags || []).map((tag) => (
              <span
                key={tag}
                className="text-xs px-2.5 py-1 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-2xl p-6 border border-white/10">
            <h2 className="text-lg font-bold text-white mb-4">About {listing.name}</h2>
            <div className="text-sm text-slate-300 whitespace-pre-line leading-relaxed">
              {listing.description}
            </div>
          </div>

          {listing.screenshots && listing.screenshots.length > 0 && (
            <div className="glass rounded-2xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Images className="w-5 h-5 text-fuchsia-400" />
                Screenshots ({listing.screenshots.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {listing.screenshots.map((url, idx) => (
                  <button
                    type="button"
                    key={url + idx}
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-video rounded-xl overflow-hidden border border-white/10 hover:border-fuchsia-400/50 bg-[#07040F] transition"
                  >
                    <img
                      src={url}
                      alt={`${listing.name} screenshot ${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="glass rounded-2xl p-6 border border-white/10 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-violet-400" />
                Reviews & Ratings ({listing.rating_count})
              </h2>
              <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {listing.rating_count > 0 ? listing.rating_avg.toFixed(1) : 'No ratings'}
              </div>
            </div>

            {listing.status === 'approved' && (
              <form
                onSubmit={handleReviewSubmit}
                className="bg-white/[0.03] border border-white/10 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Your Rating</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    user
                      ? 'Share your experience with this listing...'
                      : 'Sign in with Discord to post a review...'
                  }
                  className="w-full rounded-xl bg-[#080b16] border border-white/10 p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
                <div className="flex justify-end">
                  <button
                    disabled={submittingReview}
                    type="submit"
                    className="nova-gradient-btn px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50"
                  >
                    {user ? 'Publish Review' : 'Login to Review'}
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">
                  Be the first to review {listing.name}!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.avatar}
                          alt={rev.username}
                          className="w-8 h-8 rounded-full object-cover bg-slate-800"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">
                            {rev.global_name || rev.username}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {new Date(rev.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-slate-300">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-5">
          <div className="glass rounded-2xl p-5 border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Details</h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Owner</span>
                {listing.owner_username ? (
                  <Link
                    to={`/user/${encodeURIComponent(listing.owner_username)}`}
                    className="font-semibold flex items-center gap-1.5 text-purple-300 hover:text-white transition"
                  >
                    {listing.owner_avatar && (
                      <img src={listing.owner_avatar} alt="" className="w-4 h-4 rounded-full" />
                    )}
                    {listing.owner_global_name || listing.owner_username}
                    {listing.owner_verified && <VerifiedBadge size="sm" />}
                  </Link>
                ) : (
                  <span className="font-semibold flex items-center gap-1.5">
                    {listing.owner_global_name || 'Creator'}
                  </span>
                )}
              </div>
              {listing.server_count > 0 && (
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Server className="w-3.5 h-3.5" /> Servers
                  </span>
                  <span className="font-semibold">{listing.server_count.toLocaleString()}</span>
                </div>
              )}
              {listing.member_count > 0 && (
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Members
                  </span>
                  <span className="font-semibold">{listing.member_count.toLocaleString()}</span>
                </div>
              )}
              {listing.online_count > 0 && (
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" /> Online Now
                  </span>
                  <span className="font-semibold text-emerald-300">
                    {listing.online_count.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" /> Views
                </span>
                <span className="font-semibold">{(listing.views_count || 0).toLocaleString()}</span>
              </div>
              {listing.website_url && (
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5" /> Website
                  </span>
                  <a
                    href={listing.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-violet-300 hover:underline truncate max-w-[160px]"
                  >
                    Visit Link
                  </a>
                </div>
              )}
              {listing.support_url && (
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-400">Support Server</span>
                  <a
                    href={listing.support_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-300 hover:underline"
                  >
                    Join Support
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {lightboxIdx !== null && listing.screenshots && listing.screenshots[lightboxIdx] && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>

          {listing.screenshots.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((i) => (i - 1 + listing.screenshots.length) % listing.screenshots.length);
              }}
              className="absolute left-4 sm:left-8 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <img
            onClick={(e) => e.stopPropagation()}
            src={listing.screenshots[lightboxIdx]}
            alt={`${listing.name} preview`}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white/15 shadow-2xl object-contain"
          />

          {listing.screenshots.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((i) => (i + 1) % listing.screenshots.length);
              }}
              className="absolute right-4 sm:right-8 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white"
              aria-label="Next screenshot"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      )}

      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleReportSubmit}
            className="glass-card rounded-2xl p-6 max-w-md w-full space-y-4 border border-rose-500/30"
          >
            <h3 className="text-lg font-bold text-white">Report "{listing.name}"</h3>
            <textarea
              required
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Tell our Owner/Admin team what's wrong with this listing..."
              className="w-full rounded-xl bg-[#07040F] border border-white/15 p-3 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-xs font-semibold text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
