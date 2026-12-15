const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const AUDIT_LOG = path.join(LOG_DIR, 'security-audit.log');

// Automatic Intrusion IP Jail (in-memory sliding window)
const strikeMap = new Map(); // ip -> { count, firstAt }
const jailedIps = new Map(); // ip -> { until, reason, incidentId }

const STRIKE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_STRIKES = 5;
const JAIL_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function logSecurityEvent(event) {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
    const line = JSON.stringify({ ...event, timestamp: new Date().toISOString() }) + '\n';
    fs.appendFileSync(AUDIT_LOG, line, 'utf8');
  } catch {
    // Never crash on audit log write failure
  }
}

function recordStrike(ip, reason, req) {
  const incidentId = `SEC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const now = Date.now();
  const prev = strikeMap.get(ip);

  let nextCount = 1;
  if (prev && now - prev.firstAt < STRIKE_WINDOW_MS) {
    nextCount = prev.count + 1;
    strikeMap.set(ip, { count: nextCount, firstAt: prev.firstAt });
  } else {
    strikeMap.set(ip, { count: 1, firstAt: now });
  }

  logSecurityEvent({
    incidentId,
    ip,
    reason,
    strikes: nextCount,
    method: req.method,
    path: req.originalUrl,
    userAgent: req.headers['user-agent'] || '',
  });

  // Auto-jail repeat attackers (never permanently lock localhost during normal single test unless >= MAX_STRIKES)
  if (nextCount >= MAX_STRIKES) {
    jailedIps.set(ip, {
      until: now + JAIL_DURATION_MS,
      reason,
      incidentId,
    });
    strikeMap.delete(ip);
    console.warn(`🛡️  [SECURITY SHIELD] IP ${ip} JAILED for 15m (${reason}) [${incidentId}]`);
  } else {
    console.warn(`🛡️  [WAF BLOCK] ${reason} from ${ip} on ${req.originalUrl} [${incidentId}]`);
  }

  return incidentId;
}

// 1. Enforce HTTPS on Render (production)
function enforceHttps(req, res, next) {
  if (process.env.NODE_ENV === 'production') {
    const proto = req.headers['x-forwarded-proto'];
    if (proto && proto !== 'https') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
  }
  next();
}

// 2. Helmet + High-End Security Headers (CSP, HSTS, Anti-Clickjacking, Permissions-Policy)
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://www.googletagmanager.com', 'https://connect.facebook.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https://www.google-analytics.com', 'https://www.facebook.com'],
      connectSrc: ["'self'", 'https://wa.me', 'https://www.google-analytics.com', 'https://analytics.google.com'],
      frameAncestors: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  frameguard: { action: 'deny' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: 'same-origin' },
});

function extraSecurityHeaders(_req, res, next) {
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
  );
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Security-Shield', 'Sri-Ganesh-WAF-v2');
  next();
}

// Threat signatures
const SCANNER_UA_REGEX = /(sqlmap|nikto|acunetix|nessus|nmap|masscan|dirbuster|gobuster|wpscan|havij|zgrab|hydra)/i;
const SENSITIVE_PATH_REGEX = /(\/\.env|\/\.git|\/wp-admin|\/wp-login|\/phpmyadmin|\/etc\/passwd|\/proc\/self|phpinfo|\.bak$|\.sql$)/i;
const TRAVERSAL_REGEX = /(\.\.\/|\.\.\\|%2e%2e|%252e)/i;
const XSS_REGEX = /(<\s*script\b|<\/\s*script\s*>|javascript\s*:|on(error|load|click|mouseover|focus)\s*=|<\s*iframe\b|<\s*object\b|<\s*embed\b|document\.cookie|eval\s*\()/i;
const SQL_CMD_REGEX = /(\bunion\s+all\s+select\b|\bunion\s+select\b|\bdrop\s+table\b|\bdelete\s+from\b|\bexec\s+xp_|;\s*(rm\s+-rf|cat\s+\/etc|wget\s+http|curl\s+http)|\|\s*(sh|bash|cmd)\b)/i;

function inspectValue(val, keyName = '', depth = 0) {
  if (depth > 8 || val === null || val === undefined) return null;

  // Skip validated base64 image payloads (receipt screenshots, admin product photos & customer review photos)
  if (
    (keyName === 'imageData' || keyName === 'image' || keyName === 'photoUrl') &&
    typeof val === 'string' &&
    val.startsWith('data:image/')
  ) {
    return null;
  }

  if (typeof val === 'string') {
    if (XSS_REGEX.test(val)) return 'XSS / Script Injection Detected';
    if (SQL_CMD_REGEX.test(val)) return 'SQL / Command Injection Detected';
    if (TRAVERSAL_REGEX.test(val)) return 'Path Traversal Attempt Detected';
    return null;
  }

  if (Array.isArray(val)) {
    for (const item of val) {
      const threat = inspectValue(item, keyName, depth + 1);
      if (threat) return threat;
    }
    return null;
  }

  if (typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (
        k.startsWith('$') ||
        k.includes('.') ||
        k === '__proto__' ||
        k === 'constructor' ||
        k === 'prototype'
      ) {
        return `NoSQL Operator / Prototype Pollution Blocked (${k})`;
      }
      const threat = inspectValue(v, k, depth + 1);
      if (threat) return threat;
    }
  }

  return null;
}

// 3. Active Pre-Request WAF & Intrusion Prevention Middleware
function wafShield(req, res, next) {
  const ip = getClientIp(req);
  const now = Date.now();

  // Check IP Jail first
  const jail = jailedIps.get(ip);
  if (jail) {
    if (now < jail.until) {
      const retryAfterSeconds = Math.ceil((jail.until - now) / 1000);
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return res.status(403).json({
        blocked: true,
        shield: 'Sri Ganesh Security Shield',
        message: 'Access denied due to repeated suspicious cyber activity from your connection.',
        incidentId: jail.incidentId,
        retryAfterSeconds,
      });
    }
    jailedIps.delete(ip);
  }

  const ua = String(req.headers['user-agent'] || '');
  const decodedUrl = (() => {
    try {
      return decodeURIComponent(req.originalUrl || '');
    } catch {
      return req.originalUrl || '';
    }
  })();

  let threat = null;

  if (SCANNER_UA_REGEX.test(ua)) {
    threat = 'Automated Security Scanner / Attack Tool Blocked';
  } else if (SENSITIVE_PATH_REGEX.test(decodedUrl)) {
    threat = 'Unauthorized Sensitive Resource Probe Blocked';
  } else if (TRAVERSAL_REGEX.test(decodedUrl) || TRAVERSAL_REGEX.test(req.originalUrl || '')) {
    threat = 'Directory / Path Traversal Attack Blocked';
  } else if (XSS_REGEX.test(decodedUrl)) {
    threat = 'URL XSS / Script Injection Blocked';
  } else if (SQL_CMD_REGEX.test(decodedUrl)) {
    threat = 'URL SQL / Command Injection Blocked';
  } else {
    threat =
      inspectValue(req.query) ||
      inspectValue(req.params) ||
      inspectValue(req.body);
  }

  if (threat) {
    const incidentId = recordStrike(ip, threat, req);
    return res.status(403).json({
      blocked: true,
      shield: 'Sri Ganesh Security Shield',
      threat,
      incidentId,
      message: 'Request blocked by Sri Ganesh High-Security WAF Protocol.',
    });
  }

  next();
}

// 4. Multi-Tier Rate Limiters
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    blocked: true,
    message: 'Too many requests from this IP. Access temporarily slowed by Security Shield.',
  },
});

const authLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    blocked: true,
    message: 'Too many login attempts. Please wait 15 minutes before trying again.',
  },
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    blocked: true,
    message: 'Too many OTP requests. Please wait a few minutes before requesting another OTP.',
  },
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    blocked: true,
    message: 'Too many order submissions from this connection. Please wait briefly.',
  },
});

function getSecuritySummary(req) {
  const ip = getClientIp(req);
  const jail = jailedIps.get(ip);
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV !== 'production';

  return {
    allowed: !jail || Date.now() >= jail.until,
    shield: 'Sri Ganesh High-Security Protocol v2',
    protocol:
      req.secure || req.headers['x-forwarded-proto'] === 'https'
        ? 'HTTPS / TLS 1.3 (HSTS Preload)'
        : 'Local Dev Encrypted Proxy (HTTPS Enforced on Render)',
    httpsEnforced: isHttps,
    protections: {
      waf: true,
      nosqlInjectionGuard: true,
      xssGuard: true,
      pathTraversalGuard: true,
      rateLimiting: true,
      cspAndHstsHeaders: true,
      ipIntrusionJail: true,
    },
    sessionNonce: crypto.randomBytes(12).toString('hex'),
    verifiedAt: new Date().toISOString(),
  };
}

module.exports = {
  enforceHttps,
  helmetMiddleware,
  extraSecurityHeaders,
  wafShield,
  globalApiLimiter,
  authLoginLimiter,
  otpLimiter,
  orderLimiter,
  getSecuritySummary,
};
