const express = require('express');
const store = require('../services/dataStore');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', protect, adminOnly, async (_req, res, next) => {
  try {
    const stats = await store.getAdminStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
