const express = require('express');
const store = require('../services/dataStore');

const router = express.Router();

const SITE_URL = 'https://sriganeshhomefoods.in';

function xmlEscape(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// GET /robots.txt
router.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Allow: /shop',
      'Allow: /product/',
      'Allow: /track',
      'Disallow: /api/',
      'Disallow: /checkout',
      'Disallow: /account',
      'Disallow: /login',
      'Disallow: /register',
      'Disallow: /forgot-password',
      'Disallow: /reset-password',
      'Disallow: /kitchen-portal',
      '',
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      '',
    ].join('\n')
  );
});

// GET /sitemap.xml (Dynamically generated from live MongoDB categories & products)
router.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const [categories, products] = await Promise.all([
      store.listCategories(),
      store.listProducts({ includeInactive: false }),
    ]);

    const today = new Date().toISOString().split('T')[0];

    const urls = [
      { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
      { loc: `${SITE_URL}/shop`, lastmod: today, changefreq: 'daily', priority: '0.95' },
      { loc: `${SITE_URL}/combos`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${SITE_URL}/price-list`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${SITE_URL}/subscribe`, lastmod: today, changefreq: 'weekly', priority: '0.85' },
      { loc: `${SITE_URL}/nri-packing`, lastmod: today, changefreq: 'weekly', priority: '0.85' },
      { loc: `${SITE_URL}/track`, lastmod: today, changefreq: 'monthly', priority: '0.6' },
      { loc: `${SITE_URL}/shipping-policy`, lastmod: today, changefreq: 'monthly', priority: '0.5' },
      { loc: `${SITE_URL}/refund-policy`, lastmod: today, changefreq: 'monthly', priority: '0.5' },
      { loc: `${SITE_URL}/privacy-policy`, lastmod: today, changefreq: 'monthly', priority: '0.4' },
      { loc: `${SITE_URL}/terms`, lastmod: today, changefreq: 'monthly', priority: '0.4' },
      ...categories.map((c) => ({
        loc: `${SITE_URL}/shop?category=${encodeURIComponent(c.slug)}`,
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.85',
      })),
      ...products.map((p) => ({
        loc: `${SITE_URL}/product/${encodeURIComponent(p.slug)}`,
        lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : today,
        changefreq: 'weekly',
        priority: p.isBestseller ? '0.95' : '0.85',
        image: p.image ? `${SITE_URL}${p.image}` : null,
        title: p.name,
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${xmlEscape(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${
      u.image
        ? `
    <image:image>
      <image:loc>${xmlEscape(u.image)}</image:loc>
      <image:title>${xmlEscape(u.title)}</image:title>
    </image:image>`
        : ''
    }
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=1800');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
