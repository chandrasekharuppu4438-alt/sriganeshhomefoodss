import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RefreshCw, FileText, ArrowLeft } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

function PolicyShell({ icon: Icon, eyebrow, title, updated = 'December 2026', children }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-chilli hover:underline mb-6">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </Link>
      <div className="bg-white rounded-3xl p-7 sm:p-10 shadow-warm border border-chilli/15 space-y-6">
        <div className="flex items-start gap-4 pb-6 border-b border-cream-deep">
          <div className="w-12 h-12 rounded-2xl bg-turmeric-soft text-chilli flex items-center justify-center shrink-0">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-chilli-light">{eyebrow}</p>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-espresso mt-0.5">{title}</h1>
            <p className="text-xs text-cocoa mt-1">Last updated: {updated} · Sri Ganesh Home Foods, Koppuravuru, AP</p>
          </div>
        </div>
        <div className="space-y-5 text-sm text-cocoa leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

export function ShippingPolicyPage() {
  useSEO({
    title: 'Shipping & Delivery Policy (3–5 Days Pan-India) | Sri Ganesh Home Foods',
    description: 'Read Sri Ganesh Home Foods shipping timelines: 1–2 days Koppuravuru/Guntur, 2–3 days AP & Telangana, 3–5 days Pan-India courier & NRI flight packing.',
    path: '/shipping-policy',
  });
  return (
    <PolicyShell icon={Truck} eyebrow="Delivery & Dispatch" title="Shipping & Delivery Policy">
      <p>
        Every order at <strong>Sri Ganesh Home Foods</strong> is freshly prepared in small batches at our home kitchen in
        Koppuravuru, Guntur District, Andhra Pradesh.
      </p>
      <h2 className="font-display text-xl font-bold text-espresso">1. Processing &amp; Fresh Batch Preparation</h2>
      <p>
        Once your payment screenshot is verified and your order is marked <strong>Confirmed</strong>, fresh batch
        preparation begins within 24–48 hours. Orders placed before 6:00 PM IST are scheduled into the next morning’s
        kitchen batch.
      </p>
      <h2 className="font-display text-xl font-bold text-espresso">2. Delivery Timelines</h2>
      <ul className="list-disc pl-5 space-y-1.5">
        <li><strong>Koppuravuru, Guntur &amp; Vijayawada:</strong> 1–2 working days (or Free Self Pickup at Koppuravuru).</li>
        <li><strong>Andhra Pradesh &amp; Telangana:</strong> 2–3 working days via express courier.</li>
        <li><strong>Rest of India (Bengaluru, Chennai, Mumbai, Delhi, Pune, Kolkata &amp; Pan-India):</strong> 3–5 working days.</li>
        <li><strong>NRI / International Packing:</strong> Triple-layer vacuum leak-proof flight packing available for USA, UK, Canada, Australia &amp; UAE.</li>
      </ul>
      <h2 className="font-display text-xl font-bold text-espresso">3. Shipping Charges</h2>
      <p>
        Pan-India courier delivery is <strong>FREE on orders of ₹999 or above</strong>. For orders below ₹999, a flat
        courier fee of ₹80 applies. Self pickup at Koppuravuru is always free.
      </p>
    </PolicyShell>
  );
}

export function RefundPolicyPage() {
  useSEO({
    title: 'Refund & Leak-Proof Replacement Guarantee | Sri Ganesh Home Foods',
    description: '100% Leak-Proof Replacement Guarantee for damaged jars and cancellation/refund guidelines at Sri Ganesh Home Foods.',
    path: '/refund-policy',
  });
  return (
    <PolicyShell icon={RefreshCw} eyebrow="Customer Promise" title="Refund & Replacement Policy">
      <p>
        Because all pickles, snacks, and podis are <strong>freshly prepared homemade perishable food items</strong> made
        to order without preservatives, we cannot accept physical returns once an order has been dispatched.
      </p>
      <h2 className="font-display text-xl font-bold text-espresso">1. 100% Leak-Proof &amp; Damage Replacement Guarantee</h2>
      <p>
        We pack every jar with double heat-induction seals and protective cushioning. In the rare event that a jar
        arrives damaged, leaked, or incorrect:
      </p>
      <ul className="list-disc pl-5 space-y-1.5">
        <li>Share an unboxing photo or short video on WhatsApp at <strong>+91 99487 24440</strong> within <strong>24 hours of delivery</strong> along with your Order ID / Tracking ID.</li>
        <li>Once verified by our kitchen team, we will dispatch a <strong>free replacement jar</strong> or issue a full refund for the affected item within 3–5 business days.</li>
      </ul>
      <h2 className="font-display text-xl font-bold text-espresso">2. Order Cancellation</h2>
      <p>
        Orders can be cancelled before the status moves to <strong>Preparing</strong> by messaging us on WhatsApp at{' '}
        <strong>+91 99487 24440</strong>. Verified payments for cancelled orders are refunded to your original UPI/bank
        account within 3–5 working days.
      </p>
    </PolicyShell>
  );
}

export function PrivacyPolicyPage() {
  useSEO({
    title: 'Privacy & Cybersecurity Policy | Sri Ganesh Home Foods',
    description: 'How Sri Ganesh Home Foods protects your account, delivery address, payment verification, and privacy with TLS 1.3 and active WAF security.',
    path: '/privacy-policy',
  });
  return (
    <PolicyShell icon={ShieldCheck} eyebrow="Data Security" title="Privacy Policy">
      <p>
        Your privacy and cybersecurity are paramount at <strong>Sri Ganesh Home Foods</strong> (
        <code>sriganeshhomefoods.in</code>).
      </p>
      <h2 className="font-display text-xl font-bold text-espresso">1. Information We Collect</h2>
      <p>
        We collect only the details required to prepare and deliver your homemade food orders: your name, username,
        email ID, mobile/WhatsApp number, delivery address, and payment receipt verification screenshot.
      </p>
      <h2 className="font-display text-xl font-bold text-espresso">2. High-Security Protection</h2>
      <p>
        All website traffic is encrypted over <strong>HTTPS / TLS 1.3 (HSTS)</strong> and protected by our active Web
        Application Firewall (WAF). Account passwords are stored exclusively as salted cryptographic{' '}
        <code>bcrypt</code> hashes — never in plain text.
      </p>
      <h2 className="font-display text-xl font-bold text-espresso">3. Zero Third-Party Data Selling</h2>
      <p>
        We never sell or rent your personal contact details. Your address and phone number are shared strictly with our
        courier partners solely to deliver your pickle &amp; snack parcel.
      </p>
    </PolicyShell>
  );
}

export function TermsPolicyPage() {
  useSEO({
    title: 'Terms & Conditions | Sri Ganesh Home Foods',
    description: 'Terms of service for ordering authentic homemade Andhra pickles, snacks & podis from Sri Ganesh Home Foods, Koppuravuru.',
    path: '/terms',
  });
  return (
    <PolicyShell icon={FileText} eyebrow="Service Agreement" title="Terms & Conditions">
      <p>
        By accessing or placing an order on <strong>https://www.sriganeshhomefoods.in</strong>, you agree to the
        following terms:
      </p>
      <ul className="list-disc pl-5 space-y-2">
        <li>All prices are listed in Indian Rupees (₹) and are subject to seasonal ingredient availability (such as summer raw mangoes).</li>
        <li>Orders placed via our WhatsApp QR payment workflow are confirmed once the payment receipt screenshot is submitted and verified by our Koppuravuru kitchen team.</li>
        <li>Estimated delivery is <strong>3 to 5 days</strong> through courier delivery depending on location and weather/courier conditions.</li>
        <li>All homemade pickles are free from artificial preservatives; customers must store them in airtight jars and always use a dry spoon.</li>
        <li>Any disputes are subject to the jurisdiction of courts in Guntur, Andhra Pradesh.</li>
      </ul>
      <p>
        For questions, contact us anytime on WhatsApp or call <strong>+91 99487 24440</strong>.
      </p>
    </PolicyShell>
  );
}
