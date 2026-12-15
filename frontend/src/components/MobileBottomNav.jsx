import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, UtensilsCrossed, Gift, ShoppingBag, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function MobileBottomNav() {
  const { itemCount, pendingOrder, setDrawerOpen } = useCart();

  const itemCls = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors ${
      isActive ? 'text-chilli' : 'text-espresso/75 hover:text-chilli'
    }`;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-chilli/15 shadow-[0_-6px_20px_rgba(42,18,12,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        <NavLink to="/" end className={itemCls}>
          <Home className="w-5 h-5" />
          <span>Home</span>
        </NavLink>
        <NavLink to="/shop" className={itemCls}>
          <UtensilsCrossed className="w-5 h-5" />
          <span>Menu</span>
        </NavLink>
        <NavLink to="/combos" className={itemCls}>
          <Gift className="w-5 h-5" />
          <span>Combos</span>
        </NavLink>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold text-espresso/75 hover:text-chilli"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {(itemCount > 0 || pendingOrder) && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-chilli text-white text-[10px] font-bold flex items-center justify-center">
                {pendingOrder && itemCount === 0 ? '!' : itemCount}
              </span>
            )}
          </div>
          <span>{pendingOrder && itemCount === 0 ? 'Receipt' : 'Cart'}</span>
        </button>
        <NavLink to="/track" className={itemCls}>
          <Truck className="w-5 h-5" />
          <span>Track</span>
        </NavLink>
      </div>
    </nav>
  );
}
