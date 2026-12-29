import React from 'react';
import { ShieldCheck } from 'lucide-react';
import HumanVerifyWidget from './HumanVerifyWidget';

export default function SecurityGateModal({ open, onVerified }) {
  if (!open) return null;

  const handleVerified = () => {
    setTimeout(() => {
      sessionStorage.setItem('nova_human_verified', '1');
      if (onVerified) onVerified();
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#07040F]/95 backdrop-blur-xl animate-fade-in">
      <div className="glass-card relative w-full max-w-md rounded-2xl p-6 sm:p-8 space-y-5 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#120B22] border border-purple-400/30 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <ShieldCheck className="w-6 h-6 text-fuchsia-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              NOVA <span className="nova-gradient-text">NETWORK</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Verify you are human to continue to the site
            </p>
          </div>
        </div>

        <HumanVerifyWidget onVerify={handleVerified} />

        <p className="text-[11px] text-zinc-500 leading-relaxed">
          Protected by <span className="text-purple-300 font-medium">NOVA SHIELD</span> • Connection
          security check
        </p>
      </div>
    </div>
  );
}
