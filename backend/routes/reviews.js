const express = require('express');
const store = require('../services/dataStore');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews (all featured reviews)
router.get('/', async (_req, res, next) => {
  try {
    const reviews = await store.listReviews();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// GET /api/reviews/:productSlug
router.get('/:productSlug', async (req, res, next) => {
  try {
    const reviews = await store.listReviews(req.params.productSlug);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews/:productSlug
router.post('/:productSlug', optionalAuth, async (req, res, next) => {
  try {
    const product = await store.getProductBySlugOrId(req.params.productSlug);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const { authorName, city, rating, title, comment, photoUrl } = req.body;
    const name = (authorName || req.user?.name || '').trim();
    if (!name || !title || !comment) {
      return res.status(400).json({ message: 'Name, review headline and comment are required.' });
    }
    let safePhoto = '';
    if (typeof photoUrl === 'string' && photoUrl.startsWith('data:image/') && photoUrl.length < 2_000_000) {
      safePhoto = photoUrl;
    }
    const numericRating = Math.max(1, Math.min(5, Number(rating) || 5));
    const review = await store.addReview({
      productSlug: product.slug,
      userId: req.user ? String(req.user._id) : null,
      authorName: name,
      city: (city || 'India').trim(),
      rating: numericRating,
      title: title.trim(),
      comment: comment.trim(),
      photoUrl: safePhoto,
      verifiedPurchase: Boolean(req.user),
    });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
