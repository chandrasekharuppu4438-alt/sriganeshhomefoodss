const jwt = require('jsonwebtoken');
const store = require('../services/dataStore');

const JWT_SECRET = process.env.JWT_SECRET || 'sghf_andhra_heritage_jwt_secret_2026_koppuravuru';

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, __v, ...safe } = user;
  return safe;
}

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Please sign in to access this resource.' });
    }
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await store.findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Account not found or session expired.' });
    }
    req.user = sanitizeUser(user);
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
}

async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await store.findUserById(decoded.id);
      if (user) req.user = sanitizeUser(user);
    }
  } catch {
    // Guest access allowed
  }
  next();
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin privileges required.' });
  }
  next();
}

module.exports = { signToken, sanitizeUser, protect, optionalAuth, adminOnly };
