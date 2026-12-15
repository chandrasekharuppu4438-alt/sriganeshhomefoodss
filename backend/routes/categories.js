const express = require('express');
const store = require('../services/dataStore');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const categories = await store.listCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
