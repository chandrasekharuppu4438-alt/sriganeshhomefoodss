const express = require('express');
const store = require('../services/dataStore');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/inquiries
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email, occasion, estimatedQty, message } = req.body;
    if (!name || !phone || !message) {
      return res.status(400).json({ message: 'Name, phone and message are required.' });
    }
    const inquiry = await store.createInquiry({
      name: name.trim(),
      phone: phone.trim(),
      email: (email || '').trim(),
      occasion: (occasion || 'Bulk / Function Order').trim(),
      estimatedQty: (estimatedQty || '').trim(),
      message: message.trim(),
    });
    res.status(201).json({ inquiry, message: 'Thank you! Our Koppuravuru kitchen team will call you shortly.' });
  } catch (err) {
    next(err);
  }
});

// Admin: GET /api/inquiries
router.get('/', protect, adminOnly, async (_req, res, next) => {
  try {
    const inquiries = await store.listInquiries();
    res.json({ inquiries });
  } catch (err) {
    next(err);
  }
});

// Admin: PATCH /api/inquiries/:id
router.patch('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const updated = await store.updateInquiryStatus(req.params.id, req.body.status || 'Contacted');
    if (!updated) return res.status(404).json({ message: 'Inquiry not found.' });
    res.json({ inquiry: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
