import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Send,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StoreAPI } from '../api/client';
import PasswordStrengthMeter, { evaluatePasswordStrength } from '../components/PasswordStrengthMeter';
import { useSEO } from '../hooks/useSEO';

export function LoginPage() {
  useSEO({ title: 'Sign In | Sri Ganesh Home Foods', path: '/login', noIndex: true });
  const { login } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/account');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Invalid username or password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl p-7 sm:p-8 shadow-warm border border-chilli/15 space-y-6">
        <div className="text-center">
          <img src="/favicon.svg" alt="" className="w-12 h-12 mx-auto mb-3" />
          <h1 className="font-display text-3xl font-black text-espresso">Sign In</h1>
          <p className="text-sm text-cocoa mt-1">Sign in with your Username and Password.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-espresso">Username *</label>
            <div className="relative">
              <User className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                placeholder="Enter your username (e.g. raviteja)"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-espresso">Password *</label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-chilli hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa hover:text-chilli"
                aria-label="Toggle password visibility"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-xs text-cocoa pt-2 border-t border-cream-deep">
          New to Sri Ganesh Home Foods?{' '}
          <Link to="/register" className="text-chilli font-bold hover:underline">
            Create an account (Sign Up)
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  useSEO({ title: 'Create Account | Sri Ganesh Home Foods', path: '/register', noIndex: true });
  const { register } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // Email OTP state
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [emailDevOtp, setEmailDevOtp] = useState('');
  const [emailToken, setEmailToken] = useState('');
  const [emailBusy, setEmailBusy] = useState(false);

  // Mobile OTP state
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [phoneDevOtp, setPhoneDevOtp] = useState('');
  const [phoneToken, setPhoneToken] = useState('');
  const [phoneBusy, setPhoneBusy] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const pwEval = evaluatePasswordStrength(form.password);
  const passwordsMatch = Boolean(form.confirmPassword) && form.password === form.confirmPassword;

  const handleSendEmailOtp = async () => {
    if (!form.email.trim()) {
      pushToast('Please enter your Email ID first.', 'error');
      return;
    }
    setEmailBusy(true);
    try {
      const res = await StoreAPI.sendOtp({ type: 'email', target: form.email, purpose: 'signup' });
      setEmailOtpSent(true);
      setEmailToken('');
      if (res.devOtp) setEmailDevOtp(res.devOtp);
      pushToast(res.message);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to send Email OTP.', 'error');
    } finally {
      setEmailBusy(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!emailOtpInput.trim()) return;
    setEmailBusy(true);
    try {
      const res = await StoreAPI.verifyOtp({
        type: 'email',
        target: form.email,
        otp: emailOtpInput.trim(),
        purpose: 'signup',
      });
      setEmailToken(res.verificationToken);
      setEmailDevOtp('');
      pushToast('Email ID verified ✅');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Invalid Email OTP.', 'error');
    } finally {
      setEmailBusy(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    if (form.phone.replace(/\D/g, '').length < 10) {
      pushToast('Please enter a valid 10-digit Mobile Number first.', 'error');
      return;
    }
    setPhoneBusy(true);
    try {
      const res = await StoreAPI.sendOtp({ type: 'phone', target: form.phone, purpose: 'signup' });
      setPhoneOtpSent(true);
      setPhoneToken('');
      if (res.devOtp) setPhoneDevOtp(res.devOtp);
      pushToast(res.message);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to send Mobile OTP.', 'error');
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (!phoneOtpInput.trim()) return;
    setPhoneBusy(true);
    try {
      const res = await StoreAPI.verifyOtp({
        type: 'phone',
        target: form.phone,
        otp: phoneOtpInput.trim(),
        purpose: 'signup',
      });
      setPhoneToken(res.verificationToken);
      setPhoneDevOtp('');
      pushToast('Mobile Number verified ✅');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Invalid Mobile OTP.', 'error');
    } finally {
      setPhoneBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailToken) {
      pushToast('Please verify your Email ID with OTP first.', 'error');
      return;
    }
    if (!phoneToken) {
      pushToast('Please verify your Mobile Number with OTP first.', 'error');
      return;
    }
    if (!pwEval.isStrong) {
      pushToast('Please use a strong password meeting all 5 criteria.', 'error');
      return;
    }
    if (!passwordsMatch) {
      pushToast('Password and Confirm Password must match.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        ...form,
        emailVerificationToken: emailToken,
        phoneVerificationToken: phoneToken,
      });
      navigate('/account');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-warm border border-chilli/15 space-y-6">
        <div className="text-center">
          <img src="/favicon.svg" alt="" className="w-12 h-12 mx-auto mb-3" />
          <h1 className="font-display text-3xl font-black text-espresso">Create Verified Account</h1>
          <p className="text-sm text-cocoa mt-1">
            Verify your Email ID &amp; Mobile Number with OTP and set a strong password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name + Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1 text-espresso">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Lakshmi Narayana"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-espresso">
                Username * <span className="text-[10px] text-cocoa font-normal">(for Login)</span>
              </label>
              <input
                required
                pattern="[A-Za-z0-9._-]{3,24}"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value.replace(/\s+/g, '').toLowerCase() })}
                placeholder="e.g. lakshmi_ap"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm font-mono"
              />
            </div>
          </div>

          {/* EMAIL ID WITH OTP AUTHENTICATION */}
          <div className="p-4 rounded-2xl bg-cream/55 border border-chilli/15 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-espresso flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-chilli" /> Email ID (OTP Required) *
              </label>
              {emailToken && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-leaf bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Email Verified
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="email"
                required
                disabled={Boolean(emailToken)}
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setEmailOtpSent(false);
                  setEmailDevOtp('');
                }}
                placeholder="you@example.com"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-chilli/20 text-sm disabled:opacity-65"
              />
              {!emailToken && (
                <button
                  type="button"
                  disabled={emailBusy}
                  onClick={handleSendEmailOtp}
                  className="px-4 py-2.5 rounded-xl bg-espresso hover:bg-chilli text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {emailBusy ? '...' : emailOtpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              )}
            </div>

            {emailOtpSent && !emailToken && (
              <div className="space-y-2 pt-1">
                {emailDevOtp && (
                  <div className="px-3 py-2 rounded-xl bg-turmeric-soft/70 border border-turmeric text-xs text-espresso flex items-center justify-between">
                    <span>
                      📧 <strong>Dev Mode Email OTP:</strong>{' '}
                      <strong className="font-mono text-sm text-chilli">{emailDevOtp}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setEmailOtpInput(emailDevOtp)}
                      className="text-[11px] font-bold underline text-chilli"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={emailOtpInput}
                    onChange={(e) => setEmailOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit Email OTP"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-chilli/25 text-sm font-mono tracking-widest"
                  />
                  <button
                    type="button"
                    disabled={emailBusy || emailOtpInput.length < 6}
                    onClick={handleVerifyEmailOtp}
                    className="px-4 py-2 rounded-xl bg-leaf hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold shrink-0"
                  >
                    Verify Email OTP
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MOBILE NUMBER WITH OTP AUTHENTICATION */}
          <div className="p-4 rounded-2xl bg-cream/55 border border-chilli/15 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-espresso flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-chilli" /> Mobile Number (OTP Required) *
              </label>
              {phoneToken && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-leaf bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mobile Verified
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="tel"
                required
                disabled={Boolean(phoneToken)}
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value.replace(/[^\d+]/g, '').slice(0, 13) });
                  setPhoneOtpSent(false);
                  setPhoneDevOtp('');
                }}
                placeholder="10-digit Mobile Number"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-chilli/20 text-sm disabled:opacity-65"
              />
              {!phoneToken && (
                <button
                  type="button"
                  disabled={phoneBusy}
                  onClick={handleSendPhoneOtp}
                  className="px-4 py-2.5 rounded-xl bg-espresso hover:bg-chilli text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {phoneBusy ? '...' : phoneOtpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              )}
            </div>

            {phoneOtpSent && !phoneToken && (
              <div className="space-y-2 pt-1">
                {phoneDevOtp && (
                  <div className="px-3 py-2 rounded-xl bg-turmeric-soft/70 border border-turmeric text-xs text-espresso flex items-center justify-between">
                    <span>
                      📱 <strong>Dev Mode SMS OTP:</strong>{' '}
                      <strong className="font-mono text-sm text-chilli">{phoneDevOtp}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhoneOtpInput(phoneDevOtp)}
                      className="text-[11px] font-bold underline text-chilli"
                    >
                      Auto-fill
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={phoneOtpInput}
                    onChange={(e) => setPhoneOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit Mobile OTP"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-chilli/25 text-sm font-mono tracking-widest"
                  />
                  <button
                    type="button"
                    disabled={phoneBusy || phoneOtpInput.length < 6}
                    onClick={handleVerifyPhoneOtp}
                    className="px-4 py-2 rounded-xl bg-leaf hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold shrink-0"
                  >
                    Verify Mobile OTP
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STRONG PASSWORD + CONFIRM PASSWORD */}
          <div>
            <label className="block text-xs font-semibold mb-1 text-espresso">Strong Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="e.g. Andhra@2026"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa hover:text-chilli"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthMeter password={form.password} />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 text-espresso">Confirm Password *</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirmPw ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter your strong password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw(!showConfirmPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa hover:text-chilli"
              >
                {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {form.confirmPassword && (
              <p className={`text-xs font-semibold mt-1 ${passwordsMatch ? 'text-leaf' : 'text-red-600'}`}>
                {passwordsMatch ? '✓ Passwords match' : '✕ Passwords do not match'}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !emailToken || !phoneToken || !pwEval.isStrong || !passwordsMatch}
            className="w-full py-3.5 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-warm"
          >
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Creating Account...' : 'Create Verified Account'}
          </button>
        </form>

        <p className="text-center text-xs text-cocoa">
          Already have an account?{' '}
          <Link to="/login" className="text-chilli font-bold hover:underline">
            Sign in with Username
          </Link>
        </p>
      </div>
    </div>
  );
}
