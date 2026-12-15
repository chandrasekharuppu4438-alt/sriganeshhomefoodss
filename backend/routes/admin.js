const express = require('express');
const XLSX = require('xlsx');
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

// Download live Customer Credentials Excel (.xlsx) directly from MongoDB Atlas
router.get('/export/users', protect, adminOnly, async (_req, res, next) => {
  try {
    const users = await store.listAllUsersRaw();
    const rows = users
      .filter((u) => u.role !== 'admin')
      .map((u, idx) => ({
        'S.No': idx + 1,
        'Full Name': u.name || '',
        Username: u.username || '',
        'Email ID': u.email || '',
        'Phone Number': u.phone || '',
        'Email Verified': u.emailVerified ? 'Yes' : 'No',
        'Phone Verified': u.phoneVerified ? 'Yes' : 'No',
        'Registered At': u.createdAt ? new Date(u.createdAt).toLocaleString('en-IN') : '',
      }));

    const sheet = XLSX.utils.json_to_sheet(
      rows.length
        ? rows
        : [{ 'S.No': '', 'Full Name': '', Username: '', 'Email ID': '', 'Phone Number': '' }]
    );
    sheet['!cols'] = [
      { wch: 6 },
      { wch: 24 },
      { wch: 20 },
      { wch: 30 },
      { wch: 16 },
      { wch: 14 },
      { wch: 14 },
      { wch: 22 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, 'User Credentials');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="Sri_Ganesh_Users_Credentials.xlsx"');
    res.send(buf);
  } catch (err) {
    next(err);
  }
});

// Download live Orders Report Excel (.xlsx) directly from MongoDB Atlas
router.get('/export/orders', protect, adminOnly, async (_req, res, next) => {
  try {
    const orders = await store.listOrders();
    const rows = orders.map((o, idx) => ({
      'S.No': idx + 1,
      'Request Ref': o.requestRef || '',
      'Owner Order ID': o.orderNumber || '',
      'Tracking ID': o.trackingId || '',
      'Customer Name': o.customer?.name || '',
      Phone: o.customer?.phone || '',
      City: o.customer?.city || '',
      Pincode: o.customer?.pincode || '',
      Items: (o.items || []).map((i) => `${i.name} (${i.size} x${i.qty})`).join('; '),
      Subtotal: o.subtotal || 0,
      Discount: o.discount || 0,
      Shipping: o.shippingCharge || 0,
      'Total (INR)': o.totalAmount || 0,
      'Payment Status': o.paymentStatus || '',
      'Order Status': o.orderStatus || '',
      UTR: o.paymentReceipt?.utrNumber || '',
      Date: o.createdAt ? new Date(o.createdAt).toLocaleString('en-IN') : '',
    }));

    const sheet = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'S.No': '', 'Request Ref': '' }]);
    sheet['!cols'] = [
      { wch: 6 },
      { wch: 16 },
      { wch: 18 },
      { wch: 18 },
      { wch: 22 },
      { wch: 15 },
      { wch: 16 },
      { wch: 10 },
      { wch: 42 },
      { wch: 10 },
      { wch: 10 },
      { wch: 10 },
      { wch: 12 },
      { wch: 18 },
      { wch: 16 },
      { wch: 18 },
      { wch: 22 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, sheet, 'Orders Report');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="Sri_Ganesh_Orders_Report.xlsx"');
    res.send(buf);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
