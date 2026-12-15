import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  Upload,
  CheckCircle2,
  KeyRound,
  Truck,
  Copy,
  Check,
  Image as ImageIcon,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { rupee } from '../utils/format';

export default function WhatsAppPaymentFlow({ compact = false, onNavigate }) {
  const { pendingOrder, setPendingOrder, clearPendingOrder } = useCart();
  const { pushToast } = useToast();

  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [uploading, setUploading] = useState(false);

  const [ownerOrderIdInput, setOwnerOrderIdInput] = useState('');
  const [claiming, setClaiming] = useState(false);
  const [copiedTrack, setCopiedTrack] = useState(false);

  if (!pendingOrder) return null;

  const hasReceipt = Boolean(pendingOrder.paymentReceipt?.imageUrl);
  const hasClaimedTracking = Boolean(pendingOrder.trackingClaimed && pendingOrder.trackingId);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Please select a valid screenshot image (PNG, JPG, WEBP).', 'error');
      return;
    }
    if (file.size > 7 * 1024 * 1024) {
      pushToast('Screenshot must be under 7 MB.', 'error');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPreviewDataUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleUploadReceipt = async (e) => {
    e.preventDefault();
    if (!previewDataUrl) {
      pushToast('Please choose your payment receipt screenshot first.', 'error');
      return;
    }
    setUploading(true);
    try {
      const res = await StoreAPI.submitReceipt(pendingOrder.requestRef || pendingOrder._id, {
        imageData: previewDataUrl,
        utrNumber,
      });
      setPendingOrder({
        ...res.order,
        receiptWhatsappUrl: res.receiptWhatsappUrl,
      });
      setPreviewDataUrl('');
      setFileName('');
      pushToast('Payment receipt screenshot submitted! Now enter the Order ID from WhatsApp.');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Failed to upload screenshot.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleClaimTracking = async (e) => {
    e.preventDefault();
    if (!ownerOrderIdInput.trim()) return;
    setClaiming(true);
    try {
      const res = await StoreAPI.claimTracking(ownerOrderIdInput.trim(), pendingOrder.requestRef || '');
      setPendingOrder(res.order);
      pushToast(`Tracking ID unlocked: ${res.trackingId}`);
    } catch (err) {
      pushToast(
        err.response?.data?.message || 'Could not verify Order ID. Please check the Order ID sent on WhatsApp.',
        'error'
      );
    } finally {
      setClaiming(false);
    }
  };

  const copyTrackingId = () => {
    if (!pendingOrder.trackingId) return;
    navigator.clipboard?.writeText(pendingOrder.trackingId).catch(() => {});
    setCopiedTrack(true);
    pushToast(`Copied Tracking ID ${pendingOrder.trackingId}`);
    setTimeout(() => setCopiedTrack(false), 2000);
  };

  return (
    <div
      className={`bg-white rounded-3xl border border-chilli/20 shadow-warm ${
        compact ? 'p-4 space-y-4' : 'p-6 sm:p-8 space-y-6'
      }`}
    >
      {/* Top Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-cream-deep">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-chilli">
            WhatsApp QR Payment Flow
          </span>
          <h3 className={`font-display font-black text-espresso ${compact ? 'text-lg' : 'text-2xl'}`}>
            Request {pendingOrder.requestRef} · {rupee(pendingOrder.totalAmount)}
          </h3>
        </div>
        <button
          type="button"
          onClick={clearPendingOrder}
          className="text-xs text-cocoa hover:text-chilli inline-flex items-center gap-1"
          title="Start a new order"
        >
          <RotateCcw className="w-3.5 h-3.5" /> New Order
        </button>
      </div>

      {/* 4-Step Visual Progress */}
      <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] sm:text-xs font-semibold">
        {[
          { num: 1, label: 'WhatsApp Sent', done: true },
          { num: 2, label: 'Submit Receipt', done: hasReceipt },
          { num: 3, label: 'Owner Order ID', done: hasClaimedTracking },
          { num: 4, label: 'Tracking ID', done: hasClaimedTracking },
        ].map((st) => (
          <div
            key={st.num}
            className={`p-2 rounded-xl border ${
              st.done
                ? 'bg-emerald-50 border-emerald-200 text-leaf'
                : 'bg-cream/70 border-cream-deep text-cocoa'
            }`}
          >
            <div className="font-bold">Step {st.num}</div>
            <div className="truncate">{st.label}</div>
          </div>
        ))}
      </div>

      {/* STEP 1 RECAP: WhatsApp Message Sent */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
          <div className="text-xs text-espresso space-y-1">
            <p className="font-bold">Step 1: Send your items to Sri Ganesh Owner on WhatsApp</p>
            <p className="text-cocoa">
              The pickle owner will reply on WhatsApp with their <strong>Payment QR Code</strong>. Scan &amp; pay{' '}
              <strong>{rupee(pendingOrder.totalAmount)}</strong>, send the receipt on WhatsApp, and upload the
              payment screenshot below.
            </p>
          </div>
        </div>
        {pendingOrder.whatsappUrl && (
          <a
            href={pendingOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white text-xs font-semibold"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Open WhatsApp Order Chat
          </a>
        )}
      </div>

      {/* STEP 2: UPLOAD PAYMENT RECEIPT SCREENSHOT */}
      {!hasReceipt ? (
        <form onSubmit={handleUploadReceipt} className="space-y-3 p-4 rounded-2xl bg-cream/70 border border-chilli/15">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-chilli" />
            <h4 className="font-display font-bold text-espresso text-base">
              Step 2: Submit Payment Receipt Screenshot
            </h4>
          </div>
          <p className="text-xs text-cocoa">
            After paying via the QR code sent by the owner on WhatsApp, upload your payment receipt screenshot here in the cart.
          </p>

          <label className="block cursor-pointer">
            <div className="border-2 border-dashed border-chilli/35 hover:border-chilli rounded-2xl p-4 text-center bg-white transition-colors">
              {previewDataUrl ? (
                <div className="space-y-2">
                  <img
                    src={previewDataUrl}
                    alt="Receipt preview"
                    className="max-h-44 mx-auto rounded-xl object-contain border border-cream-deep"
                  />
                  <p className="text-xs font-semibold text-leaf truncate">{fileName} (Tap to change)</p>
                </div>
              ) : (
                <div className="py-3 space-y-1.5">
                  <ImageIcon className="w-8 h-8 text-chilli/60 mx-auto" />
                  <p className="text-xs font-bold text-espresso">Click to Upload Payment Screenshot</p>
                  <p className="text-[11px] text-cocoa">PhonePe / GPay / Paytm / UPI receipt (PNG, JPG, WEBP)</p>
                </div>
              )}
            </div>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>

          <div>
            <label className="block text-xs font-semibold text-espresso mb-1">
              UPI Transaction / UTR Reference (optional)
            </label>
            <input
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
              placeholder="e.g. 432981204912"
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-chilli/20 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={uploading || !previewDataUrl}
            className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-50 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading Screenshot...' : 'Submit Receipt Screenshot'}
          </button>
        </form>
      ) : (
        <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
          <div className="flex items-start gap-3">
            <img
              src={pendingOrder.paymentReceipt.imageUrl}
              alt="Submitted receipt"
              className="w-16 h-16 rounded-xl object-cover border border-sky-200 shrink-0 bg-white"
            />
            <div className="flex-1 min-w-0 text-xs">
              <div className="font-bold text-sky-950 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
                Step 2 Complete: Payment Receipt Submitted!
              </div>
              {pendingOrder.paymentReceipt.utrNumber && (
                <p className="text-sky-900 mt-0.5 font-mono">UTR: {pendingOrder.paymentReceipt.utrNumber}</p>
              )}
              <p className="text-cocoa mt-1">
                The pickle owner will verify your receipt and send you your <strong>Official Order ID</strong> on WhatsApp.
              </p>
            </div>
          </div>
          {pendingOrder.receiptWhatsappUrl && !hasClaimedTracking && (
            <a
              href={pendingOrder.receiptWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1fa855] text-white text-xs font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Notify Owner on WhatsApp
            </a>
          )}
        </div>
      )}

      {/* STEP 3 & 4: ENTER OWNER ORDER ID -> UNLOCK WEBSITE TRACKING ID */}
      {hasReceipt && !hasClaimedTracking && (
        <form onSubmit={handleClaimTracking} className="p-4 rounded-2xl bg-turmeric-soft/45 border border-turmeric space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-chilli" />
            <h4 className="font-display font-bold text-espresso text-base">
              Step 3: Enter Order ID Given by Owner on WhatsApp
            </h4>
          </div>
          <p className="text-xs text-cocoa">
            Once the Sri Ganesh pickle owner verifies your payment and sends your <strong>Order ID</strong> on WhatsApp,
            enter it below to generate your official <strong>Website Tracking ID</strong>.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              required
              value={ownerOrderIdInput}
              onChange={(e) => setOwnerOrderIdInput(e.target.value.toUpperCase())}
              placeholder="e.g. SGHF-2026-1004"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-chilli/25 text-sm font-mono uppercase"
            />
            <button
              type="submit"
              disabled={claiming}
              className="px-5 py-2.5 rounded-xl bg-chilli hover:bg-chilli-light text-white font-bold text-xs sm:text-sm shrink-0"
            >
              {claiming ? 'Verifying...' : 'Get Tracking ID'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 4 UNLOCKED: OFFICIAL TRACKING ID + CONFIRMED 3-5 DAYS MESSAGE */}
      {hasClaimedTracking && (
        <div className="p-5 rounded-2xl bg-espresso text-cream space-y-4">
          <div className="flex items-center gap-2 text-turmeric text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Order Confirmed · Tracking ID Unlocked!
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs sm:text-sm text-emerald-100 leading-relaxed">
            <strong>Thank you for choosing Sri Ganesh Home Foods! 🙏</strong> Your order has been{' '}
            <strong className="text-turmeric">Accepted &amp; Confirmed</strong>. Your freshly homemade order will be
            delivered in <strong>3 to 5 days</strong> time period through delivery.
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-white/10">
              <div className="text-[11px] text-cream/70">Owner Order ID</div>
              <div className="font-mono font-bold text-sm text-white">{pendingOrder.orderNumber}</div>
            </div>
            <div className="p-3 rounded-xl bg-turmeric/20 border border-turmeric/50 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-turmeric-soft">Official Tracking ID</div>
                <div className="font-mono font-black text-base text-turmeric">{pendingOrder.trackingId}</div>
              </div>
              <button
                type="button"
                onClick={copyTrackingId}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-turmeric"
                aria-label="Copy Tracking ID"
              >
                {copiedTrack ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Link
            to={`/track?id=${encodeURIComponent(pendingOrder.trackingId)}`}
            onClick={onNavigate}
            className="w-full py-3 rounded-full bg-turmeric hover:bg-amber-400 text-espresso font-bold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            Check Live Order Status <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
