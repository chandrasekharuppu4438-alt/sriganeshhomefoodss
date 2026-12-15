const express = require('express');
const store = require('../services/dataStore');

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const coupons = await store.listActiveCoupons();
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
});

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
