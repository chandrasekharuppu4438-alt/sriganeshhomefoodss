import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
import { useCart, FREE_SHIPPING_THRESHOLD } from '../context/CartContext';
import { rupee } from '../utils/format';
import WhatsAppPaymentFlow from './WhatsAppPaymentFlow';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    mrpSavings,
    freeShippingRemaining,
    pendingOrder,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeItem,
  } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const goToCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => setDrawerOpen(false)}
        className="fixed inset-0 bg-espresso/55 backdrop-blur-xs transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-cream h-full flex flex-col shadow-2xl border-l border-chilli/15">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-cream-deep flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-espresso flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-chilli" />
              Your Basket
              <span className="text-sm font-sans font-semibold text-cocoa">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-cream-deep text-espresso"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-turmeric-soft/50 border-b border-turmeric/30">
            <div className="flex items-center gap-2 text-xs font-semibold text-espresso mb-1.5">
              <Truck className="w-4 h-4 text-chilli shrink-0" />
              {freeShippingRemaining > 0 ? (
                <span>
                  Add <strong className="text-chilli">{rupee(freeShippingRemaining)}</strong> more for{' '}
                  <strong>FREE Pan-India Courier!</strong>
                </span>
              ) : (
                <span className="text-leaf">🎉 Congratulations! You unlocked FREE Pan-India Shipping.</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-chilli to-turmeric transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Active WhatsApp Payment Receipt Upload & Tracking Claim right inside Cart */}
          {pendingOrder && (
            <WhatsAppPaymentFlow compact onNavigate={() => setDrawerOpen(false)} />
          )}

          {items.length === 0 && !pendingOrder ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-20 h-20 rounded-full bg-cream-deep flex items-center justify-center text-4xl mb-4">
                🫙
              </div>
              <h3 className="font-display text-xl font-bold text-espresso">Your pickle jar is empty</h3>
              <p className="text-sm text-cocoa mt-1 max-w-xs">
                Explore authentic Koppuravuru avakaya, boneless chicken pickle, crunchy murukulu &amp; podis.
              </p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-chilli text-white font-semibold text-sm hover:bg-chilli-light transition-colors"
              >
                Browse Menu <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.slug}-${item.size}`}
                className="flex gap-3.5 p-3 rounded-2xl bg-white border border-chilli/10 shadow-xs"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-cream-deep"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="font-display font-bold text-sm text-espresso hover:text-chilli truncate"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.slug, item.size)}
                      className="text-cocoa/60 hover:text-chilli p-0.5"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-cocoa mt-0.5">
                    Pack: <strong>{item.size}</strong> · {rupee(item.price)}
                  </p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center rounded-full border border-cream-deep bg-cream">
                      <button
                        type="button"
                        onClick={() => updateQty(item.slug, item.size, -1)}
                        className="w-7 h-7 flex items-center justify-center hover:text-chilli"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.slug, item.size, 1)}
                        className="w-7 h-7 flex items-center justify-center hover:text-chilli"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-display font-bold text-espresso">
                      {rupee(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-cream-deep space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-cocoa">
                <span>Subtotal</span>
                <span className="font-semibold text-espresso">{rupee(subtotal)}</span>
              </div>
              {mrpSavings > 0 && (
                <div className="flex justify-between text-leaf text-xs font-semibold">
                  <span>MRP Savings</span>
                  <span>−{rupee(mrpSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-cocoa text-xs">
                <span>Estimated Courier</span>
                <span>{freeShippingRemaining === 0 ? 'FREE' : rupee(80)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={goToCheckout}
              className="w-full py-3.5 px-6 rounded-full bg-chilli hover:bg-chilli-light text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-warm transition-all"
            >
              Proceed to WhatsApp QR Checkout ({rupee(subtotal)})
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-cocoa">
              Send items on WhatsApp → Pay via Owner QR → Upload receipt screenshot here in cart
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
