import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Send, Trash2, Lock, Crown, Shield, Code2, SmilePlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import VerifiedBadge from '../components/VerifiedBadge';

const EMOJI_PALETTE = [
  '🔥', '🚀', '💜', '👀', '👍', '❤️', '🎉', '✨',
  '💯', '😂', '😍', '🤯', '👏', '🙌', '🛠️', '⚡',
  '🐛', '✅', '🏆', '🎯', '👑', '💎', '🫡', '🥳'
];

const ROLE_STYLES = {
  owner: {
    label: 'Owner',
    className: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    icon: Crown
  },
  admin: {
    label: 'Admin',
    className: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
    icon: Shield
  },
  moderator: {
    label: 'Moderator',
    className: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    icon: Shield
  },
  web_developer: {
    label: 'Web Developer',
    className: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    icon: Code2
  }
};

export default function DevAnnouncementsPage() {
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('Update');
  const [posting, setPosting] = useState(false);
  const [pickerForId, setPickerForId] = useState(null);

  const canPost =
    user && ['owner', 'admin', 'moderator', 'web_developer'].includes(user.role);

  const loadMessages = useCallback(async () => {
    try {
      const data = await api.getDevAnnouncements();
      setMessages(data.messages || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMessages();
    const timer = setInterval(loadMessages, 10000);
    return () => clearInterval(timer);
  }, [loadMessages]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!canPost || !text.trim()) return;
    try {
      setPosting(true);
      await api.postDevAnnouncement({ message: text.trim(), tag });
      setText('');
      addToast('Announcement posted!', 'success');
      loadMessages();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteDevAnnouncement(id);
      addToast('Message deleted', 'info');
      loadMessages();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleReact = async (id, emoji) => {
    if (!user) {
      setLoginModalOpen(true);
      return;
    }
    try {
      await api.reactDevAnnouncement(id, emoji);
      loadMessages();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-fuchsia-400 mb-1">
            <Megaphone className="w-4 h-4" />
            Staff Channel
          </div>
          <h1 className="text-3xl font-bold text-white">Dev Announcements</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Live updates &amp; staff chat from NOVA NETWORK Owners, Admins, and Moderators.
          </p>
        </div>
        {!canPost && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-zinc-400 shrink-0">
            <Lock className="w-3.5 h-3.5 text-purple-400" />
            Read-Only Channel
          </div>
        )}
      </div>

      {/* Staff Composer (Only Owners, Admins, Moderators, Web Developers) */}
      {canPost && (
        <form onSubmit={handlePost} className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-purple-300">
              Post as {user.global_name || user.username} ({user.role.replace('_', ' ')})
            </span>
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="rounded-lg bg-[#07040F] border border-white/15 px-3 py-1 text-xs text-white"
            >
              <option value="Update">Update</option>
              <option value="Patch">Patch</option>
              <option value="Notice">Notice</option>
              <option value="Chat">Staff Chat</option>
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              required
              rows={2}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a dev update, patch note, or staff message..."
              className="flex-1 rounded-xl bg-[#07040F] border border-white/15 p-3 text-sm text-white"
            />
            <button
              disabled={posting}
              type="submit"
              className="nova-gradient-btn px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {posting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </form>
      )}

      {/* Messages Feed */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-panel rounded-2xl h-24 animate-pulse" />
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="surface-panel rounded-2xl p-12 text-center text-sm text-zinc-400">
          No dev announcements yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => {
            const roleMeta = ROLE_STYLES[m.role] || ROLE_STYLES.admin;
            const RoleIcon = roleMeta.icon;
            const canDelete = user && (user.id === m.user_id || user.role === 'owner');

            return (
              <div key={m.id} className="surface-panel rounded-2xl p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <Link to={`/user/${encodeURIComponent(m.username)}`} className="shrink-0">
                    <img
                      src={m.avatar}
                      alt={m.username}
                      className="w-10 h-10 rounded-xl object-cover bg-zinc-900"
                    />
                  </Link>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/user/${encodeURIComponent(m.username)}`}
                        className="text-sm font-bold text-white hover:text-purple-300 transition"
                      >
                        {m.global_name || m.username}
                      </Link>
                      {m.verified && <VerifiedBadge size="sm" />}
                      <span
                        className={`text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded border inline-flex items-center gap-1 ${roleMeta.className}`}
                      >
                        <RoleIcon className="w-3 h-3" />
                        {roleMeta.label}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/25">
                        {m.tag}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500">
                        {new Date(m.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
                      {m.message}
                    </p>
                    <div className="relative flex flex-wrap items-center gap-1.5 pt-1.5">
                      {Object.entries(m.reactions || {})
                        .filter(([, count]) => count > 0)
                        .map(([emoji, count]) => {
                          const active = (m.userReactions || []).includes(emoji);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => handleReact(m.id, emoji)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5 border transition ${
                                active
                                  ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-white'
                                  : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-zinc-300'
                              }`}
                            >
                              <span>{emoji}</span>
                              <span className="tabular-nums">{count}</span>
                            </button>
                          );
                        })}

                      <button
                        type="button"
                        onClick={() => setPickerForId(pickerForId === m.id ? null : m.id)}
                        className="px-2 py-1 rounded-lg bg-white/[0.04] hover:bg-purple-500/20 border border-white/[0.08] hover:border-purple-400/40 text-zinc-400 hover:text-purple-200 flex items-center gap-1 text-xs transition"
                        title="Add reaction"
                      >
                        <SmilePlus className="w-3.5 h-3.5" />
                      </button>

                      {pickerForId === m.id && (
                        <div className="absolute left-0 top-full mt-2 z-30 w-64 p-2.5 rounded-xl bg-[#0D0819] border border-purple-500/30 shadow-2xl grid grid-cols-6 gap-1">
                          {EMOJI_PALETTE.map((emoji) => {
                            const active = (m.userReactions || []).includes(emoji);
                            return (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => {
                                  setPickerForId(null);
                                  handleReact(m.id, emoji);
                                }}
                                className={`h-8 rounded-lg text-base flex items-center justify-center transition ${
                                  active
                                    ? 'bg-fuchsia-500/25 border border-fuchsia-400/50'
                                    : 'hover:bg-white/10'
                                }`}
                              >
                                {emoji}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {canDelete && (
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 text-zinc-400 hover:text-rose-300 shrink-0 transition"
                    title="Delete message"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
