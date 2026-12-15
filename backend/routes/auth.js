const express = require('express');
const bcrypt = require('bcryptjs');
const store = require('../services/dataStore');
const otpService = require('../services/otpService');
const { signToken, sanitizeUser, protect } = require('../middleware/auth');
const { authLoginLimiter, otpLimiter } = require('../middleware/securityShield');

const router = express.Router();
const isDev = process.env.NODE_ENV !== 'production';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// POST /api/auth/send-otp  -> Send Email OTP or Mobile OTP for signup
router.post('/send-otp', otpLimiter, async (req, res, next) => {
  try {
    const { type, target, purpose = 'signup' } = req.body;
    if (!['email', 'phone'].includes(type) || !target) {
      return res.status(400).json({ message: 'Valid OTP type (email or phone) and target are required.' });
    }

    if (type === 'email') {
      const email = String(target).toLowerCase().trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid Email ID.' });
      }
      if (purpose === 'signup') {
        const existing = await store.findUserByEmail(email);
        if (existing) {
          return res.status(409).json({ message: 'This Email ID is already registered. Please sign in.' });
        }
      }
    }

    if (type === 'phone') {
      const digits = String(target).replace(/\D/g, '');
      if (digits.length < 10) {
        return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
      }
      if (purpose === 'signup') {
        const existing = await store.findUserByPhone(digits);
        if (existing) {
          return res.status(409).json({ message: 'This Mobile Number is already registered.' });
        }
      }
    }

    const { code, expiresInSeconds } = otpService.generateOtp(purpose, type, target);
    res.json({
      sent: true,
      type,
      expiresInSeconds,
      message:
        type === 'email'
          ? '6-digit verification OTP sent to your Email ID.'
          : '6-digit verification OTP sent to your Mobile Number.',
      ...(isDev ? { devOtp: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/verify-otp -> Verify Email OTP or Mobile OTP
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { type, target, otp, purpose = 'signup' } = req.body;
    if (!['email', 'phone'].includes(type) || !target || !otp) {
      return res.status(400).json({ message: 'OTP code and target are required.' });
    }
    const result = otpService.verifyOtp(purpose, type, target, otp);
    if (!result.valid) {
      return res.status(400).json({ verified: false, message: result.message });
    }
    res.json({
      verified: true,
      type,
      verificationToken: result.verificationToken,
      message: type === 'email' ? 'Email ID verified successfully!' : 'Mobile number verified successfully!',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/register -> Signup with Name, Username, Verified Email OTP, Verified Mobile OTP, Strong Password & Confirm Password
router.post('/register', async (req, res, next) => {
  try {
    const {
      name,
      username,
      email,
      phone,
      password,
      confirmPassword,
      emailVerificationToken,
      phoneVerificationToken,
    } = req.body;

    if (!name || !username || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: 'All signup fields are required.' });
    }

    const cleanUsername = String(username).toLowerCase().trim();
    if (!/^[a-z0-9._-]{3,24}$/.test(cleanUsername)) {
      return res.status(400).json({
        message: 'Username must be 3–24 characters (letters, numbers, dots, underscores, or hyphens only).',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Password and Confirm Password do not match.' });
    }

    const pwCheck = otpService.validateStrongPassword(password);
    if (!pwCheck.valid) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special symbol.',
      });
    }

    // Verify both Email OTP and Mobile OTP tokens
    const emailOk = otpService.consumeVerificationToken(emailVerificationToken, 'signup', 'email', email);
    if (!emailOk) {
      return res.status(400).json({ message: 'Please verify your Email ID with OTP before signing up.' });
    }

    const phoneOk = otpService.consumeVerificationToken(phoneVerificationToken, 'signup', 'phone', phone);
    if (!phoneOk) {
      return res.status(400).json({ message: 'Please verify your Mobile Number with OTP before signing up.' });
    }

    const [existingUser, existingEmail, existingPhone] = await Promise.all([
      store.findUserByUsername(cleanUsername),
      store.findUserByEmail(email),
      store.findUserByPhone(phone),
    ]);
    if (existingUser) {
      return res.status(409).json({ message: 'That Username is already taken. Please choose another.' });
    }
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this Email ID already exists.' });
    }
    if (existingPhone) {
      return res.status(409).json({ message: 'An account with this Mobile Number already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      name,
      username: cleanUsername,
      email,
      phone: otpService.normalizeTarget('phone', phone),
      emailVerified: true,
      phoneVerified: true,
      passwordHash,
      role: 'customer',
    });

    otpService.deleteVerificationToken(emailVerificationToken);
    otpService.deleteVerificationToken(phoneVerificationToken);

    const token = signToken(user);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
      message: `Account created! You can now sign in anytime with username "${user.username}".`,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login -> Username (or Email) + Password
router.post('/login', authLoginLimiter, async (req, res, next) => {
  try {
    const identifier = req.body.username || req.body.email;
    const { password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }
    const user = await store.findUserByUsernameOrEmail(identifier);
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }
    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password/send-otp -> Step 1: Send Email OTP for password reset
router.post('/forgot-password/send-otp', otpLimiter, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid registered Email ID.' });
    }
    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'No account found with this Email ID.' });
    }
    const { code, expiresInSeconds } = otpService.generateOtp('forgot-password', 'email', email);
    res.json({
      sent: true,
      expiresInSeconds,
      message: `Password reset OTP sent to ${email}.`,
      ...(isDev ? { devOtp: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/forgot-password/verify-otp -> Step 2: Verify Email OTP & email Reset Link
router.post('/forgot-password/verify-otp', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const { otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email ID and 6-digit OTP are required.' });
    }
    const result = otpService.verifyOtp('forgot-password', 'email', email, otp);
    if (!result.valid) {
      return res.status(400).json({ verified: false, message: result.message });
    }
    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'Account not found.' });
    }
    const resetToken = otpService.createPasswordResetToken(user);
    const resetPath = `/reset-password/${resetToken}`;
    const resetUrl = `${CLIENT_URL}${resetPath}`;
    console.log(`📧 [PASSWORD RESET LINK] To: ${email} (Username: ${user.username}) -> ${resetUrl}`);

    res.json({
      verified: true,
      message: `OTP verified! A secure password reset link has been sent to ${email}.`,
      resetPath,
      ...(isDev ? { devResetLink: resetUrl, username: user.username } : {}),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/reset-password/:token -> Validate reset link token
router.get('/reset-password/:token', (req, res) => {
  const rec = otpService.getPasswordResetToken(req.params.token);
  if (!rec) {
    return res.status(400).json({
      valid: false,
      message: 'This password reset link is invalid or has expired. Please request a new one.',
    });
  }
  res.json({
    valid: true,
    email: rec.email,
    username: rec.username,
  });
});

// POST /api/auth/reset-password/:token -> Step 3: Set New Password & Confirm Password
router.post('/reset-password/:token', async (req, res, next) => {
  try {
    const rec = otpService.getPasswordResetToken(req.params.token);
    if (!rec) {
      return res.status(400).json({
        message: 'This password reset link is invalid or has expired. Please start Forgot Password again.',
      });
    }
    const { newPassword, confirmPassword } = req.body;
    if (!newPassword || !confirmPassword) {
      return res.status(400).json({ message: 'New Password and Confirm Password are required.' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New Password and Confirm Password do not match.' });
    }
    const pwCheck = otpService.validateStrongPassword(newPassword);
    if (!pwCheck.valid) {
      return res.status(400).json({
        message:
          'New password must be at least 8 characters and include uppercase, lowercase, a number, and a special symbol.',
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await store.updateUser(rec.userId, { passwordHash });
    otpService.deletePasswordResetToken(req.params.token);

    res.json({
      success: true,
      username: rec.username,
      message: 'Password reset successfully! Please sign in with your username and new password.',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

// GET /api/auth/loyalty -> Taste Points & Referral Code
router.get('/loyalty', protect, async (req, res, next) => {
  try {
    const loyalty = await store.getUserLoyaltySummary(req.user);
    res.json({ loyalty });
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.name) updates.name = req.body.name.trim();
    if (req.body.phone !== undefined) updates.phone = String(req.body.phone).trim();
    if (Array.isArray(req.body.addresses)) updates.addresses = req.body.addresses;
    const updated = await store.updateUser(req.user._id, updates);
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/wishlist/:slug
router.post('/wishlist/:slug', protect, async (req, res, next) => {
  try {
    const slug = req.params.slug;
    const current = Array.isArray(req.user.wishlist) ? [...req.user.wishlist] : [];
    const exists = current.includes(slug);
    const nextWishlist = exists ? current.filter((s) => s !== slug) : [...current, slug];
    const updated = await store.updateUser(req.user._id, { wishlist: nextWishlist });
    res.json({
      added: !exists,
      wishlist: updated.wishlist,
      user: sanitizeUser(updated),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
