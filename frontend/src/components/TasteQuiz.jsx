import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, RotateCcw, ShoppingBag, Flame, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { rupee } from '../utils/format';

export default function TasteQuiz({ products = [] }) {
  const { addItem, setDrawerOpen } = useCart();
  const { pushToast } = useToast();

  const [step, setStep] = useState(0); // 0: diet, 1: spice, 2: pairing, 3: results
  const [answers, setAnswers] = useState({ diet: '', spice: '', pairing: '' });

  const pick = (field, val) => {
    setAnswers((prev) => ({ ...prev, [field]: val }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({ diet: '', spice: '', pairing: '' });
    setStep(0);
  };

  const getRecommendations = () => {
    if (!products.length) return [];
    let pool = [...products];

    if (answers.diet === 'veg') pool = pool.filter((p) => !p.isNonVeg);
    if (answers.diet === 'nonveg') {
      const nv = pool.filter((p) => p.isNonVeg);
      if (nv.length >= 2) pool = [...nv, ...pool.filter((p) => !p.isNonVeg)];
    }

    const score = (p) => {
      let s = p.isBestseller ? 3 : 1;
      if (answers.diet === 'nonveg' && p.isNonVeg) s += 5;
      if (answers.spice === 'mild' && p.spiceLevel === 'Mild') s += 4;
      if (answers.spice === 'medium' && p.spiceLevel === 'Medium') s += 4;
      if (answers.spice === 'fiery' && (p.spiceLevel === 'Spicy' || p.spiceLevel === 'Fiery')) s += 4;

      if (answers.pairing === 'rice' && (p.category === 'veg-pickles' || p.category === 'nonveg-pickles' || p.slug === 'kandipodi')) s += 4;
      if (answers.pairing === 'breakfast' && (p.category === 'podis' || p.slug === 'ginger' || p.slug === 'tomato')) s += 5;
      if (answers.pairing === 'teatime' && p.category === 'snacks') s += 6;
      return s;
    };

    return pool.sort((a, b) => score(b) - score(a)).slice(0, 3);
  };

  const recs = step === 3 ? getRecommendations() : [];

  const handleAddAll = () => {
    recs.forEach((p) => addItem(p, 0, 1));
    pushToast(`Added all ${recs.length} personalized picks to your cart!`);
    setDrawerOpen(true);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-gradient-to-br from-white via-cream to-turmeric-soft/40 rounded-3xl p-6 sm:p-10 shadow-warm border border-chilli/15">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-chilli">
              <Sparkles className="w-4 h-4 text-turmeric" /> 15-Second Taste Finder
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-espresso mt-1">
              Find Your Perfect Andhra Pickle &amp; Snack
            </h2>
          </div>
          {step > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-chilli/20 text-xs font-bold text-chilli hover:bg-chilli hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Start Over
            </button>
          )}
        </div>

        {/* Step 0: Diet */}
        {step === 0 && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-cocoa">Question 1 of 3 — What are you craving today?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'veg', emoji: '🥭', title: '100% Pure Veg', sub: 'Avakaya, Gongura, Podis & Snacks' },
                { id: 'nonveg', emoji: '🍗', title: 'Non-Veg Specials', sub: 'Boneless Chicken, Mutton, Prawns & Fish' },
                { id: 'both', emoji: '🌶️', title: 'Mix of Everything', sub: 'Show me the finest Koppuravuru classics' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => pick('diet', opt.id)}
                  className="text-left p-5 rounded-2xl bg-white hover:border-chilli border-2 border-cream-deep shadow-xs hover:shadow-card transition-all space-y-1.5"
                >
                  <div className="text-2xl">{opt.emoji}</div>
                  <div className="font-display font-bold text-lg text-espresso">{opt.title}</div>
                  <div className="text-xs text-cocoa">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Spice */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-cocoa">Question 2 of 3 — How much Andhra spice do you enjoy?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'mild', title: 'Mild & Aromatic', sub: 'Gentle warmth, kid-friendly & comforting' },
                { id: 'medium', title: 'Medium Balanced', sub: 'Classic tangy-spicy homestyle flavour' },
                { id: 'fiery', title: 'Spicy / Fiery Guntur', sub: 'Bold red chilli & garlic kick!' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => pick('spice', opt.id)}
                  className="text-left p-5 rounded-2xl bg-white hover:border-chilli border-2 border-cream-deep shadow-xs hover:shadow-card transition-all space-y-1.5"
                >
                  <Flame className="w-5 h-5 text-chilli" />
                  <div className="font-display font-bold text-lg text-espresso">{opt.title}</div>
                  <div className="text-xs text-cocoa">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Pairing */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-cocoa">Question 3 of 3 — What will you pair it with?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'rice', emoji: '🍚', title: 'Hot Rice & Ghee', sub: 'The timeless Telugu lunch comfort' },
                { id: 'breakfast', emoji: '🥞', title: 'Idli / Dosa / Pesarattu', sub: 'Tangy pickles & roasted spice podis' },
                { id: 'teatime', emoji: '☕', title: 'Evening Tea-Time Crunch', sub: 'Murukulu, Chekkalu & Kara Boondi' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => pick('pairing', opt.id)}
                  className="text-left p-5 rounded-2xl bg-white hover:border-chilli border-2 border-cream-deep shadow-xs hover:shadow-card transition-all space-y-1.5"
                >
                  <div className="text-2xl">{opt.emoji}</div>
                  <div className="font-display font-bold text-lg text-espresso">{opt.title}</div>
                  <div className="text-xs text-cocoa">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-leaf">
                <CheckCircle2 className="w-5 h-5" /> Your Top 3 Handpicked Koppuravuru Jars:
              </div>
              {recs.length > 0 && (
                <button
                  type="button"
                  onClick={handleAddAll}
                  className="px-5 py-2.5 rounded-full bg-chilli hover:bg-chilli-light text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add All {recs.length} (250g) ·{' '}
                  {rupee(recs.reduce((s, p) => s + (p.variants?.[0]?.price || 0), 0))}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recs.map((p) => (
                <div
                  key={p.slug}
                  className="bg-white rounded-2xl p-4 shadow-card border border-chilli/10 flex flex-col justify-between gap-3"
                >
                  <Link to={`/product/${p.slug}`} className="flex items-center gap-3 group">
                    <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-espresso group-hover:text-chilli truncate">
                        {p.name}
                      </div>
                      <div className="font-telugu text-xs text-chilli-light">{p.teluguName}</div>
                      <div className="text-xs font-bold text-espresso mt-0.5">
                        {rupee(p.variants?.[0]?.price)} / 250 g
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => addItem(p, 0, 1)}
                    className="w-full py-2 rounded-full bg-cream hover:bg-chilli hover:text-white text-chilli font-bold text-xs transition-colors"
                  >
                    + Add 250 g to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
