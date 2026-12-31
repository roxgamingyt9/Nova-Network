import React, { useState } from 'react';
import { Bug, Upload, X, Send, CheckCircle2, ImagePlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import HumanVerifyWidget from '../components/HumanVerifyWidget';

const PAGES = [
  'Home',
  'Explore',
  'Login / Discord OAuth2',
  'Dashboard',
  'Submit Listing',
  'Listing Detail Page',
  'Owner / Admin Panel',
  'Other'
];

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxW = 1280;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ReportBugsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [page, setPage] = useState('Home');
  const [severity, setSeverity] = useState('medium');
  const [contact, setContact] = useState('');
  const [description, setDescription] = useState('');
  const [screenshots, setScreenshots] = useState([]); // up to 5 data URLs or http(s) URLs
  const [urlInput, setUrlInput] = useState('');
  const [humanVerified, setHumanVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleFilePick = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const remaining = 5 - screenshots.length;
    if (remaining <= 0) {
      addToast('Maximum 5 screenshots allowed.', 'info');
      return;
    }

    const picked = files.slice(0, remaining);
    try {
      const compressed = await Promise.all(picked.map(compressImageFile));
      setScreenshots((prev) => [...prev, ...compressed].slice(0, 5));
    } catch (err) {
      addToast(err.message || 'Could not process image.', 'error');
    }
  };

  const handleAddUrl = () => {
    const u = urlInput.trim();
    if (!u) return;
    if (!/^https?:\/\/.+/i.test(u)) {
      addToast('Screenshot URL must start with http:// or https://', 'error');
      return;
    }
    if (screenshots.length >= 5) {
      addToast('Maximum 5 screenshots allowed.', 'info');
      return;
    }
    setScreenshots((prev) => [...prev, u]);
    setUrlInput('');
  };

  const removeShot = (idx) => {
    setScreenshots((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!humanVerified) {
      addToast('Please complete the human verification tap first.', 'info');
      return;
    }
    try {
      setSubmitting(true);
      await api.submitBugReport({
        title,
        page,
        severity,
        contact: user ? undefined : contact,
        description,
        screenshots
      });
      setSubmitted(true);
      addToast('Bug report submitted! Thank you for helping improve NOVA NETWORK.', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center animate-fade-up">
        <div className="glass-card rounded-2xl p-8 space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Bug Report Received!</h1>
          <p className="text-sm text-zinc-400">
            Our Owners &amp; Web Developers have received your report and screenshots.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setTitle('');
              setDescription('');
              setScreenshots([]);
            }}
            className="nova-gradient-btn px-5 py-2.5 rounded-xl text-xs font-semibold text-white"
          >
            Report Another Bug
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-fade-up">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-fuchsia-400">
          <Bug className="w-4 h-4" />
          Bug Tracker
        </div>
        <h1 className="text-3xl font-bold text-white">Report a Website Bug</h1>
        <p className="text-sm text-zinc-400">
          Found something broken on NOVA NETWORK? Tell us what happened and attach up to 5 screenshots.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Bug Title *</label>
          <input
            required
            type="text"
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Join button does not open on mobile Safari"
            className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Page / Section</label>
            <select
              value={page}
              onChange={(e) => setPage(e.target.value)}
              className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            >
              {PAGES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            >
              <option value="low">Low (Visual / Minor)</option>
              <option value="medium">Medium (Feature Issue)</option>
              <option value="high">High (Broken Flow)</option>
              <option value="critical">Critical (Site Crash / Security)</option>
            </select>
          </div>
        </div>

        {!user && (
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Your Discord Username (optional)
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. username123"
              className="w-full rounded-xl bg-[#07040F] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            What Happened &amp; Steps to Reproduce *
          </label>
          <textarea
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you clicked, what you expected, and what actually happened..."
            className="w-full rounded-xl bg-[#07040F] border border-white/15 p-3.5 text-sm text-white"
          />
        </div>

        {/* Up to 5 Screenshots */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <ImagePlus className="w-4 h-4 text-fuchsia-400" />
              Screenshots ({screenshots.length} / 5)
            </label>
            {screenshots.length < 5 && (
              <label className="px-3.5 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/40 text-xs font-semibold text-purple-200 flex items-center gap-1.5 cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                Upload Images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFilePick}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {screenshots.length < 5 && (
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Or paste screenshot URL (https://...)"
                className="flex-1 rounded-xl bg-[#07040F] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-zinc-200 shrink-0"
              >
                Add URL
              </button>
            </div>
          )}

          {screenshots.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {screenshots.map((src, idx) => (
                <div
                  key={idx}
                  className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-[#07040F] group"
                >
                  <img
                    src={src}
                    alt={`Screenshot ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeShot(idx)}
                    className="absolute top-1 right-1 p-1 rounded-md bg-black/75 text-white hover:bg-rose-600 transition"
                    aria-label="Remove screenshot"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="w-full sm:max-w-xs">
            <HumanVerifyWidget onVerify={setHumanVerified} />
          </div>
          <button
            disabled={submitting || !humanVerified}
            type="submit"
            className="nova-gradient-btn px-6 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Bug Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
