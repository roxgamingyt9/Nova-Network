import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Bot,
  Server,
  Globe,
  AppWindow,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Zap,
  PlusCircle,
  Trophy
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ListingCard from '../components/ListingCard';

const TYPES = [
  {
    key: 'bot',
    label: 'Discord Bots',
    icon: Bot,
    desc: 'Automation, AI & Moderation',
    accent: 'text-violet-300 bg-violet-500/15 border-violet-500/25'
  },
  {
    key: 'server',
    label: 'Discord Servers',
    icon: Server,
    desc: 'Verified Communities',
    accent: 'text-sky-300 bg-sky-500/15 border-sky-500/25'
  },
  {
    key: 'website',
    label: 'Websites',
    icon: Globe,
    desc: 'Dashboards & Tools',
    accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/25'
  },
  {
    key: 'app',
    label: 'Applications',
    icon: AppWindow,
    desc: 'Activities & Integrations',
    accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/25'
  }
];

export default function HomePage() {
  const { user, setLoginModalOpen } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [featRes, trendRes, catRes] = await Promise.all([
        api.getListings({ featured: 'true', limit: 4 }),
        api.getListings({ sort: 'votes', limit: 8 }),
        api.getCategories()
      ]);
      setFeatured(featRes.listings || []);
      setTrending(trendRes.listings || []);
      setCategories(catRes.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/explore${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="relative pt-14 sm:pt-20 pb-6 px-4 sm:px-6 overflow-hidden">
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[820px] h-[380px] bg-gradient-to-r from-violet-600/20 via-indigo-500/15 to-sky-500/20 blur-[120px] pointer-events-none rounded-full animate-pulse-glow" />

        <div className="max-w-5xl mx-auto text-center relative z-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.09] text-xs font-medium text-slate-300 mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>NOVA NETWORK • Next-Gen Discord Ecosystem Directory</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-tight text-white leading-[1.08]">
            Discover Elite{' '}
            <span className="nova-gradient-text">Bots, Servers, Websites & Apps</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            A faster, cleaner, modern alternative to Top.gg. Connect your Discord account to sync
            your eligible servers, upvote top creations, write reviews, and submit your own projects.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-[#0e111b]/90 backdrop-blur-xl border border-white/[0.1] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)] focus-within:border-violet-500/50 transition-colors"
          >
            <div className="relative flex-1 flex items-center">
              <Search className="w-5 h-5 text-slate-400 ml-3.5 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bots, servers, websites, tags..."
                className="w-full bg-transparent px-3.5 py-2.5 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="nova-gradient-btn text-white font-semibold px-6 py-3 rounded-xl text-sm shrink-0"
            >
              Search Network
            </button>
          </form>

          {/* Trust / Action Row */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400">
            {!user && (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="text-violet-300 hover:text-white font-semibold underline underline-offset-4 transition"
              >
                Log in with Discord OAuth2
              </button>
            )}
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Auto-syncs eligible servers
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-400" />
              Admin-verified listings
            </span>
          </div>

          {/* Type Quick Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-12">
            {TYPES.map((t) => {
              const Icon = t.icon;
              return (
                <Link
                  key={t.key}
                  to={`/explore?type=${t.key}`}
                  className="glass-card rounded-2xl p-4 text-left flex items-center gap-3.5 group"
                >
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition ${t.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate group-hover:text-violet-200 transition">
                      {t.label}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{t.desc}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-white">Browse by Category</h2>
            <Link
              to="/explore"
              className="text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-1 transition"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.category}
                to={`/explore?category=${encodeURIComponent(c.category)}`}
                className="px-3.5 py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-violet-400/35 text-xs font-medium text-slate-200 flex items-center gap-2 transition"
              >
                <span>{c.category}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] text-slate-400 font-mono text-[10px] tabular-nums">
                  {c.count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/25 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Featured Spotlight</h2>
              <p className="text-xs text-slate-400">Hand-picked by the NOVA NETWORK team</p>
            </div>
          </div>
          <Link
            to="/explore"
            className="text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-1 transition"
          >
            Explore all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((item) => (
              <ListingCard key={item.id} listing={item} onUpdate={loadData} />
            ))}
          </div>
        )}
      </section>

      {/* Top Voted / Trending */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-violet-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Trending & Top Voted</h2>
              <p className="text-xs text-slate-400">Most upvoted listings across the network</p>
            </div>
          </div>
          <Link
            to="/explore?sort=votes"
            className="text-xs font-semibold text-violet-300 hover:text-white flex items-center gap-1 transition"
          >
            Full leaderboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trending.map((item, idx) => (
              <ListingCard key={item.id} listing={item} rank={idx + 1} onUpdate={loadData} />
            ))}
          </div>
        )}
      </section>

      {/* Creator CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950/50 via-[#0e111b] to-sky-950/40 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
              <TrendingUp className="w-3.5 h-3.5" />
              Grow your community
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Built something awesome for Discord?
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Submit your Discord Bot, Server, Website, or Activity to reach thousands of users
              searching for their next favourite tool.
            </p>
          </div>
          <Link
            to="/submit"
            className="nova-gradient-btn px-6 py-3.5 rounded-xl text-sm font-bold text-white flex items-center gap-2 shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Submit Your Project
          </Link>
        </div>
      </section>
    </div>
  );
}
