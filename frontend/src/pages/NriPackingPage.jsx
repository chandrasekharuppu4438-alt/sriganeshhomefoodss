import React, { useEffect, useState } from 'react';
import { Plane, ShieldCheck, Plus, Minus, ShoppingBag, MessageCircle, Scale } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import { rupee } from '../utils/format';

const DESTINATIONS = [
  { country: 'USA', days: '5–8 Days (DHL / FedEx Air)', note: 'Veg pickles, podis & dry snacks pass smoothly with vacuum-sealed PET jars.' },
  { country: 'UK & Europe', days: '5–7 Days (International Express)', note: 'Triple-layer heat-sealed jars prevent oil seepage in cargo hold.' },
  { country: 'Canada', days: '6–9 Days (Air Courier)', note: 'Ideal for 5 kg or 10 kg family boxes — lowers per-kg shipping cost.' },
  { country: 'Australia & NZ', days: '6–9 Days (Air Courier)', note: 'Recommended: Veg pickles, podis & snacks in clean sealed factory-style pouches.' },
  { country: 'UAE / Singapore', days: '3–5 Days (Express Air)', note: 'Fastest international route from Andhra Pradesh.' },
  { country: 'Flight Luggage Carry-On', days: 'Packed Ready for Airport', note: 'Double-sealed + bubble-wrapped + leak-proof pouch ready for check-in suitcase!' },
];

