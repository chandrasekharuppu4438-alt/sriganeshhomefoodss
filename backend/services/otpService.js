const crypto = require('crypto');

// In-memory secure OTP & password reset stores (with strict TTL expiry)
const otpStore = new Map(); // key: `${purpose}:${type}:${target}` -> { code, expiresAt, attempts }
const verifiedTokens = new Map(); // token -> { type, target, purpose, expiresAt }
const resetTokens = new Map(); // token -> { userId, email, username, expiresAt }

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const VERIFIED_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

function normalizeTarget(type, target) {
  if (type === 'phone') {
    return String(target || '').replace(/\D/g, '').slice(-10);
  }
  return String(target || '').toLowerCase().trim();
}

function generateOtp(purpose, type, rawTarget) {
  const target = normalizeTarget(type, rawTarget);
  const code = String(crypto.randomInt(100000, 999999));
  const key = `${purpose}:${type}:${target}`;
  otpStore.set(key, {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  });
  console.log(`🔐 [OTP ${purpose.toUpperCase()} | ${type.toUpperCase()}] Target: ${target} -> Code: ${code}`);
  return { code, target, expiresInSeconds: OTP_TTL_MS / 1000 };
}

function verifyOtp(purpose, type, rawTarget, submittedCode) {
  const target = normalizeTarget(type, rawTarget);
  const key = `${purpose}:${type}:${target}`;
  const record = otpStore.get(key);

  if (!record) {
    return { valid: false, message: `No active OTP found for this ${type}. Please request a new OTP.` };
  }
  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: 'OTP has expired. Please request a fresh OTP.' };
  }
  if (record.attempts >= 5) {
    otpStore.delete(key);
    return { valid: false, message: 'Too many invalid attempts. Please request a new OTP.' };
  }
  if (String(submittedCode || '').trim() !== record.code) {
    record.attempts += 1;
    return { valid: false, message: 'Incorrect OTP code. Please check and try again.' };
  }

  otpStore.delete(key);
  const verificationToken = crypto.randomBytes(24).toString('hex');
  verifiedTokens.set(verificationToken, {
    type,
    target,
    purpose,
    expiresAt: Date.now() + VERIFIED_TOKEN_TTL_MS,
  });
  return { valid: true, verificationToken, target };
}

function consumeVerificationToken(token, expectedPurpose, expectedType, rawTarget) {
  const target = normalizeTarget(expectedType, rawTarget);
  const rec = verifiedTokens.get(token);
  if (!rec) return false;
  if (Date.now() > rec.expiresAt) {
    verifiedTokens.delete(token);
    return false;
  }
  if (rec.purpose !== expectedPurpose || rec.type !== expectedType || rec.target !== target) {
    return false;
  }
  return true;
}

function deleteVerificationToken(token) {
  verifiedTokens.delete(token);
}

function createPasswordResetToken(user) {
  const token = crypto.randomBytes(32).toString('hex');
  resetTokens.set(token, {
    userId: String(user._id),
    email: user.email,
    username: user.username,
    expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
  });
  return token;
}

function getPasswordResetToken(token) {
  const rec = resetTokens.get(token);
  if (!rec) return null;
  if (Date.now() > rec.expiresAt) {
    resetTokens.delete(token);
    return null;
  }
  return rec;
}

function deletePasswordResetToken(token) {
  resetTokens.delete(token);
}

function validateStrongPassword(password) {
  const p = String(password || '');
  const checks = {
    minLength: p.length >= 8,
    hasUpper: /[A-Z]/.test(p),
    hasLower: /[a-z]/.test(p),
    hasNumber: /[0-9]/.test(p),
    hasSpecial: /[^A-Za-z0-9]/.test(p),
  };
  const valid = Object.values(checks).every(Boolean);
  return { valid, checks };
}

module.exports = {
  normalizeTarget,
  generateOtp,
  verifyOtp,
  consumeVerificationToken,
  deleteVerificationToken,
  createPasswordResetToken,
  getPasswordResetToken,
  deletePasswordResetToken,
  validateStrongPassword,
};
