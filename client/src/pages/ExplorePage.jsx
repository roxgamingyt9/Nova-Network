import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Bot, Server, Globe, AppWindow, Layers, X } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ListingCard from '../components/ListingCard';

const TYPE_TABS = [
  { key: '', label: 'All', icon: Layers },
  { key: 'bot', label: 'Bots', icon: Bot },
  { key: 'server', label: 'Servers', icon: Server },
  { key: 'website', label: 'Websites', icon: Globe },
  { key: 'app', label: 'Apps', icon: AppWindow }
];

const CATEGORIES = [
  'All',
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

export default function ExplorePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [sort, setSort] = useState(searchParams.get('sort') || 'votes');
  const [q, setQ] = useState(searchParams.get('q') || '');

  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setType(searchParams.get('type') || '');
    setCategory(searchParams.get('category') || 'All');
    setSort(searchParams.get('sort') || 'votes');
    setQ(searchParams.get('q') || '');
  }, [searchParams]);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getListings({
        type,
        category: category === 'All' ? '' : category,
        sort,
        q,
        limit: 48
      });
      setListings(data.listings || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [type, category, sort, q, user?.id]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'All') {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('q', q.trim());
  };

  const hasActiveFilters = Boolean(type || (category && category !== 'All') || q);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-fade-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Explore NOVA NETWORK</h1>
          <p className="text-sm text-slate-400 mt-1 tabular-nums">
            Discover {total} verified Discord bots, communities, websites, and applications.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-96">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter by name, tag, keyword..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0b0d13] border border-white/[0.08] text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-violet-500/50 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="nova-gradient-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Filters Bar */}
      <div className="surface-panel rounded-2xl p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {TYPE_TABS.map((t) => {
            const Icon = t.icon;
            const active = type === t.key;
            return (
              <button
                key={t.key || 'all'}
                onClick={() => updateParam('type', t.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                  active
                    ? 'nova-gradient-btn text-white'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.07]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasActiveFilters && (
            <button
              onClick={() => setSearchParams({})}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-xs text-slate-300 flex items-center gap-1 transition"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Category:</span>
            <select
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
              className="bg-[#0b0d17] border border-white/[0.1] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-[#0b0d17] border border-white/[0.1] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500"
            >
              <option value="votes">Most Voted</option>
              <option value="bumped">Recently Bumped</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="glass-card rounded-2xl h-72 animate-pulse" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="surface-panel rounded-2xl p-12 text-center">
          <p className="text-lg font-bold text-white">No listings match your filters</p>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search query or switching categories.
          </p>
          <button
            onClick={() => setSearchParams({})}
            className="mt-4 px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {listings.map((item, idx) => (
            <ListingCard
              key={item.id}
              listing={item}
              rank={sort === 'votes' && !hasActiveFilters ? idx + 1 : undefined}
              onUpdate={fetchListings}
            />
          ))}
        </div>
      )}
    </div>
  );
}
