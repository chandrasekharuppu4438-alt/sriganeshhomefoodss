const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const Inquiry = require('../models/Inquiry');
const Setting = require('../models/Setting');
const { getDbMode } = require('../config/db');
const { syncUsersToExcel } = require('./excelUserStore');
const {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_COUPONS,
  SEED_REVIEWS,
  buildInitialUsers,
  buildInitialOrders,
  SEED_INQUIRIES,
} = require('../seed/seedData');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

let memoryStore = null;

function newId(prefix = 'id') {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

function buildFreshLocalStore() {
  const now = new Date().toISOString();
  return {
    categories: SEED_CATEGORIES.map((c) => ({ _id: `cat-${c.slug}`, ...c, createdAt: now, updatedAt: now })),
    products: SEED_PRODUCTS.map((p) => ({ _id: `prod-${p.slug}`, isActive: true, batchNote: 'Fresh small batch crafted in Koppuravuru', ...p, createdAt: now, updatedAt: now })),
    users: buildInitialUsers(),
    orders: buildInitialOrders(),
    reviews: SEED_REVIEWS.map((r, i) => ({ _id: `rev-${i + 1}`, ...r, createdAt: new Date(Date.now() - (i + 1) * 86400000 * 2).toISOString() })),
    coupons: SEED_COUPONS.map((c) => ({ _id: `cpn-${c.code}`, ...c, createdAt: now })),
    inquiries: SEED_INQUIRIES,
  };
}

function loadLocalStore() {
  if (memoryStore) return memoryStore;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(STORE_PATH)) {
    try {
      memoryStore = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
      // Backfill username on existing users if upgrading from earlier store.json
      let dirty = false;
      for (const u of memoryStore.users || []) {
        if (!u.username) {
          u.username =
            u.email === 'admin@sriganeshhomefoods.in'
              ? 'ganeshadmin'
              : u.email === 'ravi@example.com'
              ? 'raviteja'
              : u.email.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '');
          u.emailVerified = true;
          u.phoneVerified = true;
          dirty = true;
        }
      }
      if (dirty) saveLocalStore();
      return memoryStore;
    } catch {
      // Corrupt store file -> reseed cleanly
    }
  }
  memoryStore = buildFreshLocalStore();
  saveLocalStore();
  return memoryStore;
}

function saveLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(memoryStore, null, 2), 'utf8');
}

async function listAllUsersRaw() {
  if (getDbMode() === 'mongodb') {
    return User.find().lean();
  }
  const s = loadLocalStore();
  return s.users || [];
}

async function refreshExcelUserSheet() {
  const users = await listAllUsersRaw();
  return syncUsersToExcel(users);
}

async function ensureSeeded() {
  if (getDbMode() === 'mongodb') {
    const count = await Product.countDocuments();
    if (count === 0) {
      await Category.insertMany(SEED_CATEGORIES);
      await Product.insertMany(SEED_PRODUCTS);
      await Coupon.insertMany(SEED_COUPONS);
      await Review.insertMany(SEED_REVIEWS);
      const users = buildInitialUsers().map(({ _id, ...rest }) => rest);
      await User.insertMany(users);
      const orders = buildInitialOrders().map(({ _id, ...rest }) => rest);
      await Order.insertMany(orders);
      const inquiries = SEED_INQUIRIES.map(({ _id, ...rest }) => rest);
      await Inquiry.insertMany(inquiries);
      console.log('🌱 Seeded MongoDB with Sri Ganesh Home Foods catalog, coupons, reviews & sample orders.');
    }
    await refreshExcelUserSheet();
    return;
  }
  loadLocalStore();
  await refreshExcelUserSheet();
}

async function reseedAll() {
  if (getDbMode() === 'mongodb') {
    await Promise.all([
      Category.deleteMany({}),
      Product.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
      User.deleteMany({}),
      Order.deleteMany({}),
      Inquiry.deleteMany({}),
    ]);
    await ensureSeeded();
    return;
  }
  memoryStore = buildFreshLocalStore();
  saveLocalStore();
}

