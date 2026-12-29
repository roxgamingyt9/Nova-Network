import React, { useState } from 'react';
import { X, ShieldCheck, Server, UserCheck, KeyRound, Crown, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import HumanVerifyWidget from './HumanVerifyWidget';

export default function LoginModal() {
  const { loginModalOpen, setLoginModalOpen, discordEnabled, demoLogin } = useAuth();
  const { addToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [keyRole, setKeyRole] = useState(null);
  const [accessKey, setAccessKey] = useState('');
  const [humanVerified, setHumanVerified] = useState(false);

  if (!loginModalOpen) return null;

  const handleDiscordOAuth = () => {
    if (!humanVerified) {
      addToast('Please tap "Verify you are human" first.', 'info');
      return;
    }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl p-6 sm:p-7 bg-[#0b0d13] border border-white/10 shadow-2xl">
        <button
          onClick={() => setLoginModalOpen(false)}
          className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.05] transition"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#10131c] border border-white/10 flex items-center justify-center">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.5L14.6 9.4L21.5 12L14.6 14.6L12 21.5L9.4 14.6L2.5 12L9.4 9.4L12 2.5Z"
                fill="#a78bfa"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Connect with Discord</h2>
            <p className="text-xs text-zinc-400">OAuth2 Identity &amp; Eligible Servers Sync</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-5">
          Sign in with Discord so <span className="text-zinc-200 font-medium">NOVA NETWORK</span>{' '}
          can verify your profile and sync the servers you own or manage.
        </p>

        <div className="space-y-2 mb-5 text-xs text-zinc-300 bg-[#08090e] border border-white/[0.06] rounded-xl p-3.5">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span>Verifies your Discord username, avatar &amp; user ID</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Server className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>Syncs servers where you hold Owner or Admin perms</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Required to list bots/servers, vote, and review</span>
          </div>
        </div>

        <div className="mb-4">
          <HumanVerifyWidget onVerify={setHumanVerified} />
        </div>

        <button
          onClick={handleDiscordOAuth}
          disabled={!humanVerified}
          className="w-full py-2.5 px-4 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm font-semibold flex items-center justify-center gap-2.5 shadow-lg shadow-[#5865F2]/20 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z" />
          </svg>
          {discordEnabled ? 'Continue with Discord' : 'Discord OAuth2 (Configure .env)'}
        </button>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/[0.06]" />
          </div>
          <div className="relative flex justify-center text-[10px] font-mono uppercase tracking-widest">
            <span className="px-3 bg-[#0b0d13] text-zinc-500">Staff &amp; Sandbox</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            disabled={busy}
            onClick={handleDemoUser}
            className="py-2 px-2 rounded-lg bg-[#10131c] hover:bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-zinc-300 transition disabled:opacity-50"
          >
            Demo User
          </button>
          <button
            disabled={busy}
            onClick={() => {
              setKeyRole(keyRole === 'admin' ? null : 'admin');
              setAccessKey('');
            }}
            className={`py-2 px-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition disabled:opacity-50 ${
              keyRole === 'admin'
                ? 'bg-violet-500/20 border-violet-500/50 text-white'
                : 'bg-[#10131c] hover:bg-violet-500/10 border-white/[0.08] text-violet-300'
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
            className={`py-2 px-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition disabled:opacity-50 ${
              keyRole === 'owner'
                ? 'bg-amber-500/20 border-amber-500/50 text-white'
                : 'bg-[#10131c] hover:bg-amber-500/10 border-white/[0.08] text-amber-300'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            Owner
          </button>
        </div>

        {keyRole && (
          <form onSubmit={handleKeyLogin} className="mt-3 p-3 rounded-xl bg-[#08090e] border border-white/[0.08] space-y-2">
            <label className="block text-[11px] font-medium text-zinc-400 flex items-center gap-1.5">
              <KeyRound className="w-3 h-3 text-violet-400" />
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
                className="flex-1 rounded-lg bg-[#10131c] border border-white/[0.08] px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/60"
              />
              <button
                disabled={busy}
                type="submit"
                className="nova-gradient-btn px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0 disabled:opacity-50"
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
