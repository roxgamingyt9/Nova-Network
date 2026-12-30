import React from 'react';
import { Megaphone, AlertTriangle, Info, X } from 'lucide-react';

export default function AnnouncementBanner({ announcement, type = 'promo', onDismiss }) {
  if (!announcement) return null;

  const styles =
    type === 'warning'
      ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
      : type === 'info'
      ? 'bg-blue-500/15 border-blue-400/30 text-blue-200'
      : 'bg-gradient-to-r from-violet-600/25 via-purple-600/25 to-fuchsia-600/25 border-purple-400/35 text-purple-100';

  const Icon = type === 'warning' ? AlertTriangle : type === 'info' ? Info : Megaphone;

  return (
    <div className={`border-b px-4 py-2 text-xs font-medium backdrop-blur-md ${styles}`}>
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 relative pr-6">
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="text-center leading-snug">{announcement}</span>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="absolute right-0 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 p-1"
            aria-label="Dismiss announcement"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
