import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  User,
  Menu,
  X,
  Truck,
  Heart,
  LogOut,
  Gift,
  Languages,
  Plane,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import InstallAppButton from './InstallAppButton';

export default function Navbar() {
  const { itemCount, pendingOrder, setDrawerOpen } = useCart();
  const { user, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
  };

  const navCls = ({ isActive }) =>
    `text-sm font-medium transition-colors relative py-1 ${
      isActive
        ? 'text-chilli font-semibold after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-turmeric'
        : 'text-espresso/85 hover:text-chilli'
    }`;

  return (
    <>
      {/* Heritage Promo Ticker */}
      <div className="bg-chilli text-turmeric-soft overflow-hidden text-xs sm:text-sm font-medium border-b border-turmeric/20">
        <div className="ticker-track py-2">
          {[0, 1].map((dup) => (
            <React.Fragment key={dup}>
              <span>Freshly crafted in Koppuravuru, AP</span>
              <span className="text-turmeric">✦</span>
              <span>Free Pan-India Courier on orders above ₹999</span>
              <span className="text-turmeric">✦</span>
              <span>Use code WELCOME10 for 10% OFF</span>
              <span className="text-turmeric">✦</span>
              <span>100% Cold-Pressed Oils · Zero Preservatives</span>
              <span className="text-turmeric">✦</span>
              <span>WhatsApp &amp; Bulk Orders: +91 99487 24440</span>
              <span className="text-turmeric">✦</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-chilli/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-[74px] flex items-center justify-between gap-4">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-3 shrink-0 group">
              <img
                src="/favicon.svg"
                alt="Sri Ganesh Home Foods"
                className="w-11 h-11 rounded-full shadow-sm transition-transform group-hover:scale-105"
              />
              <div className="flex flex-col leading-tight">
                <span className="font-display text-xl sm:text-2xl font-black text-chilli tracking-tight">
                  Sri Ganesh
                </span>
                <span className="text-[11px] sm:text-xs text-cocoa tracking-wide">
                  Home Foods · <span className="font-telugu text-chilli-light">శ్రీ గణేష్</span>
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6" aria-label="Main Navigation">
              <NavLink to="/" end className={navCls}>
                {t('navHome')}
              </NavLink>
              <NavLink to="/shop" className={navCls}>
                {t('navShop')}
              </NavLink>
              <NavLink
                to="/combos"
                className="inline-flex items-center gap-1 text-sm font-semibold text-chilli hover:text-chilli-light transition-colors"
              >
                <Gift className="w-3.5 h-3.5 text-turmeric" />
                {t('navCombos')}
              </NavLink>
              <NavLink
                to="/nri-packing"
                className="inline-flex items-center gap-1 text-sm font-medium text-espresso/85 hover:text-chilli transition-colors"
              >
                <Plane className="w-3.5 h-3.5 text-chilli" />
                NRI Packing
              </NavLink>
              <NavLink to="/track" className={navCls}>
                {t('navTrack')}
              </NavLink>
            </nav>

            {/* Search + Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
                <Search className="w-4 h-4 text-cocoa absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search avakaya, chicken..."
                  className="pl-9 pr-3 py-1.5 w-44 xl:w-56 rounded-full bg-white border border-chilli/15 text-sm placeholder:text-cocoa/60 focus:outline-none focus:ring-2 focus:ring-turmeric"
                />
              </form>

              {/* Install PWA Mobile App Button (auto-shown when installable) */}
              <InstallAppButton />

              {/* Telugu / English Toggle */}
              <button
                type="button"
                onClick={toggleLang}
                title="Switch Language (English / తెలుగు)"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-chilli/20 hover:border-chilli text-xs font-bold text-chilli transition-colors"
              >
                <Languages className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'తెలుగు' : 'EN'}</span>
              </button>

              {user ? (
                <div className="hidden sm:flex items-center gap-2">
                  <Link
                    to="/account"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-chilli/15 hover:border-chilli/40 text-sm font-medium text-espresso transition-colors"
                    title="My Account"
                  >
                    <User className="w-4 h-4 text-chilli" />
                    <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                    {user.wishlist?.length > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-xs text-chilli">
                        <Heart className="w-3 h-3 fill-chilli" />
                        {user.wishlist.length}
                      </span>
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="p-2 rounded-full text-cocoa hover:text-chilli hover:bg-cream-deep transition-colors"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-chilli/25 text-sm font-medium text-chilli hover:bg-chilli hover:text-white transition-colors"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Link>
              )}

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="relative inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-espresso text-white hover:bg-chilli transition-colors shadow-sm text-sm font-semibold"
                aria-label="Open shopping cart"
              >
                <ShoppingBag className="w-4 h-4 text-turmeric" />
                <span className="hidden sm:inline">{pendingOrder && itemCount === 0 ? 'Receipt' : 'Cart'}</span>
                <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-turmeric text-espresso text-xs font-bold">
                  {pendingOrder && itemCount === 0 ? '!' : itemCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-cream-deep text-espresso"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-chilli/15 bg-cream px-4 py-4 space-y-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-cocoa absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search pickles, snacks, podis..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-chilli/20 text-sm focus:outline-none focus:ring-2 focus:ring-turmeric"
              />
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link to="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-chilli/10">
                {t('navHome')}
              </Link>
              <Link to="/shop" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-chilli/10">
                {t('navShop')}
              </Link>
              <Link to="/combos" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-turmeric-soft/60 border border-turmeric text-espresso font-semibold flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-chilli" /> {t('navCombos')}
              </Link>
              <Link to="/nri-packing" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-chilli/10 flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-chilli" /> NRI Packing
              </Link>
              <Link to="/track" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-chilli/10 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-chilli" /> Track Order
              </Link>
              <Link to={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl bg-white border border-chilli/10 flex items-center gap-1.5">
                <User className="w-4 h-4 text-chilli" /> {user ? 'My Account' : 'Sign In'}
              </Link>
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="col-span-2 px-3 py-2 rounded-xl bg-chilli/10 text-chilli font-semibold flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" /> Sign Out ({user.email})
                </button>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
