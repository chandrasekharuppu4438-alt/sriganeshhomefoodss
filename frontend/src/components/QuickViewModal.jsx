import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, Flame, Clock, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { rupee, SPICE_STYLES } from '../utils/format';

export default function QuickViewModal() {
  const { quickViewProduct: product, setQuickViewProduct, addItem, setDrawerOpen } = useCart();
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSizeIdx(0);
    setQty(1);
  }, [product]);

  if (!product) return null;

  const variants = product.variants || [];
  const active = variants[sizeIdx] || variants[0];
  const spice = SPICE_STYLES[product.spiceLevel] || SPICE_STYLES.Medium;

  const handleAdd = () => {
    addItem(product, sizeIdx, qty);
    setQuickViewProduct(null);
    setDrawerOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => setQuickViewProduct(null)}
        className="fixed inset-0 bg-espresso/60 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full max-w-2xl bg-cream rounded-3xl overflow-hidden shadow-2xl border border-chilli/15 grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center text-espresso"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-cream-deep aspect-square md:aspect-auto">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 ${spice.cls}`}>
                <Flame className="w-3 h-3" /> {spice.label}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-cream-deep text-[11px] font-semibold text-cocoa inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-chilli" /> {product.shelfLife}
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-espresso">{product.name}</h3>
              {product.teluguName && <p className="font-telugu text-chilli-light text-base">{product.teluguName}</p>}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
              <Star className="w-4 h-4 fill-turmeric text-turmeric" />
              {product.rating?.toFixed(1)} · Verified Homemade Recipe
            </div>

            <p className="text-sm text-cocoa leading-relaxed">{product.description}</p>

            {product.ingredients?.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {product.ingredients.slice(0, 5).map((ing) => (
                  <span key={ing} className="px-2 py-0.5 rounded-md bg-white text-[11px] text-espresso/80 border border-chilli/10">
                    {ing}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5 pt-2">
              {variants.map((v, idx) => (
                <button
                  key={v.size}
                  type="button"
                  onClick={() => setSizeIdx(idx)}
                  className={`py-2 px-1 rounded-xl border text-center transition-all ${
                    sizeIdx === idx
                      ? 'border-chilli bg-chilli/5 text-chilli font-bold'
                      : 'border-cream-deep bg-white text-espresso/80'
                  }`}
                >
                  <div className="text-xs font-bold">{v.size}</div>
                  <div className="text-[11px]">{rupee(v.price)}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-cream-deep">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-display text-2xl font-black text-espresso">{rupee(active.price * qty)}</span>
                <span className="ml-2 text-xs text-cocoa/60 line-through">{rupee(active.mrp * qty)}</span>
              </div>
              <div className="inline-flex items-center rounded-full border border-chilli/20 bg-white">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-1 font-bold">
                  −
                </button>
                <span className="px-2 text-sm font-bold">{qty}</span>
                <button type="button" onClick={() => setQty(qty + 1)} className="px-3 py-1 font-bold">
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-3 rounded-full bg-chilli hover:bg-chilli-light text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>

            <Link
              to={`/product/${product.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="w-full py-2 text-center text-xs font-semibold text-chilli hover:underline flex items-center justify-center gap-1"
            >
              View full details &amp; customer reviews <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