// ---------- Categories ----------
async function listCategories() {
  const products = await listProducts({ includeInactive: false });
  if (getDbMode() === 'mongodb') {
    const cats = await Category.find().sort({ sortOrder: 1 }).lean();
    return cats.map((c) => ({
      ...c,
      productCount: products.filter((p) => p.category === c.slug).length,
    }));
  }
  const s = loadLocalStore();
  return [...s.categories]
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((c) => ({
      ...c,
      productCount: products.filter((p) => p.category === c.slug).length,
    }));
}

// ---------- Products ----------
async function listProducts(filters = {}) {
  let items;
  if (getDbMode() === 'mongodb') {
    const query = {};
    if (!filters.includeInactive) query.isActive = { $ne: false };
    if (filters.category && filters.category !== 'all') query.category = filters.category;
    if (filters.diet === 'veg') query.isNonVeg = false;
    if (filters.diet === 'nonveg') query.isNonVeg = true;
    if (filters.bestseller === 'true' || filters.bestseller === true) query.isBestseller = true;
    if (filters.featured === 'true' || filters.featured === true) query.isFeatured = true;
    if (filters.spiceLevel && filters.spiceLevel !== 'all') query.spiceLevel = filters.spiceLevel;
    items = await Product.find(query).lean();
  } else {
    const s = loadLocalStore();
    items = s.products.filter((p) => {
      if (!filters.includeInactive && p.isActive === false) return false;
      if (filters.category && filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.diet === 'veg' && p.isNonVeg) return false;
      if (filters.diet === 'nonveg' && !p.isNonVeg) return false;
      if ((filters.bestseller === 'true' || filters.bestseller === true) && !p.isBestseller) return false;
      if ((filters.featured === 'true' || filters.featured === true) && !p.isFeatured) return false;
      if (filters.spiceLevel && filters.spiceLevel !== 'all' && p.spiceLevel !== filters.spiceLevel) return false;
      return true;
    });
  }

  if (filters.search) {
    const q = filters.search.toLowerCase().trim();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.teluguName && p.teluguName.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
    );
  }

  if (filters.maxPrice) {
    const maxP = Number(filters.maxPrice);
    if (!Number.isNaN(maxP) && maxP > 0) {
      items = items.filter((p) => (p.variants?.[0]?.price || 0) <= maxP);
    }
  }

  // Sorting
  const sort = filters.sort || 'featured';
  items = [...items];
  if (sort === 'price-asc') {
    items.sort((a, b) => (a.variants?.[0]?.price || 0) - (b.variants?.[0]?.price || 0));
  } else if (sort === 'price-desc') {
    items.sort((a, b) => (b.variants?.[0]?.price || 0) - (a.variants?.[0]?.price || 0));
  } else if (sort === 'rating') {
    items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  } else {
    items.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller) || Number(b.isFeatured) - Number(a.isFeatured));
  }

  return items;
}

async function getProductBySlugOrId(identifier) {
  if (getDbMode() === 'mongodb') {
    const bySlug = await Product.findOne({ slug: identifier }).lean();
    if (bySlug) return bySlug;
    if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      return Product.findById(identifier).lean();
    }
    return null;
  }
  const s = loadLocalStore();
  return s.products.find((p) => p.slug === identifier || p._id === identifier) || null;
}

