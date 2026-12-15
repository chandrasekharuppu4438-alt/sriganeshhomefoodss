import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Tag,
  Truck,
  Store,
  MessageCircle,
  QrCode,
  Upload,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { useCart, FREE_SHIPPING_THRESHOLD } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { StoreAPI } from '../api/client';
import { rupee } from '../utils/format';
import WhatsAppPaymentFlow from '../components/WhatsAppPaymentFlow';
import { trackOrderRequest } from '../utils/analytics';
import { useSEO } from '../hooks/useSEO';

export default function CheckoutPage() {
  useSEO({ title: 'Checkout | Sri Ganesh Home Foods', path: '/checkout', noIndex: true });
  const { items, subtotal, clearCart, pendingOrder, setPendingOrder } = useCart();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [customer, setCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: 'Andhra Pradesh',
    pincode: '',
  });
  const [deliveryMethod, setDeliveryMethod] = useState('Courier delivery');
  const [notes, setNotes] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const [placingOrder, setPlacingOrder] = useState(false);

  useEffect(() => {
    if (user) {
      const defAddr = user.addresses?.[0];
      setCustomer((prev) => ({
        name: prev.name || defAddr?.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || defAddr?.phone || user.phone || '',
        address: prev.address || defAddr?.street || '',
        city: prev.city || defAddr?.city || '',
        state: prev.state || defAddr?.state || 'Andhra Pradesh',
        pincode: prev.pincode || defAddr?.pincode || '',
      }));
    }
  }, [user]);

  const shippingCharge =
    deliveryMethod === 'Self pickup at Koppuravuru'
      ? 0
      : subtotal - couponDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : 80;
  const totalPayable = Math.max(0, subtotal - couponDiscount + shippingCharge);

  const handleApplyCoupon = async (codeOverride) => {
    const code = (codeOverride || couponInput).trim().toUpperCase();
    if (!code) return;
    setValidatingCoupon(true);
    try {
      const res = await StoreAPI.validateCoupon(code, subtotal);
      setAppliedCoupon(res.coupon);
      setCouponDiscount(res.discount);
      setCouponInput(code);
      pushToast(res.message);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponDiscount(0);
      pushToast(err.response?.data?.message || 'Invalid coupon code.', 'error');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleSendToWhatsApp = async (e) => {
    e.preventDefault();
    if (!items.length) return;
    setPlacingOrder(true);
    try {
      const res = await StoreAPI.createOrder({
        items: items.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          size: i.size,
          qty: i.qty,
        })),
        customer,
        deliveryMethod,
        paymentMethod: 'WhatsApp QR',
        couponCode: appliedCoupon?.code || '',
        notes,
      });

      const createdOrder = res.order;
      trackOrderRequest(createdOrder);
      setPendingOrder(createdOrder);
      clearCart();
      pushToast(`Order request ${createdOrder.requestRef} created! Opening WhatsApp...`);

      // Open WhatsApp with all items so the pickle owner can send their QR code
      if (createdOrder.whatsappUrl) {
        window.open(createdOrder.whatsappUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      pushToast(err.response?.data?.message || 'Unable to create order request.', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  // If customer has an active pending WhatsApp QR payment request and no new items in cart, show the live receipt upload + tracking ID flow
  if (pendingOrder && items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 lg:py-14 space-y-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">
            Complete Payment &amp; Get Tracking ID
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-espresso mt-1">
            WhatsApp QR Payment Verification
          </h1>
          <p className="text-sm text-cocoa mt-1">
            Follow the steps below to submit your payment receipt screenshot and unlock your website Tracking ID.
          </p>
        </div>

        <WhatsAppPaymentFlow />

        {/* Ordered Items Recap */}
        <div className="bg-white rounded-3xl p-6 border border-chilli/10 shadow-card space-y-3">
          <h3 className="font-display text-lg font-bold text-espresso">Items Sent on WhatsApp</h3>
          <div className="space-y-2 text-sm">
            {(pendingOrder.items || []).map((it) => (
              <div key={`${it.slug}-${it.size}`} className="flex justify-between">
                <span>
                  {it.name} <span className="text-xs text-cocoa">({it.size} × {it.qty})</span>
                </span>
                <span className="font-bold">{rupee(it.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="text-5xl">🫙</div>
        <h1 className="font-display text-3xl font-bold text-espresso">Your cart is currently empty</h1>
        <p className="text-sm text-cocoa">Add some delicious Andhra pickles, snacks or podis before checking out.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-chilli text-white font-semibold text-sm"
        >
          Browse Menu <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">WhatsApp QR Checkout</p>
        <h1 className="font-display text-3xl sm:text-4xl font-black text-espresso">Complete Your Order</h1>
      </div>

      {pendingOrder && (
        <div className="mb-8">
          <WhatsAppPaymentFlow />
        </div>
      )}

      <form onSubmit={handleSendToWhatsApp} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Delivery & WhatsApp QR Payment Flow */}
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Details */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-chilli/10 space-y-4">
            <h2 className="font-display text-xl font-bold text-espresso">1. Delivery Details</h2>

            {/* 1-Click Saved Address Selector */}
            {user?.addresses?.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cocoa">
                  Saved Addresses (Tap to Auto-Fill)
                </span>
                <div className="flex flex-wrap gap-2">
                  {user.addresses.map((addr, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setCustomer({
                          name: addr.fullName || user.name || '',
                          email: user.email || '',
                          phone: addr.phone || user.phone || '',
                          address: addr.street || '',
                          city: addr.city || '',
                          state: addr.state || 'Andhra Pradesh',
                          pincode: addr.pincode || '',
                        })
                      }
                      className="px-3.5 py-1.5 rounded-full bg-turmeric-soft/70 hover:bg-turmeric text-espresso text-xs font-bold border border-turmeric/50 transition-colors"
                    >
                      📍 {addr.label} ({addr.city})
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile / WhatsApp Number *</label>
                <input
                  required
                  minLength={10}
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  placeholder="10-digit WhatsApp number"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Email (optional)</label>
              <input
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Street Address / Door No. *</label>
              <textarea
                required
                rows={2}
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                placeholder="House/Flat no, Street, Landmark"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">City / Town *</label>
                <input
                  required
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">State *</label>
                <input
                  required
                  value={customer.state}
                  onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">PIN Code *</label>
                <input
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={customer.pincode}
                  onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })}
                  placeholder="6-digit PIN"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Delivery Method */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-chilli/10 space-y-4">
            <h2 className="font-display text-xl font-bold text-espresso">2. Delivery Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'Courier delivery',
                  icon: Truck,
                  title: 'Pan-India Courier',
                  desc: subtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE Express Shipping' : '₹80 flat (Free above ₹999)',
                },
                {
                  id: 'Self pickup at Koppuravuru',
                  icon: Store,
                  title: 'Koppuravuru Pickup',
                  desc: 'Free direct kitchen pickup',
                },
              ].map(({ id, icon: Icon, title, desc }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeliveryMethod(id)}
                  className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all ${
                    deliveryMethod === id
                      ? 'border-chilli bg-chilli/5'
                      : 'border-cream-deep hover:border-chilli/30'
                  }`}
                >
                  <Icon className="w-5 h-5 text-chilli shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-sm text-espresso">{title}</div>
                    <div className="text-xs text-cocoa">{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method: WhatsApp QR Verification Flow */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border-2 border-[#1fa855]/35 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-espresso flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#1fa855]" />
                3. Payment Method: WhatsApp QR &amp; Receipt
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-leaf text-[11px] font-bold border border-emerald-200">
                Owner Verified
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-cream/70 border border-chilli/10 flex gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#1fa855] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-espresso block">1. Send Items on WhatsApp</strong>
                  <span className="text-cocoa">Tap below to send your full cart &amp; address directly to our owner.</span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-cream/70 border border-chilli/10 flex gap-2.5">
                <QrCode className="w-4 h-4 text-chilli shrink-0 mt-0.5" />
                <div>
                  <strong className="text-espresso block">2. Pay via Owner’s QR Code</strong>
                  <span className="text-cocoa">Owner sends UPI QR on WhatsApp. Scan, pay &amp; send receipt on WhatsApp.</span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-cream/70 border border-chilli/10 flex gap-2.5">
                <Upload className="w-4 h-4 text-chilli shrink-0 mt-0.5" />
                <div>
                  <strong className="text-espresso block">3. Submit Screenshot in Cart</strong>
                  <span className="text-cocoa">Upload your payment receipt screenshot right here in your cart.</span>
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-cream/70 border border-chilli/10 flex gap-2.5">
                <KeyRound className="w-4 h-4 text-turmeric shrink-0 mt-0.5" />
                <div>
                  <strong className="text-espresso block">4. Order ID → Tracking ID</strong>
                  <span className="text-cocoa">Enter the Order ID owner gives on WhatsApp to get your Tracking ID &amp; live status.</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Kitchen Notes (optional)</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Less spicy, extra garlic pods, delivery date..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Right: Order Summary & Coupon */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-warm border border-chilli/15 space-y-5 sticky top-24">
          <h2 className="font-display text-xl font-bold text-espresso">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((it) => (
              <div key={`${it.slug}-${it.size}`} className="flex items-center gap-3">
                <img src={it.image} alt={it.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-espresso truncate">{it.name}</div>
                  <div className="text-xs text-cocoa">
                    {it.size} × {it.qty}
                  </div>
                </div>
                <div className="font-bold text-sm text-espresso">{rupee(it.price * it.qty)}</div>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="pt-4 border-t border-cream-deep space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-cocoa flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-chilli" /> Promo Code
            </label>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="WELCOME10"
                className="flex-1 px-3.5 py-2 rounded-xl bg-cream/60 border border-chilli/20 text-sm font-mono uppercase"
              />
              <button
                type="button"
                disabled={validatingCoupon}
                onClick={() => handleApplyCoupon()}
                className="px-4 py-2 rounded-xl bg-espresso hover:bg-chilli text-white text-xs font-semibold transition-colors"
              >
                {validatingCoupon ? '...' : 'Apply'}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['WELCOME10', 'FESTIVE100', 'ANDHRA15'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleApplyCoupon(c)}
                  className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-turmeric-soft/70 text-espresso hover:bg-turmeric/40"
                >
                  Try {c}
                </button>
              ))}
            </div>
            {appliedCoupon && (
              <div className="flex items-center gap-1.5 text-xs text-leaf font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> {appliedCoupon.code} applied (−{rupee(couponDiscount)})
              </div>
            )}
          </div>

          {/* Totals */}
          <div className="pt-4 border-t border-cream-deep space-y-2 text-sm">
            <div className="flex justify-between text-cocoa">
              <span>Items Subtotal</span>
              <span className="font-semibold text-espresso">{rupee(subtotal)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-leaf font-semibold">
                <span>Promo Discount ({appliedCoupon?.code})</span>
                <span>−{rupee(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-cocoa">
              <span>Shipping ({deliveryMethod === 'Self pickup at Koppuravuru' ? 'Pickup' : 'Courier'})</span>
              <span className="font-semibold text-espresso">
                {shippingCharge === 0 ? 'FREE' : rupee(shippingCharge)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-cream-deep">
              <span className="font-bold text-base text-espresso">Total Payable via QR</span>
              <span className="font-display text-2xl font-black text-chilli">{rupee(totalPayable)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placingOrder}
            className="w-full py-4 px-5 rounded-full bg-[#1fa855] hover:bg-[#19934a] disabled:opacity-60 text-white font-bold text-sm shadow-warm transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            {placingOrder ? 'Creating Order...' : `Send Items to WhatsApp · ${rupee(totalPayable)}`}
          </button>
          <p className="text-[11px] text-center text-cocoa">
            Next step: Pay via the QR code sent on WhatsApp, then submit your payment receipt screenshot in your cart.
          </p>
        </div>
      </form>
    </div>
  );
}
