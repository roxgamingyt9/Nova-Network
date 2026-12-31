import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] mt-24 bg-[#050609]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/[0.06]">
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#10131c] border border-white/10 flex items-center justify-center">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2.5L14.6 9.4L21.5 12L14.6 14.6L12 21.5L9.4 14.6L2.5 12L9.4 9.4L12 2.5Z"
                    fill="#a78bfa"
                  />
                </svg>
              </div>
              <span className="font-display font-bold text-white tracking-tight text-sm">
                NOVA <span className="text-zinc-400 font-medium">NETWORK</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">
              Minimalist discovery directory for Discord Bots, verified Communities, Web
              Dashboards, and Applications.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Directory
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-zinc-400">
              <Link to="/explore?type=bot" className="hover:text-white transition-colors">
                Discord Bots
              </Link>
              <Link to="/explore?type=server" className="hover:text-white transition-colors">
                Discord Servers
              </Link>
              <Link to="/explore?type=website" className="hover:text-white transition-colors">
                Websites
              </Link>
              <Link to="/explore?type=app" className="hover:text-white transition-colors">
                Applications
              </Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Platform
            </h4>
            <div className="flex flex-col gap-2 text-xs text-zinc-400">
              <Link to="/submit" className="hover:text-white transition-colors">
                Submit a Listing
              </Link>
              <Link to="/explore?sort=votes" className="hover:text-white transition-colors">
                Top Leaderboard
              </Link>
              <Link to="/report-bugs" className="hover:text-white transition-colors">
                Report Bugs
              </Link>
              <Link to="/dev-announcements" className="hover:text-white transition-colors">
                Dev Announcements
              </Link>
              <Link to="/bug-fixes" className="hover:text-white transition-colors">
                Bug Fixes
              </Link>
              <Link to="/updates" className="hover:text-white transition-colors">
                Updates
              </Link>
              <Link to="/legal" className="hover:text-white transition-colors">
                Privacy Policy &amp; Terms
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-600">
          <span>© {new Date().getFullYear()} NOVA NETWORK. Discover. Connect. Grow.</span>
          <span className="font-mono">Discord Ecosystem Directory</span>
        </div>
      </div>
    </footer>
  );
}
