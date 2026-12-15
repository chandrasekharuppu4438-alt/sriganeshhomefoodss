import React, { useEffect, useState } from 'react';
import { Gift, Plus, X, ShoppingBag, Sparkles, CheckCircle2 } from 'lucide-react';
import { StoreAPI } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';
import { rupee } from '../utils/format';

const COMBO_TIERS = [
  {
    id: 'pickle-trio',
    name: 'Andhra Pickle Trio',
    te: 'ఆంధ్రా పచ్చళ్ళ త్రయం',
    slots: 3,
    variantIdx: 0, // 250 g
    sizeLabel: '250 g',
    discountPct: 12,
    badge: 'Most Popular',
    desc: 'Pick any 3 authentic veg or non-veg pickles (250g each) at 12% bundle savings.',
    filterCats: ['veg-pickles', 'nonveg-pickles'],
  },
  {
    id: 'family-feast',
    name: 'Grand Family Feast Box',
    te: 'కుటుంబ పండుగ బాక్స్',
    slots: 4,
    variantIdx: 1, // 500 g
    sizeLabel: '500 g',
    discountPct: 15,
    badge: 'Best Value · 15% OFF',
    desc: 'Choose any 4 items (500g jars/packs) across pickles, snacks & podis.',
    filterCats: ['veg-pickles', 'nonveg-pickles', 'snacks', 'podis'],
  },
  {
    id: 'sankranti-snack',
    name: 'Sankranti Tea-Time & Podi Hamper',
    te: 'పిండి వంటలు & పొడుల గిఫ్ట్ బాక్స్',
    slots: 4,
    variantIdx: 0, // 250 g
    sizeLabel: '250 g',
    discountPct: 15,
    badge: 'Festive Gifting',
    desc: 'Pick any 4 crunchy snacks & spice podis (250g each) — ideal for gifting & return gifts.',
    filterCats: ['snacks', 'podis'],
  },
];

