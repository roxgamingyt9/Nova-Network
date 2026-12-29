import React, { useState } from 'react';
import { X, ShieldCheck, Server, UserCheck, KeyRound, Crown, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginModal() {
  const { loginModalOpen, setLoginModalOpen, discordEnabled, demoLogin } = useAuth();
  const { addToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [keyRole, setKeyRole] = useState(null); // 'admin' | 'owner' | null
  const [accessKey, setAccessKey] = useState('');

  if (!loginModalOpen) return null;

  const handleDiscordOAuth = () => {
    if (!discordEnabled) {
      addToast(
        'Discord Client ID/Secret not set in .env yet. Use Demo Login below or configure .env.',
        'info'
      );
      return;
    }
    window.location.href = '/api/auth/discord';
  };

  const handleDemoUser = async () => {
    try {
      setBusy(true);
      const user = await demoLogin('user');
      addToast(`Signed in as ${user.global_name || user.username} (user)`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleKeyLogin = async (e) => {
    e.preventDefault();
    if (!keyRole || !accessKey.trim()) return;
    try {
      setBusy(true);
      const user = await demoLogin(keyRole, accessKey.trim());
      addToast(`Signed in as ${user.global_name || user.username} (${keyRole})`, 'success');
      setKeyRole(null);
      setAccessKey('');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-up">
      <div className="relative w-full max-w-md rounded-2xl p-6 sm:p-8 bg-[#0e111b] border border-white/10 shadow-2xl">
        <button
          onClick={() => setLoginModalOpen(false)}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.06] transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-sky-500 p-[1px]">
            <div className="w-full h-full rounded-[11px] bg-[#0b0d17] flex items-center justify-center">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                  fill="#c4b5fd"
                />
              </svg>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Connect with Discord</h2>
            <p className="text-xs text-slate-400">OAuth2 Identity & Eligible Servers Sync</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-5">
          Sign in with Discord so <span className="text-violet-300 font-semibold">NOVA NETWORK</span>{' '}
          can verify your profile and fetch the Discord servers you own or manage.
        </p>

        <div className="space-y-2.5 mb-6 text-xs text-slate-300 bg-white/[0.03] border border-white/[0.07] rounded-xl p-3.5">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-4 h-4 text-violet-400 shrink-0" />
            <span>Fetches your Discord username, avatar, and user ID</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Server className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Syncs servers where you hold Administrator or Manage Server</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Required to submit listings, vote, favourite, and review</span>
          </div>
        </div>

        <button
          onClick={handleDiscordOAuth}
          className="w-full py-3 px-4 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm font-semibold flex items-center justify-center gap-2.5 shadow-lg shadow-[#5865F2]/25 transition cursor-pointer"
        >
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
          </svg>
          {discordEnabled ? 'Continue with Discord OAuth2' : 'Discord OAuth2 (Configure .env)'}
        </button>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/[0.08]" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
            <span className="px-3 bg-[#0e111b] text-slate-500">Staff &amp; Sandbox Access</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            disabled={busy}
            onClick={handleDemoUser}
            className="py-2.5 px-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 transition disabled:opacity-50"
          >
            Demo User
          </button>
          <button
            disabled={busy}
            onClick={() => {
              setKeyRole(keyRole === 'admin' ? null : 'admin');
              setAccessKey('');
            }}
            className={`py-2.5 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition disabled:opacity-50 ${
              keyRole === 'admin'
                ? 'bg-violet-500/30 border-violet-400/50 text-white'
                : 'bg-violet-500/15 hover:bg-violet-500/25 border-violet-500/30 text-violet-200'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Admin
          </button>
          <button
            disabled={busy}
            onClick={() => {
              setKeyRole(keyRole === 'owner' ? null : 'owner');
              setAccessKey('');
            }}
            className={`py-2.5 px-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition disabled:opacity-50 ${
              keyRole === 'owner'
                ? 'bg-amber-500/30 border-amber-400/50 text-white'
                : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/30 text-amber-200'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            Owner
          </button>
        </div>

        {keyRole && (
          <form onSubmit={handleKeyLogin} className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
            <label className="block text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-violet-400" />
              Enter {keyRole === 'owner' ? 'Owner' : 'Admin'} Access Key
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                required
                autoFocus
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                placeholder={`Enter ${keyRole} key...`}
                className="flex-1 rounded-xl bg-[#080a12] border border-white/10 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
              <button
                disabled={busy}
                type="submit"
                className="nova-gradient-btn px-4 py-2 rounded-xl text-xs font-bold text-white shrink-0 disabled:opacity-50"
              >
                Unlock
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
