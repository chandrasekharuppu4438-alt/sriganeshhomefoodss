const express = require('express');
const { getSecuritySummary } = require('../middleware/securityShield');

const router = express.Router();

// Pre-open security verification gate for the storefront
router.get('/verify', (req, res) => {
  const summary = getSecuritySummary(req);
  if (!summary.allowed) {
    return res.status(403).json({
      blocked: true,
      message: 'Access denied by Sri Ganesh Security Shield.',
    });
  }
  res.json(summary);
});

module.exports = router;
