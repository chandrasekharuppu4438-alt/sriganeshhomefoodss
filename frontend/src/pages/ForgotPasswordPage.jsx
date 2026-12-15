import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, Send, CheckCircle2, ExternalLink, Copy, Check, ArrowLeft } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function ForgotPasswordPage() {
  const { pushToast } = useToast();
  const [step, setStep] = useState(1); // 1: Email, 2: Email OTP, 3: Reset Link Sent
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [resetInfo, setResetInfo] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await StoreAPI.forgotPasswordSendOtp(email.trim());
      setStep(2);
      if (res.devOtp) setDevOtp(res.devOtp);
      pushToast(res.message);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not send reset OTP.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await StoreAPI.forgotPasswordVerifyOtp(email.trim(), otp.trim());
      setResetInfo(res);
      setStep(3);
      pushToast('OTP verified! Password reset link sent to your Email ID.');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Invalid OTP code.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    if (!resetInfo?.devResetLink) return;
    navigator.clipboard?.writeText(resetInfo.devResetLink).catch(() => {});
    setCopied(true);
    pushToast('Reset link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl p-7 sm:p-8 shadow-warm border border-chilli/15 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-turmeric-soft text-chilli flex items-center justify-center mx-auto mb-3">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-black text-espresso">Forgot Password</h1>
          <p className="text-sm text-cocoa mt-1">
            Authenticate your Email ID with OTP to receive a secure password reset link.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
          {[
            { n: 1, label: 'Email ID' },
            { n: 2, label: 'Email OTP' },
            { n: 3, label: 'Reset Link' },
          ].map((s) => (
            <div
              key={s.n}
              className={`py-1.5 rounded-xl border ${
                step >= s.n
                  ? 'bg-emerald-50 border-emerald-200 text-leaf'
                  : 'bg-cream border-cream-deep text-cocoa'
              }`}
            >
              {s.n}. {s.label}
            </div>
          ))}
        </div>

        {/* Step 1: Enter Email ID */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1 text-espresso">Registered Email ID *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. ravi@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Sending OTP...' : 'Send Email OTP'}
            </button>
          </form>
        )}

        {/* Step 2: Verify Email OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-xs text-cocoa">
              Enter the 6-digit OTP sent to <strong className="text-espresso">{email}</strong>.
            </p>
            {devOtp && (
              <div className="px-3.5 py-2.5 rounded-xl bg-turmeric-soft/75 border border-turmeric text-xs text-espresso flex items-center justify-between">
                <span>
                  📧 <strong>Dev Mode Email OTP:</strong>{' '}
                  <strong className="font-mono text-sm text-chilli">{devOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtp(devOtp)}
                  className="text-[11px] font-bold underline text-chilli"
                >
                  Auto-fill
                </button>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold mb-1 text-espresso">6-Digit Email OTP *</label>
              <input
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit OTP"
                className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/25 text-center font-mono text-lg tracking-[0.35em]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-50 text-white font-bold text-sm"
            >
              {loading ? 'Verifying...' : 'Verify OTP & Send Reset Link'}
            </button>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-xs font-semibold text-cocoa hover:text-chilli"
            >
              Change Email ID
            </button>
          </form>
        )}

        {/* Step 3: Reset Link Sent to Email */}
        {step === 3 && resetInfo && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs text-espresso">
              <div className="flex items-center gap-2 font-bold text-leaf text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Reset Link Sent to {email}!
              </div>
              <p className="text-cocoa">
                We have emailed a secure, 15-minute password reset link for username{' '}
                <strong className="font-mono text-espresso">{resetInfo.username}</strong>.
              </p>
            </div>

            {resetInfo.resetPath && (
              <div className="p-4 rounded-2xl bg-cream border border-turmeric space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-chilli">
                  📧 Email Inbox Preview (Dev Mode)
                </div>
                <p className="text-xs text-cocoa break-all font-mono bg-white p-2.5 rounded-xl border border-chilli/10">
                  {resetInfo.devResetLink}
                </p>
                <div className="flex gap-2">
                  <Link
                    to={resetInfo.resetPath}
                    className="flex-1 py-2.5 px-4 rounded-full bg-chilli hover:bg-chilli-light text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    Open Reset Link <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="px-3.5 py-2.5 rounded-full bg-white border border-chilli/20 text-espresso text-xs font-semibold inline-flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-leaf" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-center pt-2">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs font-bold text-chilli hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