async function createProduct(data) {
  const slug =
    data.slug ||
    data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const doc = {
    slug,
    name: data.name,
    teluguName: data.teluguName || '',
    category: data.category || 'veg-pickles',
    description: data.description || '',
    story: data.story || 'Handcrafted in small batches at our Koppuravuru home kitchen.',
    ingredients: Array.isArray(data.ingredients) ? data.ingredients : [],
    shelfLife: data.shelfLife || '6 months',
    spiceLevel: data.spiceLevel || 'Medium',
    image: data.image || '/images/avakaya.jpg',
    variants:
      Array.isArray(data.variants) && data.variants.length
        ? data.variants
        : [
            { size: '250 g', price: Number(data.basePrice || 200), mrp: Math.round(Number(data.basePrice || 200) * 1.15), stock: 30 },
            { size: '500 g', price: Number(data.basePrice || 200) * 2, mrp: Math.round(Number(data.basePrice || 200) * 2.3), stock: 25 },
            { size: '1 kg', price: Number(data.basePrice || 200) * 4, mrp: Math.round(Number(data.basePrice || 200) * 4.5), stock: 15 },
          ],
    isNonVeg: Boolean(data.isNonVeg),
    isBestseller: Boolean(data.isBestseller),
    isFeatured: Boolean(data.isFeatured),
    isActive: data.isActive !== false,
    rating: 4.8,
    reviewCount: 0,
    batchNote: data.batchNote || 'Fresh small batch crafted in Koppuravuru',
  };

  if (getDbMode() === 'mongodb') {
    const created = await Product.create(doc);
    return created.toObject();
  }
  const s = loadLocalStore();
  if (s.products.some((p) => p.slug === doc.slug)) {
    doc.slug = `${doc.slug}-${Date.now().toString().slice(-4)}`;
  }
  const item = { _id: newId('prod'), ...doc, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  s.products.unshift(item);
  saveLocalStore();
  return item;
}

async function updateProduct(idOrSlug, updates) {
  if (getDbMode() === 'mongodb') {
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };
    return Product.findOneAndUpdate(query, { $set: updates }, { new: true }).lean();
  }
  const s = loadLocalStore();
  const idx = s.products.findIndex((p) => p._id === idOrSlug || p.slug === idOrSlug);
  if (idx === -1) return null;
  s.products[idx] = { ...s.products[idx], ...updates, updatedAt: new Date().toISOString() };
  saveLocalStore();
  return s.products[idx];
}

async function deleteProduct(idOrSlug) {
  if (getDbMode() === 'mongodb') {
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };
    return Product.findOneAndDelete(query).lean();
  }
  const s = loadLocalStore();
  const idx = s.products.findIndex((p) => p._id === idOrSlug || p.slug === idOrSlug);
  if (idx === -1) return null;
  const [removed] = s.products.splice(idx, 1);
  saveLocalStore();
  return removed;
}

// ---------- Users ----------
async function findUserByEmail(email) {
  const normalized = String(email || '').toLowerCase().trim();
  if (!normalized) return null;
  if (getDbMode() === 'mongodb') {
    return User.findOne({ email: normalized }).lean();
  }
  const s = loadLocalStore();
  return s.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

async function findUserByUsername(username) {
  const normalized = String(username || '').toLowerCase().trim();
  if (!normalized) return null;
  if (getDbMode() === 'mongodb') {
    return User.findOne({ username: normalized }).lean();
  }
  const s = loadLocalStore();
  return s.users.find((u) => u.username && u.username.toLowerCase() === normalized) || null;
}

async function findUserByUsernameOrEmail(identifier) {
  const normalized = String(identifier || '').toLowerCase().trim();
  if (!normalized) return null;
  if (getDbMode() === 'mongodb') {
    return User.findOne({ $or: [{ username: normalized }, { email: normalized }] }).lean();
  }
  const s = loadLocalStore();
  return (
    s.users.find(
      (u) =>
        (u.username && u.username.toLowerCase() === normalized) ||
        (u.email && u.email.toLowerCase() === normalized)
    ) || null
  );
}

async function findUserByPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '').slice(-10);
  if (!digits) return null;
  if (getDbMode() === 'mongodb') {
    return User.findOne({ phone: { $regex: `${digits}$` } }).lean();
  }
  const s = loadLocalStore();
  return s.users.find((u) => String(u.phone || '').replace(/\D/g, '').slice(-10) === digits) || null;
}

async function findUserById(id) {
  if (getDbMode() === 'mongodb') {
    if (!String(id).match(/^[0-9a-fA-F]{24}$/)) return null;
    return User.findById(id).lean();
  }
  const s = loadLocalStore();
  return s.users.find((u) => String(u._id) === String(id)) || null;
}

