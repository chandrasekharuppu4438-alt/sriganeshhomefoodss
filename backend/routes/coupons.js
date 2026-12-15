const express = require('express');
const store = require('../services/dataStore');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Public: active coupons
router.get('/', async (_req, res, next) => {
  try {
    const coupons = await store.listActiveCoupons();
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

// Admin: all coupons (including paused)
router.get('/all', protect, adminOnly, async (_req, res, next) => {
  try {
    const coupons = await store.listAllCoupons();
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

// Admin: create festival coupon
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    if (!req.body.code || !req.body.description || !req.body.value) {
      return res.status(400).json({ message: 'Code, description and discount value are required.' });
    }
    const coupon = await store.createCoupon(req.body);
    res.status(201).json({ coupon });
  } catch (err) {
    next(err);
  }
});

// Admin: toggle active/paused
router.patch('/:id/toggle', protect, adminOnly, async (req, res, next) => {
  try {
    const coupon = await store.toggleCouponActive(req.params.id);
    if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
    res.json({ coupon });
  } catch (err) {
    next(err);
  }
});

// Admin: delete coupon
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const removed = await store.deleteCoupon(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Coupon not found.' });
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
});

// Public: validate coupon at checkout
router.post('/validate', async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await store.findCouponByCode(code);
    if (!coupon) {
      return res.status(404).json({ valid: false, message: 'Invalid or expired promo code.' });
    }
    const amount = Number(subtotal) || 0;
    if (amount < (coupon.minOrder || 0)) {
      return res.status(400).json({
        valid: false,
        message: `Add ₹${(coupon.minOrder - amount).toLocaleString('en-IN')} more to unlock ${coupon.code} (min. order ₹${coupon.minOrder}).`,
      });
    }
    let discount = 0;
    if (coupon.discountType === 'percent') {
      discount = Math.min(Math.round((amount * coupon.value) / 100), coupon.maxDiscount || amount);
    } else {
      discount = Math.min(coupon.value, amount);
    }
    res.json({
      valid: true,
      coupon,
      discount,
      message: `${coupon.code} applied! You save ₹${discount.toLocaleString('en-IN')}.`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
