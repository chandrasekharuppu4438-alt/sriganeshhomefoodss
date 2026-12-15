import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  MessageSquare,
  RefreshCw,
  CheckCircle2,
  ChefHat,
  Truck,
  MessageCircle,
  ZoomIn,
  X,
  Lock,
  Plus,
  Trash2,
  Star,
  FileSpreadsheet,
  Printer,
  Upload,
  Tag,
  Power,
  Sparkles,
  Bell,
  BellOff,
  Search,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StoreAPI } from '../api/client';
import { useSEO } from '../hooks/useSEO';
import { rupee, formatDateTime, STATUS_COLORS } from '../utils/format';
import { printOrderInvoice } from '../utils/invoicePrint';

const ORDER_STATUSES = [
  'Awaiting Payment',
  'Receipt Submitted',
  'Confirmed',
  'Preparing',
  'Packed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

function playKitchenChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 1174.66]; // Warm two-tone bell chime (A5 -> D6)
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.16);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.46);
    });
  } catch {
    // Browser autoplay guard before interaction
  }
}

function compressImageToDataUrl(file, maxSize = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = String(reader.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function buildWhatsAppStatusUrl(ord, stage) {
  const digits = String(ord.customer?.phone || '').replace(/\D/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const orderId = ord.orderNumber || ord.requestRef;
  const trackId = ord.trackingId || orderId;
  const trackLink = `https://www.sriganeshhomefoods.in/track?id=${encodeURIComponent(trackId)}`;

  const messages = {
    Confirmed: [
      `Namaskaram ${ord.customer.name}! 🙏`,
      `Thank you for choosing *Sri Ganesh Home Foods*!`,
      `Your order (*${orderId}*) has been *ACCEPTED & CONFIRMED* ✅`,
      `Your freshly homemade order will be delivered in *3 to 5 days* time period through delivery. 🚚`,
      '',
      `Official Order ID: *${orderId}*`,
      ord.trackingId ? `Website Tracking ID: *${ord.trackingId}*` : '',
      `Track live status: ${trackLink}`,
    ],
    Preparing: [
      `Namaskaram ${ord.customer.name}! 🙏`,
      `👨‍🍳 *Preparation Started!* Our Koppuravuru home kitchen is now freshly preparing your order (*${orderId}*) in small batches.`,
      `Your order will be delivered within *3 to 5 days* via delivery.`,
      `Track live status: ${trackLink}`,
    ],
    Packed: [
      `Namaskaram ${ord.customer.name}! 🙏`,
      `📦 *Packed & Ready!* Your Sri Ganesh Home Foods order (*${orderId}*) is hygienically sealed in leak-proof jars and ready for dispatch.`,
      `Track live status: ${trackLink}`,
    ],
    Dispatched: [
      `Namaskaram ${ord.customer.name}! 🙏`,
      `🚚 *Order Dispatched!* Your Sri Ganesh Home Foods order (*${orderId}*) is out for courier delivery and will reach you within 3 to 5 days.`,
      `Track live status: ${trackLink}`,
    ],
    Delivered: [
      `Namaskaram ${ord.customer.name}! 🙏`,
      `✅ Your order (*${orderId}*) has been delivered! Thank you for choosing *Sri Ganesh Home Foods* — enjoy the authentic homemade Andhra taste!`,
    ],
  };

  const text = (messages[stage] || messages.Confirmed).filter(Boolean).join('\n');
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export default function KitchenConsolePage() {
  useSEO({ title: 'Kitchen Operations | Sri Ganesh Home Foods', path: '/kitchen-portal', noIndex: true });

  const { user, login, loading: authLoading } = useAuth();
  const { pushToast } = useToast();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [bannerForm, setBannerForm] = useState({
    active: true,
    badge: 'Festive Fresh Batch',
    title: '',
    couponCode: 'WELCOME10',
    ctaLabel: 'Build Gift Combo',
    ctaLink: '/combos',
    endsAt: '',
  });
  const [savingBanner, setSavingBanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [liveAlertCount, setLiveAlertCount] = useState(0);
  const prevSnapshotRef = useRef({ initialized: false, totalOrders: 0, receiptCount: 0 });

  const [customOrderIds, setCustomOrderIds] = useState({});
  const [busyId, setBusyId] = useState('');
  const [lightboxImage, setLightboxImage] = useState('');
  const [downloadingExcel, setDownloadingExcel] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // Add Product state with direct photo upload
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    teluguName: '',
    category: 'veg-pickles',
    description: '',
    basePrice: 220,
    spiceLevel: 'Spicy',
    shelfLife: '6 months',
    image: '/images/avakaya.jpg',
    isNonVeg: false,
    isBestseller: false,
  });

  // Add Coupon state
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    value: 15,
    minOrder: 500,
    maxDiscount: 300,
  });

  const isOwner = user?.role === 'admin';

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, ord, prod, cpn, inq, ban] = await Promise.all([
        StoreAPI.getKitchenStats(),
        StoreAPI.getAllOrders(),
        StoreAPI.getProducts({ includeInactive: true }),
        StoreAPI.getAllCoupons(),
        StoreAPI.getInquiries(),
        StoreAPI.getFestivalBanner(),
      ]);
      setStats(st);
      const nextOrders = ord.orders || [];
      setOrders(nextOrders);
      const nextReceiptCount = nextOrders.filter((o) => o.orderStatus === 'Receipt Submitted').length;
      prevSnapshotRef.current = {
        initialized: true,
        totalOrders: nextOrders.length,
        receiptCount: nextReceiptCount,
      };
      setLiveAlertCount(0);
      setProducts(prod.products || []);
      setCoupons(cpn.coupons || []);
      setInquiries(inq.inquiries || []);
      if (ban?.banner) {
        setBannerForm({
          ...ban.banner,
          endsAt: ban.banner.endsAt ? new Date(ban.banner.endsAt).toISOString().slice(0, 16) : '',
        });
      }
    } catch (err) {
      pushToast(err.response?.data?.message || 'Unable to load kitchen console data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    if (isOwner) loadAll();
  }, [isOwner, loadAll]);

  // Live 30-second background poller with audio chime for new orders & uploaded payment receipts
  useEffect(() => {
    if (!isOwner) return;
    const poll = setInterval(async () => {
      try {
        const [st, ord] = await Promise.all([StoreAPI.getKitchenStats(), StoreAPI.getAllOrders()]);
        const nextOrders = ord.orders || [];
        const nextReceipts = nextOrders.filter((o) => o.orderStatus === 'Receipt Submitted').length;
        const prev = prevSnapshotRef.current;

        if (prev.initialized) {
          const newOrdersDelta = Math.max(0, nextOrders.length - prev.totalOrders);
          const newReceiptsDelta = Math.max(0, nextReceipts - prev.receiptCount);
          if (newOrdersDelta > 0 || newReceiptsDelta > 0) {
            if (soundEnabled) playKitchenChime();
            const alertMsg =
              newReceiptsDelta > 0
                ? `🔔 ${newReceiptsDelta} new payment receipt screenshot submitted!`
                : `🔔 ${newOrdersDelta} new customer order received!`;
            pushToast(alertMsg);
            setLiveAlertCount((c) => c + newOrdersDelta + newReceiptsDelta);
            document.title = `(${newOrdersDelta + newReceiptsDelta} NEW!) Kitchen Console | Sri Ganesh`;
          }
        }

        prevSnapshotRef.current = {
          initialized: true,
          totalOrders: nextOrders.length,
          receiptCount: nextReceipts,
        };
        setStats(st);
        setOrders(nextOrders);
      } catch {
        // Silent background poll retry on next tick
      }
    }, 30000);
    return () => clearInterval(poll);
  }, [isOwner, soundEnabled, pushToast]);

  const handleOwnerLogin = async (e) => {
    e.preventDefault();
    setSigningIn(true);
    try {
      const u = await login(username.trim(), password);
      if (u.role !== 'admin') {
        pushToast('This account does not have Kitchen Owner access.', 'error');
      }
    } catch (err) {
      pushToast(err.response?.data?.message || 'Invalid credentials.', 'error');
    } finally {
      setSigningIn(false);
    }
  };

  const handleExportExcel = async (kind) => {
    setDownloadingExcel(kind);
    try {
      if (kind === 'users') {
        await StoreAPI.downloadUsersExcel();
        pushToast('Downloaded live Customer Credentials Excel (.xlsx)!');
      } else {
        await StoreAPI.downloadOrdersExcel();
        pushToast('Downloaded live Orders Report Excel (.xlsx)!');
      }
    } catch {
      pushToast('Failed to export Excel sheet.', 'error');
    } finally {
      setDownloadingExcel('');
    }
  };

  const handleAcceptOrder = async (ord) => {
    setBusyId(ord._id);
    try {
      const customId = (customOrderIds[ord._id] || '').trim();
      const res = await StoreAPI.verifyOrderPayment(ord._id, {
        ownerOrderId: customId || undefined,
      });
      setOrders((prev) => prev.map((o) => (o._id === ord._id ? res.order : o)));
      pushToast(`Order Accepted & Confirmed! Order ID: ${res.ownerOrderId}`);
      StoreAPI.getKitchenStats().then(setStats).catch(() => {});
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to accept order.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleUpdateStage = async (ord, nextStatus) => {
    setBusyId(ord._id);
    try {
      const res = await StoreAPI.updateOrderStatus(ord._id, {
        orderStatus: nextStatus,
        paymentStatus: nextStatus === 'Confirmed' ? 'Verified & Paid' : undefined,
      });
      setOrders((prev) => prev.map((o) => (o._id === ord._id ? res.order : o)));
      pushToast(`Order moved to ${nextStatus}`);
      StoreAPI.getKitchenStats().then(setStats).catch(() => {});
    } catch {
      pushToast('Could not update status.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleProductPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Please select a valid image file.', 'error');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file, 800);
      setNewProd((prev) => ({ ...prev, image: compressed }));
      pushToast('Product photo ready (stored permanently in MongoDB Atlas)!');
    } catch {
      pushToast('Could not read photo.', 'error');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await StoreAPI.createProduct(newProd);
      setProducts((prev) => [res.product, ...prev]);
      setShowAddForm(false);
      setNewProd({
        name: '',
        teluguName: '',
        category: 'veg-pickles',
        description: '',
        basePrice: 220,
        spiceLevel: 'Spicy',
        shelfLife: '6 months',
        image: '/images/avakaya.jpg',
        isNonVeg: false,
        isBestseller: false,
      });
      pushToast(`Added "${res.product.name}" to live catalog!`);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to add product.', 'error');
    }
  };

  const handleToggleBestseller = async (prod) => {
    try {
      const res = await StoreAPI.updateProduct(prod._id, { isBestseller: !prod.isBestseller });
      setProducts((prev) => prev.map((p) => (p._id === prod._id ? res.product : p)));
      pushToast(`Updated ${prod.name}`);
    } catch {
      pushToast('Failed to update product.', 'error');
    }
  };

  const handleDeleteProduct = async (prod) => {
    try {
      await StoreAPI.deleteProduct(prod._id);
      setProducts((prev) => prev.filter((p) => p._id !== prod._id));
      pushToast(`Deleted ${prod.name}`, 'info');
    } catch {
      pushToast('Could not delete product.', 'error');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await StoreAPI.createCoupon(newCoupon);
      setCoupons((prev) => [res.coupon, ...prev]);
      setNewCoupon({
        code: '',
        description: '',
        discountType: 'percent',
        value: 15,
        minOrder: 500,
        maxDiscount: 300,
      });
      pushToast(`Promo code ${res.coupon.code} created & live!`);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to create coupon.', 'error');
    }
  };

  const handleToggleCoupon = async (cpn) => {
    try {
      const res = await StoreAPI.toggleCoupon(cpn._id);
      setCoupons((prev) => prev.map((c) => (c._id === cpn._id ? res.coupon : c)));
      pushToast(`${res.coupon.code} is now ${res.coupon.active ? 'Active' : 'Paused'}`);
    } catch {
      pushToast('Could not update coupon.', 'error');
    }
  };

  const handleDeleteCoupon = async (cpn) => {
    try {
      await StoreAPI.deleteCoupon(cpn._id);
      setCoupons((prev) => prev.filter((c) => c._id !== cpn._id));
      pushToast(`Deleted ${cpn.code}`, 'info');
    } catch {
      pushToast('Could not delete coupon.', 'error');
    }
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const payload = {
        ...bannerForm,
        endsAt: bannerForm.endsAt ? new Date(bannerForm.endsAt).toISOString() : '',
      };
      const res = await StoreAPI.updateFestivalBanner(payload);
      pushToast(res.message || 'Festival banner updated live!');
    } catch {
      pushToast('Could not save festival banner.', 'error');
    } finally {
      setSavingBanner(false);
    }
  };

  if (authLoading) return <div className="py-24 text-center text-cocoa">Loading...</div>;

  if (!isOwner) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl p-8 shadow-warm border border-chilli/15 space-y-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-espresso text-turmeric flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-black text-espresso">Kitchen Owner Console</h1>
            <p className="text-xs text-cocoa mt-1">Private access for Sri Ganesh Home Foods owners only.</p>
          </div>
          <form onSubmit={handleOwnerLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Owner Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                placeholder="Enter kitchen username"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-sm"
            >
              {signingIn ? 'Verifying...' : 'Open Kitchen Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header + One-Click Excel Downloads */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">
            Koppuravuru Private Operations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-espresso">
            Sri Ganesh Kitchen Console
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              if (next) playKitchenChime();
              pushToast(next ? 'Live Order Alert Chime ON (checks every 30s) 🔔' : 'Alert Chime Muted', 'info');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-colors ${
              soundEnabled
                ? 'bg-turmeric-soft border-turmeric text-espresso'
                : 'bg-white border-chilli/20 text-cocoa'
            }`}
            title="Toggle 30-second live order chime alert"
          >
            {soundEnabled ? <Bell className="w-3.5 h-3.5 text-chilli" /> : <BellOff className="w-3.5 h-3.5" />}
            {soundEnabled ? 'Live Alerts ON' : 'Alerts Muted'}
            {liveAlertCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-chilli text-white text-[10px]">
                +{liveAlertCount}
              </span>
            )}
          </button>
          <button
            type="button"
            disabled={downloadingExcel === 'users'}
            onClick={() => handleExportExcel('users')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-leaf hover:bg-emerald-800 text-white text-xs font-bold shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {downloadingExcel === 'users' ? 'Exporting...' : 'Customers Excel (.xlsx)'}
          </button>
          <button
            type="button"
            disabled={downloadingExcel === 'orders'}
            onClick={() => handleExportExcel('orders')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-chilli hover:bg-chilli-light text-white text-xs font-bold shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {downloadingExcel === 'orders' ? 'Exporting...' : 'Orders Report (.xlsx)'}
          </button>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-espresso hover:bg-chilli text-white text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Revenue', val: rupee(stats.totalRevenue), icon: IndianRupee },
            { label: 'Total Orders', val: stats.totalOrders, icon: ShoppingBag },
            { label: 'Menu Items', val: stats.activeProducts, icon: Package },
            { label: 'Active Coupons', val: coupons.filter((c) => c.active).length, icon: Tag },
          ].map(({ label, val, icon: Icon }) => (
            <div key={label} className="bg-white rounded-2xl p-5 shadow-card border border-chilli/10 flex justify-between">
              <div>
                <p className="text-xs text-cocoa font-semibold">{label}</p>
                <div className="font-display text-2xl sm:text-3xl font-black text-espresso mt-1">{val}</div>
              </div>
              <Icon className="w-5 h-5 text-chilli" />
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { id: 'orders', label: `Orders & Receipts (${orders.length})` },
          { id: 'products', label: `Menu Products (${products.length})` },
          { id: 'coupons', label: `Coupon Manager (${coupons.length})` },
          { id: 'banner', label: 'Festival Sale Banner' },
          { id: 'inquiries', label: `Bulk Inquiries (${inquiries.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold ${
              tab === t.id ? 'bg-chilli text-white shadow' : 'bg-white text-espresso border border-chilli/15'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ORDERS TAB (WITH LIVE SEARCH, STATUS FILTER PILLS & REVENUE CHART) */}
      {tab === 'orders' && (() => {
        const filteredOrders = orders.filter((o) => {
          if (orderStatusFilter !== 'All' && o.orderStatus !== orderStatusFilter) return false;
          if (!orderSearch.trim()) return true;
          const q = orderSearch.toLowerCase().trim();
          return (
            (o.customer?.name || '').toLowerCase().includes(q) ||
            (o.customer?.phone || '').toLowerCase().includes(q) ||
            (o.customer?.city || '').toLowerCase().includes(q) ||
            (o.requestRef || '').toLowerCase().includes(q) ||
            (o.orderNumber || '').toLowerCase().includes(q) ||
            (o.trackingId || '').toLowerCase().includes(q)
          );
        });

        // Compute Category Revenue Breakdown from valid orders
        const prodCatMap = Object.fromEntries(products.map((p) => [p.slug, p.category]));
        const catTotals = { 'veg-pickles': 0, 'nonveg-pickles': 0, snacks: 0, podis: 0 };
        orders
          .filter((o) => o.orderStatus !== 'Cancelled')
          .forEach((o) => {
            (o.items || []).forEach((it) => {
              const c = prodCatMap[it.slug] || 'veg-pickles';
              catTotals[c] = (catTotals[c] || 0) + (it.lineTotal || 0);
            });
          });
        const maxCatRev = Math.max(1, ...Object.values(catTotals));

        return (
        <div className="space-y-5">
          {/* Category Sales Bar Chart */}
          <div className="bg-white rounded-3xl p-5 shadow-card border border-chilli/10">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-base font-bold text-espresso flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-chilli" /> Sales Breakdown by Category
              </h2>
              <span className="text-xs text-cocoa">Live MongoDB Atlas Totals</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {[
                { id: 'veg-pickles', label: 'Veg Pickles', color: 'bg-leaf' },
                { id: 'nonveg-pickles', label: 'Non-Veg Pickles', color: 'bg-chilli' },
                { id: 'snacks', label: 'Snacks', color: 'bg-turmeric' },
                { id: 'podis', label: 'Podis & Others', color: 'bg-amber-700' },
              ].map((c) => {
                const val = catTotals[c.id] || 0;
                const pct = Math.max(4, Math.round((val / maxCatRev) * 100));
                return (
                  <div key={c.id} className="p-3 rounded-2xl bg-cream/60 space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-cocoa">{c.label}</span>
                      <span className="text-espresso font-bold">{rupee(val)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-cream-deep overflow-hidden">
                      <div className={`h-full rounded-full ${c.color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Search & Status Filter Pills */}
          <div className="bg-white rounded-3xl p-4 shadow-card border border-chilli/10 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by customer name, phone, city, Order ID (SGHF-...), or Tracking ID (TRK-...)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Receipt Submitted', 'Awaiting Payment', 'Confirmed', 'Preparing', 'Packed', 'Dispatched', 'Delivered'].map((st) => {
                const cnt = st === 'All' ? orders.length : orders.filter((o) => o.orderStatus === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      orderStatusFilter === st
                        ? 'bg-chilli text-white'
                        : 'bg-cream text-espresso hover:bg-cream-deep'
                    }`}
                  >
                    {st} ({cnt})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center text-sm text-cocoa border border-chilli/10">
              No orders match your search/filter.
            </div>
          ) : filteredOrders.map((ord) => {
            const hasReceipt = Boolean(ord.paymentReceipt?.imageUrl);
            const isConfirmedOrBeyond = ['Confirmed', 'Preparing', 'Packed', 'Dispatched', 'Delivered'].includes(
              ord.orderStatus
            );

            return (
              <div
                key={ord._id}
                className={`bg-white rounded-3xl p-5 sm:p-6 shadow-card border space-y-4 ${
                  ord.orderStatus === 'Receipt Submitted' ? 'border-sky-400 ring-2 ring-sky-100' : 'border-chilli/10'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-cream px-2.5 py-0.5 rounded-lg">
                        {ord.requestRef}
                      </span>
                      {ord.orderNumber && (
                        <span className="font-mono font-bold text-sm text-chilli">
                          Order ID: {ord.orderNumber}
                        </span>
                      )}
                      {ord.trackingId && (
                        <span className="font-mono font-bold text-xs text-leaf bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                          Tracking: {ord.trackingId}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${
                          STATUS_COLORS[ord.orderStatus] || 'bg-cream'
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-espresso">
                      {ord.customer.name} · {ord.customer.phone} · {ord.customer.city} ({ord.customer.pincode})
                    </p>
                    <p className="text-xs text-cocoa">
                      {ord.customer.address} · {ord.deliveryMethod} · {formatDateTime(ord.createdAt)}
                    </p>
                    <p className="text-xs font-medium text-espresso/85">
                      {ord.items.map((i) => `${i.name} (${i.size}×${i.qty})`).join(', ')}
                    </p>
                  </div>

                  <div className="flex items-start gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => printOrderInvoice(ord)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-cream hover:bg-cream-deep border border-chilli/20 text-xs font-bold text-espresso"
                    >
                      <Printer className="w-3.5 h-3.5 text-chilli" /> Invoice PDF
                    </button>
                    <div className="text-right">
                      <div className="font-display font-black text-2xl text-espresso">{rupee(ord.totalAmount)}</div>
                      <div className="text-xs text-cocoa">{ord.paymentStatus}</div>
                    </div>
                  </div>
                </div>

                {/* Receipt Screenshot + Quick Kitchen Stage Buttons */}
                <div className="pt-4 border-t border-cream-deep flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {hasReceipt ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setLightboxImage(ord.paymentReceipt.imageUrl)}
                          className="relative group w-16 h-16 rounded-xl overflow-hidden border border-chilli/20 shrink-0"
                        >
                          <img
                            src={ord.paymentReceipt.imageUrl}
                            alt="Receipt"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-espresso/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white">
                            <ZoomIn className="w-4 h-4" />
                          </div>
                        </button>
                        <div className="text-xs">
                          <div className="font-bold text-espresso">Payment Receipt (MongoDB Permanent)</div>
                          {ord.paymentReceipt.utrNumber && (
                            <div className="font-mono text-cocoa">UTR: {ord.paymentReceipt.utrNumber}</div>
                          )}
                          <button
                            type="button"
                            onClick={() => setLightboxImage(ord.paymentReceipt.imageUrl)}
                            className="text-chilli font-semibold hover:underline"
                          >
                            View Full Receipt
                          </button>
                        </div>
                      </>
                    ) : (
                      <span className="text-xs text-cocoa italic">Waiting for customer receipt screenshot...</span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!isConfirmedOrBeyond && (
                      <>
                        <input
                          value={customOrderIds[ord._id] || ''}
                          onChange={(e) =>
                            setCustomOrderIds({ ...customOrderIds, [ord._id]: e.target.value.toUpperCase() })
                          }
                          placeholder="Order ID (auto if empty)"
                          className="px-3 py-2 rounded-xl bg-cream border border-chilli/20 text-xs font-mono uppercase w-44"
                        />
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => handleAcceptOrder(ord)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-leaf hover:bg-emerald-800 text-white text-xs font-bold"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          1. Accept &amp; Confirm (3–5 Days)
                        </button>
                      </>
                    )}

                    {ord.orderStatus === 'Confirmed' && (
                      <button
                        type="button"
                        disabled={busyId === ord._id}
                        onClick={() => handleUpdateStage(ord, 'Preparing')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                      >
                        <ChefHat className="w-4 h-4" />
                        2. Start Preparation
                      </button>
                    )}

                    {ord.orderStatus === 'Preparing' && (
                      <button
                        type="button"
                        disabled={busyId === ord._id}
                        onClick={() => handleUpdateStage(ord, 'Packed')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                      >
                        <Package className="w-4 h-4" />
                        3. Mark Packed
                      </button>
                    )}

                    {ord.orderStatus === 'Packed' && (
                      <button
                        type="button"
                        disabled={busyId === ord._id}
                        onClick={() => handleUpdateStage(ord, 'Dispatched')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold"
                      >
                        <Truck className="w-4 h-4" />
                        4. Mark Dispatched
                      </button>
                    )}

                    {ord.orderStatus === 'Dispatched' && (
                      <button
                        type="button"
                        disabled={busyId === ord._id}
                        onClick={() => handleUpdateStage(ord, 'Delivered')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-leaf hover:bg-emerald-800 text-white text-xs font-bold"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        5. Mark Delivered
                      </button>
                    )}

                    {isConfirmedOrBeyond && (
                      <a
                        href={buildWhatsAppStatusUrl(ord, ord.orderStatus)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white text-xs font-bold"
                      >
                        <MessageCircle className="w-4 h-4" />
                        WhatsApp &ldquo;{ord.orderStatus}&rdquo; Msg
                      </a>
                    )}

                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleUpdateStage(ord, e.target.value)}
                      className="px-3 py-2 rounded-xl bg-cream border border-chilli/20 text-xs font-semibold"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        );
      })()}

      {/* PRODUCTS TAB (WITH DIRECT PHOTO UPLOAD) */}
      {tab === 'products' && (
        <div className="space-y-5">
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-chilli hover:bg-chilli-light text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> {showAddForm ? 'Close Form' : 'Add New Pickle / Snack'}
          </button>

          {showAddForm && (
            <form onSubmit={handleCreateProduct} className="bg-white rounded-3xl p-6 shadow-warm border border-chilli/20 space-y-4">
              <h3 className="font-display text-xl font-bold text-espresso">Add New Product (Direct Photo Upload)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input required placeholder="Product Name *" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
                <input placeholder="Telugu Name (e.g. మాగాయ)" value={newProd.teluguName} onChange={(e) => setNewProd({ ...newProd, teluguName: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
                <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm">
                  <option value="veg-pickles">Veg Pickles</option>
                  <option value="nonveg-pickles">Non-Veg Pickles</option>
                  <option value="snacks">Traditional Snacks</option>
                  <option value="podis">Podis &amp; Vadiyalu</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <input type="number" required min={50} placeholder="250g Price (₹) *" value={newProd.basePrice} onChange={(e) => setNewProd({ ...newProd, basePrice: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
                <select value={newProd.spiceLevel} onChange={(e) => setNewProd({ ...newProd, spiceLevel: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm">
                  <option>Mild</option>
                  <option>Medium</option>
                  <option>Spicy</option>
                  <option>Fiery</option>
                </select>
                <label className="cursor-pointer flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-turmeric-soft/60 border border-turmeric text-xs font-bold text-espresso">
                  <Upload className="w-4 h-4 text-chilli" />
                  <span>Upload Photo from Phone / PC</span>
                  <input type="file" accept="image/*" onChange={handleProductPhotoUpload} className="hidden" />
                </label>
              </div>
              {newProd.image && (
                <div className="flex items-center gap-3">
                  <img src={newProd.image} alt="Preview" className="w-20 h-20 rounded-2xl object-cover border border-chilli/20" />
                  <span className="text-xs text-cocoa">
                    {newProd.image.startsWith('data:image/')
                      ? 'Custom photo ready (saved permanently in MongoDB Atlas)'
                      : 'Default gallery image selected'}
                  </span>
                </div>
              )}
              <textarea required rows={2} placeholder="Product Description *" value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" checked={newProd.isNonVeg} onChange={(e) => setNewProd({ ...newProd, isNonVeg: e.target.checked })} /> Non-Veg</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={newProd.isBestseller} onChange={(e) => setNewProd({ ...newProd, isBestseller: e.target.checked })} /> Bestseller</label>
                <button type="submit" className="ml-auto px-6 py-2.5 rounded-full bg-leaf hover:bg-emerald-800 text-white font-bold text-sm">Save to Live Catalog</button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {products.map((p) => (
              <div key={p._id} className="bg-white rounded-2xl p-4 shadow-card border border-chilli/10 flex gap-3">
                <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-espresso truncate">{p.name}</div>
                  <div className="text-xs text-cocoa">{rupee(p.variants?.[0]?.price)} / 250g</div>
                  <div className="flex items-center gap-2 mt-2">
                    <button type="button" onClick={() => handleToggleBestseller(p)} className={`px-2 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${p.isBestseller ? 'bg-turmeric text-espresso' : 'bg-cream text-cocoa'}`}>
                      <Star className="w-3 h-3" /> {p.isBestseller ? 'Best' : 'Std'}
                    </button>
                    <button type="button" onClick={() => handleDeleteProduct(p)} className="ml-auto text-cocoa hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* COUPON MANAGER TAB */}
      {tab === 'coupons' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateCoupon} className="bg-white rounded-3xl p-6 shadow-card border border-chilli/15 space-y-4">
            <h3 className="font-display text-xl font-bold text-espresso flex items-center gap-2">
              <Tag className="w-5 h-5 text-chilli" /> Create Festival Promo Code
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                required
                placeholder="Code (e.g. SANKRANTI20)"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm font-mono uppercase"
              />
              <select
                value={newCoupon.discountType}
                onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              >
                <option value="percent">Percentage Off (%)</option>
                <option value="flat">Flat Amount Off (₹)</option>
              </select>
              <input
                type="number"
                required
                min={1}
                placeholder="Value (e.g. 20 or 150)"
                value={newCoupon.value}
                onChange={(e) => setNewCoupon({ ...newCoupon, value: Number(e.target.value) })}
                className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="number"
                min={0}
                placeholder="Min Order (₹)"
                value={newCoupon.minOrder}
                onChange={(e) => setNewCoupon({ ...newCoupon, minOrder: Number(e.target.value) })}
                className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
              <input
                type="number"
                min={0}
                placeholder="Max Discount Cap (₹)"
                value={newCoupon.maxDiscount}
                onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscount: Number(e.target.value) })}
                className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
              <input
                required
                placeholder="Description (e.g. Sankranti 20% Off)"
                value={newCoupon.description}
                onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-sm">
              + Create &amp; Publish Coupon
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((cpn) => (
              <div
                key={cpn._id}
                className={`bg-white rounded-2xl p-5 shadow-card border flex flex-col justify-between gap-3 ${
                  cpn.active ? 'border-emerald-200' : 'border-chilli/10 opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-black text-lg text-chilli">{cpn.code}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        cpn.active ? 'bg-emerald-50 text-leaf' : 'bg-cream text-cocoa'
                      }`}
                    >
                      {cpn.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-cocoa mt-1">{cpn.description}</p>
                  <p className="text-xs font-semibold text-espresso mt-2">
                    {cpn.discountType === 'percent' ? `${cpn.value}% OFF (max ${rupee(cpn.maxDiscount)})` : `Flat ${rupee(cpn.value)} OFF`} · Min {rupee(cpn.minOrder)}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-cream-deep">
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(cpn)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso hover:text-chilli"
                  >
                    <Power className="w-3.5 h-3.5" /> {cpn.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(cpn)}
                    className="text-cocoa hover:text-red-700"
                    title="Delete coupon"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FESTIVAL BANNER EDITOR TAB */}
      {tab === 'banner' && (
        <form onSubmit={handleSaveBanner} className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-chilli/15 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-bold text-espresso flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-turmeric" /> Live Festival Sale &amp; Countdown Banner
            </h3>
            <label className="inline-flex items-center gap-2 text-sm font-bold text-espresso cursor-pointer">
              <input
                type="checkbox"
                checked={bannerForm.active}
                onChange={(e) => setBannerForm({ ...bannerForm, active: e.target.checked })}
                className="w-4 h-4 accent-chilli"
              />
              {bannerForm.active ? 'Banner Live' : 'Banner Hidden'}
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Badge Label</label>
              <input
                value={bannerForm.badge}
                onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                placeholder="e.g. Sankranti Special"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Promo Code Shown</label>
              <input
                value={bannerForm.couponCode}
                onChange={(e) => setBannerForm({ ...bannerForm, couponCode: e.target.value.toUpperCase() })}
                placeholder="e.g. SANKRANTI20"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm font-mono uppercase"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Sale Headline *</label>
            <input
              required
              value={bannerForm.title}
              onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
              placeholder="e.g. Fresh Summer Mango Avakaya Batch — 15% OFF!"
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Button Text</label>
              <input
                value={bannerForm.ctaLabel}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Button Link</label>
              <select
                value={bannerForm.ctaLink}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              >
                <option value="/combos">Gift Combos (/combos)</option>
                <option value="/shop">Full Menu (/shop)</option>
                <option value="/nri-packing">NRI Packing (/nri-packing)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Countdown Ends At</label>
              <input
                type="datetime-local"
                value={bannerForm.endsAt}
                onChange={(e) => setBannerForm({ ...bannerForm, endsAt: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingBanner}
            className="px-6 py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-bold text-sm"
          >
            {savingBanner ? 'Publishing...' : 'Save & Publish Live Banner'}
          </button>
        </form>
      )}

      {/* INQUIRIES TAB */}
      {tab === 'inquiries' && (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div key={inq._id} className="bg-white rounded-2xl p-5 shadow-card border border-chilli/10">
              <div className="font-bold text-espresso">{inq.name} · {inq.phone} ({inq.occasion})</div>
              <p className="text-sm text-cocoa mt-1">{inq.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Receipt Lightbox */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-espresso/80">
          <div className="relative max-w-xl w-full bg-white rounded-3xl p-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxImage('')}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-cream flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display font-bold text-espresso mb-3 px-2">Customer Payment Receipt</h3>
            <img src={lightboxImage} alt="Full receipt" className="max-h-[75vh] w-full object-contain rounded-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