async function createUser(data) {
  const doc = {
    name: data.name.trim(),
    username: data.username.toLowerCase().trim(),
    email: data.email.toLowerCase().trim(),
    phone: (data.phone || '').trim(),
    emailVerified: Boolean(data.emailVerified),
    phoneVerified: Boolean(data.phoneVerified),
    passwordHash: data.passwordHash,
    role: data.role || 'customer',
    wishlist: [],
    addresses: [],
  };
  if (getDbMode() === 'mongodb') {
    const created = await User.create(doc);
    await refreshExcelUserSheet();
    return created.toObject();
  }
  const s = loadLocalStore();
  const item = { _id: newId('user'), ...doc, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  s.users.push(item);
  saveLocalStore();
  await refreshExcelUserSheet();
  return item;
}

async function updateUser(id, updates) {
  if (getDbMode() === 'mongodb') {
    const updated = await User.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    await refreshExcelUserSheet();
    return updated;
  }
  const s = loadLocalStore();
  const idx = s.users.findIndex((u) => String(u._id) === String(id));
  if (idx === -1) return null;
  s.users[idx] = { ...s.users[idx], ...updates, updatedAt: new Date().toISOString() };
  saveLocalStore();
  await refreshExcelUserSheet();
  return s.users[idx];
}

// ---------- Coupons ----------
async function listActiveCoupons() {
  if (getDbMode() === 'mongodb') {
    return Coupon.find({ active: true }).lean();
  }
  const s = loadLocalStore();
  return s.coupons.filter((c) => c.active);
}

async function listAllCoupons() {
  if (getDbMode() === 'mongodb') {
    return Coupon.find().sort({ createdAt: -1 }).lean();
  }
  const s = loadLocalStore();
  return [...(s.coupons || [])];
}

async function createCoupon(data) {
  const doc = {
    code: String(data.code || '').toUpperCase().trim(),
    description: String(data.description || '').trim(),
    discountType: data.discountType === 'flat' ? 'flat' : 'percent',
    value: Math.max(1, Number(data.value) || 10),
    minOrder: Math.max(0, Number(data.minOrder) || 0),
    maxDiscount: Math.max(0, Number(data.maxDiscount) || 500),
    active: data.active !== false,
  };
  if (getDbMode() === 'mongodb') {
    return (await Coupon.create(doc)).toObject();
  }
  const s = loadLocalStore();
  if (s.coupons.some((c) => c.code === doc.code)) {
    const err = new Error('A coupon with this code already exists.');
    err.status = 409;
    throw err;
  }
  const item = { _id: newId('cpn'), ...doc, createdAt: new Date().toISOString() };
  s.coupons.unshift(item);
  saveLocalStore();
  return item;
}

async function toggleCouponActive(idOrCode) {
  if (getDbMode() === 'mongodb') {
    const query = String(idOrCode).match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrCode }
      : { code: String(idOrCode).toUpperCase() };
    const existing = await Coupon.findOne(query);
    if (!existing) return null;
    existing.active = !existing.active;
    await existing.save();
    return existing.toObject();
  }
  const s = loadLocalStore();
  const idx = s.coupons.findIndex(
    (c) => c._id === idOrCode || c.code === String(idOrCode).toUpperCase()
  );
  if (idx === -1) return null;
  s.coupons[idx].active = !s.coupons[idx].active;
  saveLocalStore();
  return s.coupons[idx];
}

async function deleteCoupon(idOrCode) {
  if (getDbMode() === 'mongodb') {
    const query = String(idOrCode).match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrCode }
      : { code: String(idOrCode).toUpperCase() };
    return Coupon.findOneAndDelete(query).lean();
  }
  const s = loadLocalStore();
  const idx = s.coupons.findIndex(
    (c) => c._id === idOrCode || c.code === String(idOrCode).toUpperCase()
  );
  if (idx === -1) return null;
  const [removed] = s.coupons.splice(idx, 1);
  saveLocalStore();
  return removed;
}

async function findCouponByCode(code) {
  const normalized = String(code || '').toUpperCase().trim();
  if (!normalized) return null;
  if (getDbMode() === 'mongodb') {
    return Coupon.findOne({ code: normalized, active: true }).lean();
  }
  const s = loadLocalStore();
  return s.coupons.find((c) => c.code === normalized && c.active) || null;
}

