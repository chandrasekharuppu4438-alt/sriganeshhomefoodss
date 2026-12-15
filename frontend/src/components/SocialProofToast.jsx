import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, CheckCircle2 } from 'lucide-react';

const RECENT_ORDERS = [
  { name: 'Sravani', city: 'Bengaluru', item: 'Mango Avakaya (500 g)', slug: 'avakaya', image: '/images/avakaya.jpg', ago: '8 mins ago' },
  { name: 'Karthik', city: 'Hyderabad', item: 'Boneless Chicken Pickle (500 g)', slug: 'chicken', image: '/images/chicken.jpg', ago: '16 mins ago' },
  { name: 'Padma', city: 'Chennai', item: 'Gongura Pickle (1 kg)', slug: 'gongura', image: '/images/gongura.jpg', ago: '24 mins ago' },
  { name: 'Venkatesh', city: 'Vijayawada', item: 'Hand-Spun Murukulu (500 g)', slug: 'murukulu', image: '/images/murukulu.jpg', ago: '31 mins ago' },
  { name: 'Anitha', city: 'Pune', item: 'Guntur Kandi Podi (500 g)', slug: 'kandipodi', image: '/images/kandipodi.jpg', ago: '42 mins ago' },
  { name: 'Naveen', city: 'Visakhapatnam', item: 'Coastal Prawns Pickle (500 g)', slug: 'prawns', image: '/images/prawns.jpg', ago: '51 mins ago' },
];

export default function SocialProofToast() {
  const { pathname } = useLocation();
  const [muted, setMuted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);

  const hiddenPage =
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/kitchen-portal') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/register');

  useEffect(() => {
    if (muted || hiddenPage) {
      setVisible(false);
      return;
    }

    let hideTimer;
    const initialTimer = setTimeout(() => {
      setVisible(true);
      hideTimer = setTimeout(() => setVisible(false), 5500);
    }, 9000);

    const interval = setInterval(() => {
      setIdx((prev) => (prev + 1) % RECENT_ORDERS.length);
      setVisible(true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setVisible(false), 5500);
    }, 34000);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(hideTimer);
      clearInterval(interval);
    };
  }, [muted, hiddenPage]);

  if (!visible || muted || hiddenPage) return null;

  const entry = RECENT_ORDERS[idx];

  return (
    <div className="fixed left-4 bottom-20 md:left-20 md:bottom-5 z-30 max-w-xs bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-warm border border-chilli/15 flex items-center gap-3 animate-fade-in">
      <Link to={`/product/${entry.slug}`} className="shrink-0">
        <img src={entry.image} alt={entry.item} className="w-12 h-12 rounded-xl object-cover" />
      </Link>
      <div className="min-w-0 flex-1 text-xs leading-snug">
        <div className="flex items-center gap-1 text-[10px] font-bold text-leaf uppercase tracking-wide">
          <CheckCircle2 className="w-3 h-3" /> Recent Order · {entry.ago}
        </div>
        <Link to={`/product/${entry.slug}`} className="block text-espresso hover:text-chilli mt-0.5">
          <strong>{entry.name}</strong> from {entry.city} ordered <strong>{entry.item}</strong>
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setMuted(true)}
        className="text-cocoa/60 hover:text-chilli p-1 self-start"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
