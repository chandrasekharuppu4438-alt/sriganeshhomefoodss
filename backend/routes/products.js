const express = require('express');
const store = require('../services/dataStore');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/products?category=&diet=&spiceLevel=&bestseller=&search=&maxPrice=&sort=
router.get('/', async (req, res, next) => {
  try {
    const products = await store.listProducts({
      category: req.query.category,
      diet: req.query.diet,
      spiceLevel: req.query.spiceLevel,
      bestseller: req.query.bestseller,
      featured: req.query.featured,
      search: req.query.search,
      maxPrice: req.query.maxPrice,
      sort: req.query.sort,
      includeInactive: req.query.includeInactive === 'true',
    });
    res.json({ count: products.length, products });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:slugOrId
router.get('/:slugOrId', async (req, res, next) => {
  try {
    const product = await store.getProductBySlugOrId(req.params.slugOrId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    const [reviews, related] = await Promise.all([
      store.listReviews(product.slug),
      store.listProducts({ category: product.category }),
    ]);
    res.json({
      product,
      reviews,
      related: related.filter((p) => p.slug !== product.slug).slice(0, 4),
    });
  } catch (err) {
    next(err);
  }
});

// Admin: POST /api/products
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    if (!req.body.name || !req.body.category) {
      return res.status(400).json({ message: 'Product name and category are required.' });
    }
    const product = await store.createProduct(req.body);
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// Admin: PUT /api/products/:id
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const updated = await store.updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
});

// Admin: DELETE /api/products/:id
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const removed = await store.deleteProduct(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Product not found.' });
    res.json({ message: 'Product deleted.', product: removed });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
