const express = require('express');
const { getDbMode } = require('../config/db');
const store = require('../services/dataStore');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const [products, categories, orders] = await Promise.all([
      store.listProducts(),
      store.listCategories(),
      store.listOrders(),
    ]);
    res.json({
      status: 'ok',
      service: 'Sri Ganesh Home Foods API',
      dbMode: getDbMode(),
      uptimeSeconds: Math.round(process.uptime()),
      counts: {
        products: products.length,
        categories: categories.length,
        orders: orders.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
