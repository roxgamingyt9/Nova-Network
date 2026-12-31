import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Megaphone,
  Send,
  Trash2,
  Lock,
  Crown,
  Shield,
  Code2,
  SmilePlus,
  Wrench,
  Sparkles,
  Pin,
  BarChart3,
  Plus,
  Check
} from 'lucide-react';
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

const CHANNEL_META = {
  dev: {
    badge: 'Staff Channel',
    title: 'Dev Announcements',
    subtitle: 'Live updates & staff chat from NOVA NETWORK Owners, Admins, and Moderators.',
    defaultTag: 'Update',
    tags: ['Update', 'Patch', 'Notice', 'Chat'],
    roles: ['owner', 'admin', 'moderator', 'web_developer'],
    icon: Megaphone
  },
  bug_fixes: {
    badge: 'Owner & Admin Channel',
    title: 'Bug Fixes',
    subtitle: 'Live bug fix logs & Owner/Admin discussion on resolved issues.',
    defaultTag: 'Bug Fix',
    tags: ['Bug Fix', 'Patch', 'Notice', 'Chat'],
    roles: ['owner', 'admin'],
    icon: Wrench
  },
  updates: {
    badge: 'Owner & Admin Channel',
    title: 'Updates',
    subtitle: 'Platform releases, new features & Owner/Admin updates.',
    defaultTag: 'Release',
    tags: ['Release', 'Update', 'Notice', 'Chat'],
    roles: ['owner', 'admin'],
    icon: Sparkles
  }
};

