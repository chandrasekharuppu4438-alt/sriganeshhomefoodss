const express = require('express');
const store = require('../services/dataStore');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Public: live festival countdown banner
router.get('/banner', async (_req, res, next) => {
  try {
    const banner = await store.getFestivalBanner();
    res.json({ banner });
  } catch (err) {
    next(err);
  }
});

// Owner: update festival countdown banner
router.put('/banner', protect, adminOnly, async (req, res, next) => {
  try {
    const banner = await store.updateFestivalBanner(req.body);
    res.json({ banner, message: 'Festival sale banner updated live!' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