// ---------- Orders ----------
async function createOrder(orderData) {
  if (getDbMode() === 'mongodb') {
    const created = await Order.create(orderData);
    return created.toObject();
  }
  const s = loadLocalStore();
  const order = {
    _id: newId('ord'),
    ...orderData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  s.orders.unshift(order);
  // Decrement stock in local store
  for (const item of order.items) {
    const prod = s.products.find((p) => p.slug === item.slug || p._id === item.productId);
    if (prod && prod.variants) {
      const v = prod.variants.find((vr) => vr.size === item.size);
      if (v) v.stock = Math.max(0, (v.stock || 0) - item.qty);
    }
  }
  saveLocalStore();
  return order;
}

async function listOrders(filter = {}) {
  if (getDbMode() === 'mongodb') {
    const q = {};
    if (filter.userId) q.userId = String(filter.userId);
    if (filter.status && filter.status !== 'all') q.orderStatus = filter.status;
    return Order.find(q).sort({ createdAt: -1 }).lean();
  }
  const s = loadLocalStore();
  let orders = [...s.orders];
  if (filter.userId) orders = orders.filter((o) => String(o.userId) === String(filter.userId));
  if (filter.status && filter.status !== 'all') orders = orders.filter((o) => o.orderStatus === filter.status);
  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return orders;
}

async function findOrderByNumber(code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) return null;
  if (getDbMode() === 'mongodb') {
    return Order.findOne({
      $or: [
        { trackingId: normalized },
        { orderNumber: normalized },
        { requestRef: normalized },
      ],
    }).lean();
  }
  const s = loadLocalStore();
  return (
    s.orders.find(
      (o) =>
        (o.trackingId && o.trackingId.toUpperCase() === normalized) ||
        (o.orderNumber && o.orderNumber.toUpperCase() === normalized) ||
        (o.requestRef && o.requestRef.toUpperCase() === normalized) ||
        String(o._id) === String(code)
    ) || null
  );
}

async function submitOrderReceipt(idOrRef, { imageUrl, utrNumber }) {
  const now = new Date().toISOString();
  const entry = {
    status: 'Receipt Submitted',
    note: utrNumber
      ? `Payment receipt screenshot uploaded in cart (UTR: ${utrNumber}). Awaiting owner confirmation.`
      : 'Payment receipt screenshot uploaded in cart. Awaiting pickle owner verification.',
    at: now,
  };
  if (getDbMode() === 'mongodb') {
    const query = String(idOrRef).match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrRef }
      : { requestRef: String(idOrRef).toUpperCase() };
    return Order.findOneAndUpdate(
      query,
      {
        $set: {
          paymentStatus: 'Receipt Submitted',
          orderStatus: 'Receipt Submitted',
          paymentReceipt: {
            imageUrl,
            utrNumber: utrNumber || '',
            submittedAt: now,
          },
        },
        $push: { timeline: entry },
      },
      { new: true }
    ).lean();
  }
  const s = loadLocalStore();
  const idx = s.orders.findIndex(
    (o) =>
      o._id === idOrRef ||
      (o.requestRef && o.requestRef.toUpperCase() === String(idOrRef).toUpperCase())
  );
  if (idx === -1) return null;
  s.orders[idx].paymentStatus = 'Receipt Submitted';
  s.orders[idx].orderStatus = 'Receipt Submitted';
  s.orders[idx].paymentReceipt = {
    imageUrl,
    utrNumber: utrNumber || '',
    submittedAt: now,
  };
  s.orders[idx].timeline = [...(s.orders[idx].timeline || []), entry];
  s.orders[idx].updatedAt = now;
  saveLocalStore();
  return s.orders[idx];
}

async function verifyOrderPayment(idOrRef, { ownerOrderId, trackingId, ownerReplyWhatsappUrl, note }) {
  const now = new Date().toISOString();
  const entry = {
    status: 'Confirmed',
    note: note || `Payment screenshot verified by Sri Ganesh owner · Order ID ${ownerOrderId} issued on WhatsApp.`,
    at: now,
  };
  if (getDbMode() === 'mongodb') {
    const query = String(idOrRef).match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrRef }
      : { requestRef: String(idOrRef).toUpperCase() };
    return Order.findOneAndUpdate(
      query,
      {
        $set: {
          orderNumber: ownerOrderId,
          trackingId,
          paymentStatus: 'Verified & Paid',
          orderStatus: 'Confirmed',
          ownerReplyWhatsappUrl,
        },
        $push: { timeline: entry },
      },
      { new: true }
    ).lean();
  }
  const s = loadLocalStore();
  const idx = s.orders.findIndex(
    (o) =>
      o._id === idOrRef ||
      (o.requestRef && o.requestRef.toUpperCase() === String(idOrRef).toUpperCase())
  );
  if (idx === -1) return null;
  s.orders[idx].orderNumber = ownerOrderId;
  s.orders[idx].trackingId = trackingId;
  s.orders[idx].paymentStatus = 'Verified & Paid';
  s.orders[idx].orderStatus = 'Confirmed';
  s.orders[idx].ownerReplyWhatsappUrl = ownerReplyWhatsappUrl;
  s.orders[idx].timeline = [...(s.orders[idx].timeline || []), entry];
  s.orders[idx].updatedAt = now;
  saveLocalStore();
  return s.orders[idx];
}

