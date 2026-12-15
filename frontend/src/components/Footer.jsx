import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, MessageCircle, Database } from 'lucide-react';
import { StoreAPI } from '../api/client';

export default function Footer() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    StoreAPI.getHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'offline' }));
  }, []);

  return (
    <footer className="bg-espresso text-turmeric-soft/80 border-t border-turmeric/20 pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src="/favicon.svg" alt="Sri Ganesh" className="w-11 h-11 rounded-full" />
              <div>
                <div className="font-display text-xl font-black text-turmeric-soft">Sri Ganesh</div>
                <div className="text-xs text-turmeric-soft/65">
                  Home Foods · <span className="font-telugu text-turmeric">శ్రీ గణేష్ హోమ్ ఫుడ్స్</span>
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-turmeric-soft/75">
              Authentic homemade Andhra veg &amp; non-veg pickles, traditional snacks, and spice podis crafted in small batches in Koppuravuru, Andhra Pradesh.
            </p>
            <p className="font-telugu text-turmeric text-sm">రుచి, శుచి, నమ్మకం — ఇదే మా సంప్రదాయం.</p>
          </div>

          {/* Menu Links */}
          <div>
            <h4 className="font-display text-white text-base font-bold mb-4">Our Kitchen Menu</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/shop?category=veg-pickles" className="hover:text-turmeric transition-colors">
                  Veg Pickles (ఆవకాయ &amp; గోంగూర)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=nonveg-pickles" className="hover:text-turmeric transition-colors">
                  Non-Veg Pickles (చికెన్ &amp; రొయ్యలు)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=snacks" className="hover:text-turmeric transition-colors">
                  Traditional Snacks (పిండి వంటలు)
                </Link>
              </li>
              <li>
                <Link to="/shop?category=podis" className="hover:text-turmeric transition-colors">
                  Podis &amp; Vadiyalu (పొడులు)
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-display text-white text-base font-bold mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/combos" className="hover:text-turmeric transition-colors">
                  Festive Gift Combos (12%–15% OFF)
                </Link>
              </li>
              <li>
                <Link to="/price-list" className="hover:text-turmeric transition-colors">
                  1-Page Menu &amp; Rate Card
                </Link>
              </li>
              <li>
                <Link to="/subscribe" className="hover:text-turmeric transition-colors">
                  Monthly Home Taste Box (10% OFF)
                </Link>
              </li>
              <li>
                <Link to="/nri-packing" className="hover:text-turmeric transition-colors">
                  NRI / International Flight Packing
                </Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-turmeric transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-turmeric transition-colors">
                  My Orders &amp; Wishlist
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-turmeric transition-colors">
                  Checkout &amp; Coupons
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-turmeric transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-turmeric transition-colors">
                  Shipping Policy (3–5 Days)
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-turmeric transition-colors">
                  Leak-Proof Replacement Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-turmeric transition-colors">
                  Privacy &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Kitchen Contact */}
          <div>
            <h4 className="font-display text-white text-base font-bold mb-4">Koppuravuru Kitchen</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-turmeric shrink-0 mt-0.5" />
                <span>Koppuravuru, Guntur District, Andhra Pradesh — 522508</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-turmeric shrink-0" />
                <a href="tel:+919948724440" className="hover:text-turmeric font-medium">
                  +91 99487 24440
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href="https://wa.me/919948724440?text=Namaskaram%20Sri%20Ganesh%20Home%20Foods!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-turmeric font-medium"
                >
                  WhatsApp Direct Order
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar with live MERN API indicator */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-turmeric-soft/60">
          <p>© {new Date().getFullYear()} Sri Ganesh Home Foods · Handcrafted with love in Koppuravuru, Andhra Pradesh.</p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
            <span
              className={`w-2 h-2 rounded-full ${
                health?.status === 'ok' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <Database className="w-3.5 h-3.5 text-turmeric" />
            <span>
              {health?.status === 'ok'
                ? `MERN API Connected (${health.dbMode === 'mongodb' ? 'MongoDB' : 'Local Dev DB'} · ${health.counts?.products || 0} items)`
                : 'Connecting to API...'}
            </span>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/919948724440?text=Namaskaram%20Sri%20Ganesh%20Home%20Foods%2C%20I%20would%20like%20to%20order."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed left-4 bottom-20 md:left-5 md:bottom-5 z-30 w-13 h-13 p-3.5 rounded-full bg-[#1fa855] text-white shadow-lg hover:scale-105 transition-transform flex items-center justify-center"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </footer>
  );
}