export default function DevAnnouncementsPage({ channel = 'dev' }) {
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();
  const meta = CHANNEL_META[channel] || CHANNEL_META.dev;
  const HeaderIcon = meta.icon;

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [tag, setTag] = useState(meta.defaultTag);
  const [posting, setPosting] = useState(false);
  const [pickerForId, setPickerForId] = useState(null);
  const [showPoll, setShowPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  useEffect(() => {
    setTag(meta.defaultTag);
    setLoading(true);
  }, [channel, meta.defaultTag]);

  const canPost = user && meta.roles.includes(user.role);

  const loadMessages = useCallback(async () => {
    try {
      const data = await api.getDevAnnouncements(channel);
      setMessages(data.messages || []);
    } finally {
      setLoading(false);
    }
  }, [channel]);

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
      const cleanOpts = pollOptions.map((o) => o.trim()).filter(Boolean);
      const poll =
        showPoll && pollQuestion.trim() && cleanOpts.length >= 2
          ? { question: pollQuestion.trim(), options: cleanOpts }
          : null;
      await api.postDevAnnouncement({ message: text.trim(), tag, channel, poll });
      setText('');
      setShowPoll(false);
      setPollQuestion('');
      setPollOptions(['', '']);
      addToast('Posted!', 'success');
      loadMessages();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setPosting(false);
    }
  };

  const handlePin = async (id) => {
    try {
      const res = await api.pinDevAnnouncement(id);
      addToast(res.pinned ? 'Message pinned to top!' : 'Message unpinned', 'info');
      loadMessages();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handlePollVote = async (id, optionIndex) => {
    if (!user) {
      setLoginModalOpen(true);
      return;
    }
    try {
      await api.voteDevPoll(id, optionIndex);
      loadMessages();
    } catch (err) {
      addToast(err.message, 'error');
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
            <HeaderIcon className="w-4 h-4" />
            {meta.badge}
          </div>
          <h1 className="text-3xl font-bold text-white">{meta.title}</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            {meta.subtitle}
          </p>
        </div>
        {!canPost && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-zinc-400 shrink-0">
            <Lock className="w-3.5 h-3.5 text-purple-400" />
            Read-Only Channel
          </div>
        )}
      </div>

      {/* Staff Composer */}
      {canPost && (
        <form onSubmit={handlePost} className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-xs font-semibold text-purple-300">
              Post as {user.global_name || user.username} ({user.role.replace('_', ' ')})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPoll(!showPoll)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 transition ${
                  showPoll
                    ? 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/15 text-zinc-300'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                {showPoll ? 'Remove Poll' : 'Add Poll'}
              </button>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="rounded-lg bg-[#07040F] border border-white/15 px-3 py-1 text-xs text-white"
              >
                {meta.tags.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value="Poll">Poll</option>
              </select>
            </div>
          </div>

          {showPoll && (
            <div className="p-3.5 rounded-xl bg-[#07040F]/80 border border-purple-500/25 space-y-2.5">
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Poll question (e.g. Which feature should we add next?)"
                className="w-full rounded-lg bg-[#0D0819] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <div className="space-y-1.5">
                {pollOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...pollOptions];
                      next[idx] = e.target.value;
                      setPollOptions(next);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="w-full rounded-lg bg-[#0D0819] border border-white/10 px-3 py-1.5 text-xs text-white"
                  />
                ))}
              </div>
              {pollOptions.length < 5 && (
                <button
                  type="button"
                  onClick={() => setPollOptions((prev) => [...prev, ''])}
                  className="text-[11px] font-semibold text-purple-300 hover:text-white flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Option
                </button>
              )}
            </div>
          )}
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
            const canPin = user && ['owner', 'admin'].includes(user.role);

            return (
              <div
                key={m.id}
                className={`surface-panel rounded-2xl p-5 flex items-start justify-between gap-4 ${
                  m.pinned ? 'border-amber-400/40 bg-amber-500/[0.04]' : ''
                }`}
              >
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
                      {m.pinned && (
                        <span className="text-[10px] font-mono uppercase font-semibold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/35 inline-flex items-center gap-1">
                          <Pin className="w-2.5 h-2.5" />
                          Pinned
                        </span>
                      )}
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

                    {m.poll && (
                      <div className="mt-2 p-3.5 rounded-xl bg-[#07040F]/80 border border-purple-500/25 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white flex items-center gap-1.5">
                            <BarChart3 className="w-3.5 h-3.5 text-fuchsia-400" />
                            {m.poll.question}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 tabular-nums">
                            {m.poll.totalVotes} {m.poll.totalVotes === 1 ? 'vote' : 'votes'}
                          </span>
                        </div>
                        <div className="space-y-1.5">
                          {m.poll.options.map((opt, idx) => {
                            const count = m.poll.counts?.[idx] || 0;
                            const pct =
                              m.poll.totalVotes > 0
                                ? Math.round((count / m.poll.totalVotes) * 100)
                                : 0;
                            const voted = m.poll.userVoteIndex === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handlePollVote(m.id, idx)}
                                className={`relative w-full text-left rounded-lg px-3 py-2 text-xs overflow-hidden border transition ${
                                  voted
                                    ? 'border-fuchsia-400/60 text-white'
                                    : 'border-white/10 hover:border-purple-400/40 text-zinc-200'
                                }`}
                              >
                                <div
                                  className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                                    voted ? 'bg-fuchsia-500/25' : 'bg-purple-500/15'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                                <div className="relative z-10 flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-1.5 font-medium">
                                    {voted && <Check className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />}
                                    {opt}
                                  </span>
                                  <span className="font-mono text-[11px] text-zinc-300 tabular-nums shrink-0">
                                    {pct}% ({count})
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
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

                <div className="flex items-center gap-1.5 shrink-0">
                  {canPin && (
                    <button
                      onClick={() => handlePin(m.id)}
                      className={`p-2 rounded-lg border transition ${
                        m.pinned
                          ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                          : 'bg-white/[0.04] hover:bg-amber-500/15 border-white/10 text-zinc-400 hover:text-amber-300'
                      }`}
                      title={m.pinned ? 'Unpin message' : 'Pin message'}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 text-zinc-400 hover:text-rose-300 transition"
                      title="Delete message"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