async function claimTrackingByOwnerOrderId(ownerOrderId, requestRef = '') {
  const normalized = String(ownerOrderId || '').trim().toUpperCase();
  const normRef = String(requestRef || '').trim().toUpperCase();
  if (!normalized || normalized.length < 3) return null;

  const makeTrackingId = () => `TRK-SGHF-${Math.floor(100000 + Math.random() * 900000)}`;
  const confirmedNote =
    'Thank you for choosing Sri Ganesh Home Foods! Your order is accepted & confirmed and will be delivered in 3 to 5 days via delivery.';

  if (getDbMode() === 'mongodb') {
    let order = await Order.findOne({
      $or: [
        { orderNumber: normalized },
        { trackingId: normalized },
        { requestRef: normalized },
      ],
    });

    if (!order && normRef) {
      const pending = await Order.findOne({ requestRef: normRef });
      if (pending && pending.paymentReceipt?.imageUrl) {
        if (!pending.orderNumber) {
          pending.orderNumber = normalized;
          order = pending;
        }
      }
    }

    if (!order) return null;
    if (!order.orderNumber) order.orderNumber = normalized;
    if (!order.trackingId) order.trackingId = makeTrackingId();
    if (order.orderStatus === 'Receipt Submitted' || order.orderStatus === 'Awaiting Payment') {
      order.orderStatus = 'Confirmed';
      order.paymentStatus = 'Verified & Paid';
      order.timeline.push({
        status: 'Confirmed',
        note: `${confirmedNote} (Order ID: ${order.orderNumber} · Tracking ID: ${order.trackingId})`,
        at: new Date(),
      });
    }
    order.trackingClaimed = true;
    await order.save();
    return order.toObject();
  }

  const s = loadLocalStore();
  let idx = s.orders.findIndex(
    (o) =>
      (o.orderNumber && o.orderNumber.toUpperCase() === normalized) ||
      (o.trackingId && o.trackingId.toUpperCase() === normalized) ||
      (o.requestRef && o.requestRef.toUpperCase() === normalized)
  );

  if (idx === -1 && normRef) {
    const pIdx = s.orders.findIndex(
      (o) => o.requestRef && o.requestRef.toUpperCase() === normRef && o.paymentReceipt?.imageUrl
    );
    if (pIdx !== -1 && !s.orders[pIdx].orderNumber) {
      idx = pIdx;
      s.orders[idx].orderNumber = normalized;
    }
  }

  if (idx === -1) return null;

  if (!s.orders[idx].orderNumber) {
    s.orders[idx].orderNumber = normalized;
  }
  if (!s.orders[idx].trackingId) {
    s.orders[idx].trackingId = makeTrackingId();
  }
  if (s.orders[idx].orderStatus === 'Receipt Submitted' || s.orders[idx].orderStatus === 'Awaiting Payment') {
    s.orders[idx].orderStatus = 'Confirmed';
    s.orders[idx].paymentStatus = 'Verified & Paid';
    s.orders[idx].timeline = [
      ...(s.orders[idx].timeline || []),
      {
        status: 'Confirmed',
        note: `${confirmedNote} (Order ID: ${s.orders[idx].orderNumber} · Tracking ID: ${s.orders[idx].trackingId})`,
        at: new Date().toISOString(),
      },
    ];
  }
  s.orders[idx].trackingClaimed = true;
  s.orders[idx].updatedAt = new Date().toISOString();
  saveLocalStore();
  return s.orders[idx];
}