export default function ComboBuilderPage() {
  useSEO({
    title: 'Build Your Festive & Family Gift Combo Box | Sri Ganesh Home Foods',
    description:
      'Build custom Andhra Pickle Trio or Sankranti Snack & Podi gift hampers with up to 15% bundle discount. Perfect for families, weddings & festive gifting.',
    path: '/combos',
  });

  const { addItem, setDrawerOpen } = useCart();
  const { pushToast } = useToast();

  const [products, setProducts] = useState([]);
  const [tierId, setTierId] = useState('pickle-trio');
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    StoreAPI.getProducts()
      .then((res) => setProducts(res.products || []))
      .finally(() => setLoading(false));
  }, []);

  const tier = COMBO_TIERS.find((t) => t.id === tierId) || COMBO_TIERS[0];
  const eligible = products.filter((p) => tier.filterCats.includes(p.category));

  const switchTier = (id) => {
    setTierId(id);
    setSelected([]);
  };

  const addSlot = (product) => {
    if (selected.length >= tier.slots) {
      pushToast(`Your ${tier.name} box is full (${tier.slots} items). Remove one to swap.`, 'info');
      return;
    }
    setSelected((prev) => [...prev, product]);
  };

  const removeSlot = (idx) => {
    setSelected((prev) => prev.filter((_, i) => i !== idx));
  };

  const rawTotal = selected.reduce(
    (sum, p) => sum + (p.variants?.[tier.variantIdx]?.price || p.variants?.[0]?.price || 0),
    0
  );
  const bundleSavings = Math.round((rawTotal * tier.discountPct) / 100);
  const comboPrice = rawTotal - bundleSavings;
  const isComplete = selected.length === tier.slots;

  const handleAddComboToCart = () => {
    if (!isComplete) {
      pushToast(`Pick ${tier.slots - selected.length} more item(s) to complete your combo box!`, 'info');
      return;
    }
    selected.forEach((p) => {
      const baseVariant = p.variants?.[tier.variantIdx] || p.variants?.[0];
      const discountedPrice = Math.round(baseVariant.price * (1 - tier.discountPct / 100));
      const comboProduct = {
        ...p,
        name: `${p.name} (${tier.name})`,
        variants: p.variants.map((v, idx) =>
          idx === tier.variantIdx ? { ...v, price: discountedPrice, mrp: baseVariant.price } : v
        ),
      };
      addItem(comboProduct, tier.variantIdx, 1);
    });
    pushToast(`Added ${tier.name} (${tier.discountPct}% OFF) to your basket! 🎁`);
    setSelected([]);
    setDrawerOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-turmeric-soft text-chilli text-xs font-bold uppercase tracking-widest">
          <Gift className="w-4 h-4" /> Custom Gift Hamper &amp; Family Box Builder
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black text-espresso">
          Build Your Andhra Gift Combo
        </h1>
        <p className="text-sm sm:text-base text-cocoa">
          Pick your favourite homemade pickles, crunchy snacks &amp; podis to unlock automatic{' '}
          <strong className="text-chilli">12%–15% bundle savings</strong> — packed beautifully in Koppuravuru.
        </p>
      </div>

      {/* Tier Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COMBO_TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTier(t.id)}
            className={`text-left p-5 rounded-3xl border-2 transition-all space-y-2 ${
              tierId === t.id
                ? 'border-chilli bg-white shadow-warm'
                : 'border-cream-deep bg-white/70 hover:border-chilli/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-turmeric text-espresso text-[11px] font-extrabold">
                {t.badge}
              </span>
              <span className="text-xs font-bold text-chilli">
                {t.slots} × {t.sizeLabel}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-espresso">{t.name}</h2>
            <p className="font-telugu text-sm text-chilli-light">{t.te}</p>
            <p className="text-xs text-cocoa leading-relaxed">{t.desc}</p>
          </button>
        ))}
      </div>

      {/* Interactive Box Bar */}
      <div className="bg-espresso text-cream rounded-3xl p-6 shadow-warm sticky top-20 z-20 border border-turmeric/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-turmeric mb-3">
              <Sparkles className="w-4 h-4" />
              Your {tier.name} ({selected.length} / {tier.slots} Selected · {tier.discountPct}% Bundle Discount)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {Array.from({ length: tier.slots }).map((_, idx) => {
                const item = selected[idx];
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl p-2.5 border flex items-center gap-2.5 min-h-[62px] ${
                      item
                        ? 'bg-white/10 border-turmeric/50'
                        : 'bg-white/5 border-dashed border-white/25 justify-center text-xs text-cream/50'
                    }`}
                  >
                    {item ? (
                      <>
                        <img src={item.image} alt={item.name} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">{item.name}</div>
                          <div className="text-[11px] text-turmeric">{tier.sizeLabel}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSlot(idx)}
                          className="p-1 text-cream/70 hover:text-red-400"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <span>+ Slot {idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between lg:flex-col lg:items-end gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-white/15 pt-4 lg:pt-0 lg:pl-6">
            <div className="lg:text-right">
              <div className="text-xs text-cream/70">
                Bundle Total{' '}
                {bundleSavings > 0 && (
                  <span className="text-emerald-400 font-bold">(Save {rupee(bundleSavings)})</span>
                )}
              </div>
              <div className="flex items-baseline gap-2 lg:justify-end">
                <span className="font-display text-2xl sm:text-3xl font-black text-turmeric">
                  {rupee(comboPrice)}
                </span>
                {rawTotal > 0 && (
                  <span className="text-xs text-cream/50 line-through">{rupee(rawTotal)}</span>
                )}
              </div>
            </div>
            <button
              type="button"
              disabled={!isComplete}
              onClick={handleAddComboToCart}
              className="px-6 py-3 rounded-full bg-turmeric hover:bg-amber-400 disabled:opacity-45 text-espresso font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
            >
              {isComplete ? <CheckCircle2 className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              {isComplete ? 'Add Combo Box to Cart' : `Pick ${tier.slots - selected.length} More`}
            </button>
          </div>
        </div>
      </div>

      {/* Product Picker Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 rounded-3xl bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {eligible.map((p) => {
            const price = p.variants?.[tier.variantIdx]?.price || p.variants?.[0]?.price || 0;
            const discounted = Math.round(price * (1 - tier.discountPct / 100));
            const countInBox = selected.filter((s) => s.slug === p.slug).length;

            return (
              <div
                key={p.slug}
                className="bg-white rounded-3xl overflow-hidden shadow-card border border-chilli/10 flex flex-col"
              >
                <div className="relative aspect-square bg-cream-deep">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" loading="lazy" />
                  {countInBox > 0 && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-leaf text-white text-xs font-bold shadow">
                      {countInBox} in box
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-espresso">{p.name}</h3>
                    <p className="font-telugu text-xs text-chilli-light">{p.teluguName}</p>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span className="font-display font-black text-lg text-chilli">{rupee(discounted)}</span>
                      <span className="text-xs text-cocoa/60 line-through">{rupee(price)}</span>
                      <span className="text-[11px] font-semibold text-cocoa">/ {tier.sizeLabel}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={selected.length >= tier.slots}
                    onClick={() => addSlot(p)}
                    className="w-full py-2.5 rounded-full bg-chilli hover:bg-chilli-light disabled:opacity-45 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add to Combo Box
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
