import React, { useEffect, useState } from 'react';
import { ShieldCheck, FileText, CheckCircle2, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from '../pages/LegalPage';

const LEGAL_VERSION = '2026-12-29';

export default function LegalConsentModal() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [activeTab, setActiveTab] = useState('privacy');

  useEffect(() => {
    if (!user) {
      setOpen(false);
      setAgreed(false);
      return;
    }
    const key = `nova_legal_accepted_${user.id}`;
    const accepted = localStorage.getItem(key);
    if (accepted !== LEGAL_VERSION) {
      setOpen(true);
      setAgreed(false);
    } else {
      setOpen(false);
    }
  }, [user?.id]);

  if (!user || !open) return null;

  const handleAccept = () => {
    if (!agreed) return;
    localStorage.setItem(`nova_legal_accepted_${user.id}`, LEGAL_VERSION);
    setOpen(false);
    addToast('Thank you for accepting NOVA NETWORK Privacy Policy & Terms.', 'success');
  };

  const handleDecline = async () => {
    await logout();
    setOpen(false);
    addToast('You must agree to the Privacy Policy & Terms to use NOVA NETWORK.', 'info');
  };

  const sections = activeTab === 'privacy' ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#0b0d13] border border-white/10 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/[0.08] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                Privacy Policy & Terms of Service
              </h2>
              <p className="text-xs text-slate-400">
                Effective Date: December 29, 2026 • Please review and accept to continue
              </p>
            </div>
          </div>

          <Link
            to="/legal"
            target="_blank"
            className="text-xs font-semibold text-violet-300 hover:text-white shrink-0 underline underline-offset-4"
          >
            Full Page
          </Link>
        </div>

        {/* Switch Tabs */}
        <div className="px-5 sm:px-6 pt-3 flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.015]">
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl flex items-center gap-1.5 border-b-2 transition ${
              activeTab === 'privacy'
                ? 'border-emerald-400 text-white bg-white/[0.04]'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('terms')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-t-xl flex items-center gap-1.5 border-b-2 transition ${
              activeTab === 'terms'
                ? 'border-violet-400 text-white bg-white/[0.04]'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-violet-400" />
            Terms of Service
          </button>
        </div>

        {/* Scrollable Legal Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {sections.map((sec) => (
            <div key={sec.title} className="space-y-1.5">
              <h3 className="text-sm font-bold text-white">{sec.title}</h3>
              <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>

        {/* Footer Agreement Bar */}
        <div className="p-5 sm:p-6 border-t border-white/[0.08] bg-[#0b0d17] space-y-4">
          <label className="flex items-start gap-3 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-white/20 bg-white/5 text-violet-600 focus:ring-violet-500 cursor-pointer accent-violet-500"
            />
            <span className="text-xs sm:text-sm text-slate-200 group-hover:text-white transition leading-snug">
              I have read and agree to all{' '}
              <span className="text-violet-300 font-semibold">Terms &amp; Conditions</span> and the{' '}
              <span className="text-emerald-300 font-semibold">Privacy Policy</span> of NOVA NETWORK.
            </span>
          </label>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={handleDecline}
              className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] hover:border-rose-500/30 text-xs font-semibold text-slate-300 hover:text-rose-300 flex items-center justify-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Decline &amp; Log Out
            </button>

            <button
              type="button"
              disabled={!agreed}
              onClick={handleAccept}
              className="nova-gradient-btn px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none"
            >
              <CheckCircle2 className="w-4 h-4" />
              Accept &amp; Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