async function updateOrderStatus(idOrNumber, status, note, paymentStatus) {
  const entry = {
    status,
    note: note || `Order status updated to ${status}`,
    at: new Date().toISOString(),
  };
  if (getDbMode() === 'mongodb') {
    const query = String(idOrNumber).match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrNumber }
      : { $or: [{ orderNumber: String(idOrNumber).toUpperCase() }, { requestRef: String(idOrNumber).toUpperCase() }] };
    const setObj = { orderStatus: status };
    if (paymentStatus) setObj.paymentStatus = paymentStatus;
    return Order.findOneAndUpdate(
      query,
      { $set: setObj, $push: { timeline: entry } },
      { new: true }
    ).lean();
  }
  const s = loadLocalStore();
  const idx = s.orders.findIndex(
    (o) =>
      o._id === idOrNumber ||
      (o.orderNumber && o.orderNumber.toUpperCase() === String(idOrNumber).toUpperCase()) ||
      (o.requestRef && o.requestRef.toUpperCase() === String(idOrNumber).toUpperCase())
  );
  if (idx === -1) return null;
  s.orders[idx].orderStatus = status;
  if (paymentStatus) s.orders[idx].paymentStatus = paymentStatus;
  s.orders[idx].timeline = [...(s.orders[idx].timeline || []), entry];
  s.orders[idx].updatedAt = new Date().toISOString();
  saveLocalStore();
  return s.orders[idx];
}

// ---------- Reviews ----------
async function listReviews(productSlug) {
  if (getDbMode() === 'mongodb') {
    const q = productSlug ? { productSlug } : {};
    return Review.find(q).sort({ createdAt: -1 }).lean();
  }
  const s = loadLocalStore();
  let revs = [...s.reviews];
  if (productSlug) revs = revs.filter((r) => r.productSlug === productSlug);
  revs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return revs;
}

async function addReview(reviewData) {
  let created;
  if (getDbMode() === 'mongodb') {
    created = (await Review.create(reviewData)).toObject();
    const all = await Review.find({ productSlug: reviewData.productSlug }).lean();
    const avg = all.reduce((sum, r) => sum + r.rating, 0) / all.length;
    await Product.findOneAndUpdate(
      { slug: reviewData.productSlug },
      { $set: { rating: Number(avg.toFixed(1)), reviewCount: all.length } }
    );
    return created;
  }
  const s = loadLocalStore();
  created = { _id: newId('rev'), ...reviewData, createdAt: new Date().toISOString() };
  s.reviews.unshift(created);
  const prodReviews = s.reviews.filter((r) => r.productSlug === reviewData.productSlug);
  const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
  const prod = s.products.find((p) => p.slug === reviewData.productSlug);
  if (prod) {
    prod.rating = Number(avg.toFixed(1));
    prod.reviewCount = prodReviews.length;
  }
  saveLocalStore();
  return created;
}

// ---------- Inquiries ----------
async function createInquiry(data) {
  if (getDbMode() === 'mongodb') {
    return (await Inquiry.create(data)).toObject();
  }
  const s = loadLocalStore();
  const item = { _id: newId('inq'), status: 'New', ...data, createdAt: new Date().toISOString() };
  s.inquiries.unshift(item);
  saveLocalStore();
  return item;
}

