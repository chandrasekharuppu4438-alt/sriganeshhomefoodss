import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lock, KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useToast } from '../context/ToastContext';
import PasswordStrengthMeter, { evaluatePasswordStrength } from '../components/PasswordStrengthMeter';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const { pushToast } = useToast();

  const [checking, setChecking] = useState(true);
  const [tokenInfo, setTokenInfo] = useState(null);
  const [tokenError, setTokenError] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    StoreAPI.checkResetToken(token)
      .then((res) => setTokenInfo(res))
      .catch((err) => setTokenError(err.response?.data?.message || 'Invalid or expired reset link.'))
      .finally(() => setChecking(false));
  }, [token]);

  const pwEval = evaluatePasswordStrength(newPassword);
  const passwordsMatch = Boolean(confirmPassword) && newPassword === confirmPassword;

  const handleReset = async (e) => {
    e.preventDefault();
    if (!pwEval.isStrong) {
      pushToast('Please enter a strong password meeting all 5 criteria.', 'error');
      return;
    }
    if (!passwordsMatch) {
      pushToast('New Password and Confirm Password must match.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await StoreAPI.resetPassword(token, { newPassword, confirmPassword });
      setDone(true);
      pushToast(res.message);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not reset password.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return <div className="py-24 text-center text-cocoa">Validating your secure reset link...</div>;
  }

  if (tokenError) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl p-8 shadow-warm border border-rose-200 space-y-4">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-espresso">Reset Link Expired</h1>
          <p className="text-sm text-cocoa">{tokenError}</p>
          <Link
            to="/forgot-password"
            className="inline-block px-6 py-3 rounded-full bg-chilli text-white font-semibold text-sm"
          >
            Request New Reset Link
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl p-8 shadow-warm border border-emerald-200 space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-leaf flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-black text-espresso">Password Updated!</h1>
          <p className="text-sm text-cocoa">
            Your password for username <strong className="font-mono text-espresso">{tokenInfo?.username}</strong> has
            been changed securely.
          </p>
          <Link
            to="/login"
            className="inline-block w-full py-3.5 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-sm"
          >
            Sign In with New Password
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl p-7 sm:p-8 shadow-warm border border-chilli/15 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-turmeric-soft text-chilli flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-black text-espresso">Set New Password</h1>
          <p className="text-xs text-cocoa mt-1">
            Account: <strong className="font-mono text-espresso">{tokenInfo?.username}</strong> ({tokenInfo?.email})
          </p>
        </div>

        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1 text-espresso">New Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showNew ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new strong password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa hover:text-chilli"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthMeter password={newPassword} />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1 text-espresso">Confirm New Password *</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cocoa hover:text-chilli"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && (
              <p className={`text-xs font-semibold mt-1 ${passwordsMatch ? 'text-leaf' : 'text-red-600'}`}>
                {passwordsMatch ? '✓ Passwords match' : '✕ Passwords do not match'}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !pwEval.isStrong || !passwordsMatch}
            className="w-full py-3.5 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-50 text-white font-bold text-sm shadow-warm"
          >
            {submitting ? 'Updating Password...' : 'Save New Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
