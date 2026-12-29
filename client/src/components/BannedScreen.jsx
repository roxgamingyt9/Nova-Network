import React, { useEffect, useState } from 'react';
import { ShieldAlert, Clock, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function formatCountdown(targetIso) {
  if (!targetIso) return null;
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return 'Expired (refreshing...)';
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  if (mins > 0 || hours > 0 || days > 0) parts.push(`${mins}m`);
  parts.push(`${secs}s`);
  return parts.join(' ');
}

export default function BannedScreen() {
  const { banInfo, logout, refreshAuth } = useAuth();
  const [remaining, setRemaining] = useState(() =>
    banInfo?.banned_until ? formatCountdown(banInfo.banned_until) : null
  );

  useEffect(() => {
    if (!banInfo?.banned_until) return;
    const timer = setInterval(() => {
      const next = formatCountdown(banInfo.banned_until);
      setRemaining(next);
      if (new Date(banInfo.banned_until).getTime() <= Date.now()) {
        clearInterval(timer);
        refreshAuth();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [banInfo?.banned_until, refreshAuth]);

  if (!banInfo) return null;

  const isTimeout = banInfo.ban_type === 'timeout';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#07040F]/95 backdrop-blur-xl">
      <div className="glass-card relative w-full max-w-lg rounded-2xl p-7 sm:p-9 text-center space-y-5 border border-rose-500/40">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7 text-rose-400" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isTimeout ? 'You are Timed Out' : 'You were Banned'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400">
            Access to <span className="text-purple-300 font-semibold">NOVA NETWORK</span> has been
            restricted by an Owner or Administrator.
          </p>
        </div>

        <div className="surface-panel rounded-xl p-4 text-left space-y-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              {isTimeout ? 'Timeout Duration Remaining' : 'Ban Duration'}
            </div>
            <div className="mt-1 flex items-center gap-2 text-base font-mono font-bold text-rose-300">
              <Clock className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{banInfo.banned_until ? `Banned for ${remaining}` : 'Permanent Ban'}</span>
            </div>
            {banInfo.banned_until && (
              <div className="text-[11px] text-zinc-500 mt-0.5">
                Expires: {new Date(banInfo.banned_until).toLocaleString()}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-white/[0.06]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Reason
            </div>
            <p className="text-sm text-zinc-200 mt-1">{banInfo.ban_reason}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-200 inline-flex items-center gap-2 transition"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