export default function NriPackingPage() {
  useSEO({
    title: 'NRI & International Flight Packing for Andhra Pickles | Sri Ganesh Home Foods',
    description:
      'Send homemade Andhra pickles, snacks & podis to USA, UK, Canada, Australia & UAE with triple-layer leak-proof vacuum flight packing. Calculate kg weight & order online.',
    path: '/nri-packing',
  });

  const { addItem, setDrawerOpen } = useCart();
  const { pushToast } = useToast();

  const [products, setProducts] = useState([]);
  const [destination, setDestination] = useState(DESTINATIONS[0].country);
  const [packSizeIdx, setPackSizeIdx] = useState(1); // 1 = 500g, 2 = 1kg
  const [qtyMap, setQtyMap] = useState({}); // { slug: qty }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    StoreAPI.getProducts()
      .then((res) => setProducts(res.products || []))
      .finally(() => setLoading(false));
  }, []);

  const weightPerJarKg = packSizeIdx === 2 ? 1.0 : 0.5;
  const sizeLabel = packSizeIdx === 2 ? '1 kg' : '500 g';

  const selectedEntries = products
    .filter((p) => (qtyMap[p.slug] || 0) > 0)
    .map((p) => {
      const qty = qtyMap[p.slug];
      const variant = p.variants?.[packSizeIdx] || p.variants?.[1] || p.variants?.[0];
      return { product: p, qty, variant, kg: qty * weightPerJarKg, total: qty * variant.price };
    });

  const totalKg = selectedEntries.reduce((s, e) => s + e.kg, 0);
  const itemsTotal = selectedEntries.reduce((s, e) => s + e.total, 0);
  const packingFee = totalKg > 0 ? Math.ceil(totalKg / 5) * 150 : 0; // ₹150 per 5kg triple-layer export vacuum box
  const activeDest = DESTINATIONS.find((d) => d.country === destination) || DESTINATIONS[0];

  const updateCount = (slug, delta) => {
    setQtyMap((prev) => {
      const next = Math.max(0, (prev[slug] || 0) + delta);
      return { ...prev, [slug]: next };
    });
  };

  const handleAddAllToCart = () => {
    if (!selectedEntries.length) {
      pushToast('Select at least 1 jar to build your NRI Flight Box.', 'info');
      return;
    }
    selectedEntries.forEach(({ product, qty }) => {
      addItem(product, packSizeIdx, qty);
    });
    pushToast(`Added ${totalKg.toFixed(1)} kg NRI Flight Box items to your cart! ✈️`);
    setDrawerOpen(true);
  };

  const whatsappQuoteUrl = (() => {
    const lines = selectedEntries.map(
      (e, idx) => `${idx + 1}. ${e.product.name} (${sizeLabel}) × ${e.qty} = ${e.kg} kg (${rupee(e.total)})`
    );
    const msg = [
      `Namaskaram Sri Ganesh Home Foods! ✈️`,
      `I need *NRI / International Leak-Proof Flight Packing* for *${destination}*:`,
      '',
      ...lines,
      '',
      `Total Food Weight: *${totalKg.toFixed(1)} kg*`,
      `Items Total: *${rupee(itemsTotal)}*`,
      `Est. Vacuum Flight Packing: ${rupee(packingFee)}`,
      '',
      `Please confirm final international shipping / flight packing quote & timeline!`,
    ].join('\n');
    return `https://wa.me/919948724440?text=${encodeURIComponent(msg)}`;
  })();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      {/* Hero */}
      <div className="bg-espresso text-cream rounded-3xl p-7 sm:p-10 shadow-warm relative overflow-hidden">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-turmeric/20 border border-turmeric/40 text-turmeric text-xs font-bold uppercase tracking-widest">
            <Plane className="w-3.5 h-3.5" /> NRI &amp; International Flight Packing
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight">
            Send Authentic Koppuravuru Pickles Abroad — Zero Oil Leaks
          </h1>
          <p className="text-sm sm:text-base text-cream/80 leading-relaxed">
            Sending homemade Andhra pickles to your children in the USA, UK, Canada, Australia, or carrying them in
            flight check-in luggage? Calculate exact <strong>kg weight</strong> below with our triple-layer vacuum seal
            flight packing.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 text-xs">
          {[
            '🛡️ Heat-Induction Sealed PET Jars',
            '🫧 Double Bubble-Wrap + Leak-Proof Pouches',
            '📦 Heavy-Duty Export Corrugated Box (5kg / 10kg / 20kg)',
          ].map((feat) => (
            <div key={feat} className="p-3 rounded-2xl bg-white/10 border border-white/15 font-semibold text-cream">
              {feat}
            </div>
          ))}
        </div>
      </div>

      {/* Controls & Sticky Weight Meter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Product Weight Picker */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl p-5 shadow-card border border-chilli/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa mb-1">
                Destination / Packing Mode
              </label>
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="px-4 py-2 rounded-xl bg-cream border border-chilli/20 text-sm font-semibold text-espresso"
              >
                {DESTINATIONS.map((d) => (
                  <option key={d.country} value={d.country}>
                    {d.country} ({d.days})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-cocoa mb-1">
                Jar Weight Per Unit
              </label>
              <div className="inline-flex rounded-full bg-cream p-1 border border-chilli/15">
                {[
                  { idx: 1, label: '500 g Jars' },
                  { idx: 2, label: '1 kg Jars' },
                ].map((opt) => (
                  <button
                    key={opt.idx}
                    type="button"
                    onClick={() => setPackSizeIdx(opt.idx)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      packSizeIdx === opt.idx ? 'bg-chilli text-white' : 'text-espresso'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-turmeric-soft/55 border border-turmeric/40 text-xs text-espresso flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-chilli shrink-0 mt-0.5" />
            <div>
              <strong>{activeDest.country} Tip ({activeDest.days}):</strong> {activeDest.note}
            </div>
          </div>

          {loading ? (
            <div className="h-64 rounded-3xl bg-white animate-pulse" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((p) => {
                const count = qtyMap[p.slug] || 0;
                const price = p.variants?.[packSizeIdx]?.price || p.variants?.[0]?.price || 0;
                return (
                  <div
                    key={p.slug}
                    className={`bg-white rounded-2xl p-3.5 shadow-card border flex items-center gap-3.5 transition-all ${
                      count > 0 ? 'border-chilli ring-1 ring-chilli/20' : 'border-chilli/10'
                    }`}
                  >
                    <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-bold text-sm text-espresso truncate">{p.name}</div>
                      <div className="text-xs text-cocoa">
                        {sizeLabel} · <strong className="text-chilli">{rupee(price)}</strong>
                      </div>
                    </div>
                    <div className="inline-flex items-center rounded-full border border-cream-deep bg-cream shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCount(p.slug, -1)}
                        className="w-7 h-7 flex items-center justify-center hover:text-chilli"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold">{count}</span>
                      <button
                        type="button"
                        onClick={() => updateCount(p.slug, 1)}
                        className="w-7 h-7 flex items-center justify-center hover:text-chilli"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky Flight Weight Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 shadow-warm border border-chilli/15 sticky top-24 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-espresso flex items-center gap-2">
              <Scale className="w-5 h-5 text-chilli" /> Flight Box Weight
            </h2>
            <span className="px-3 py-1 rounded-full bg-espresso text-turmeric font-mono font-bold text-sm">
              {totalKg.toFixed(1)} kg
            </span>
          </div>

          {/* Target Slab Indicator */}
          <div className="grid grid-cols-4 gap-1.5 text-center text-[11px] font-bold">
            {[5, 10, 15, 20].map((slab) => (
              <div
                key={slab}
                className={`py-1.5 rounded-xl border ${
                  totalKg >= slab
                    ? 'bg-emerald-50 border-emerald-300 text-leaf'
                    : 'bg-cream border-cream-deep text-cocoa'
                }`}
              >
                {slab} kg
              </div>
            ))}
          </div>

          {selectedEntries.length === 0 ? (
            <p className="text-xs text-cocoa text-center py-6 bg-cream/60 rounded-2xl">
              Tap <strong>+</strong> on any pickle, snack, or podi to calculate your international flight box weight.
            </p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 text-xs">
              {selectedEntries.map((e) => (
                <div key={e.product.slug} className="flex justify-between">
                  <span className="text-espresso">
                    {e.product.name} ({e.qty}×{sizeLabel})
                  </span>
                  <span className="font-bold">
                    {e.kg} kg · {rupee(e.total)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-cream-deep space-y-1.5 text-sm">
            <div className="flex justify-between text-cocoa">
              <span>Food Items Total</span>
              <span className="font-semibold text-espresso">{rupee(itemsTotal)}</span>
            </div>
            <div className="flex justify-between text-cocoa text-xs">
              <span>Vacuum Export Packing (est.)</span>
              <span>{rupee(packingFee)}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-cream-deep">
              <span className="font-bold text-espresso">Estimated Total</span>
              <span className="font-display text-2xl font-black text-chilli">
                {rupee(itemsTotal + packingFee)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={!selectedEntries.length}
              onClick={handleAddAllToCart}
              className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-45 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Add Flight Box to Cart
            </button>
            {selectedEntries.length > 0 && (
              <a
                href={whatsappQuoteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-[#1fa855] hover:bg-[#19934a] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Get {destination} Air Quote on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
