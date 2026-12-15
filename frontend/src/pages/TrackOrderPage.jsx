import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  Truck,
  Package,
  ChefHat,
  MapPin,
  KeyRound,
  Copy,
  Check,
  Upload,
  Printer,
} from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useToast } from '../context/ToastContext';
import { rupee, formatDateTime, STATUS_COLORS } from '../utils/format';
import { printOrderInvoice } from '../utils/invoicePrint';
import { useSEO } from '../hooks/useSEO';

const STEPS = [
  'Awaiting Payment',
  'Receipt Submitted',
  'Confirmed',
  'Preparing',
  'Packed',
  'Dispatched',
  'Delivered',
];

export default function TrackOrderPage() {
  useSEO({
    title: 'Track Your Order & Get Tracking ID | Sri Ganesh Home Foods',
    description:
      'Enter your WhatsApp Order ID to unlock your Website Tracking ID and check real-time preparation & courier status from Sri Ganesh Home Foods, Koppuravuru.',
    path: '/track',
  });
  const [searchParams] = useSearchParams();
  const { pushToast } = useToast();

  const [mode, setMode] = useState('track'); // 'track' | 'claim'
  const [trackInput, setTrackInput] = useState(searchParams.get('id') || searchParams.get('order') || '');
  const [ownerOrderIdInput, setOwnerOrderIdInput] = useState('');

  const [order, setOrder] = useState(null);
  const [unlockedTrackingId, setUnlockedTrackingId] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookupOrder = async (code) => {
    const trimmed = String(code || '').trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    setUnlockedTrackingId('');
    try {
      const res = await StoreAPI.trackOrder(trimmed);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.response?.data?.message || 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimTracking = async (e) => {
    e.preventDefault();
    const trimmed = ownerOrderIdInput.trim();
    if (!trimmed) return;
    setLoading(true);
    setError('');
    try {
      const res = await StoreAPI.claimTracking(trimmed);
      setOrder(res.order);
      setUnlockedTrackingId(res.trackingId);
      setTrackInput(res.trackingId);
      pushToast(`Your Website Tracking ID is ${res.trackingId}!`);
    } catch (err) {
      setOrder(null);
      setUnlockedTrackingId('');
      setError(err.response?.data?.message || 'Order ID not found or payment not verified yet.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('id') || searchParams.get('order');
    if (initial) {
      setTrackInput(initial);
      lookupOrder(initial);
    }
  }, [searchParams]);

  const copyTracking = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    pushToast(`Copied ${code}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const currentStepIdx = order ? STEPS.indexOf(order.orderStatus) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light mb-1">
          Live Kitchen &amp; Courier Tracker
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-black text-espresso">
          Get Tracking ID &amp; Check Status
        </h1>
        <p className="text-sm text-cocoa mt-2">
          Enter the <strong>Order ID</strong> given by the Sri Ganesh pickle owner on WhatsApp to generate your{' '}
          <strong>Website Tracking ID</strong>, or track directly with your Tracking ID.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex justify-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => {
            setMode('claim');
            setError('');
          }}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
            mode === 'claim'
              ? 'bg-chilli text-white shadow'
              : 'bg-white text-espresso border border-chilli/20 hover:bg-cream-deep'
          }`}
        >
          <KeyRound className="w-4 h-4" /> Enter WhatsApp Order ID → Get Tracking ID
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('track');
            setError('');
          }}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
            mode === 'track'
              ? 'bg-chilli text-white shadow'
              : 'bg-white text-espresso border border-chilli/20 hover:bg-cream-deep'
          }`}
        >
          <Truck className="w-4 h-4" /> Check Status by Tracking ID
        </button>
      </div>

      {/* Mode 1: Claim Tracking ID using Owner's WhatsApp Order ID */}
      {mode === 'claim' ? (
        <div className="space-y-3">
          <form
            onSubmit={handleClaimTracking}
            className="bg-white rounded-3xl p-4 sm:p-5 shadow-card border-2 border-turmeric/60 flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <KeyRound className="w-4 h-4 text-chilli absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={ownerOrderIdInput}
                onChange={(e) => setOwnerOrderIdInput(e.target.value.toUpperCase())}
                placeholder="Enter Owner's WhatsApp Order ID (e.g. SGHF-2026-1002)"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-cream/60 border border-chilli/15 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-turmeric"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 rounded-2xl bg-chilli hover:bg-chilli-light text-white font-bold text-sm transition-colors"
            >
              {loading ? 'Verifying...' : 'Get Tracking ID'}
            </button>
          </form>

          <div className="flex flex-wrap justify-center items-center gap-2 text-xs text-cocoa">
            <span>Try verified Owner Order IDs:</span>
            {['SGHF-2026-1001', 'SGHF-2026-1002'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setOwnerOrderIdInput(sample)}
                className="font-mono font-semibold px-2.5 py-1 rounded-full bg-white border border-chilli/20 text-chilli hover:bg-chilli hover:text-white transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Mode 2: Direct Status Lookup by Tracking ID */
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupOrder(trackInput);
            }}
            className="bg-white rounded-3xl p-4 sm:p-5 shadow-card border border-chilli/15 flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-cocoa absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
                placeholder="Enter Website Tracking ID (e.g. TRK-SGHF-841001)"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-cream/60 border border-chilli/15 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-turmeric"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3 rounded-2xl bg-chilli hover:bg-chilli-light text-white font-semibold text-sm transition-colors"
            >
              {loading ? 'Searching...' : 'Check Status'}
            </button>
          </form>

          <div className="flex flex-wrap justify-center items-center gap-2 text-xs text-cocoa">
            <span>Try live Tracking IDs:</span>
            {['TRK-SGHF-841001', 'TRK-SGHF-841002'].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setTrackInput(sample);
                  lookupOrder(sample);
                }}
                className="font-mono font-semibold px-2.5 py-1 rounded-full bg-white border border-chilli/20 text-chilli hover:bg-chilli hover:text-white transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Newly Unlocked Tracking ID Banner */}
      {unlockedTrackingId && (
        <div className="mt-6 p-5 rounded-3xl bg-espresso text-cream flex flex-wrap items-center justify-between gap-4 shadow-warm border border-turmeric/40">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-turmeric">
              Owner Order ID Verified ✅
            </p>
            <p className="text-sm mt-0.5">
              Your official Website Tracking ID is:{' '}
              <strong className="font-mono text-lg text-turmeric ml-1">{unlockedTrackingId}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyTracking(unlockedTrackingId)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-turmeric text-espresso text-xs font-bold"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Tracking ID'}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-8 p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm text-center font-medium">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 bg-white rounded-3xl p-6 sm:p-8 shadow-warm border border-chilli/15 space-y-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-cream-deep">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {order.trackingId && (
                  <span className="font-mono font-black text-lg sm:text-xl text-chilli">
                    {order.trackingId}
                  </span>
                )}
                {order.orderNumber && (
                  <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cream text-espresso">
                    Owner Order ID: {order.orderNumber}
                  </span>
                )}
              </div>
              <p className="text-xs text-cocoa">
                Ref: {order.requestRef} · Placed on {formatDateTime(order.createdAt)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`px-4 py-1.5 rounded-full border text-xs font-bold ${
                  STATUS_COLORS[order.orderStatus] || 'bg-cream text-espresso'
                }`}
              >
                {order.orderStatus}
              </span>
              <span className="font-display text-2xl font-black text-espresso">{rupee(order.totalAmount)}</span>
              <button
                type="button"
                onClick={() => printOrderInvoice(order)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-espresso hover:bg-chilli text-white text-xs font-semibold transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-turmeric" /> Invoice PDF
              </button>
            </div>
          </div>

          {/* Stepper */}
          {order.orderStatus !== 'Cancelled' && (
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div key={step} className="text-center space-y-1.5">
                    <div
                      className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center border-2 transition-all ${
                        done
                          ? 'bg-chilli border-chilli text-white shadow'
                          : 'bg-cream border-cream-deep text-cocoa/50'
                      }`}
                    >
                      {idx === 1 ? (
                        <Upload className="w-4 h-4" />
                      ) : idx === 3 ? (
                        <ChefHat className="w-4 h-4" />
                      ) : idx === 4 ? (
                        <Package className="w-4 h-4" />
                      ) : idx === 5 ? (
                        <Truck className="w-4 h-4" />
                      ) : done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <div className={`text-[11px] font-bold leading-tight ${done ? 'text-espresso' : 'text-cocoa/60'}`}>
                      {step}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Live Stage Status Banner (Confirmed 3-5 Days / Preparing / Packed / Dispatched / Delivered) */}
          {order.orderStatus === 'Confirmed' && (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3.5">
              <CheckCircle2 className="w-6 h-6 text-leaf shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-emerald-950">
                  Order Accepted &amp; Confirmed!
                </h3>
                <p className="text-sm text-emerald-900 leading-relaxed">
                  <strong>Thank you for choosing Sri Ganesh Home Foods! 🙏</strong> Your order has been accepted &amp;
                  confirmed. Your order will be delivered in <strong>3 to 5 days</strong> time period through delivery.
                  Fresh batch preparation in our Koppuravuru kitchen will begin shortly!
                </p>
              </div>
            </div>
          )}

          {order.orderStatus === 'Preparing' && (
            <div className="p-5 rounded-2xl bg-orange-50 border border-orange-200 flex items-start gap-3.5">
              <ChefHat className="w-6 h-6 text-orange-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-orange-950">
                  Fresh Kitchen Preparation In Progress!
                </h3>
                <p className="text-sm text-orange-900 leading-relaxed">
                  <strong>Thank you for choosing Sri Ganesh Home Foods! 🙏</strong> Our Koppuravuru home kitchen is
                  freshly preparing your pickles &amp; snacks right now with cold-pressed oils and hand-ground spices.
                  Your order will be delivered within <strong>3 to 5 days</strong> via delivery.
                </p>
              </div>
            </div>
          )}

          {order.orderStatus === 'Packed' && (
            <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-start gap-3.5">
              <Package className="w-6 h-6 text-indigo-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-indigo-950">
                  Hygienically Packed &amp; Sealed!
                </h3>
                <p className="text-sm text-indigo-900 leading-relaxed">
                  Your freshly prepared jars are double-sealed in leak-proof food-grade packaging and ready for courier
                  dispatch. Delivery time period: <strong>3 to 5 days</strong>.
                </p>
              </div>
            </div>
          )}

          {order.orderStatus === 'Dispatched' && (
            <div className="p-5 rounded-2xl bg-purple-50 border border-purple-200 flex items-start gap-3.5">
              <Truck className="w-6 h-6 text-purple-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-purple-950">
                  Dispatched — On the Way to You!
                </h3>
                <p className="text-sm text-purple-900 leading-relaxed">
                  Thank you for choosing Sri Ganesh Home Foods! Your box has been dispatched via courier and will reach
                  your doorstep within the <strong>3 to 5 days</strong> delivery window.
                </p>
              </div>
            </div>
          )}

          {order.orderStatus === 'Delivered' && (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-start gap-3.5">
              <CheckCircle2 className="w-6 h-6 text-leaf shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-emerald-950">
                  Delivered! Enjoy Authentic Andhra Taste 🙏
                </h3>
                <p className="text-sm text-emerald-900 leading-relaxed">
                  Thank you for choosing Sri Ganesh Home Foods (Koppuravuru). Always serve with a dry spoon for lasting
                  freshness!
                </p>
              </div>
            </div>
          )}

          {order.orderStatus === 'Receipt Submitted' && (
            <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-3.5">
              <Upload className="w-6 h-6 text-sky-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-lg text-sky-950">
                  Payment Receipt Received — Awaiting Owner Acceptance
                </h3>
                <p className="text-sm text-sky-900 leading-relaxed">
                  Your payment screenshot has been submitted. Once the Sri Ganesh owner accepts your order on WhatsApp,
                  your status will update to <strong>Confirmed → Preparing</strong> (delivery in 3 to 5 days).
                </p>
              </div>
            </div>
          )}

          {/* Timeline & Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-cream-deep">
            <div>
              <h3 className="font-display text-lg font-bold text-espresso mb-4">Payment &amp; Kitchen Updates</h3>
              <ol className="space-y-4 border-l-2 border-turmeric/60 pl-4">
                {[...(order.timeline || [])].reverse().map((ev, idx) => (
                  <li key={idx} className="relative">
                    <span className="w-3 h-3 rounded-full bg-chilli absolute -left-[23px] top-1.5 border-2 border-white" />
                    <div className="text-sm font-bold text-espresso">{ev.status}</div>
                    <div className="text-xs text-cocoa">{ev.note}</div>
                    <div className="text-[11px] text-cocoa/70 mt-0.5">{formatDateTime(ev.at)}</div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="space-y-4">
              <div className="bg-cream/60 rounded-2xl p-4 border border-chilli/10">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cocoa flex items-center gap-1.5 mb-2">
                  <MapPin className="w-3.5 h-3.5 text-chilli" /> Delivery Destination
                </h4>
                <p className="text-sm font-semibold text-espresso">{order.customer.name}</p>
                <p className="text-xs text-cocoa mt-0.5">
                  {order.customer.address}, {order.customer.city}, {order.customer.state} — {order.customer.pincode}
                </p>
                <p className="text-xs text-cocoa mt-1">
                  Method: <strong>{order.deliveryMethod}</strong> · Payment: <strong>{order.paymentStatus}</strong>
                </p>
              </div>

              {order.paymentReceipt?.imageUrl && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <img
                    src={order.paymentReceipt.imageUrl}
                    alt="Verified payment receipt"
                    className="w-14 h-14 rounded-xl object-cover border border-emerald-200 bg-white"
                  />
                  <div className="text-xs">
                    <div className="font-bold text-leaf">Payment Receipt Submitted</div>
                    {order.paymentReceipt.utrNumber && (
                      <div className="font-mono text-espresso/80">UTR: {order.paymentReceipt.utrNumber}</div>
                    )}
                    <div className="text-cocoa">{order.paymentStatus}</div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cocoa">Items in Jar Box</h4>
                {order.items.map((it) => (
                  <div
                    key={`${it.slug}-${it.size}`}
                    className="flex items-center justify-between text-sm bg-cream/40 px-3 py-2 rounded-xl"
                  >
                    <span>
                      {it.name} <span className="text-xs text-cocoa">({it.size} × {it.qty})</span>
                    </span>
                    <span className="font-bold">{rupee(it.lineTotal)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
