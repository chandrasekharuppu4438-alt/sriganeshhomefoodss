import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag, Star, Flame, Check } from 'lucide-react';
import { rupee, SPICE_STYLES } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { addItem, setQuickViewProduct } = useCart();
  const { user, toggleWishlist } = useAuth();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const variants = product.variants || [];
  const activeVariant = variants[selectedIdx] || variants[0] || { size: '250 g', price: 200, mrp: 230, stock: 20 };
  const savingsPct =
    activeVariant.mrp > activeVariant.price
      ? Math.round(((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100)
      : 0;
  const isWishlisted = user?.wishlist?.includes(product.slug);
  const spice = SPICE_STYLES[product.spiceLevel] || SPICE_STYLES.Medium;

  const handleAdd = () => {
    addItem(product, selectedIdx, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group bg-white rounded-3xl overflow-hidden border border-chilli/10 shadow-card hover:shadow-warm transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-cream-deep">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Top Left Diet Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-sm text-[11px] font-bold shadow-sm ${
              product.isNonVeg ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full border-2 ${
                product.isNonVeg ? 'bg-red-600 border-red-200' : 'bg-emerald-600 border-emerald-200'
              }`}
            />
            {product.isNonVeg ? 'Non-Veg' : 'Pure Veg'}
          </span>
        </div>

        {/* Top Right Bestseller + Wishlist */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
          {product.isBestseller && (
            <span className="px-2.5 py-1 rounded-lg bg-turmeric text-espresso text-[11px] font-extrabold shadow-sm">
              ★ Bestseller
            </span>
          )}
          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-label="Save to wishlist"
            className="w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-sm flex items-center justify-center text-chilli transition-transform hover:scale-110"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-chilli text-chilli' : 'text-espresso/70'}`} />
          </button>
        </div>

        {/* Quick View Hover CTA */}
        <button
          type="button"
          onClick={() => setQuickViewProduct(product)}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-espresso/90 text-cream text-xs font-semibold backdrop-blur-sm hover:bg-chilli"
        >
          <Eye className="w-3.5 h-3.5 text-turmeric" />
          Quick View
        </button>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
              <Star className="w-3.5 h-3.5 fill-turmeric text-turmeric" />
              {product.rating?.toFixed(1) || '4.8'}
              <span className="text-cocoa/60 font-normal">({product.reviewCount || 1})</span>
            </span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold ${spice.cls}`}>
              <Flame className="w-3 h-3" />
              {spice.label}
            </span>
          </div>

          <Link to={`/product/${product.slug}`} className="block group/title">
            <h3 className="font-display text-lg font-bold text-espresso group-hover/title:text-chilli transition-colors leading-snug">
              {product.name}
            </h3>
            {product.teluguName && (
              <p className="font-telugu text-sm text-chilli-light mt-0.5">{product.teluguName}</p>
            )}
          </Link>
          <p className="text-xs sm:text-sm text-cocoa line-clamp-2 mt-1.5 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Weight Selector */}
        <div className="grid grid-cols-3 gap-1.5 mt-auto pt-1">
          {variants.map((v, i) => (
            <button
              key={v.size}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`px-1.5 py-1.5 rounded-xl border text-center transition-all ${
                selectedIdx === i
                  ? 'border-chilli bg-chilli/5 text-chilli font-semibold shadow-sm'
                  : 'border-cream-deep bg-cream/60 text-espresso/80 hover:border-chilli/35'
              }`}
            >
              <div className="text-xs font-bold leading-tight">{v.size}</div>
              <div className="text-[11px] opacity-85">{rupee(v.price)}</div>
            </button>
          ))}
        </div>

        {/* Price + Add to Cart */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-cream-deep">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl font-black text-espresso">
                {rupee(activeVariant.price)}
              </span>
              {savingsPct > 0 && (
                <span className="text-xs text-cocoa/60 line-through">{rupee(activeVariant.mrp)}</span>
              )}
            </div>
            {savingsPct > 0 && (
              <span className="text-[10px] font-bold text-leaf uppercase tracking-wide">
                Save {savingsPct}%
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm ${
              justAdded
                ? 'bg-leaf text-white'
                : 'bg-chilli hover:bg-chilli-light text-white active:scale-95'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" /> Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
