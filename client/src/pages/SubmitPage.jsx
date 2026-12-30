import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bot, Server, Globe, AppWindow, Send, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import HumanVerifyWidget from '../components/HumanVerifyWidget';

const CATEGORIES = [
  'Moderation',
  'Music',
  'Gaming',
  'Technology',
  'Utilities',
  'Analytics',
  'Productivity',
  'Economy',
  'Social'
];

export default function SubmitPage() {
  const { user, setLoginModalOpen } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialGuildId = searchParams.get('guild') || '';
  const initialGuild = (user?.guilds || []).find((g) => g.id === initialGuildId);

  const [type, setType] = useState(searchParams.get('type') || 'bot');
  const [guildId, setGuildId] = useState(initialGuildId);
  const [name, setName] = useState(searchParams.get('name') || initialGuild?.name || '');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [tags, setTags] = useState('');
  const [iconUrl, setIconUrl] = useState(initialGuild?.icon || '');
  const [bannerUrl, setBannerUrl] = useState('');
  const [screenshots, setScreenshots] = useState('');
  const [inviteUrl, setInviteUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [supportUrl, setSupportUrl] = useState('');
  const [discordId, setDiscordId] = useState(initialGuildId);
  const [serverCount, setServerCount] = useState('');
  const [memberCount, setMemberCount] = useState(
    initialGuild?.member_count ? String(initialGuild.member_count) : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [humanVerified, setHumanVerified] = useState(false);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center animate-fade-up">
        <div className="glass-card rounded-3xl p-8 border border-violet-500/30 space-y-4">
          <ShieldAlert className="w-12 h-12 text-violet-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Discord Login Required</h1>
          <p className="text-sm text-slate-300">
            Please sign in with Discord OAuth2 first so we can link your profile and verify your
            eligible Discord servers.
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

  const handleGuildSelect = (id) => {
    setGuildId(id);
    const selected = (user.guilds || []).find((g) => g.id === id);
    if (selected) {
      setName(selected.name);
      setDiscordId(selected.id);
      if (selected.member_count) setMemberCount(String(selected.member_count));
      if (selected.icon) setIconUrl(selected.icon);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!humanVerified) {
      addToast('Please tap "Verify you are human" first.', 'info');
      return;
    }
    try {
      setSubmitting(true);
      const res = await api.createListing({
        type,
        name,
        tagline,
        description,
        category,
        tags,
        screenshots,
        icon_url: iconUrl,
        banner_url: bannerUrl,
        invite_url: inviteUrl,
        website_url: websiteUrl,
        support_url: supportUrl,
        discord_id: discordId,
        guild_id: type === 'server' ? guildId || null : null,
        server_count: Number(serverCount) || 0,
        member_count: Number(memberCount) || 0
      });
      if (res.listing?.slug) {
        addToast('Your listing is now live on NOVA NETWORK!', 'success');
        navigate(`/listing/${res.listing.slug}`);
      } else {
        addToast('Your listing is now live on NOVA NETWORK!', 'success');
        navigate('/explore');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const types = [
    { key: 'bot', label: 'Discord Bot', icon: Bot },
    { key: 'server', label: 'Discord Server', icon: Server },
    { key: 'website', label: 'Website', icon: Globe },
    { key: 'app', label: 'Application', icon: AppWindow }
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 animate-fade-up">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Submit to NOVA NETWORK</h1>
        <p className="text-sm text-slate-400 mt-1">
          Post your Discord bot, server, website, or app — your listing goes live immediately.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-white/15">
        {/* Listing Type */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
            Listing Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {types.map((t) => {
              const Icon = t.icon;
              const active = type === t.key;
              return (
                <button
                  type="button"
                  key={t.key}
                  onClick={() => setType(t.key)}
                  className={`p-3.5 rounded-xl border text-left flex items-center gap-2.5 transition ${
                    active
                      ? 'nova-gradient-btn border-transparent text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Eligible Server Picker when submitting a server */}
        {type === 'server' && (
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/25 space-y-2">
            <label className="block text-xs font-bold text-sky-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-sky-400" />
              Select from Your Eligible Discord Servers ({user.guilds?.length || 0})
            </label>
            <select
              value={guildId}
              onChange={(e) => handleGuildSelect(e.target.value)}
              className="w-full rounded-xl bg-[#080b16] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-sky-400"
            >
              <option value="">-- Choose an eligible server (optional) --</option>
              {(user.guilds || []).map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.owner ? 'Owner' : 'Manager'})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Name *</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Nova Guardian"
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Short Tagline *
          </label>
          <input
            required
            maxLength={160}
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="One crisp sentence explaining what makes it awesome..."
            className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Full Description *
          </label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe key features, commands, community perks, or tech stack..."
            className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="AI, Security, Gaming"
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {type === 'server' ? 'Discord Invite URL (discord.gg/...) *' : 'Invite / Launch URL'}
            </label>
            <input
              required={type === 'server'}
              type="url"
              value={inviteUrl}
              onChange={(e) => setInviteUrl(e.target.value)}
              placeholder={type === 'server' ? 'https://discord.gg/your-invite' : 'https://discord.com/...'}
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Website URL</label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://yourproject.gg"
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Support Server URL
            </label>
            <input
              type="url"
              value={supportUrl}
              onChange={(e) => setSupportUrl(e.target.value)}
              placeholder="https://discord.gg/support"
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Icon URL</label>
            <input
              type="url"
              value={iconUrl}
              onChange={(e) => setIconUrl(e.target.value)}
              placeholder="https://... (auto-generated if blank)"
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Banner URL</label>
            <input
              type="url"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://... (optional)"
              className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            Screenshot URLs (up to 4, one per line or comma-separated)
          </label>
          <textarea
            rows={2}
            value={screenshots}
            onChange={(e) => setScreenshots(e.target.value)}
            placeholder="https://example.com/screenshot1.png&#10;https://example.com/screenshot2.png"
            className="w-full rounded-xl bg-[#080b16] border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="w-full sm:max-w-xs">
            <HumanVerifyWidget onVerify={setHumanVerified} />
          </div>
          <button
            disabled={submitting || !humanVerified}
            type="submit"
            className="nova-gradient-btn px-6 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Publishing...' : 'Publish Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
