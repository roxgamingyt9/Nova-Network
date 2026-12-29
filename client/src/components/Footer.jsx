import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Server, Globe, AppWindow, PlusCircle, Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.07] mt-24 bg-[#05060b]/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/[0.06]">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 p-[1px]">
                <div className="w-full h-full rounded-[7px] bg-[#0b0d17] flex items-center justify-center">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                      fill="#c4b5fd"
                    />
                  </svg>
                </div>
              </div>
              <span className="font-extrabold text-white tracking-tight text-base">
                NOVA <span className="nova-gradient-text">NETWORK</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Next-generation discovery platform for Discord Bots, verified Communities, Web
              Dashboards, and Activities. Built for speed and clarity.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Directory
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
              <Link to="/explore?type=bot" className="hover:text-white flex items-center gap-1.5 transition">
                <Bot className="w-3.5 h-3.5 text-violet-400" /> Discord Bots
              </Link>
              <Link to="/explore?type=server" className="hover:text-white flex items-center gap-1.5 transition">
                <Server className="w-3.5 h-3.5 text-sky-400" /> Servers
              </Link>
              <Link to="/explore?type=website" className="hover:text-white flex items-center gap-1.5 transition">
                <Globe className="w-3.5 h-3.5 text-cyan-400" /> Websites
              </Link>
              <Link to="/explore?type=app" className="hover:text-white flex items-center gap-1.5 transition">
                <AppWindow className="w-3.5 h-3.5 text-indigo-400" /> Applications
              </Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Creators
            </h4>
            <div className="flex flex-col gap-2 text-xs text-slate-400">
              <Link to="/submit" className="hover:text-violet-300 flex items-center gap-1.5 transition">
                <PlusCircle className="w-3.5 h-3.5 text-violet-400" /> Submit a Listing
              </Link>
              <Link to="/explore?sort=votes" className="hover:text-white flex items-center gap-1.5 transition">
                <Compass className="w-3.5 h-3.5 text-sky-400" /> Top Voted Leaderboard
              </Link>
              <Link to="/legal" className="hover:text-white transition">
                Privacy Policy &amp; Terms
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} NOVA NETWORK. All rights reserved.</span>
          <span className="font-mono text-slate-600">v1.0 • Discord Ecosystem Directory</span>
        </div>
      </div>
    </footer>
  );
}
