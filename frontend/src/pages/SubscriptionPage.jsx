import React, { useState } from 'react';
import { CalendarHeart, CheckCircle2, MessageCircle, Sparkles } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import { rupee } from '../utils/format';

const PLANS = [
  {
    id: 'student-box',
    name: 'Student / Bachelor Monthly Box',
    te: 'విద్యార్థి / బ్యాచిలర్ నెలవారీ బాక్స్',
    price: 799,
    mrp: 890,
    badge: 'Ideal for Hostels & IT Folks',
    items: [
      '1 Veg Pickle (250 g — Avakaya or Gongura)',
      '2 Spice Podis (250 g — Kandi Podi + Karam Podi)',
      '2 Tea-Time Snacks (250 g — Murukulu + Chekkalu)',
      'Freshly packed every month · Free delivery on 2+ boxes',
    ],
  },
  {
    id: 'family-box',
    name: 'Telugu Family Monthly Box',
    te: 'తెలుగు కుటుంబ నెలవారీ బాక్స్',
    price: 1499,
    mrp: 1680,
    badge: 'Most Popular · Free Courier',
    items: [
      '2 Veg Pickles (500 g — Mango Avakaya + Gongura / Tomato)',
      '2 Homemade Podis (250 g — Kandi Podi + Nuvvula / Kobbari Podi)',
      '2 Traditional Snacks (250 g — Murukulu + Andhra Mixture)',
      '10% Subscriber Savings + FREE Pan-India Express Delivery',
    ],
  },
  {
    id: 'nonveg-box',
    name: 'Non-Veg Feast Monthly Box',
    te: 'మాంసాహార ప్రత్యేక నెలవారీ బాక్స్',
    price: 1899,
    mrp: 2120,
    badge: 'Best Value · Free Courier',
    items: [
      'Boneless Chicken Pickle (500 g fresh batch)',
      'Coastal Prawns or Mutton Pickle (250 g)',
      'Gongura Pickle (250 g) + Guntur Kandi Podi (250 g)',
      '10% Subscriber Savings + Priority Fresh Batch Dispatch',
    ],
  },
];

export default function SubscriptionPage() {
  useSEO({
    title: 'Monthly Andhra Pickle & Podi Subscription Box | Sri Ganesh Home Foods',
    description:
      'Subscribe to monthly fresh homemade Andhra pickle, snack & podi boxes delivered to Hyderabad, Bengaluru, Chennai, Mumbai & across India with 10% recurring savings.',
    path: '/subscribe',
  });

  const { user } = useAuth();
  const { pushToast } = useToast();

  const [selectedPlan, setSelectedPlan] = useState(PLANS[1]);
  const [frequency, setFrequency] = useState('Every Month');
  const [dispatchWeek, setDispatchWeek] = useState('1st Week of Month');
  const [spicePref, setSpicePref] = useState('Medium Balanced');
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const summary = `Plan: ${selectedPlan.name} (${rupee(selectedPlan.price)}) | Frequency: ${frequency} | Dispatch: ${dispatchWeek} | Spice: ${spicePref} | City: ${form.city} | Notes: ${form.notes || 'None'}`;
    try {
      await StoreAPI.createInquiry({
        name: form.name,
        phone: form.phone,
        email: user?.email || '',
        occasion: `Monthly Subscription: ${selectedPlan.name}`,
        estimatedQty: frequency,
        message: summary,
      });
      pushToast('Subscription request saved! Opening WhatsApp to confirm your monthly box.');
      const waText = [
        `Namaskaram Sri Ganesh Home Foods! 🙏`,
        `I'd like to start a *Monthly Home Taste Subscription*:`,
        `Box: *${selectedPlan.name}* (${rupee(selectedPlan.price)})`,
        `Frequency: ${frequency}`,
        `Preferred Dispatch: ${dispatchWeek}`,
        `Spice Level: ${spicePref}`,
        `Name: ${form.name}`,
        `Phone: ${form.phone}`,
        `City: ${form.city}`,
        form.notes ? `Customizations: ${form.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      window.open(`https://wa.me/919948724440?text=${encodeURIComponent(waText)}`, '_blank', 'noopener,noreferrer');
    } catch (err) {
      pushToast(err.response?.data?.message || 'Could not submit subscription.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-turmeric-soft text-chilli text-xs font-bold uppercase tracking-widest">
          <CalendarHeart className="w-4 h-4" /> Monthly Home Taste Subscription
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-black text-espresso">
          Never Run Out of Ammamma’s Taste
        </h1>
        <p className="text-sm sm:text-base text-cocoa">
          Freshly cooked Koppuravuru pickles, crunchy snacks &amp; podis delivered automatically to your doorstep every
          month with <strong>10% subscriber savings</strong>. Pause, swap flavours, or cancel anytime on WhatsApp.
        </p>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const active = selectedPlan.id === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan)}
              className={`cursor-pointer rounded-3xl p-6 sm:p-7 border-2 transition-all flex flex-col justify-between gap-5 ${
                active
                  ? 'border-chilli bg-white shadow-warm ring-2 ring-chilli/15'
                  : 'border-cream-deep bg-white/80 hover:border-chilli/40'
              }`}
            >
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-turmeric text-espresso text-[11px] font-extrabold">
                  {plan.badge}
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-espresso">{plan.name}</h2>
                  <p className="font-telugu text-sm text-chilli-light">{plan.te}</p>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-black text-chilli">{rupee(plan.price)}</span>
                  <span className="text-xs text-cocoa/60 line-through">{rupee(plan.mrp)}</span>
                  <span className="text-xs font-semibold text-cocoa">/ box</span>
                </div>
                <ul className="space-y-2 pt-2 text-xs sm:text-sm text-espresso/85">
                  {plan.items.map((it) => (
                    <li key={it} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPlan(plan)}
                className={`w-full py-3 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                  active ? 'bg-chilli text-white' : 'bg-cream text-espresso hover:bg-cream-deep'
                }`}
              >
                {active ? '✓ Selected Plan' : 'Select This Plan'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Subscription Enrollment Form */}
      <form
        onSubmit={handleSubscribe}
        className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-9 shadow-warm border border-chilli/15 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-cream-deep">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-chilli-light flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-turmeric" /> Customize Your Monthly Box
            </p>
            <h3 className="font-display text-2xl font-bold text-espresso mt-0.5">
              {selectedPlan.name} · {rupee(selectedPlan.price)}
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Delivery Frequency</label>
            <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm">
              <option>Every Month</option>
              <option>Every 2 Months</option>
              <option>Every 3 Months</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Preferred Dispatch Week</label>
            <select value={dispatchWeek} onChange={(e) => setDispatchWeek(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm">
              <option>1st Week of Month</option>
              <option>2nd Week of Month</option>
              <option>3rd Week of Month</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Spice Preference</label>
            <select value={spicePref} onChange={(e) => setSpicePref(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm">
              <option>Mild &amp; Kid-Friendly</option>
              <option>Medium Balanced</option>
              <option>Spicy / Fiery Andhra</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
          <input required placeholder="WhatsApp / Mobile *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
          <input required placeholder="Delivery City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm" />
        </div>

        <input
          placeholder="Optional flavour swaps (e.g. Swap Gongura with Tomato, less oil...)"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-cream/60 border border-chilli/20 text-sm"
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-warm"
        >
          <MessageCircle className="w-5 h-5" />
          {submitting ? 'Submitting...' : `Start Monthly Subscription on WhatsApp (${rupee(selectedPlan.price)}/box)`}
        </button>
      </form>
    </div>
  );
}
