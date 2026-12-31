import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Bot,
  Server,
  Globe,
  AppWindow,
  ArrowRight,
  Plus,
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
    iconClass: 'text-violet-400 bg-violet-500/10 border-violet-500/20'
  },
  {
    key: 'server',
    label: 'Discord Servers',
    icon: Server,
    desc: 'Verified Communities',
    iconClass: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
  },
  {
    key: 'website',
    label: 'Websites',
    icon: Globe,
    desc: 'Dashboards & Tools',
    iconClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
  },
  {
    key: 'app',
    label: 'Applications',
    icon: AppWindow,
    desc: 'Activities & Integrations',
    iconClass: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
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
      {/* Minimalist Hero */}
      <section className="relative pt-16 sm:pt-24 pb-4 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10 animate-fade-up">
          {/* Orbital Galaxy Emblem */}
          <div className="mx-auto mb-5 relative w-16 h-16 flex items-center justify-center" aria-hidden="true">
            <div className="orbit-ring absolute inset-0 rounded-full border border-dashed border-purple-400/50">
              <span className="absolute -top-1 left-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_8px_#67e8f9]" />
            </div>
            <div className="orbit-ring-rev absolute inset-2 rounded-full border border-fuchsia-400/40">
              <span className="absolute -bottom-1 left-1/2 w-1.5 h-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_8px_#f0abfc]" />
            </div>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-white via-purple-400 to-violet-900 shadow-[0_0_20px_rgba(168,85,247,0.85)]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.04] backdrop-blur-md border border-purple-400/25 text-[11px] font-mono text-purple-200/85 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_8px_#e879f9] animate-pulse" />
            <span>NOVA NETWORK • GALAXY DIRECTORY</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.06]">
            Discover Elite{' '}
            <span className="nova-gradient-text">Bots, Servers, Websites &amp; Apps</span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-purple-100/70 max-w-xl mx-auto leading-relaxed">
            A fast, curated directory for the Discord ecosystem. Sync your servers, list your bots,
            and explore top-ranked communities.
          </p>

          {/* Command-Style Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 max-w-xl mx-auto flex items-center gap-2 p-1.5 rounded-xl bg-white/[0.04] backdrop-blur-md border border-purple-400/25 nova-search-focus shadow-2xl transition-colors"
          >
            <Search className="w-4 h-4 text-zinc-500 ml-3 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bots, servers, categories, tags..."
              className="flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              className="nova-gradient-btn text-white font-semibold px-4 py-2 rounded-lg text-xs sm:text-sm shrink-0"
            >
              Search
            </button>
          </form>

          {!user && (
            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-zinc-500">
              <button
                onClick={() => setLoginModalOpen(true)}
                className="text-zinc-300 hover:text-white font-medium underline underline-offset-4 transition-colors"
              >
                Sign in with Discord
              </button>
              <span>•</span>
              <span>Auto-syncs owned &amp; admin servers</span>
            </div>
          )}

          {/* 4-Column Type Quick Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-12">
            {TYPES.map((t) => {
              const Icon = t.icon;
              return (
                <Link
                  key={t.key}
                  to={`/explore?type=${t.key}`}
                  className="glass-card rounded-xl p-4 text-left flex items-center gap-3 group"
                >
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${t.iconClass}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-white truncate">
                      {t.label}
                    </div>
                    <div className="text-[11px] text-zinc-500 truncate">{t.desc}</div>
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
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 font-mono">
              Categories
            </h2>
            <Link
              to="/explore"
              className="text-xs font-medium text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.category}
                to={`/explore?category=${encodeURIComponent(c.category)}`}
                className="px-3 py-1.5 rounded-lg bg-[#0b0d13] hover:bg-[#10131c] border border-white/[0.07] hover:border-violet-500/30 text-xs font-medium text-zinc-300 hover:text-white flex items-center gap-2 transition-colors"
              >
                <span>{c.category}</span>
                <span className="text-[10px] font-mono text-zinc-500 tabular-nums">
                  {c.count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">Featured Spotlight</h2>
              <p className="text-xs text-zinc-500">Hand-picked creations across the network</p>
            </div>
          </div>
          <Link
            to="/explore"
            className="text-xs font-medium text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            Explore all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card rounded-xl h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featured.map((item) => (
              <ListingCard key={item.id} listing={item} onUpdate={loadData} />
            ))}
          </div>
        )}
      </section>

      {/* Top Voted / Trending */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">Trending Leaderboard</h2>
              <p className="text-xs text-zinc-500">Most upvoted bots, servers, and apps</p>
            </div>
          </div>
          <Link
            to="/explore?sort=votes"
            className="text-xs font-medium text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            Full leaderboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="glass-card rounded-xl h-64 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trending.map((item, idx) => (
              <ListingCard key={item.id} listing={item} rank={idx + 1} onUpdate={loadData} />
            ))}
          </div>
        )}
      </section>

      {/* Minimal Creator CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="surface-panel rounded-2xl p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-72 h-72 bg-violet-500/[0.06] blur-3xl pointer-events-none rounded-full" />
          <div className="space-y-1.5 max-w-xl relative z-10">
            <div className="text-[11px] font-mono uppercase tracking-wider text-violet-400">
              For Creators
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Ready to share your Discord project?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              List your Discord Bot, Server, Website, or App in seconds — it goes live immediately
              for the community to discover.
            </p>
          </div>
          <Link
            to="/submit"
            className="nova-gradient-btn px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 shrink-0 relative z-10"
          >
            <Plus className="w-4 h-4" />
            Submit Listing
          </Link>
        </div>
      </section>
    </div>
  );
}
