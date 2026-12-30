import React from 'react';
import { BadgeCheck } from 'lucide-react';

export default function VerifiedBadge({ size = 'sm', label = 'Verified' }) {
  const iconSize = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  return (
    <span
      title={`${label} by NOVA NETWORK Owner`}
      className="inline-flex items-center shrink-0 text-fuchsia-400 drop-shadow-[0_0_8px_rgba(217,70,239,0.55)]"
    >
      <BadgeCheck className={`${iconSize} fill-purple-500/25`} />
    </span>
  );
}