async function listInquiries() {
  if (getDbMode() === 'mongodb') {
    return Inquiry.find().sort({ createdAt: -1 }).lean();
  }
  const s = loadLocalStore();
  return [...s.inquiries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function updateInquiryStatus(id, status) {
  if (getDbMode() === 'mongodb') {
    return Inquiry.findByIdAndUpdate(id, { $set: { status } }, { new: true }).lean();
  }
  const s = loadLocalStore();
  const idx = s.inquiries.findIndex((i) => i._id === id);
  if (idx === -1) return null;
  s.inquiries[idx].status = status;
  saveLocalStore();
  return s.inquiries[idx];
}

const DEFAULT_FESTIVAL_BANNER = {
  active: true,
  badge: 'Festive Fresh Batch',
  title: 'Andhra Pickle & Sankranti Hamper Sale — Up to 15% OFF!',
  subtitle: 'Use code WELCOME10 or build a 3/4-jar Gift Combo · Free Pan-India Courier ₹999+',
  couponCode: 'WELCOME10',
  ctaLabel: 'Build Gift Combo',
  ctaLink: '/combos',
  endsAt: new Date(Date.now() + 86400000 * 5).toISOString(),
};

// ---------- Festival Banner Settings ----------
async function getFestivalBanner() {
  if (getDbMode() === 'mongodb') {
    const doc = await Setting.findOne({ key: 'festivalBanner' }).lean();
    return doc?.value || DEFAULT_FESTIVAL_BANNER;
  }
  const s = loadLocalStore();
  return s.festivalBanner || DEFAULT_FESTIVAL_BANNER;
}

async function updateFestivalBanner(updates) {
  const current = await getFestivalBanner();
  const next = {
    ...current,
    ...updates,
    active: Boolean(updates.active),
  };
  if (getDbMode() === 'mongodb') {
    await Setting.findOneAndUpdate(
      { key: 'festivalBanner' },
      { $set: { value: next } },
      { upsert: true, new: true }
    );
    return next;
  }
  const s = loadLocalStore();
  s.festivalBanner = next;
  saveLocalStore();
  return next;
}

// ---------- Loyalty Taste Points & Referral ----------
async function getUserLoyaltySummary(user) {
  const orders = await listOrders({ userId: String(user._id) });
  const validOrders = orders.filter((o) =>
    ['Confirmed', 'Preparing', 'Packed', 'Dispatched', 'Delivered'].includes(o.orderStatus)
  );
  const totalSpent = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const earnedFromOrders = Math.floor(totalSpent / 20);
  const welcomeBonus = 50;
  const points = welcomeBonus + earnedFromOrders;

  let tier = 'Bronze Spice Member';
  let nextTierPoints = 250;
  if (points >= 600) {
    tier = 'Gold Ammamma VIP';
    nextTierPoints = 600;
  } else if (points >= 250) {
    tier = 'Silver Jar Member';
    nextTierPoints = 600;
  }

  const cleanUser = String(user.username || user.name || 'GUEST')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 12);
  const referralCode = `SGHF-${cleanUser}`;

  return {
    points,
    welcomeBonus,
    earnedFromOrders,
    confirmedOrdersCount: validOrders.length,
    totalSpent,
    redeemValueInr: points, // 1 Taste Point = ₹1 value on future hampers
    tier,
    nextTierPoints,
    referralCode,
  };
}

// ---------- Analytics ----------
async function getAdminStats() {
  const [products, orders, inquiries, reviews] = await Promise.all([
    listProducts({ includeInactive: true }),
    listOrders(),
    listInquiries(),
    listReviews(),
  ]);

  const validOrders = orders.filter((o) => o.orderStatus !== 'Cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const statusCounts = orders.reduce((acc, o) => {
    acc[o.orderStatus] = (acc[o.orderStatus] || 0) + 1;
    return acc;
  }, {});

  const productSales = {};
  for (const o of validOrders) {
    for (const it of o.items || []) {
      if (!productSales[it.slug]) {
        productSales[it.slug] = { slug: it.slug, name: it.name, image: it.image, units: 0, revenue: 0 };
      }
      productSales[it.slug].units += it.qty;
      productSales[it.slug].revenue += it.lineTotal;
    }
  }
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const lowStock = products
    .filter((p) => (p.variants || []).some((v) => v.stock <= 15))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      lowestStock: Math.min(...p.variants.map((v) => v.stock)),
    }));

  return {
    dbMode: getDbMode(),
    totalRevenue,
    totalOrders: orders.length,
    activeProducts: products.filter((p) => p.isActive !== false).length,
    totalProducts: products.length,
    pendingInquiries: inquiries.filter((i) => i.status === 'New').length,
    totalReviews: reviews.length,
    avgOrderValue: validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0,
    statusCounts,
    topProducts,
    lowStock,
    recentOrders: orders.slice(0, 6),
  };
}

module.exports = {
  ensureSeeded,
  reseedAll,
  listCategories,
  listProducts,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
  findUserByEmail,
  findUserByUsername,
  findUserByUsernameOrEmail,
  findUserByPhone,
  findUserById,
  createUser,
  updateUser,
  listActiveCoupons,
  listAllCoupons,
  createCoupon,
  toggleCouponActive,
  deleteCoupon,
  findCouponByCode,
  listAllUsersRaw,
  createOrder,
  listOrders,
  findOrderByNumber,
  submitOrderReceipt,
  verifyOrderPayment,
  claimTrackingByOwnerOrderId,
  updateOrderStatus,
  listReviews,
  addReview,
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  getFestivalBanner,
  updateFestivalBanner,
  getUserLoyaltySummary,
  getAdminStats,
};
