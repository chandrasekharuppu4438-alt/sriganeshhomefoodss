require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { connectDB } = require('./config/db');
const { ensureSeeded } = require('./services/dataStore');
const {
  enforceHttps,
  helmetMiddleware,
  extraSecurityHeaders,
  wafShield,
  globalApiLimiter,
} = require('./middleware/securityShield');

const healthRoutes = require('./routes/health');
const securityRoutes = require('./routes/security');
const seoRoutes = require('./routes/seo');
const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const reviewRoutes = require('./routes/reviews');
const couponRoutes = require('./routes/coupons');
const inquiryRoutes = require('./routes/inquiries');
const adminRoutes = require('./routes/admin');
const settingsRoutes = require('./routes/settings');

const app = express();
const PORT = process.env.PORT || 5000;

// Render reverse-proxy trust + hide Express fingerprinting
app.set('trust proxy', 1);
app.disable('x-powered-by');

// 1. High-End Protocol & Transport Security (HTTPS Redirect, HSTS, CSP, Frameguard, Permissions-Policy)
app.use(enforceHttps);
app.use(helmetMiddleware);
app.use(extraSecurityHeaders);

// 2. Strict CORS Policy (supports Hostinger custom apex + www domains + Render URL)
const rawClientUrls = String(process.env.CLIENT_URL || '')
  .split(',')
  .map((u) => u.trim().replace(/\/$/, ''))
  .filter(Boolean);

const expandedClientUrls = [];
for (const u of rawClientUrls) {
  expandedClientUrls.push(u);
  if (u.startsWith('https://www.')) {
    expandedClientUrls.push(u.replace('https://www.', 'https://'));
  } else if (u.startsWith('https://')) {
    expandedClientUrls.push(u.replace('https://', 'https://www.'));
  }
}

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5000',
  'https://sriganeshhomefoods.in',
  'https://www.sriganeshhomefoods.in',
  'https://sriganeshhomefoodss.onrender.com',
  ...expandedClientUrls,
  process.env.RENDER_EXTERNAL_URL,
].filter(Boolean);

app.use((req, res, next) => {
  const host = req.headers.host;
  const sameOriginHttps = host ? `https://${host}` : '';
  const sameOriginHttp = host ? `http://${host}` : '';
  return cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        origin === sameOriginHttps ||
        origin === sameOriginHttp ||
        allowedOrigins.includes(origin)
      ) {
        return cb(null, true);
      }
      return cb(new Error('CORS policy: Origin not permitted by Sri Ganesh Security Shield.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })(req, res, next);
});

app.use(express.json({ limit: '10mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// 3. Active Pre-Request Web Application Firewall (Blocks XSS, NoSQLi, SQLi, Path Traversal, Scanners & IP Jail)
app.use(wafShield);

// 4. Rate Limit all API routes
app.use('/api', globalApiLimiter);

// Serve product & brand photography + uploaded payment receipts (with safe headers)
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// SEO Routes (/robots.txt and dynamic MongoDB /sitemap.xml)
app.use('/', seoRoutes);

// REST API Routes
app.use('/api/health', healthRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);

// Serve built React production bundle on Render (Single Web Service Deployment)
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// 404 for unknown API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ message: 'API endpoint not found.' });
});

// Central error handler (never leaks stack traces in production)
app.use((err, _req, res, _next) => {
  const status = err.status || (String(err.message || '').startsWith('CORS policy') ? 403 : 500);
  if (process.env.NODE_ENV !== 'production') {
    console.error('❌ API Error:', err.message);
  }
  res.status(status).json({
    message: status === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal security or server error.'
      : err.message || 'Internal server error',
  });
});

async function start() {
  await connectDB();
  await ensureSeeded();
  app.listen(PORT, () => {
    console.log(`🛡️  Sri Ganesh High-Security WAF & Helmet Protocol ACTIVE`);
    console.log(`🌶️  Sri Ganesh Home Foods API running at http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health`);
  });
}

start();
