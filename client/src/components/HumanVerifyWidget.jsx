import React, { useState } from 'react';
import { Check, Loader2, ShieldCheck } from 'lucide-react';

export default function HumanVerifyWidget({ onVerify }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'verifying' | 'verified'

  const handleTap = () => {
    if (status !== 'idle') return;
    setStatus('verifying');
    setTimeout(() => {
      setStatus('verified');
      if (onVerify) onVerify(true);
    }, 550);
  };

  return (
    <div
      onClick={handleTap}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTap();
        }
      }}
      className={`surface-panel rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 select-none transition-all ${
        status === 'verified'
          ? 'border-emerald-500/40 cursor-default'
          : 'cursor-pointer hover:border-purple-400/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${
            status === 'verified'
              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-400'
              : status === 'verifying'
              ? 'bg-purple-500/15 border-purple-400/50 text-purple-300'
              : 'bg-[#07040F] border-purple-400/35 hover:border-fuchsia-400/70'
          }`}
        >
          {status === 'verifying' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {status === 'verified' && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
        </div>

        <div className="text-left">
          <div className="text-xs font-medium text-zinc-100">
            {status === 'verified'
              ? 'Success! You are verified'
              : status === 'verifying'
              ? 'Verifying...'
              : 'Verify you are human'}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end leading-tight shrink-0">
        <div className="flex items-center gap-1 text-[10px] font-mono font-semibold text-purple-300">
          <ShieldCheck className="w-3.5 h-3.5 text-fuchsia-400" />
          <span>NOVA SHIELD</span>
        </div>
        <span className="text-[9px] text-zinc-500">Tap Verification</span>
      </div>
    </div>
  );
}
