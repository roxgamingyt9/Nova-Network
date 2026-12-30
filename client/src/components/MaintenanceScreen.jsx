import React from 'react';
import { Wrench, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MaintenanceScreen({ message }) {
  const { user, setLoginModalOpen } = useAuth();

  if (user && ['owner', 'admin'].includes(user.role)) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-[#07040F]/95 backdrop-blur-xl">
      <div className="glass-card relative w-full max-w-md rounded-2xl p-7 sm:p-9 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center mx-auto">
          <Wrench className="w-7 h-7 text-fuchsia-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">Under Maintenance</h1>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {message ||
              'NOVA NETWORK is currently undergoing scheduled maintenance. Please check back shortly.'}
          </p>
        </div>

        <button
          onClick={() => setLoginModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-zinc-300 inline-flex items-center gap-1.5 transition"
        >
          <Shield className="w-3.5 h-3.5 text-purple-400" />
          Owner / Admin Login
        </button>
      </div>
    </div>
  );
}
