import React, { useEffect, useState, useCallback } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StoreAPI } from '../api/client';
import { useSEO } from '../hooks/useSEO';
import { rupee, formatDateTime, STATUS_COLORS } from '../utils/format';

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

function buildWhatsAppStatusUrl(ord, stage) {
  const digits = String(ord.customer?.phone || '').replace(/\D/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const orderId = ord.orderNumber || ord.requestRef;
  const trackId = ord.trackingId || orderId;
  const trackLink = `https://sriganeshhomefoods.in/track?id=${encodeURIComponent(trackId)}`;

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
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(false);

  const [customOrderIds, setCustomOrderIds] = useState({});
  const [busyId, setBusyId] = useState('');
  const [lightboxImage, setLightboxImage] = useState('');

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

  const isOwner = user?.role === 'admin';

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, ord, prod, inq] = await Promise.all([
        StoreAPI.getKitchenStats(),
        StoreAPI.getAllOrders(),
        StoreAPI.getProducts({ includeInactive: true }),
        StoreAPI.getInquiries(),
      ]);
      setStats(st);
      setOrders(ord.orders || []);
      setProducts(prod.products || []);
      setInquiries(inq.inquiries || []);
    } catch (err) {
      pushToast(err.response?.data?.message || 'Unable to load kitchen console data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    if (isOwner) loadAll();
  }, [isOwner, loadAll]);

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

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await StoreAPI.createProduct(newProd);
      setProducts((prev) => [res.product, ...prev]);
      setShowAddForm(false);
      pushToast(`Added "${res.product.name}" to catalog!`);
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
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">
            Koppuravuru Private Operations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-espresso">
            Sri Ganesh Kitchen Console
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-espresso hover:bg-chilli text-white text-xs font-semibold"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Orders
        </button>
      </div>

      {/* KPI Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Revenue', val: rupee(stats.totalRevenue), icon: IndianRupee },
            { label: 'Total Orders', val: stats.totalOrders, icon: ShoppingBag },
            { label: 'Menu Items', val: stats.activeProducts, icon: Package },
            { label: 'Bulk Inquiries', val: inquiries.length, icon: MessageSquare },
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

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((ord) => {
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

                  <div className="text-right shrink-0">
                    <div className="font-display font-black text-2xl text-espresso">{rupee(ord.totalAmount)}</div>
                    <div className="text-xs text-cocoa">{ord.paymentStatus}</div>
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
                          <div className="font-bold text-espresso">Payment Receipt Uploaded</div>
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

                    {/* WhatsApp Message Customer with Current Status (3-5 days confirmation / preparation / dispatch) */}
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
      )}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-chilli text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> {showAddForm ? 'Close' : 'Add Product'}
          </button>

          {showAddForm && (
            <form onSubmit={handleCreateProduct} className="bg-white rounded-3xl p-6 shadow-card border border-chilli/15 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input required placeholder="Product Name" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="px-3 py-2 rounded-xl bg-cream border text-sm" />
              <input placeholder="Telugu Name" value={newProd.teluguName} onChange={(e) => setNewProd({ ...newProd, teluguName: e.target.value })} className="px-3 py-2 rounded-xl bg-cream border text-sm" />
              <input type="number" required placeholder="250g Price" value={newProd.basePrice} onChange={(e) => setNewProd({ ...newProd, basePrice: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-cream border text-sm" />
              <textarea required rows={2} placeholder="Description" value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} className="sm:col-span-3 px-3 py-2 rounded-xl bg-cream border text-sm" />
              <button type="submit" className="px-6 py-2.5 rounded-full bg-leaf text-white font-semibold text-sm">Save Product</button>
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
